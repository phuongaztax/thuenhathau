// Tạo tài khoản XEM BÁO CÁO cho khách hàng: mỗi doanh nghiệp có MST một tài khoản vai trò "kh".
//   Tên đăng nhập = MST, mật khẩu = report@ + MST, chỉ xem báo cáo của doanh nghiệp đó.
// Dùng: node scripts/tao-tk-khach.mjs [--dat-lai] [--bat-doi-mat-khau]
//   Mặc định: doanh nghiệp đã có tài khoản thì giữ nguyên mật khẩu, chỉ bổ sung quyền xem.
//   --dat-lai          đặt lại mật khẩu về report@MST cho tài khoản đã có
//   --bat-doi-mat-khau khách phải đổi mật khẩu ở lần đăng nhập đầu
// Báo cáo của khách được phần mềm đăng khi quản trị mở phần mềm (fillReports) hoặc khi số liệu thay đổi.
import { q, tx, migrate, end } from '../lib/db.mjs';
import { hashPassword, newId } from '../lib/auth.mjs';

const RESET = process.argv.includes('--dat-lai'), MUST = process.argv.includes('--bat-doi-mat-khau');
const BY = 'tao-tk-khach';
await migrate();
const { rows: cos } = await q(`SELECT id, data FROM docs WHERE parent='companies' ORDER BY id`);
const { rows: gone } = await q(`SELECT id FROM docs WHERE parent='deleted'`);
const del = new Set(gone.map(r => r.id));
let tao = 0, them = 0, giu = 0, bo = 0;

async function putMember(c, uid, data) {
  const p = 'members/' + uid;
  const old = (await c.query(`SELECT data FROM docs WHERE path=$1 FOR UPDATE`, [p])).rows[0]?.data;
  if (old) await c.query(`INSERT INTO doc_history(path,data,op,by_user) VALUES($1,$2,'set',$3)`, [p, old, BY]);
  await c.query(`INSERT INTO docs(path,parent,id,data,updated_at,updated_by) VALUES($1,'members',$2,$3,now(),$4)
    ON CONFLICT(path) DO UPDATE SET data=EXCLUDED.data, updated_at=now(), updated_by=EXCLUDED.updated_by`, [p, uid, JSON.stringify(data), BY]);
}

for (const { id, data: co } of cos) {
  const mst = String(co?.mst || '').replace(/\s+/g, '');
  const ten = String(co?.name || '').slice(0, 120);
  if (del.has(id) || co?.demo || !/^\d{10}(-\d{3})?$/.test(mst)) { console.log(`- Bỏ qua: ${ten || id} (${mst || 'chưa có MST'})`); bo++; continue; }
  const pw = 'report@' + mst;
  await tx(async c => {
    const u = (await c.query(`SELECT id, is_owner FROM users WHERE lower(username)=lower($1)`, [mst])).rows[0];
    if (u?.is_owner) { console.log(`- ${mst} là chủ sở hữu, bỏ qua`); bo++; return; }
    let uid = u?.id;
    if (!uid) {
      uid = newId();
      await c.query(`INSERT INTO users(id,username,name,password_hash,must_change) VALUES($1,$2,$3,$4,$5)`, [uid, mst, ten, await hashPassword(pw), MUST]);
      tao++;
      console.log(`+ Tạo ${mst} · ${ten}`);
    } else if (RESET) {
      await c.query(`UPDATE users SET password_hash=$2, must_change=$3, active=true WHERE id=$1`, [uid, await hashPassword(pw), MUST]);
      await c.query(`DELETE FROM sessions WHERE user_id=$1`, [uid]);
      console.log(`↻ Đặt lại mật khẩu ${mst}`);
    } else { giu++; }
    const m = (await c.query(`SELECT data FROM docs WHERE path=$1`, ['members/' + uid])).rows[0]?.data;
    if (m && m.role && m.role !== 'kh') { console.log(`! ${mst} đang có vai trò ${m.role}: không đổi`); return; }
    const cs = [...new Set([...(m?.cos || []), id])];
    if (!m || cs.length !== (m.cos || []).length) {
      await putMember(c, uid, { ...(m || {}), role: 'kh', cos: cs, upd: Date.now(), by: BY });
      if (u) { them++; console.log(`+ Thêm quyền xem ${ten} cho ${mst}`); }
    }
  });
}
console.log(`Xong: tạo ${tao}, bổ sung quyền ${them}, giữ nguyên ${giu}, bỏ qua ${bo}.`);
await end();
