import { redirect } from 'next/navigation';
import { phien } from '../../lib/phien.mjs';
import FormDangNhap from './form';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Đăng nhập – Phần mềm hỗ trợ khai thuế nhà thầu' };

export default async function Page() {
  const s = await phien();
  if (s && !s.user.mustChange) redirect('/');
  return <div className="hero"><FormDangNhap /></div>;
}
