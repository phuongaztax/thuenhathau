import { redirect } from 'next/navigation';
import { phien } from '../../lib/phien.mjs';
import FormDoiMatKhau from './form';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Đổi mật khẩu – Phần mềm hỗ trợ khai thuế nhà thầu' };

export default async function Page() {
  const s = await phien();
  if (!s) redirect('/dang-nhap');
  const u = s.user;
  return <div className="hero"><FormDoiMatKhau must={!!u.mustChange} who={(u.name || u.username) + ' (' + u.username + ')'} username={u.username} /></div>;
}
