// Đóng gói bản chạy độc lập để đưa lên hosting (cPanel "Setup Node.js App" hoặc VPS).
// Chạy sau `npm run build`:  node scripts/dong-goi.mjs  → thư mục goi-cpanel/ (+ goi-cpanel.zip nếu có lệnh tar)
// Nội dung: server.js (file khởi động), .next/, node_modules/ tối thiểu, public/, data/app.html, scripts/tao-quan-tri.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const W = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SA = path.join(W, '.next', 'standalone');
const OUT = path.join(W, 'goi-cpanel');
if (!fs.existsSync(path.join(SA, 'server.js'))) { console.error('Chưa có .next/standalone/server.js – chạy "npm run build" trước.'); process.exit(1); }

fs.rmSync(OUT, { recursive: true, force: true });
fs.cpSync(SA, OUT, { recursive: true });
fs.cpSync(path.join(W, '.next', 'static'), path.join(OUT, '.next', 'static'), { recursive: true });
fs.cpSync(path.join(W, 'public'), path.join(OUT, 'public'), { recursive: true });
fs.mkdirSync(path.join(OUT, 'data'), { recursive: true });
fs.copyFileSync(path.join(W, 'data', 'app.html'), path.join(OUT, 'data', 'app.html'));
fs.mkdirSync(path.join(OUT, 'scripts'), { recursive: true });
for (const f of ['tao-quan-tri.mjs', 'nhap-du-lieu.mjs', 'tao-tk-khach.mjs']) fs.copyFileSync(path.join(W, 'scripts', f), path.join(OUT, 'scripts', f));
fs.mkdirSync(path.join(OUT, 'lib'), { recursive: true });
for (const f of ['db.mjs', 'auth.mjs']) fs.copyFileSync(path.join(W, 'lib', f), path.join(OUT, 'lib', f));
// thư viện CSDL nạp động: bảo đảm có trong gói
for (const m of ['pg', 'pg-pool', 'pg-protocol', 'pg-types', 'pg-connection-string', 'pgpass', 'pg-int8', 'postgres-array', 'postgres-bytea', 'postgres-date', 'postgres-interval', 'split2', 'xtend', 'mysql2', 'aws-ssl-profiles', 'denque', 'generate-function', 'iconv-lite', 'safer-buffer', 'long', 'lru-cache', 'lru.min', 'named-placeholders', 'seq-queue', 'sqlstring', 'is-property']) {
  const s = path.join(W, 'node_modules', m), d = path.join(OUT, 'node_modules', m);
  if (fs.existsSync(s) && !fs.existsSync(d)) fs.cpSync(s, d, { recursive: true });
}
// tệp ví dụ biến môi trường (không chứa mật khẩu thật)
fs.writeFileSync(path.join(OUT, 'bien-moi-truong.mau.txt'), [
  '# Khai báo trong cPanel → Setup Node.js App → Environment variables (KHÔNG để file này trên máy chủ có mật khẩu thật)',
  'DATABASE_URL=mysql://TEN_USER:MAT_KHAU@localhost:3306/TEN_CSDL',
  'NODE_ENV=production',
  'COOKIE_SECURE=true',
  'TRUST_PROXY=true',
  ''
].join('\n'));
const mb = (function size(p) { const s = fs.statSync(p); return s.isDirectory() ? fs.readdirSync(p).reduce((a, f) => a + size(path.join(p, f)), 0) : s.size; })(OUT) / 1048576;
console.log(`Đã đóng gói: ${path.relative(process.cwd(), OUT)} (${mb.toFixed(1)} MB)`);
try {
  fs.rmSync(OUT + '.zip', { force: true });
  execFileSync('tar', ['-a', '-c', '-f', OUT + '.zip', '-C', OUT, '.'], { stdio: 'ignore' });
  console.log('Đã nén:', path.relative(process.cwd(), OUT + '.zip'));
} catch {
  try { // Windows: dùng PowerShell
    execFileSync('powershell', ['-NoProfile', '-Command', `Compress-Archive -Path '${OUT}\\*' -DestinationPath '${OUT}.zip' -Force`], { stdio: 'ignore' });
    console.log('Đã nén:', path.relative(process.cwd(), OUT + '.zip'));
  } catch { console.log('Không nén được – nén thủ công thư mục goi-cpanel.'); }
}
