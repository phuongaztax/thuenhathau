// API và trang ứng dụng cho Next.js (route handler): cùng quy tắc với server/src/app.mjs.
import fs from 'node:fs';
import path from 'node:path';
import { q, migrate } from './db.mjs';
import * as A from './auth.mjs';
import { getDoc, listDocs, setDoc, deleteDoc, ctxOf, DbError } from './store.mjs';

export const CK = 'tnt_sid';
const COOKIE_SECURE = process.env.COOKIE_SECURE === 'true';
// Sau 1 lớp proxy (Apache/Passenger của cPanel, nginx): lấy địa chỉ CUỐI trong X-Forwarded-For (do proxy thêm vào, khách không giả được)
const TRUST_PROXY = process.env.TRUST_PROXY === 'true';

const BASE_HDR = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'same-origin', 'X-Frame-Options': 'DENY' };
import { CSP } from './csp.mjs';

const send = (code, body, type = 'application/json; charset=utf-8', extra = {}) =>
  new Response(typeof body === 'string' ? body : JSON.stringify(body), { status: code, headers: { 'Content-Type': type, ...BASE_HDR, 'Content-Security-Policy': CSP, ...extra } });
const json = (code, obj, extra) => send(code, obj, undefined, extra);
export const redirect = to => new Response(null, { status: 302, headers: { Location: to, 'Cache-Control': 'no-store' } });

export const ipOf = h => {
  if (!TRUST_PROXY) return '';
  const xs = String(h.get('x-forwarded-for') || '').split(',').map(s => s.trim()).filter(Boolean);
  return xs[xs.length - 1] || h.get('x-real-ip') || '';
};
export const tokenOf = cookieHeader => {
  for (const p of String(cookieHeader || '').split(';')) {
    const i = p.indexOf('='); if (i > 0 && p.slice(0, i).trim() === CK) return decodeURIComponent(p.slice(i + 1).trim());
  }
  return null;
};
const setCookie = (token, maxAge) => `${CK}=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${COOKIE_SECURE ? '; Secure' : ''}`;

export async function userOf(token) { await migrate(); return token ? A.getSession(token) : null; }
export async function roleOf(user) { return (await ctxOf(user)).role; }

async function readBody(req, limit) {
  const n = +req.headers.get('content-length') || 0;
  if (n > limit) throw new DbError('too_large', 'Dữ liệu gửi lên quá lớn');
  const t = await req.text();
  if (Buffer.byteLength(t) > limit) throw new DbError('too_large', 'Dữ liệu gửi lên quá lớn');
  try { return t ? JSON.parse(t) : {}; } catch { throw new DbError('bad_json'); }
}

// ---------- trang ứng dụng: file HTML một file + thông tin người dùng + lớp nối ----------
const APP_HTML = () => process.env.APP_HTML || [path.join(process.cwd(), 'data', 'app.html'), path.join(process.cwd(), '..', 'phan-mem-ho-tro-khai-thue-nha-thau.html')].find(f => fs.existsSync(f));
let htmlCache = { f: '', mtime: 0, head: '', tail: '' };
export function appHtml(user) {
  const f = APP_HTML(); if (!f) throw new Error('Không tìm thấy file ứng dụng (data/app.html)');
  const st = fs.statSync(f);
  if (f !== htmlCache.f || st.mtimeMs !== htmlCache.mtime) {
    const s = fs.readFileSync(f, 'utf8'); const i = s.indexOf('<head>');
    if (i < 0) throw new Error('Không tìm thấy <head> trong file ứng dụng');
    htmlCache = { f, mtime: st.mtimeMs, head: s.slice(0, i + 6), tail: s.slice(i + 6) };
  }
  const info = JSON.stringify({ id: user.id, username: user.username, name: user.name, isOwner: user.isOwner }).replace(/</g, '\\u003c');
  return htmlCache.head + `\n<script>window.__TNT=${info};</script><script src="/shim.js"></script>` + htmlCache.tail;
}
export async function appPage(req) {
  const user = await userOf(tokenOf(req.headers.get('cookie')));
  if (!user) return redirect('/dang-nhap');
  if (user.mustChange) return redirect('/doi-mat-khau');
  return send(200, appHtml(user), 'text/html; charset=utf-8');
}

const RL = ['admin', 'staff', 'kh'];
const cleanUser = s => String(s || '').trim();
const okUsername = s => /^[A-Za-z0-9._@\-]{3,60}$/.test(s);

export async function api(req) {
  try { return await route(req); }
  catch (e) {
    if (e instanceof DbError) return json(400, { error: e.code, message: e.message });
    console.error(new Date().toISOString(), req.method, req.url, e);
    return json(500, { error: 'server', message: 'Lỗi máy chủ' });
  }
}

async function route(req) {
  const url = new URL(req.url);
  const p = url.pathname;
  const ip = ipOf(req.headers);

  if (p === '/api/health') {
    try { await migrate(); await q('SELECT 1'); return json(200, { ok: true }); } catch { return json(503, { ok: false }); }
  }
  await migrate();
  const token = tokenOf(req.headers.get('cookie'));
  const user = token ? await A.getSession(token) : null;

  // ---------- chỉ nhận JSON + tiêu đề riêng (chống giả mạo yêu cầu từ trang khác) ----------
  if (req.method !== 'POST' && req.method !== 'GET') return json(405, { error: 'method' });
  if (req.method === 'POST' && (req.headers.get('x-tnt') !== '1' || !String(req.headers.get('content-type') || '').startsWith('application/json')))
    return json(403, { error: 'csrf' });

  if (p === '/api/login' && req.method === 'POST') {
    const b = await readBody(req, 10e3);
    const un = cleanUser(b.username), pw = String(b.password || '');
    if (A.locked(un, ip)) return json(429, { error: 'locked', message: 'Sai quá nhiều lần. Thử lại sau 15 phút.' });
    const { rows } = await q(`SELECT id, password_hash, active FROM users WHERE lower(username)=lower($1)`, [un]);
    const u = rows[0];
    const ok = u ? await A.verifyPassword(pw, u.password_hash) : (await A.hashPassword(pw), false);
    await q(`INSERT INTO login_log(username,ok,ip) VALUES($1,$2,$3)`, [un.slice(0, 80), !!(ok && u.active), ip]);
    if (!ok || !u.active) {
      A.noteFail(un, ip);
      return json(401, { error: 'bad_login', message: u && ok && !u.active ? 'Tài khoản đã bị khóa. Liên hệ quản trị viên.' : 'Sai tên đăng nhập hoặc mật khẩu' });
    }
    A.clearFails(un);
    await q(`UPDATE users SET last_login=now() WHERE id=$1`, [u.id]);
    await q(`DELETE FROM sessions WHERE expires_at < now()`);
    const t = await A.createSession(u.id, ip, req.headers.get('user-agent'));
    return json(200, { ok: true }, { 'Set-Cookie': setCookie(t, 7 * 24 * 3600) });
  }

  if (p === '/api/logout' && req.method === 'POST') {
    if (token) await A.dropSession(token);
    return json(200, { ok: true }, { 'Set-Cookie': setCookie('', 0) });
  }

  if (!user) return json(401, { error: 'unauthenticated', message: 'Phiên đăng nhập đã hết. Vui lòng đăng nhập lại.' });

  if (p === '/api/doi-mat-khau' && req.method === 'POST') {
    const b = await readBody(req, 10e3);
    const { rows } = await q(`SELECT password_hash FROM users WHERE id=$1`, [user.id]);
    if (!(await A.verifyPassword(String(b.old || ''), rows[0].password_hash))) return json(400, { error: 'bad_old', message: 'Mật khẩu hiện tại không đúng' });
    const w = A.weakPassword(b.password); if (w) return json(400, { error: 'weak', message: w });
    if (b.password === b.old) return json(400, { error: 'same', message: 'Mật khẩu mới phải khác mật khẩu cũ' });
    await q(`UPDATE users SET password_hash=$2, must_change=false WHERE id=$1`, [user.id, await A.hashPassword(b.password)]);
    await A.dropUserSessions(user.id, user.tokenHash);
    return json(200, { ok: true });
  }

  if (user.mustChange) return json(403, { error: 'must_change', message: 'Cần đổi mật khẩu trước khi dùng' });

  if (p === '/api/me') {
    const c = await ctxOf(user);
    return json(200, { id: user.id, username: user.username, name: user.name, isOwner: user.isOwner, role: c.role });
  }

  if (p === '/api/db' && req.method === 'POST') {
    const b = await readBody(req, 12 * 1024 * 1024);
    try {
      if (b.op === 'get') return json(200, await getDoc(user, b.path));
      if (b.op === 'list') return json(200, { docs: await listDocs(user, b.path) });
      if (b.op === 'set') { await setDoc(user, b.path, b.data); return json(200, { ok: true }); }
      if (b.op === 'delete') { await deleteDoc(user, b.path); return json(200, { ok: true }); }
      return json(400, { error: 'bad_op' });
    } catch (e) {
      if (e instanceof DbError) return json(e.code === 'permission_denied' || e.code === 'owner_locked' ? 403 : e.code === 'locked' ? 409 : 400, { error: e.code, message: e.message });
      throw e;
    }
  }

  if (p === '/api/profiles' && req.method === 'POST') {
    const b = await readBody(req, 100e3);
    const ids = (Array.isArray(b.ids) ? b.ids : []).slice(0, 500).map(String);
    if (!ids.length) return json(200, {});
    const { rows } = await q(`SELECT id, name, username FROM users WHERE id = ANY($1)`, [ids]);
    return json(200, Object.fromEntries(rows.map(r => [r.id, { id: r.id, name: r.name || r.username }])));
  }

  // ---------- quản lý tài khoản (chỉ quản trị) ----------
  if (p.startsWith('/api/users')) {
    const ctx = await ctxOf(user);
    if (ctx.role !== 'admin') return json(403, { error: 'permission_denied', message: 'Chỉ quản trị viên' });
    if (p === '/api/users' && req.method === 'GET') {
      const s = String(url.searchParams.get('q') || '').toLowerCase();
      const { rows } = await q(`SELECT u.id, u.username, u.name, u.is_owner, u.active, u.must_change, u.created_at, u.last_login, d.data AS member
        FROM users u LEFT JOIN docs d ON d.path = CONCAT('members/', u.id) ORDER BY u.created_at`);
      return json(200, rows.filter(r => !s || (r.username + ' ' + r.name).toLowerCase().includes(s)).map(r => ({
        id: r.id, username: r.username, name: r.name, isOwner: r.is_owner, active: r.active, mustChange: r.must_change,
        createdAt: r.created_at, lastLogin: r.last_login, role: r.is_owner ? 'admin' : (r.member?.role || 'none'), cos: r.member?.cos || []
      })));
    }
    if (p === '/api/users' && req.method === 'POST') {
      const b = await readBody(req, 10e3);
      const un = cleanUser(b.username), name = String(b.name || '').trim().slice(0, 120);
      if (!okUsername(un)) return json(400, { error: 'bad_username', message: 'Tên đăng nhập 3–60 ký tự: chữ không dấu, số, dấu chấm, gạch, @' });
      if (!RL.includes(b.role)) return json(400, { error: 'bad_role', message: 'Chọn vai trò' });
      let pw = String(b.password || ''), gen = false;
      if (!pw) { pw = A.randomPassword(); gen = true; }
      const w = A.weakPassword(pw); if (w) return json(400, { error: 'weak', message: w });
      const id = A.newId();
      try {
        await q(`INSERT INTO users(id,username,name,password_hash,must_change) VALUES($1,$2,$3,$4,true)`, [id, un, name, await A.hashPassword(pw)]);
      } catch (e) {
        if (e.code === '23505') return json(400, { error: 'exists', message: 'Tên đăng nhập đã tồn tại' });
        throw e;
      }
      await setDoc(user, 'members/' + id, { role: b.role, cos: [], upd: Date.now(), by: user.id });
      return json(200, { ok: true, id, password: gen ? pw : undefined });
    }
    const m = p.match(/^\/api\/users\/(u_[A-Za-z0-9_\-]{6,40})$/);
    if (m && req.method === 'POST') {
      const id = m[1], b = await readBody(req, 10e3);
      const { rows } = await q(`SELECT id, is_owner FROM users WHERE id=$1`, [id]);
      if (!rows[0]) return json(404, { error: 'not_found' });
      if (rows[0].is_owner && b.active === false) return json(400, { error: 'owner_locked', message: 'Không khóa được tài khoản chủ sở hữu' });
      if (rows[0].is_owner && !user.isOwner && b.resetPassword) return json(403, { error: 'owner_locked', message: 'Chỉ chủ sở hữu tự đổi mật khẩu của mình' });
      if (typeof b.name === 'string') await q(`UPDATE users SET name=$2 WHERE id=$1`, [id, b.name.trim().slice(0, 120)]);
      if (typeof b.active === 'boolean') { await q(`UPDATE users SET active=$2 WHERE id=$1`, [id, b.active]); if (!b.active) await A.dropUserSessions(id); }
      let pw;
      if (b.resetPassword) {
        pw = A.randomPassword();
        await q(`UPDATE users SET password_hash=$2, must_change=true WHERE id=$1`, [id, await A.hashPassword(pw)]);
        await A.dropUserSessions(id);
      }
      return json(200, { ok: true, password: pw });
    }
  }

  return json(404, { error: 'not_found' });
}
