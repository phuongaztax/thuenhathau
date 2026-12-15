// Kiểm tra cú pháp các khối <script> nội tuyến và template HTKK trong file HTML.
// Dùng: node scripts/kiem-tra.mjs [đường-dẫn-file.html]
import { readFileSync, writeFileSync, mkdtempSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

const file = process.argv[2] || 'phan-mem-ho-tro-khai-thue-nha-thau.html';
const html = readFileSync(file, 'utf8');
const lineAt = i => html.slice(0, i).split('\n').length;
const dir = mkdtempSync(join(tmpdir(), 'kiem-tra-'));
let loi = 0, n = 0;

for (const m of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)) {
  const [, attrs, body] = m;
  const dong = lineAt(m.index);
  if (/\bsrc=/.test(attrs)) continue;
  if (/application\/json/.test(attrs)) {
    try { JSON.parse(body); console.log(`✓ JSON (dòng ${dong})`); }
    catch (e) { loi++; console.error(`✗ JSON lỗi (dòng ${dong}): ${e.message}`); }
    continue;
  }
  n++;
  const f = join(dir, `s${n}.js`);
  // Đệm dòng trống để số dòng báo lỗi khớp với file HTML.
  writeFileSync(f, '\n'.repeat(dong - 1) + body);
  const r = spawnSync(process.execPath, ['--check', f], { encoding: 'utf8' });
  if (r.status === 0) console.log(`✓ script #${n} (dòng ${dong})`);
  else { loi++; console.error(`✗ script #${n} (dòng ${dong}):\n${r.stderr.replaceAll(f, file)}`); }
}
rmSync(dir, { recursive: true, force: true });

// Chỉ xét id trong HTML tĩnh (bỏ các khối <script>, vì template JS có thể dùng lại id cho hộp thoại).
const tinh = html.replace(/<script[^>]*>[\s\S]*?<\/script>/g, '');
const ids = [...tinh.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
const trung = [...new Set(ids.filter((x, i) => ids.indexOf(x) !== i))];
if (trung.length) { loi++; console.error(`✗ id trùng: ${trung.join(', ')}`); }

// Bản web Next.js (web/lib) dùng chung phân quyền với server/src: hai bản phải giống hệt.
for (const f of ['store.mjs', 'auth.mjs']) {
  const a = join(import.meta.dirname, '..', 'server', 'src', f), b = join(import.meta.dirname, '..', 'web', 'lib', f);
  if (existsSync(a) && existsSync(b)) {
    if (readFileSync(a, 'utf8') === readFileSync(b, 'utf8')) console.log(`✓ ${f}: server/src và web/lib giống nhau`);
    else { loi++; console.error(`✗ ${f}: server/src/${f} khác web/lib/${f} – sửa một nơi thì chép sang nơi kia`); }
  }
}

console.log(loi ? `\n${loi} lỗi.` : '\nKhông có lỗi.');
process.exit(loi ? 1 : 0);
