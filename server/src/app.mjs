// Máy chủ web: đăng nhập + API kho dữ liệu + phục vụ ứng dụng HTML một file
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { q, migrate } from './db.mjs';
import * as A from './auth.mjs';
import { getDoc, listDocs, setDoc, deleteDoc, ctxOf, DbError } from './store.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PUB = path.join(HERE, '..', 'public');
const APP_HTML = process.env.APP_HTML || path.join(HERE, '..', '..', 'phan-mem-ho-tro-khai-thue-nha-thau.html');
const PORT = +process.env.PORT || 8095;
const HOST = process.env.HOST || '127.0.0.1';
const COOKIE_SECURE = process.env.COOKIE_SECURE === 'true';
const TRUST_PROXY = process.env.TRUST_PROXY === 'true';
const CK = 'tnt_sid';

const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com",
  "worker-src 'self' blob: https://cdnjs.cloudflare.com",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  "img-src 'self' data: blob:",
  "connect-src 'self' https://cdnjs.cloudflare.com",
  "frame-ancestors 'none'", "base-uri 'none'", "form-action 'self'", "object-src 'none'"
].join('; ');

function send(res, code, body, type = 'application/json; charset=utf-8', extra = {}) {
  const buf = Buffer.isBuffer(body) ? body : Buffer.from(typeof body === 'string' ? body : JSON.stringify(body));
  res.writeHead(code, {
    'Content-Type': type, 'Content-Length': buf.length, 'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'same-origin', 'X-Frame-Options': 'DENY',
    'Content-Security-Policy': CSP, ...extra
  });
  res.end(buf);
}
const json = (res, code, obj, extra) => send(res, code, obj, undefined, extra);
const redirect = (res, to) => { res.writeHead(302, { Location: to, 'Cache-Control': 'no-store' }); res.end(); };

const ipOf = req => (TRUST_PROXY && String(req.headers['x-forwarded-for'] || '').split(',')[0].trim()) || req.socket.remoteAddress || '';
const cookieOf = req => {
  for (const p of String(req.headers.cookie || '').split(';')) {
    const i = p.indexOf('='); if (i > 0 && p.slice(0, i).trim() === CK) return decodeURIComponent(p.slice(i + 1).trim());
  }
  return null;
};
const setCookie = (token, maxAge) =>
  `${CK}=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${COOKIE_SECURE ? '; Secure' : ''}`;

function readBody(req, limit) {
  return new Promise((ok, no) => {
    let n = 0; const chunks = [];
    req.on('data', c => { n += c.length; if (n > limit) { no(new DbError('too_large', 'Dữ liệu gửi lên quá lớn')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => { try { ok(n ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {}); } catch { no(new DbError('bad_json')); } });
    req.on('error', no);
  });
}

// ---------- trang ứng dụng: chèn thông tin người dùng + lớp nối kho dữ liệu ----------
let htmlCache = { mtime: 0, head: '', tail: '' };
function appHtml(user) {
  const st = fs.statSync(APP_HTML);
  if (st.mtimeMs !== htmlCache.mtime) {
    const s = fs.readFileSync(APP_HTML, 'utf8'); const i = s.indexOf('<head>');
    if (i < 0) throw new Error('Không tìm thấy <head> trong file ứng dụng');
    htmlCache = { mtime: st.mtimeMs, head: s.slice(0, i + 6), tail: s.slice(i + 6) };
  }
  const info = JSON.stringify({ id: user.id, username: user.username, name: user.name, isOwner: user.isOwner }).replace(/</g, '\\u003c');
  return htmlCache.head + `\n<script>window.__TNT=${info};</script><script src="/shim.js"></script>` + htmlCache.tail;
}

const PAGES = { '/dang-nhap': 'dang-nhap.html', '/doi-mat-khau': 'doi-mat-khau.html', '/tai-khoan': 'tai-khoan.html' };
const STATIC = { '/shim.js': ['shim.js', 'text/javascript; charset=utf-8'], '/chung.css': ['chung.css', 'text/css; charset=utf-8'], '/favicon.svg': ['favicon.svg', 'image/svg+xml'], '/favicon.png': ['favicon.png', 'image/png'], '/logo.png': ['logo.png', 'image/png'] };
const pub = f => fs.readFileSync(path.join(PUB, f));

const RL = ['admin', 'staff', 'kh'];
const cleanUser = s => String(s || '').trim();
const okUsername = s => /^[A-Za-z0-9._@\-]{3,60}$/.test(s);

async function handle(req, res) {
  const url = new URL(req.url, 'http://x');
  const p = url.pathname;
  const ip = ipOf(req);

  if (p === '/api/health') {
    try { await q('SELECT 1'); return json(res, 200, { ok: true }); } catch { return json(res, 503, { ok: false }); }
  }
  if (STATIC[p]) return send(res, 200, pub(STATIC[p][0]), STATIC[p][1], { 'Cache-Control': 'no-cache' });

  const token = cookieOf(req);
  const user = token ? await A.getSession(token) : null;

  // ---------- trang ----------
  if (req.method === 'GET' && !p.startsWith('/api/')) {
    if (p === '/dang-nhap') return user && !user.mustChange ? redirect(res, '/') : send(res, 200, pub(PAGES[p]), 'text/html; charset=utf-8');
    if (!user) return redirect(res, '/dang-nhap');
    if (user.mustChange && p !== '/doi-mat-khau') return redirect(res, '/doi-mat-khau');
    if (p === '/doi-mat-khau') return send(res, 200, pub(PAGES[p]), 'text/html; charset=utf-8');
    if (p === '/tai-khoan') {
      if ((await ctxOf(user)).role !== 'admin') return redirect(res, '/');
      return send(res, 200, pub(PAGES[p]), 'text/html; charset=utf-8');
    }
    if (p === '/' || p === '/index.html') return send(res, 200, appHtml(user), 'text/html; charset=utf-8');
    return send(res, 404, 'Không tìm thấy trang', 'text/plain; charset=utf-8');
  }

  // ---------- API: chỉ nhận JSON + tiêu đề riêng (chống giả mạo yêu cầu từ trang khác) ----------
  if (req.method !== 'POST' && req.method !== 'GET') return json(res, 405, { error: 'method' });
  if (req.method === 'POST' && (req.headers['x-tnt'] !== '1' || !String(req.headers['content-type'] || '').startsWith('application/json')))
    return json(res, 403, { error: 'csrf' });

  if (p === '/api/login' && req.method === 'POST') {
    const b = await readBody(req, 10e3);
    const un = cleanUser(b.username), pw = String(b.password || '');
    if (A.locked(un, ip)) return json(res, 429, { error: 'locked', message: 'Sai quá nhiều lần. Thử lại sau 15 phút.' });
    const { rows } = await q(`SELECT id, password_hash, active FROM users WHERE lower(username)=lower($1)`, [un]);
    const u = rows[0];
    const ok = u ? await A.verifyPassword(pw, u.password_hash) : (await A.hashPassword(pw), false);
    await q(`INSERT INTO login_log(username,ok,ip) VALUES($1,$2,$3)`, [un.slice(0, 80), !!(ok && u.active), ip]);
    if (!ok || !u.active) {
      A.noteFail(un, ip);
      return json(res, 401, { error: 'bad_login', message: u && ok && !u.active ? 'Tài khoản đã bị khóa. Liên hệ quản trị viên.' : 'Sai tên đăng nhập hoặc mật khẩu' });
    }
    A.clearFails(un);
    await q(`UPDATE users SET last_login=now() WHERE id=$1`, [u.id]);
    await q(`DELETE FROM sessions WHERE expires_at < now()`);
    const t = await A.createSession(u.id, ip, req.headers['user-agent']);
    return json(res, 200, { ok: true }, { 'Set-Cookie': setCookie(t, 7 * 24 * 3600) });
  }

  if (p === '/api/logout' && req.method === 'POST') {
    if (token) await A.dropSession(token);
    return json(res, 200, { ok: true }, { 'Set-Cookie': setCookie('', 0) });
  }

  if (!user) return json(res, 401, { error: 'unauthenticated', message: 'Phiên đăng nhập đã hết. Vui lòng đăng nhập lại.' });

  if (p === '/api/doi-mat-khau' && req.method === 'POST') {
    const b = await readBody(req, 10e3);
    const { rows } = await q(`SELECT password_hash FROM users WHERE id=$1`, [user.id]);
    if (!(await A.verifyPassword(String(b.old || ''), rows[0].password_hash))) return json(res, 400, { error: 'bad_old', message: 'Mật khẩu hiện tại không đúng' });
    const w = A.weakPassword(b.password); if (w) return json(res, 400, { error: 'weak', message: w });
    if (b.password === b.old) return json(res, 400, { error: 'same', message: 'Mật khẩu mới phải khác mật khẩu cũ' });
    await q(`UPDATE users SET password_hash=$2, must_change=false WHERE id=$1`, [user.id, await A.hashPassword(b.password)]);
    await A.dropUserSessions(user.id, user.tokenHash);
    return json(res, 200, { ok: true });
  }

  if (user.mustChange) return json(res, 403, { error: 'must_change', message: 'Cần đổi mật khẩu trước khi dùng' });

  if (p === '/api/me') {
    const c = await ctxOf(user);
    return json(res, 200, { id: user.id, username: user.username, name: user.name, isOwner: user.isOwner, role: c.role });
  }

  if (p === '/api/db' && req.method === 'POST') {
    const b = await readBody(req, 12 * 1024 * 1024);
    try {
      if (b.op === 'get') return json(res, 200, await getDoc(user, b.path));
      if (b.op === 'list') return json(res, 200, { docs: await listDocs(user, b.path) });
      if (b.op === 'set') { await setDoc(user, b.path, b.data); return json(res, 200, { ok: true }); }
      if (b.op === 'delete') { await deleteDoc(user, b.path); return json(res, 200, { ok: true }); }
      return json(res, 400, { error: 'bad_op' });
    } catch (e) {
      if (e instanceof DbError) return json(res, e.code === 'permission_denied' || e.code === 'owner_locked' ? 403 : e.code === 'locked' ? 409 : 400, { error: e.code, message: e.message });
      throw e;
    }
  }

  if (p === '/api/profiles' && req.method === 'POST') {
    const b = await readBody(req, 100e3);
    const ids = (Array.isArray(b.ids) ? b.ids : []).slice(0, 500).map(String);
    const { rows } = await q(`SELECT id, name, username FROM users WHERE id = ANY($1)`, [ids]);
    return json(res, 200, Object.fromEntries(rows.map(r => [r.id, { id: r.id, name: r.name || r.username }])));
  }

  // ---------- quản lý tài khoản (chỉ quản trị) ----------
  if (p.startsWith('/api/users')) {
    const ctx = await ctxOf(user);
    if (ctx.role !== 'admin') return json(res, 403, { error: 'permission_denied', message: 'Chỉ quản trị viên' });
    if (p === '/api/users' && req.method === 'GET') {
      const s = String(url.searchParams.get('q') || '').toLowerCase();
      const { rows } = await q(`SELECT u.id, u.username, u.name, u.is_owner, u.active, u.must_change, u.created_at, u.last_login, d.data AS member
        FROM users u LEFT JOIN docs d ON d.path = 'members/' || u.id ORDER BY u.created_at`);
      return json(res, 200, rows.filter(r => !s || (r.username + ' ' + r.name).toLowerCase().includes(s)).map(r => ({
        id: r.id, username: r.username, name: r.name, isOwner: r.is_owner, active: r.active, mustChange: r.must_change,
        createdAt: r.created_at, lastLogin: r.last_login, role: r.is_owner ? 'admin' : (r.member?.role || 'none'), cos: r.member?.cos || []
      })));
    }
    if (p === '/api/users' && req.method === 'POST') {
      const b = await readBody(req, 10e3);
      const un = cleanUser(b.username), name = String(b.name || '').trim().slice(0, 120);
      if (!okUsername(un)) return json(res, 400, { error: 'bad_username', message: 'Tên đăng nhập 3–60 ký tự: chữ không dấu, số, dấu chấm, gạch, @' });
      if (!RL.includes(b.role)) return json(res, 400, { error: 'bad_role', message: 'Chọn vai trò' });
      let pw = String(b.password || ''), gen = false;
      if (!pw) { pw = A.randomPassword(); gen = true; }
      const w = A.weakPassword(pw); if (w) return json(res, 400, { error: 'weak', message: w });
      const id = A.newId();
      try {
        await q(`INSERT INTO users(id,username,name,password_hash,must_change) VALUES($1,$2,$3,$4,true)`, [id, un, name, await A.hashPassword(pw)]);
      } catch (e) {
        if (e.code === '23505') return json(res, 400, { error: 'exists', message: 'Tên đăng nhập đã tồn tại' });
        throw e;
      }
      await setDoc(user, 'members/' + id, { role: b.role, cos: [], upd: Date.now(), by: user.id });
      return json(res, 200, { ok: true, id, password: gen ? pw : undefined });
    }
    const m = p.match(/^\/api\/users\/(u_[A-Za-z0-9_\-]{6,40})$/);
    if (m && req.method === 'POST') {
      const id = m[1], b = await readBody(req, 10e3);
      const { rows } = await q(`SELECT id, is_owner FROM users WHERE id=$1`, [id]);
      if (!rows[0]) return json(res, 404, { error: 'not_found' });
      if (rows[0].is_owner && b.active === false) return json(res, 400, { error: 'owner_locked', message: 'Không khóa được tài khoản chủ sở hữu' });
      if (rows[0].is_owner && !user.isOwner && b.resetPassword) return json(res, 403, { error: 'owner_locked', message: 'Chỉ chủ sở hữu tự đổi mật khẩu của mình' });
      if (typeof b.name === 'string') await q(`UPDATE users SET name=$2 WHERE id=$1`, [id, b.name.trim().slice(0, 120)]);
      if (typeof b.active === 'boolean') { await q(`UPDATE users SET active=$2 WHERE id=$1`, [id, b.active]); if (!b.active) await A.dropUserSessions(id); }
      let pw;
      if (b.resetPassword) {
        pw = A.randomPassword();
        await q(`UPDATE users SET password_hash=$2, must_change=true WHERE id=$1`, [id, await A.hashPassword(pw)]);
        await A.dropUserSessions(id);
      }
      return json(res, 200, { ok: true, password: pw });
    }
  }

  return json(res, 404, { error: 'not_found' });
}

await migrate();
http.createServer((req, res) => {
  handle(req, res).catch(e => {
    if (e instanceof DbError) return json(res, 400, { error: e.code, message: e.message });
    console.error(new Date().toISOString(), req.method, req.url, e);
    if (!res.headersSent) json(res, 500, { error: 'server', message: 'Lỗi máy chủ' });
  });
}).listen(PORT, HOST, () => console.log(`Phần mềm thuế nhà thầu: http://${HOST === '0.0.0.0' ? 'localhost' : HOST}:${PORT}`));
