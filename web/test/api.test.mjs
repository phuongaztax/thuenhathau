// Kiểm thử API bản Next.js (gói goi-cpanel/server.js): đăng nhập, đổi mật khẩu, phân quyền dữ liệu.
// Chạy được với PostgreSQL hoặc MySQL/MariaDB: TEST_DATABASE_URL=postgresql://.../x_test hoặc mysql://.../x_test
// Cần chạy trước: npm run build && npm run dong-goi
// Chạy trên CSDL THỬ riêng (tên phải kết thúc bằng _test) – bảng bị xóa sạch trước khi chạy.
//   TEST_DATABASE_URL=postgresql://...:5436/thuenhathau_test node --test test/
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const URL_ = process.env.TEST_DATABASE_URL;
if (!URL_ || !/_test(\?|$)/.test(new URL(URL_).pathname + (new URL(URL_).search ? '?' : ''))) {
  console.error('Cần TEST_DATABASE_URL trỏ tới CSDL có tên kết thúc bằng _test'); process.exit(1);
}
const PORT = 8096, BASE = `http://127.0.0.1:${PORT}`;
const HERE = path.dirname(fileURLToPath(import.meta.url));
let srv, db;

const jar = () => ({ c: '' });
async function call(j, method, p, body, hdr = {}) {
  const r = await fetch(BASE + p, {
    method, redirect: 'manual',
    headers: { ...(j?.c ? { Cookie: j.c } : {}), ...(body !== undefined ? { 'Content-Type': 'application/json', 'X-TNT': '1' } : {}), ...hdr },
    body: body !== undefined ? JSON.stringify(body) : undefined
  });
  const sc = r.headers.get('set-cookie'); if (sc && j) j.c = sc.split(';')[0];
  let data = null; try { data = await r.json(); } catch { }
  return { status: r.status, data, loc: r.headers.get('location') };
}
const dbop = (j, op, p, data) => call(j, 'POST', '/api/db', { op, path: p, data });

async function login(username, password) { const j = jar(); const r = await call(j, 'POST', '/api/login', { username, password }); assert.equal(r.status, 200, JSON.stringify(r.data)); return j; }
async function firstLogin(username, temp, nw) { const j = await login(username, temp); const r = await call(j, 'POST', '/api/doi-mat-khau', { old: temp, password: nw }); assert.equal(r.status, 200, JSON.stringify(r.data)); return j; }

before(async () => {
  process.env.DATABASE_URL = URL_;
  const D = await import('../lib/db.mjs');
  db = { query: (s, v) => D.q(s, v), end: D.end };
  for (const t of ['sessions', 'users', 'docs', 'doc_history', 'login_log']) await db.query('DROP TABLE IF EXISTS ' + t);
  await D.migrate();
  srv = spawn(process.execPath, [path.join(HERE, '..', 'goi-cpanel', 'server.js')], { env: { ...process.env, DATABASE_URL: URL_, PORT: String(PORT), HOSTNAME: '127.0.0.1', NODE_ENV: 'production' }, stdio: ['ignore', 'pipe', 'inherit'] });
  await new Promise((ok, no) => { srv.stdout.on('data', d => /Ready|http:/.test(d) && ok()); srv.on('exit', c => no(new Error('server exit ' + c))); });
  const { hashPassword } = await import('../lib/auth.mjs');
  await db.query(`INSERT INTO users(id,username,name,password_hash,is_owner,must_change) VALUES('u_owner0001','chu','Chủ',$1,true,true)`, [await hashPassword('Tam12345')]);
});
after(async () => { srv?.kill(); await db?.end(); });

let OWN, staffPw, khPw, STAFF_ID, KH_ID;

test('chưa đăng nhập: chuyển về trang đăng nhập, API trả 401', async () => {
  const r = await call(null, 'GET', '/'); assert.equal(r.status, 302); assert.equal(r.loc, '/dang-nhap');
  assert.equal((await dbop(null, 'list', 'companies')).status, 401);
});

test('sai mật khẩu bị từ chối; thiếu tiêu đề chống giả mạo bị chặn', async () => {
  assert.equal((await call(jar(), 'POST', '/api/login', { username: 'chu', password: 'sai12345' })).status, 401);
  assert.equal((await call(jar(), 'POST', '/api/login', { username: 'khongco', password: 'sai12345' })).status, 401);
  const r = await fetch(BASE + '/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{"username":"chu","password":"Tam12345"}' });
  assert.equal(r.status, 403);
});

test('lần đầu phải đổi mật khẩu; mật khẩu yếu bị từ chối', async () => {
  const j = await login('chu', 'Tam12345');
  assert.equal((await call(j, 'GET', '/')).loc, '/doi-mat-khau');
  assert.equal((await dbop(j, 'list', 'companies')).status, 403);
  assert.equal((await call(j, 'POST', '/api/doi-mat-khau', { old: 'Tam12345', password: 'abc' })).status, 400);
  assert.equal((await call(j, 'POST', '/api/doi-mat-khau', { old: 'sai', password: 'Moi123456' })).status, 400);
  assert.equal((await call(j, 'POST', '/api/doi-mat-khau', { old: 'Tam12345', password: 'Moi123456' })).status, 200);
  assert.equal((await call(j, 'GET', '/')).status, 200);
  OWN = j;
  const me = await call(OWN, 'GET', '/api/me'); assert.equal(me.data.role, 'admin'); assert.equal(me.data.isOwner, true);
});

test('trang ứng dụng được chèn lớp nối trước script ứng dụng', async () => {
  const r = await fetch(BASE + '/', { headers: { Cookie: OWN.c } }); const h = await r.text();
  const i = h.indexOf('/shim.js'), k = h.indexOf('meta-fct-multi-v1');
  assert.ok(i > 0 && k > i);
  assert.match(r.headers.get('content-security-policy'), /frame-ancestors 'none'/);
});

test('quản trị tạo tài khoản nhân viên và khách hàng', async () => {
  let r = await call(OWN, 'POST', '/api/users', { username: 'nv.a', name: 'Nhân viên A', role: 'staff' });
  assert.equal(r.status, 200); staffPw = r.data.password; STAFF_ID = r.data.id; assert.ok(staffPw);
  r = await call(OWN, 'POST', '/api/users', { username: 'kh.b', name: 'Khách B', role: 'kh' });
  khPw = r.data.password; KH_ID = r.data.id;
  assert.equal((await call(OWN, 'POST', '/api/users', { username: 'NV.A', role: 'staff' })).status, 400, 'trùng tên đăng nhập (không phân biệt hoa thường)');
  assert.equal((await call(OWN, 'POST', '/api/users', { username: 'x y', role: 'staff' })).status, 400);
});

test('quản trị ghi dữ liệu; lịch sử giữ bản cũ', async () => {
  for (const id of ['c1', 'c2']) {
    assert.equal((await dbop(OWN, 'set', 'companies/' + id, { id, name: 'DN ' + id, upd: 1 })).status, 200);
    assert.equal((await dbop(OWN, 'set', `companies/${id}/rows/2026-10`, { rows: [{ id: 'r1', amount: 100 }] })).status, 200);
  }
  await dbop(OWN, 'set', 'companies/c1', { id: 'c1', name: 'DN c1 sửa', upd: 2 });
  const h = await db.query(`SELECT data FROM doc_history WHERE path='companies/c1'`);
  assert.equal(h.rows[0].data.name, 'DN c1');
  const l = await dbop(OWN, 'list', 'companies'); assert.deepEqual(l.data.docs.map(d => d.id), ['c1', 'c2']);
  assert.equal((await dbop(OWN, 'set', 'companies/../x', {})).status, 400);
  assert.equal((await dbop(OWN, 'set', 'khac/x', {})).status, 400);
});

test('danh sách thành viên luôn có chủ sở hữu; không gỡ được chủ sở hữu', async () => {
  const l = await dbop(OWN, 'list', 'members');
  assert.ok(l.data.docs.some(d => d.id === 'u_owner0001' && d.data.role === 'admin'));
  assert.equal((await dbop(OWN, 'delete', 'members/u_owner0001')).status, 403);
});

test('nhân viên chỉ thấy và sửa khách hàng được giao', async () => {
  await dbop(OWN, 'set', 'members/' + STAFF_ID, { role: 'staff', cos: ['c1'] });
  const S = await firstLogin('nv.a', staffPw, 'NhanVien123');
  assert.deepEqual((await dbop(S, 'list', 'companies')).data.docs.map(d => d.id), ['c1']);
  assert.equal((await dbop(S, 'get', 'companies/c2')).status, 403);
  assert.equal((await dbop(S, 'list', 'companies/c2/rows')).data.docs.length, 0);
  assert.equal((await dbop(S, 'set', 'companies/c2/rows/2026-11', { rows: [] })).status, 403);
  assert.equal((await dbop(S, 'set', 'companies/c2', { id: 'c2' })).status, 403);
  assert.equal((await dbop(S, 'set', 'companies/c1/rows/2026-11', { rows: [{ id: 'r2' }] })).status, 200);
  assert.equal((await dbop(S, 'delete', 'companies/c1')).status, 403, 'nhân viên không xóa doanh nghiệp');
  assert.equal((await dbop(S, 'set', 'deleted/c1', { at: 1 })).status, 403);
  assert.equal((await dbop(S, 'set', 'members/' + STAFF_ID, { role: 'admin' })).status, 403, 'không tự nâng quyền');
  assert.equal((await call(S, 'GET', '/api/users')).status, 403);
  // tạo doanh nghiệp mới → tự được giao
  assert.equal((await dbop(S, 'set', 'companies/c3', { id: 'c3', name: 'Mới' })).status, 200);
  assert.deepEqual((await dbop(OWN, 'get', 'members/' + STAFF_ID)).data.data.cos, ['c1', 'c3']);
  // bản chụp: chỉ của khách hàng được giao
  assert.equal((await dbop(S, 'set', 'snaps/s1/rows/2026-10', { rows: [] })).status, 200);
  assert.equal((await dbop(S, 'set', 'snaps/s1', { co: 'c1', at: 1 })).status, 200);
  assert.equal((await dbop(S, 'set', 'snaps/s2', { co: 'c2', at: 1 })).status, 403);
  await dbop(OWN, 'set', 'snaps/s9', { co: 'c2', at: 1 });
  assert.deepEqual((await dbop(S, 'list', 'snaps')).data.docs.map(d => d.id), ['s1']);
  assert.equal((await dbop(S, 'delete', 'snaps/s9')).status, 403);
  globalThis.S = S;
});

test('báo cáo khách hàng: nhân viên chỉ cập nhật phần của mình, giữ phần khác', async () => {
  await dbop(OWN, 'set', 'members/' + KH_ID, { role: 'kh', cos: ['c1', 'c2'] });
  await dbop(OWN, 'set', 'reports/' + KH_ID, { upd: 1, cos: [{ id: 'c1', v: 'cu' }, { id: 'c2', v: 'admin' }] });
  assert.equal((await dbop(globalThis.S, 'set', 'reports/' + KH_ID, { upd: 2, cos: [{ id: 'c1', v: 'moi' }] })).status, 200);
  const r = (await dbop(OWN, 'get', 'reports/' + KH_ID)).data.data;
  assert.deepEqual(r.cos, [{ id: 'c1', v: 'moi' }, { id: 'c2', v: 'admin' }]);
});

test('khách hàng chỉ đọc báo cáo của mình', async () => {
  const K = await firstLogin('kh.b', khPw, 'KhachHang123');
  assert.equal((await dbop(K, 'list', 'companies')).status, 403);
  assert.equal((await dbop(K, 'get', 'companies/c1')).status, 403);
  assert.equal((await dbop(K, 'list', 'members')).status, 403);
  assert.equal((await dbop(K, 'get', 'reports/' + KH_ID)).status, 200);
  assert.equal((await dbop(K, 'get', 'reports/' + STAFF_ID)).status, 403);
  assert.equal((await dbop(K, 'set', 'reports/' + KH_ID, { cos: [] })).status, 403);
  assert.equal((await dbop(K, 'set', 'companies/c9', { id: 'c9' })).status, 403);
  assert.equal((await dbop(K, 'set', 'requests/' + KH_ID, { at: 1 })).status, 200);
});

test('văn bản luật (refs): quản trị và nhân viên đọc/ghi, khách hàng không', async () => {
  assert.equal((await dbop(OWN, 'set', 'refs/v1', { loai: 'Công văn', so: '13194/TCS2-QLDN2', ten: 'Meta' })).status, 200);
  const S = globalThis.S;
  assert.deepEqual((await dbop(S, 'list', 'refs')).data.docs.map(d => d.id), ['v1']);
  assert.equal((await dbop(S, 'set', 'refs/v2', { loai: 'Ghi chú', ten: 'Đã hỏi CQT' })).status, 200);
  assert.equal((await dbop(S, 'set', 'refs/v1', { loai: 'Công văn', ten: 'Meta', del: 1 })).status, 200);
  const h = await db.query(`SELECT data FROM doc_history WHERE path='refs/v1'`);
  assert.equal(h.rows[0].data.so, '13194/TCS2-QLDN2', 'bản cũ được lưu lịch sử');
  const K = await login('kh.b', 'KhachHang123');
  assert.equal((await dbop(K, 'list', 'refs')).status, 403);
  assert.equal((await dbop(K, 'get', 'refs/v1')).status, 403);
  assert.equal((await dbop(K, 'set', 'refs/v3', { ten: 'x' })).status, 403);
  assert.equal((await dbop(S, 'set', 'refs/v1/rows/x', {})).status, 400);
});

test('tệp văn bản (reffiles): quản trị và nhân viên đọc/ghi, khách hàng không', async () => {
  const S = globalThis.S, K = await login('kh.b', 'KhachHang123');
  assert.equal((await dbop(S, 'set', 'reffiles/f1-0', { fid: 'f1', i: 0, n: 1, data: 'QUJD' })).status, 200);
  assert.equal((await dbop(OWN, 'get', 'reffiles/f1-0')).data.data.data, 'QUJD');
  assert.equal((await dbop(K, 'get', 'reffiles/f1-0')).status, 403);
  assert.equal((await dbop(K, 'set', 'reffiles/f2-0', { data: 'x' })).status, 403);
  assert.equal((await dbop(S, 'delete', 'reffiles/f1-0')).status, 200);
});

test('khóa kỳ: nhân viên không sửa biên lai kỳ khóa, không tự mở khóa, không đổi cách tính', async () => {
  const S = globalThis.S, cfg = { ky: 'thang', v: 10, t: 5, base: 'net', vm: 'gop' };
  const R10 = [{ id: 'a', date: '2026-10-05', amount: 100 }, { id: 'b', date: '2026-10-09', amount: 50 }];
  assert.equal((await dbop(OWN, 'set', 'companies/c3', { id: 'c3', name: 'Mới', cfg, lock: { '2026-10': { st: 'khoa', okBy: 'u_owner0001' } } })).status, 200);
  assert.equal((await dbop(OWN, 'set', 'companies/c3/rows/2026-10', { rows: R10 })).status, 200);
  const chg = R10.map(r => r.id === 'a' ? { ...r, amount: 999 } : r);
  assert.equal((await dbop(S, 'set', 'companies/c3/rows/2026-10', { rows: chg })).status, 409, 'sửa biên lai kỳ khóa');
  assert.equal((await dbop(S, 'set', 'companies/c3/rows/2026-10', { rows: [R10[0]] })).status, 409, 'bớt biên lai kỳ khóa');
  assert.equal((await dbop(S, 'set', 'companies/c3/rows/2026-10', { rows: [...R10, { id: 'c', date: '2026-10-20', amount: 1 }] })).status, 409, 'thêm biên lai vào kỳ khóa');
  assert.equal((await dbop(S, 'set', 'companies/c3/rows/2026-10', { rows: [...R10].reverse() })).status, 200, 'không đổi nội dung thì được');
  assert.equal((await dbop(S, 'delete', 'companies/c3/rows/2026-10')).status, 409);
  assert.equal((await dbop(S, 'set', 'companies/c3/rows/2026-11', { rows: [{ id: 'd', date: '2026-11-02', amount: 7 }] })).status, 200, 'kỳ chưa khóa vẫn sửa được');
  // nhân viên gửi bản cũ (không có khóa), đổi thuế suất, tự khóa kỳ 11 → máy chủ giữ khóa cũ, bỏ khóa tự đặt, giữ cách tính
  assert.equal((await dbop(S, 'set', 'companies/c3', { id: 'c3', name: 'Mới 2', cfg: { ...cfg, v: 8 }, lock: { '2026-11': { st: 'khoa' }, '2026-09': { st: 'cho' } } })).status, 200);
  let m = (await dbop(OWN, 'get', 'companies/c3')).data.data;
  assert.equal(m.name, 'Mới 2'); assert.equal(m.cfg.v, 10);
  assert.deepEqual(Object.keys(m.lock).sort(), ['2026-09', '2026-10']); assert.equal(m.lock['2026-10'].st, 'khoa'); assert.equal(m.lock['2026-09'].st, 'cho');
  // quản trị mở khóa → nhân viên sửa được
  assert.equal((await dbop(OWN, 'set', 'companies/c3', { ...m, lock: {} })).status, 200);
  assert.equal((await dbop(S, 'set', 'companies/c3/rows/2026-10', { rows: chg })).status, 200);
});

test('khóa tài khoản: đăng xuất ngay, không đăng nhập lại được', async () => {
  assert.equal((await call(OWN, 'POST', '/api/users/' + STAFF_ID, { active: false })).status, 200);
  assert.equal((await dbop(globalThis.S, 'list', 'companies')).status, 401);
  assert.equal((await call(jar(), 'POST', '/api/login', { username: 'nv.a', password: 'NhanVien123' })).status, 401);
  assert.equal((await call(OWN, 'POST', '/api/users/u_owner0001', { active: false })).status, 400);
});

test('đặt lại mật khẩu: mật khẩu cũ hết hiệu lực', async () => {
  const r = await call(OWN, 'POST', '/api/users/' + KH_ID, { resetPassword: true });
  assert.ok(r.data.password);
  assert.equal((await call(jar(), 'POST', '/api/login', { username: 'kh.b', password: 'KhachHang123' })).status, 401);
  await login('kh.b', r.data.password);
});

test('chặn dò mật khẩu sau 5 lần sai', async () => {
  for (let i = 0; i < 5; i++) await call(jar(), 'POST', '/api/login', { username: 'chu', password: 'sai' + i + 'xxxxx' });
  assert.equal((await call(jar(), 'POST', '/api/login', { username: 'chu', password: 'Moi123456' })).status, 429);
});

test('đăng xuất hủy phiên', async () => {
  const j = await login('kh.b', (await call(OWN, 'POST', '/api/users/' + KH_ID, { resetPassword: true })).data.password);
  const old = { c: j.c };
  await call(j, 'POST', '/api/logout', {});
  assert.equal((await call(old, 'GET', '/api/me')).status, 401, 'cookie cũ không dùng lại được');
});
