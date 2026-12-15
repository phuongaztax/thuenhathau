// Tạo (hoặc đặt lại mật khẩu) tài khoản chủ sở hữu – quản trị cao nhất.
// Cần biến DATABASE_URL (postgresql://... hoặc mysql://...). Trên cPanel: chạy trong Terminal sau khi "source" môi trường Node của ứng dụng.
// Dùng: node scripts/tao-quan-tri.mjs <ten-dang-nhap> ["Họ tên"]
// Mật khẩu tạm được tạo ngẫu nhiên và in ra một lần; phải đổi ở lần đăng nhập đầu.
import { q, migrate, end } from '../lib/db.mjs';
import { hashPassword, randomPassword, newId } from '../lib/auth.mjs';

const [un, name = ''] = process.argv.slice(2);
if (!un || !/^[A-Za-z0-9._@\-]{3,60}$/.test(un)) { console.error('Dùng: node scripts/tao-quan-tri.mjs <ten-dang-nhap> ["Họ tên"]'); process.exit(1); }
await migrate();
const pw = randomPassword(), h = await hashPassword(pw);
const { rows } = await q(`SELECT id FROM users WHERE lower(username)=lower($1)`, [un]);
if (rows[0]) {
  await q(`UPDATE users SET password_hash=$2, must_change=true, is_owner=true, active=true WHERE id=$1`, [rows[0].id, h]);
  await q(`DELETE FROM sessions WHERE user_id=$1`, [rows[0].id]);
  console.log(`Đã đặt lại mật khẩu cho chủ sở hữu "${un}".`);
} else {
  await q(`INSERT INTO users(id,username,name,password_hash,is_owner,must_change) VALUES($1,$2,$3,$4,true,true)`, [newId(), un, name || un, h]);
  console.log(`Đã tạo chủ sở hữu "${un}".`);
}
console.log(`Mật khẩu tạm: ${pw}`);
console.log('Đăng nhập rồi đổi mật khẩu ngay.');
await end();
