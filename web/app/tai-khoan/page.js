import { redirect } from 'next/navigation';
import { phien } from '../../lib/phien.mjs';
import TaiKhoan from './bang';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Tài khoản đăng nhập – Phần mềm hỗ trợ khai thuế nhà thầu' };

export default async function Page() {
  const s = await phien();
  if (!s) redirect('/dang-nhap');
  if (s.user.mustChange) redirect('/doi-mat-khau');
  if (s.role !== 'admin') redirect('/');
  return (
    <>
      <header className="top"><div className="in">
        <div><h1 style={{ fontSize: 24, margin: 0 }}>Tài khoản đăng nhập</h1><span style={{ opacity: .85, fontSize: 14 }}>Tạo tài khoản, đặt lại mật khẩu, khóa tài khoản</span></div>
        <a className="btn" href="/" style={{ background: '#fff', color: 'var(--g)', border: 0, textDecoration: 'none', display: 'inline-grid', placeItems: 'center' }}>← Về phần mềm</a>
      </div></header>
      <TaiKhoan />
    </>
  );
}
