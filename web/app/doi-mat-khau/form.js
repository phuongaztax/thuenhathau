'use client';
import { useState } from 'react';
import { Brand, post } from '../khung';

export default function FormDoiMatKhau({ must, who, username }) {
  const [msg, setMsg] = useState({ t: '', c: '' }), [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    const f = e.currentTarget, old = f.o.value, password = f.n1.value;
    if (password !== f.n2.value) return setMsg({ t: 'Hai lần nhập mật khẩu mới không khớp', c: 'err' });
    setBusy(true); setMsg({ t: 'Đang lưu…', c: '' });
    try {
      const r = await post('/api/doi-mat-khau', { old, password });
      const j = await r.json().catch(() => ({}));
      if (r.ok) { setMsg({ t: 'Đã đổi mật khẩu. Các phiên đăng nhập khác đã bị đăng xuất.', c: 'ok' }); setTimeout(() => location.href = '/', 1200); return; }
      setMsg({ t: j.message || 'Không đổi được mật khẩu', c: 'err' });
    } catch { setMsg({ t: 'Không kết nối được máy chủ', c: 'err' }); }
    setBusy(false);
  }
  async function out(e) { e.preventDefault(); await post('/api/logout', {}); location.href = '/dang-nhap'; }
  return (
    <form className="panel" id="f" noValidate onSubmit={submit}>
      <Brand title="Đổi mật khẩu" sub={must ? undefined : who} />
      {must && <p className="muted" id="note">Đây là lần đăng nhập đầu tiên hoặc mật khẩu vừa được đặt lại. Hãy đặt mật khẩu riêng của bạn.</p>}
      <input type="text" name="username" autoComplete="username" hidden readOnly value={username} />
      <label htmlFor="o">Mật khẩu hiện tại</label>
      <input id="o" name="o" type="password" autoComplete="current-password" required />
      <label htmlFor="n1">Mật khẩu mới</label>
      <input id="n1" name="n1" type="password" autoComplete="new-password" required aria-describedby="rule" />
      <p className="muted" id="rule" style={{ margin: '6px 0 0' }}>Ít nhất 8 ký tự, có cả chữ và số.</p>
      <label htmlFor="n2">Nhập lại mật khẩu mới</label>
      <input id="n2" name="n2" type="password" autoComplete="new-password" required />
      <button className="btn pri" id="b" type="submit" disabled={busy}>Lưu mật khẩu mới</button>
      <p className={'msg ' + msg.c} id="m" role="status" aria-live="polite">{msg.t}</p>
      <p className="muted">{!must && <><a href="/">Quay lại phần mềm</a> · </>}<a href="#" onClick={out}>Đăng xuất</a></p>
    </form>
  );
}
