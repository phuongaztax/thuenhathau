// Đọc phiên đăng nhập trong trang Next (server component)
import { cookies } from 'next/headers';
import { CK, userOf, roleOf } from './api.mjs';
export async function phien() {
  const t = (await cookies()).get(CK)?.value;
  const user = await userOf(t ? decodeURIComponent(t) : null);
  return user ? { user, role: await roleOf(user) } : null;
}
