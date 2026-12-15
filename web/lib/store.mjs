// Kho tài liệu + phân quyền thật ở máy chủ.
// Cùng đường dẫn với kho dữ liệu của bản Claude để ứng dụng HTML chạy không phải sửa:
//   companies/{id}, companies/{id}/rows/{yyyy-mm}, deleted/{id}, members/{userId},
//   reports/{userId}, requests/{userId}, snaps/{sid}, snaps/{sid}/rows/{yyyy-mm},
//   refs/{id} (Văn bản luật: mục chung, quản trị + nhân viên đọc/ghi; xóa trong app là xóa mềm),
//   reffiles/{fid}-{i} (tệp lưu kèm văn bản, chia phần; cùng quyền với refs)
// Kỳ đã khóa (companies/{id}.lock[k].st === 'khoa'): chỉ quản trị khóa / mở khóa; nhân viên không sửa được
// biên lai thuộc kỳ đó và không đổi cách tính thuế khi còn kỳ khóa.
import { q, tx } from './db.mjs';

export class DbError extends Error {
  constructor(code, msg) { super(msg || code); this.code = code; }
}
const deny = m => new DbError('permission_denied', m || 'Không có quyền');

const TOPS = new Set(['companies', 'deleted', 'members', 'reports', 'requests', 'snaps', 'refs', 'reffiles']);
const SEG = /^[A-Za-z0-9_.\-]{1,100}$/;
const MAX_DOC = 5 * 1024 * 1024;

function parse(path, wantDoc) {
  const seg = String(path || '').split('/');
  if (!seg.every(s => SEG.test(s) && s !== '.' && s !== '..')) throw new DbError('invalid_path');
  if (!TOPS.has(seg[0]) || seg.length > 4) throw new DbError('invalid_path');
  if (wantDoc ? seg.length % 2 : !(seg.length % 2)) throw new DbError('invalid_path');
  if (seg.length > 2 && seg[2] !== 'rows') throw new DbError('invalid_path');
  if (seg.length > 2 && !['companies', 'snaps'].includes(seg[0])) throw new DbError('invalid_path');
  return seg;
}
const parentOf = seg => seg.slice(0, -1).join('/');

// Vai trò của người đang đăng nhập (đọc lại mỗi yêu cầu: đổi quyền có hiệu lực ngay)
export async function ctxOf(user) {
  if (user.isOwner) return { id: user.id, role: 'admin', cos: new Set(), owner: true };
  const { rows } = await q(`SELECT data FROM docs WHERE path=$1`, ['members/' + user.id]);
  const m = rows[0]?.data || {};
  const role = ['admin', 'staff', 'kh'].includes(m.role) ? m.role : 'none';
  return { id: user.id, role, cos: new Set(Array.isArray(m.cos) ? m.cos : []) };
}

async function owners() {
  const { rows } = await q(`SELECT id FROM users WHERE is_owner AND active`);
  return rows.map(r => r.id);
}

async function snapMeta(c, sid) {
  const { rows } = await c.query(`SELECT data FROM docs WHERE path=$1`, ['snaps/' + sid]);
  return rows[0]?.data || null;
}

async function canRead(ctx, seg, data, c) {
  if (ctx.role === 'admin') return true;
  const [top, id] = seg;
  if (top === 'requests' || top === 'reports') return id === ctx.id;
  if (ctx.role !== 'staff') return false;
  if (top === 'companies') return ctx.cos.has(id);
  if (top === 'deleted' || top === 'members' || top === 'refs' || top === 'reffiles') return true;
  if (top === 'snaps') {
    const meta = seg.length === 2 ? data : await snapMeta(c, id);
    return !!meta && ctx.cos.has(meta.co);
  }
  return false;
}

// ---------- khóa kỳ (áp cho nhân viên; quản trị được mở khóa) ----------
const CALC = ['base', 'vm', 'v', 't', 'ky', 'fx'];
const khoaOf = meta => Object.fromEntries(Object.entries((meta && meta.lock) || {}).filter(([, l]) => l && l.st === 'khoa'));
const rowKey = (r, ky) => !r || !r.date ? '' : ky === 'thang' ? String(r.date).slice(0, 7) : String(r.date);
const canon = rs => JSON.stringify([...rs].sort((a, b) => String(a.id).localeCompare(String(b.id))));
const lockDeny = () => new DbError('locked', 'Kỳ đã khóa: cần quản trị mở khóa trước khi sửa');
async function staffLockCheck(c, seg, data) {
  const meta = (await c.query(`SELECT data FROM docs WHERE path=$1`, ['companies/' + seg[1]])).rows[0]?.data;
  const old = khoaOf(meta), keys = Object.keys(old);
  if (seg.length === 2) {
    // nhân viên không tự khóa / mở khóa: giữ nguyên các kỳ khóa đang có, bỏ khóa mới do nhân viên gửi;
    // khi còn kỳ khóa thì giữ nguyên cách tính thuế (bản nhân viên đang mở có thể cũ hơn quyết định của quản trị)
    const lock = Object.fromEntries(Object.entries((data && data.lock) || {}).filter(([, l]) => !(l && l.st === 'khoa')));
    const out = { ...data, lock: { ...lock, ...old } };
    if (keys.length) out.cfg = { ...(data.cfg || {}), ...Object.fromEntries(CALC.filter(k => k in (meta.cfg || {})).map(k => [k, meta.cfg[k]])) };
    return out;
  }
  if (!keys.length) return data;
  const ky = (meta.cfg || {}).ky, L = new Set(keys);
  const prev = (await c.query(`SELECT data FROM docs WHERE path=$1`, [seg.join('/')])).rows[0]?.data;
  const pick = d => ((d && Array.isArray(d.rows)) ? d.rows : []).filter(r => L.has(rowKey(r, ky)));
  if (canon(pick(prev)) !== canon(pick(data))) throw lockDeny();
  return data;
}

export async function getDoc(user, path) {
  const seg = parse(path, true), ctx = await ctxOf(user);
  const { rows } = await q(`SELECT data FROM docs WHERE path=$1`, [seg.join('/')]);
  let data = rows[0]?.data;
  if (data === undefined && seg[0] === 'members' && (await owners()).includes(seg[1])) data = { role: 'admin', owner: true };
  if (!(await canRead(ctx, seg, data, { query: q }))) throw deny();
  return { exists: data !== undefined, data: data ?? null };
}

export async function listDocs(user, path) {
  const seg = parse(path, false), ctx = await ctxOf(user);
  if (ctx.role !== 'admin') {
    if (seg[0] === 'requests') throw deny();
    if (ctx.role !== 'staff' && seg[0] !== 'reports') throw deny();
  }
  const { rows } = await q(`SELECT id, data FROM docs WHERE parent=$1 ORDER BY id`, [seg.join('/')]);
  if (seg[0] === 'members' && seg.length === 1)
    for (const oid of await owners()) if (!rows.some(r => r.id === oid)) rows.push({ id: oid, data: { role: 'admin', owner: true } });
  const out = [];
  for (const r of rows) if (await canRead(ctx, [...seg, r.id], r.data, { query: q })) out.push({ id: r.id, data: r.data });
  return out;
}

async function writeOne(c, user, p, data, op) {
  const seg = p.split('/');
  const { rows } = await c.query(`SELECT data FROM docs WHERE path=$1 FOR UPDATE`, [p]);
  const old = rows[0]?.data;
  if (op === 'delete') {
    if (old === undefined) return;
    await c.query(`INSERT INTO doc_history(path,data,op,by_user) VALUES($1,$2,'delete',$3)`, [p, old, user.id]);
    await c.query(`DELETE FROM docs WHERE path=$1`, [p]);
    return;
  }
  const js = JSON.stringify(data);
  if (old !== undefined) {
    if (JSON.stringify(old) === js) return;
    if (seg[0] !== 'snaps') await c.query(`INSERT INTO doc_history(path,data,op,by_user) VALUES($1,$2,'set',$3)`, [p, old, user.id]);
  }
  await c.query(`INSERT INTO docs(path,parent,id,data,updated_at,updated_by) VALUES($1,$2,$3,$4,now(),$5)
    ON CONFLICT(path) DO UPDATE SET data=EXCLUDED.data, updated_at=now(), updated_by=EXCLUDED.updated_by`,
    [p, parentOf(seg), seg[seg.length - 1], js, user.id]);
}

export async function setDoc(user, path, data) {
  const seg = parse(path, true), p = seg.join('/');
  if (data === null || typeof data !== 'object' || Array.isArray(data)) throw new DbError('invalid_data', 'Dữ liệu phải là đối tượng JSON');
  if (Buffer.byteLength(JSON.stringify(data)) > MAX_DOC) throw new DbError('too_large', 'Tài liệu quá lớn (tối đa 5 MB)');
  return tx(async c => {
    const ctx = await ctxOf(user);
    const [top, id] = seg;
    if (top === 'members' && (await owners()).includes(id)) throw new DbError('owner_locked', 'Không đổi quyền của chủ sở hữu');
    if (ctx.role === 'admin') return writeOne(c, user, p, data, 'set');
    if (top === 'requests' && id === ctx.id && seg.length === 2) return writeOne(c, user, p, { at: Date.now() }, 'set');
    if (ctx.role !== 'staff') throw deny();
    if (top === 'companies') {
      if (!ctx.cos.has(id)) {
        // nhân viên tạo doanh nghiệp mới → tự giao doanh nghiệp đó cho chính mình
        const ex = await c.query(`SELECT 1 FROM docs WHERE path=$1 OR parent=$2 OR path=$3 LIMIT 1`, ['companies/' + id, 'companies/' + id + '/rows', 'deleted/' + id]);
        if (seg.length !== 2 || ex.rowCount) throw deny();
        const mp = 'members/' + ctx.id;
        const m = (await c.query(`SELECT data FROM docs WHERE path=$1 FOR UPDATE`, [mp])).rows[0]?.data || { role: 'staff', cos: [] };
        await writeOne(c, user, mp, { ...m, cos: [...new Set([...(m.cos || []), id])] }, 'set');
      }
      return writeOne(c, user, p, await staffLockCheck(c, seg, data), 'set');
    }
    if (top === 'snaps') {
      if (seg.length === 2) {
        const old = await snapMeta(c, id);
        if (!ctx.cos.has(data.co) || (old && !ctx.cos.has(old.co))) throw deny();
      } else {
        const meta = await snapMeta(c, id);
        if (meta && !ctx.cos.has(meta.co)) throw deny();
      }
      return writeOne(c, user, p, data, 'set');
    }
    if (top === 'refs' || top === 'reffiles') return writeOne(c, user, p, data, 'set');
    if (top === 'reports' && seg.length === 2) {
      // nhân viên chỉ cập nhật phần doanh nghiệp mình phụ trách, giữ nguyên phần còn lại
      const old = (await c.query(`SELECT data FROM docs WHERE path=$1 FOR UPDATE`, [p])).rows[0]?.data || {};
      const mine = (Array.isArray(data.cos) ? data.cos : []).filter(x => x && ctx.cos.has(x.id));
      const keep = (Array.isArray(old.cos) ? old.cos : []).filter(x => x && !ctx.cos.has(x.id));
      const kh = (await c.query(`SELECT data FROM docs WHERE path=$1`, ['members/' + id])).rows[0]?.data;
      if (!kh || kh.role !== 'kh') throw deny();
      const order = kh.cos || [];
      const cos = [...keep, ...mine].filter(x => order.includes(x.id)).sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
      return writeOne(c, user, p, { ...data, cos }, 'set');
    }
    throw deny();
  });
}

export async function deleteDoc(user, path) {
  const seg = parse(path, true), p = seg.join('/');
  return tx(async c => {
    const ctx = await ctxOf(user);
    const [top, id] = seg;
    if (top === 'members' && (await owners()).includes(id)) throw new DbError('owner_locked', 'Không gỡ quyền của chủ sở hữu');
    if (ctx.role === 'admin') return writeOne(c, user, p, null, 'delete');
    if (top === 'requests' && id === ctx.id) return writeOne(c, user, p, null, 'delete');
    if (ctx.role !== 'staff') throw deny();
    if (top === 'companies' && seg.length === 4 && ctx.cos.has(id)) { await staffLockCheck(c, seg, null); return writeOne(c, user, p, null, 'delete'); }
    if (top === 'refs' || top === 'reffiles') return writeOne(c, user, p, null, 'delete');
    if (top === 'snaps') {
      const meta = await snapMeta(c, id);
      if (seg.length === 2 ? meta && ctx.cos.has(meta.co) : !meta || ctx.cos.has(meta.co)) return writeOne(c, user, p, null, 'delete');
    }
    throw deny();
  });
}
