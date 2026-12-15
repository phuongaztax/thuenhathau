'use client';
import { useEffect, useState } from 'react';
import { Brand, post } from '../khung';

export default function FormDangNhap() {
  const [msg, setMsg] = useState({ t: '', c: '' }), [busy, setBusy] = useState(false), [show, setShow] = useState(false);
  useEffect(() => { try { sessionStorage.removeItem('tnt-co-picked'); } catch { } }, []);
  async function submit(e) {
    e.preventDefault();
    const f = e.currentTarget, username = f.username.value.trim(), password = f.password.value;
    if (!username || !password) return setMsg({ t: 'Nhập tên đăng nhập và mật khẩu', c: 'err' });
    setBusy(true); setMsg({ t: 'Đang kiểm tra…', c: '' });
    try {
      const r = await post('/api/login', { username, password });
      const j = await r.json().catch(() => ({}));
      if (r.ok) { setMsg({ t: 'Đăng nhập thành công…', c: 'ok' }); location.href = '/'; return; }
      setMsg({ t: j.message || 'Không đăng nhập được', c: 'err' }); f.password.value = ''; f.password.focus();
    } catch { setMsg({ t: 'Không kết nối được máy chủ', c: 'err' }); }
    setBusy(false);
  }
  return (
    <form className="panel" id="f" autoComplete="on" noValidate onSubmit={submit}>
      <Brand title="Đăng nhập" />
      <label htmlFor="u">Tên đăng nhập</label>
      <input id="u" name="username" autoComplete="username" required autoFocus />
      <label htmlFor="p">Mật khẩu</label>
      <input id="p" name="password" type={show ? 'text' : 'password'} autoComplete="current-password" required />
      <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontWeight: 400, marginTop: 10 }}>
        <input type="checkbox" checked={show} onChange={e => setShow(e.target.checked)} style={{ width: 'auto', minHeight: 0 }} /> Hiện mật khẩu
      </label>
      <button className="btn pri" id="b" type="submit" disabled={busy}>Đăng nhập</button>
      <p className={'msg ' + msg.c} id="m" role="status" aria-live="polite">{msg.t}</p>
      <p className="muted">Chưa có tài khoản hoặc quên mật khẩu: liên hệ quản trị viên để được cấp hoặc đặt lại.</p>
    </form>
  );
}
