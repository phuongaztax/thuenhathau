// Khung chung cho trang đăng nhập / đổi mật khẩu
export function Brand({ title, sub }) {
  return (
    <div className="brand">
      <img className="logo-img" src="/logo.png" alt="FCT · ketoan.net.vn" width="161" height="80" />
      <div><h1 style={{ fontSize: 22, margin: 0 }}>{title}</h1><small>{sub || 'Phần mềm hỗ trợ khai thuế nhà thầu'}</small></div>
    </div>
  );
}
export const post = (u, d) => fetch(u, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'X-TNT': '1' }, body: JSON.stringify(d) });
