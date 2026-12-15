// Bản Next.js (goi-cpanel/server.js), chỉ PostgreSQL. Kiểm thử đầu-cuối trên Edge headless: đăng nhập → ứng dụng → số thuế khớp bản Claude → đăng xuất → nhân viên / khách hàng.
// Chạy trên CSDL THỬ (tên kết thúc _test; bị xóa sạch). Cần file sao lưu dữ liệu và kết quả gốc của bản Claude:
//   TEST_DATABASE_URL=... node test/e2e.mjs <file-sao-luu.json> <out_regress_new.txt>
import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from '../node_modules/pg/lib/index.js';

const URL_ = process.env.TEST_DATABASE_URL;
if (!URL_ || !/_test$/.test(new URL(URL_).pathname)) { console.error('Cần TEST_DATABASE_URL tới CSDL tên kết thúc _test'); process.exit(1); }
const [BAK, BASELINE] = process.argv.slice(2);
const HERE = path.dirname(fileURLToPath(import.meta.url));
const PORT = 8097, BASE = `http://127.0.0.1:${PORT}`;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const R = {}; const fail = []; const ok = (k, cond, info) => { R[k] = cond ? 'ĐẠT' : 'LỖI ' + (info ?? ''); if (!cond) fail.push(k); };

// ---- chuẩn bị CSDL thử ----
const db = new pg.Client({ connectionString: URL_ }); await db.connect();
await db.query('DROP TABLE IF EXISTS sessions, users, docs, doc_history, login_log CASCADE');
process.env.DATABASE_URL = URL_;
const { migrate } = await import('../lib/db.mjs');
const { hashPassword } = await import('../lib/auth.mjs');
await migrate();
execFileSync(process.execPath, [path.join(HERE, '..', '..', 'server', 'scripts', 'nhap-du-lieu.mjs'), BAK], { env: process.env, stdio: 'inherit' });
const H = await hashPassword('Thu123456');
await db.query(`INSERT INTO users(id,username,name,password_hash,is_owner) VALUES('u_owner0001','chu','Chủ sở hữu',$1,true),('u_staff0001','nv','Nhân viên A',$1,false),('u_khach0001','kh','Khách B',$1,false)`, [H]);
await db.query(`INSERT INTO docs(path,parent,id,data) VALUES('members/u_staff0001','members','u_staff0001','{"role":"staff","cos":["t0k1h5oj"]}'),('members/u_khach0001','members','u_khach0001','{"role":"kh","cos":["103bwjk8"]}')`);
const coSnap = async () => JSON.stringify((await db.query(`SELECT path,data FROM docs WHERE path LIKE 'companies/%' ORDER BY path`)).rows);
const before = await coSnap();

// ---- máy chủ + trình duyệt ----
const srv = spawn(process.execPath, [path.join(HERE, '..', 'goi-cpanel', 'server.js')], { env: { ...process.env, PORT: String(PORT), HOSTNAME: '127.0.0.1', NODE_ENV: 'production' }, stdio: ['ignore', 'pipe', 'inherit'] });
await new Promise(r => srv.stdout.on('data', d => /Ready|http:/.test(d) && r()));
const edge = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'tnt-e2e-'));
const dport = 9300 + Math.floor(Math.random() * 500);
const br = spawn(edge, ['--headless=new', '--disable-gpu', `--remote-debugging-port=${dport}`, `--user-data-dir=${prof}`, 'about:blank'], { stdio: 'ignore' });
let wsu; for (let i = 0; i < 50 && !wsu; i++) { try { wsu = (await (await fetch(`http://127.0.0.1:${dport}/json`)).json()).find(x => x.type === 'page')?.webSocketDebuggerUrl; } catch { } await sleep(200); }
const sock = new WebSocket(wsu); let mid = 0; const pend = {}; const errors = [];
const send = (method, params = {}) => new Promise(r => { const i = ++mid; pend[i] = r; sock.send(JSON.stringify({ id: i, method, params })); });
sock.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pend[m.id]) pend[m.id](m.result || { error: m.error }); if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails?.exception?.description || m.params.exceptionDetails?.text); };
await new Promise(r => sock.onopen = r);
await send('Runtime.enable'); await send('Page.enable');
const ev = async (expr) => { const r = await send('Runtime.evaluate', { expression: `(async()=>{${expr}})()`, awaitPromise: true, returnByValue: true }); return r?.result?.value; };
const go = async url => { await send('Page.navigate', { url }); await sleep(1500); };
const until = async (expr, ms = 30000) => { const end = Date.now() + ms; while (Date.now() < end) { if (await ev(`try{return !!(${expr})}catch(e){return false}`)) return true; await sleep(500); } return false; };
const login = async (u) => {
  await go(BASE + '/dang-nhap');
  await ev(`document.getElementById('u').value=${JSON.stringify(u)};document.getElementById('p').value='Thu123456';document.getElementById('f').requestSubmit();`);
  return until(`location.pathname==='/' && document.getElementById('tntBar')`);
};
const logout = async () => { await ev(`[...document.querySelectorAll('#tntBar button')].find(b=>b.textContent==='Đăng xuất').click()`); return until(`location.pathname==='/dang-nhap'`); };

try {
  // trang đăng nhập + sai mật khẩu
  await go(BASE + '/');
  ok('chuaDangNhap_veTrangDangNhap', await until(`location.pathname==='/dang-nhap'`));
  await ev(`document.getElementById('u').value='chu';document.getElementById('p').value='sai-mat-khau1';document.getElementById('f').requestSubmit();`);
  ok('saiMatKhau_baoLoi', await until(`/Sai tên đăng nhập/.test(document.getElementById('m').textContent)`));

  // quản trị
  ok('quanTri_dangNhap', await login('chu'));
  ok('quanTri_taiXongDuLieu', await until(`/Đã lưu lên mây/.test(document.getElementById('cloud').textContent) && document.querySelectorAll('#coSel option').length===2`, 40000),
    await ev(`return document.getElementById('cloud')?.textContent`));
  ok('quanTri_vaoManChonCongTy', await ev(`return document.body.classList.contains('pick') && /Chọn công ty/.test(document.querySelector('#ds h2').innerText)`));
  await ev(`document.querySelector('#coList [data-open]:not([data-k])').click()`);
  ok('quanTri_moCongTy_vaoKhuLamViec', await until(`!document.body.classList.contains('pick') && location.hash==='#tong-quan'`, 5000));
  const data = await ev(`const W=ms=>new Promise(r=>setTimeout(r,ms));const txt=s=>(document.querySelector(s)?.innerText||'').replace(/\\s+/g,' ');const out={};
    for(const o of [...document.querySelector('#coSel').options]){const s=document.querySelector('#coSel');s.value=o.value;s.dispatchEvent(new Event('change'));await W(500);out[o.value]={sum:(()=>{const t=document.querySelector('#sum').cloneNode(true);t.querySelectorAll('select,.stx').forEach(x=>x.remove());return t.innerText.replace(/\\s+/g,' ')})(),kpi:txt('#kpis'),rows:document.querySelectorAll('#rows tbody tr').length}}return out`);
  const base = JSON.parse(fs.readFileSync(BASELINE, 'utf8').replace(/^RESULT /, '')).data;
  for (const id of Object.keys(base)) ok('soThueKhopBanClaude_' + id, JSON.stringify(data?.[id]) === JSON.stringify(base[id]), JSON.stringify(data?.[id])?.slice(0, 300));
  ok('trangThaiCu_hienDaNopToKhai', await ev(`return [...document.querySelectorAll('#sum .stx input[data-f=tk]')].every(i=>i.checked) && [...document.querySelectorAll('#sum .stx input[data-f=nt]')].every(i=>!i.checked)`));
  ok('quanTri_vaiTro', await ev(`return document.body.dataset.role`) === 'admin');
  ok('quanTri_coNutTaiKhoan', await until(`[...document.querySelectorAll('#tntBar button')].some(b=>b.textContent==='Tài khoản')`, 5000));
  await sleep(4000);
  ok('moAppKhongDoiDuLieu', (await coSnap()) === before);
  const sn = (await db.query(`SELECT count(*)::int n FROM docs WHERE parent='snaps'`)).rows[0].n;
  ok('banChupTuDongTrenMayChu', sn === 2, sn);
  // trang quản lý tài khoản
  await go(BASE + '/tai-khoan');
  ok('trangTaiKhoan_lietKe3', await until(`document.querySelectorAll('#t tbody tr').length===3`, 8000));
  await go(BASE + '/');
  await until(`document.getElementById('tntBar')`);
  ok('quanTri_dangXuat', await logout());
  ok('dangXuat_khongVaoLaiDuoc', (await (async () => { await go(BASE + '/'); return ev(`return location.pathname`); })()) === '/dang-nhap');

  // nhân viên
  ok('nhanVien_dangNhap', await login('nv'));
  ok('nhanVien_vaoManChonCongTy_khongCoNutXoa', await until(`document.body.classList.contains('pick') && document.querySelectorAll('#coList [data-open]:not([data-k])').length===1 && ![...document.querySelectorAll('#coList [data-delco]')].some(b=>b.getClientRects().length)`, 40000));
  await ev(`document.querySelector('#coList [data-open]:not([data-k])').click()`);
  ok('nhanVien_chiThay1KH', await until(`document.querySelectorAll('#coSel option').length===1 && document.querySelector('#coSel').value==='t0k1h5oj' && /Đã lưu lên mây/.test(document.getElementById('cloud').textContent)`, 40000),
    await ev(`return [...document.querySelectorAll('#coSel option')].map(o=>o.value).join(',')+' | '+document.getElementById('cloud').textContent`));
  ok('nhanVien_mayKhongConDuLieuNguoiTruoc', await ev(`return !(localStorage.getItem('meta-fct-multi-v1')||'').includes('103bwjk8')`));
  ok('nhanVien_khongCoNutTaiKhoan', await ev(`return ![...document.querySelectorAll('#tntBar button')].some(b=>b.textContent==='Tài khoản')`));
  ok('nhanVien_APIchan_KHkhac', await ev(`const r=await fetch('/api/db',{method:'POST',headers:{'Content-Type':'application/json','X-TNT':'1'},body:JSON.stringify({op:'get',path:'companies/103bwjk8'})});return r.status`) === 403);
  ok('nhanVien_khongVaoTrangTaiKhoan', (await (async () => { await go(BASE + '/tai-khoan'); return ev(`return location.pathname`); })()) === '/');
  await until(`document.getElementById('tntBar')`);
  ok('nhanVien_dangXuat', await logout());

  // khách hàng
  ok('khachHang_dangNhap', await login('kh'));
  await sleep(3000);
  const role = await ev(`return document.body.dataset.role`);
  ok('khachHang_khongPhaiQuanTri', role === 'kh' || role === 'none', role);
  ok('khachHang_APIchanDanhSachDN', await ev(`const r=await fetch('/api/db',{method:'POST',headers:{'Content-Type':'application/json','X-TNT':'1'},body:JSON.stringify({op:'list',path:'companies'})});return r.status`) === 403);
  ok('khachHang_mayKhongCoDuLieuDN', await ev(`const s=localStorage.getItem('meta-fct-multi-v1')||'';return !s.includes('t0k1h5oj')&&!s.includes('103bwjk8')`));

  // quay lại quản trị: dữ liệu trên máy được trả lại
  await logout();
  await login('chu');
  ok('quanTri_quayLai_thay2KH', await until(`document.querySelectorAll('#coSel option').length===2`, 30000));
  ok('khongLoiJS', errors.length === 0, errors.join(' | ').slice(0, 500));
} finally {
  console.log('RESULT ' + JSON.stringify(R, null, 1));
  sock.close(); br.kill(); srv.kill(); await db.end();
  try { fs.rmSync(prof, { recursive: true, force: true }); } catch { }
  console.log(fail.length ? `\n${fail.length} mục LỖI` : '\nTẤT CẢ ĐẠT');
  process.exit(fail.length ? 1 : 0);
}
