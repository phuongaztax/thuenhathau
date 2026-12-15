// Nhập dữ liệu từ file sao lưu của phần mềm (file .json tải từ nút "Tải file sao lưu" / "Xuất dữ liệu")
// vào CSDL (PostgreSQL hoặc MySQL theo DATABASE_URL), đúng cấu trúc ứng dụng tự ghi (companies/{id} + companies/{id}/rows/{yyyy-mm}).
// Dùng: node scripts/nhap-du-lieu.mjs <file.json> [--ghi-de]
//   Mặc định KHÔNG ghi đè doanh nghiệp đã có. --ghi-de: ghi đè (bản cũ vẫn lưu trong doc_history).
import fs from 'node:fs';
import { tx, migrate, end } from '../lib/db.mjs';

const file = process.argv[2], force = process.argv.includes('--ghi-de');
if (!file) { console.error('Dùng: node scripts/nhap-du-lieu.mjs <file.json> [--ghi-de]'); process.exit(1); }
const j = JSON.parse(fs.readFileSync(file, 'utf8'));
const cos = Array.isArray(j.companies) ? j.companies : Array.isArray(j) ? j : null;
if (!cos) { console.error('File không đúng định dạng: cần trường "companies"'); process.exit(1); }

await migrate();
let done = 0, skip = 0;
await tx(async c => {
  for (const co of cos) {
    if (!co || !co.id || !/^[A-Za-z0-9_.\-]{1,100}$/.test(co.id)) { console.warn('Bỏ qua doanh nghiệp không có id hợp lệ'); continue; }
    if ((co.rows || []).some(r => r.sample)) { console.log(`- Bỏ qua dữ liệu mẫu: ${co.name}`); continue; }
    const base = 'companies/' + co.id;
    const ex = await c.query(`SELECT 1 FROM docs WHERE path=$1`, [base]);
    if (ex.rowCount && !force) { console.log(`- Đã có, không ghi đè: ${co.name} (${co.mst})`); skip++; continue; }
    // bản cũ (nếu có) vào lịch sử rồi xóa
    await c.query(`INSERT INTO doc_history(path,data,op,by_user) SELECT path,data,'import-replace','nhap-du-lieu' FROM docs WHERE path=$1 OR parent=$2`, [base, base + '/rows']);
    await c.query(`DELETE FROM docs WHERE path=$1 OR parent=$2`, [base, base + '/rows']);
    await c.query(`DELETE FROM docs WHERE path=$1`, ['deleted/' + co.id]);
    const { rows = [], ...meta } = co;
    const by = {};
    for (const r of rows) { const k = (r.date || '').slice(0, 7) || 'none'; (by[k] = by[k] || []).push(r); }
    await c.query(`INSERT INTO docs(path,parent,id,data,updated_by) VALUES($1,'companies',$2,$3,'nhap-du-lieu')`, [base, co.id, JSON.stringify(meta)]);
    for (const k in by)
      await c.query(`INSERT INTO docs(path,parent,id,data,updated_by) VALUES($1,$2,$3,$4,'nhap-du-lieu')`, [`${base}/rows/${k}`, base + '/rows', k, JSON.stringify({ rows: by[k] })]);
    const sum = rows.reduce((a, r) => a + (+r.amount || 0), 0);
    console.log(`+ ${co.name} (MST ${co.mst}): ${rows.length} biên lai, ${Object.keys(by).length} tháng, tổng số tiền gốc ${sum.toLocaleString('vi-VN')}`);
    done++;
  }
});
console.log(`Xong: nhập ${done} doanh nghiệp, bỏ qua ${skip}.`);
await end();
