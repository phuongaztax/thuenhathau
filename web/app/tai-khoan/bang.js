'use client';
import { useEffect, useRef, useState } from 'react';
import { post as rawPost } from '../khung';

const RL = { admin: 'Quản trị', staff: 'Nhân viên', kh: 'Khách hàng', none: 'Chưa cấp quyền' };
const when = d => d ? new Date(d).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—';
async function post(u, d) {
  const r = await rawPost(u, d); const j = await r.json().catch(() => ({}));
  if (r.status === 401) location.href = '/dang-nhap';
  if (!r.ok) throw new Error(j.message || 'Lỗi ' + r.status);
  return j;
}

export default function TaiKhoan() {
  const [U, setU] = useState([]), [q, setQ] = useState(''), [nm, setNm] = useState({ t: '', c: '' }), [lm, setLm] = useState({ t: '', c: '' });
  const [pw, setPw] = useState(null), [busy, setBusy] = useState(false), [copied, setCopied] = useState(false);
  const copyBtn = useRef(null);

  async function load() {
    const r = await fetch('/api/users', { credentials: 'same-origin' });
    if (r.status === 401) { location.href = '/dang-nhap'; return; }
    if (!r.ok) { setLm({ t: 'Chỉ quản trị viên được xem trang này', c: 'err' }); return; }
    setU(await r.json());
  }
  useEffect(() => { load(); }, []);
  useEffect(() => { if (pw) copyBtn.current?.focus(); }, [pw]);

  async function act(a, u) {
    setLm({ t: '', c: '' });
    try {
      if (a === 'name') { const v = prompt('Họ tên mới cho ' + u.username, u.name || ''); if (v == null) return; await post('/api/users/' + u.id, { name: v }); setLm({ t: 'Đã sửa tên', c: '' }); }
      if (a === 'reset') { if (!confirm('Đặt lại mật khẩu cho ' + u.username + '? Người này sẽ bị đăng xuất khỏi mọi thiết bị.')) return; const j = await post('/api/users/' + u.id, { resetPassword: true }); setPw({ who: u.username, pw: j.password }); setLm({ t: 'Đã đặt lại mật khẩu', c: '' }); }
      if (a === 'lock') { if (!confirm('Khóa tài khoản ' + u.username + '? Người này không đăng nhập được nữa (dữ liệu vẫn giữ nguyên).')) return; await post('/api/users/' + u.id, { active: false }); setLm({ t: 'Đã khóa ' + u.username, c: '' }); }
      if (a === 'unlock') { await post('/api/users/' + u.id, { active: true }); setLm({ t: 'Đã mở khóa ' + u.username, c: '' }); }
      await load();
    } catch (x) { setLm({ t: x.message, c: 'err' }); }
  }

  async function create(e) {
    e.preventDefault(); const f = e.currentTarget, username = f.nu.value.trim();
    if (!username) return setNm({ t: 'Nhập tên đăng nhập', c: 'err' });
    setBusy(true); setNm({ t: '', c: '' });
    try {
      const j = await post('/api/users', { username, name: f.nn.value.trim(), role: f.nr.value, password: f.np.value });
      setNm({ t: 'Đã tạo tài khoản ' + username, c: 'ok' });
      if (j.password) setPw({ who: username, pw: j.password });
      f.reset(); await load();
    } catch (x) { setNm({ t: x.message, c: 'err' }); }
    setBusy(false);
  }

  const s = q.trim().toLowerCase(), rows = U.filter(u => !s || (u.username + ' ' + u.name).toLowerCase().includes(s));
  return (
    <main>
      <section className="card">
        <h2 style={{ fontSize: 20 }}>Tạo tài khoản mới</h2>
        <form id="nf" className="grid" noValidate onSubmit={create}>
          <div><label htmlFor="nu">Tên đăng nhập</label><input id="nu" name="nu" autoComplete="off" placeholder="vd: lan.nguyen" required /></div>
          <div><label htmlFor="nn">Họ tên</label><input id="nn" name="nn" autoComplete="off" placeholder="vd: Nguyễn Thị Lan" /></div>
          <div><label htmlFor="nr">Vai trò</label><select id="nr" name="nr"><option value="staff">Nhân viên</option><option value="kh">Khách hàng</option><option value="admin">Quản trị</option></select></div>
          <div><label htmlFor="np">Mật khẩu ban đầu</label><input id="np" name="np" autoComplete="new-password" placeholder="Để trống: tự tạo" /></div>
          <div><button className="btn pri" style={{ margin: 0 }} id="nb" type="submit" disabled={busy}>Tạo tài khoản</button></div>
        </form>
        <p className={'msg ' + nm.c} role="status" aria-live="polite">{nm.t}</p>
        <p className="muted">Người dùng phải đổi mật khẩu ở lần đăng nhập đầu tiên. Giao khách hàng cho nhân viên / khách hàng: vào phần mềm → mục <b>Phân quyền</b>.</p>
      </section>
      <section className="card">
        <div style={{ display: 'flex', gap: 12, justifyContent: 'space-between', alignItems: 'end', flexWrap: 'wrap' }}>
          <h2 style={{ fontSize: 20, margin: 0 }}>Danh sách tài khoản</h2>
          <div style={{ width: 'min(320px,100%)' }}><label htmlFor="q" style={{ marginTop: 0 }}>Tìm</label><input id="q" value={q} onChange={e => setQ(e.target.value)} placeholder="Tên hoặc tên đăng nhập" /></div>
        </div>
        <div className="scroll" style={{ marginTop: 12 }}><table className="stack" id="t">
          <thead><tr><th>Họ tên</th><th>Tên đăng nhập</th><th>Vai trò</th><th>Trạng thái</th><th>Đăng nhập gần nhất</th><th>Thao tác</th></tr></thead>
          <tbody>{rows.length ? rows.map(u => (
            <tr key={u.id}>
              <td data-l="Họ tên"><b>{u.name || '—'}</b>{u.isOwner && <> <span className="chip ok">chủ sở hữu</span></>}</td>
              <td data-l="Đăng nhập">{u.username}</td>
              <td data-l="Vai trò">{RL[u.role] || u.role}{(u.role === 'staff' || u.role === 'kh') && <> <span className="muted">({u.cos.length} KH)</span></>}</td>
              <td data-l="Trạng thái">{u.active ? (u.mustChange ? <span className="chip">chờ đổi mật khẩu</span> : <span className="chip ok">đang dùng</span>) : <span className="chip off">đã khóa</span>}</td>
              <td data-l="Gần nhất">{when(u.lastLogin)}</td>
              <td data-l="Thao tác"><div className="acts">
                <button className="btn" type="button" onClick={() => act('name', u)}>Sửa tên</button>
                {!u.isOwner && <>
                  <button className="btn" type="button" onClick={() => act('reset', u)}>Đặt lại mật khẩu</button>
                  <button className={'btn' + (u.active ? ' del' : '')} type="button" onClick={() => act(u.active ? 'lock' : 'unlock', u)}>{u.active ? 'Khóa' : 'Mở khóa'}</button>
                </>}
              </div></td>
            </tr>)) : <tr><td colSpan={6} className="muted">Không có tài khoản.</td></tr>}</tbody>
        </table></div>
        <p className={'msg ' + lm.c} role="status" aria-live="polite">{lm.t}</p>
      </section>
      {pw && <div style={{ position: 'fixed', inset: 0, background: 'rgba(4,20,60,.55)', display: 'grid', placeItems: 'center', padding: 16, zIndex: 10 }}>
        <div className="panel" role="dialog" aria-modal="true" aria-labelledby="dt">
          <h2 id="dt" style={{ fontSize: 20 }}>Mật khẩu tạm</h2>
          <p className="muted">Tài khoản: {pw.who}</p>
          <p><span className="pw">{pw.pw}</span></p>
          <p className="muted">Mật khẩu chỉ hiện một lần. Gửi riêng cho người dùng; họ sẽ phải đổi ở lần đăng nhập đầu tiên.</p>
          <div className="acts">
            <button className="btn" type="button" ref={copyBtn} onClick={async () => { try { await navigator.clipboard.writeText(pw.pw); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch { } }}>{copied ? 'Đã sao chép' : 'Sao chép'}</button>
            <button className="btn" type="button" onClick={() => setPw(null)}>Đóng</button>
          </div>
        </div>
      </div>}
    </main>
  );
}
