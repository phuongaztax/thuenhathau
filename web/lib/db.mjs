// Kết nối CSDL + tạo bảng (chạy lại nhiều lần vẫn an toàn).
// Hỗ trợ 2 loại theo DATABASE_URL:
//   postgresql://user:matkhau@host:5432/ten      (Docker / VPS)
//   mysql://user:matkhau@localhost:3306/ten      (hosting cPanel: MySQL / MariaDB)
// Ký tự đặc biệt trong mật khẩu phải mã hóa URL (vd: @ viết %40).
// Mã SQL viết theo PostgreSQL ($1, ON CONFLICT, ANY); với MySQL được dịch tự động ở hàm q().
// Biến DB_DEFER=1: không thoát tiến trình khi thiếu cấu hình (dùng lúc next build).

const url = process.env.DATABASE_URL || '';
export const DIALECT = /^mysql/i.test(url) ? 'mysql' : 'pg';
if (!url && !process.env.PGHOST && !process.env.DB_DEFER) {
  console.error('Thiếu DATABASE_URL (postgresql://... hoặc mysql://...)');
}

let poolP = null;
function pool() {
  if (poolP) return poolP;
  poolP = (async () => {
    if (DIALECT === 'mysql') {
      const mysql = (await import('mysql2/promise')).default;
      const p = mysql.createPool({ uri: url, connectionLimit: 8, timezone: 'Z', charset: 'utf8mb4', supportBigNumbers: true, multipleStatements: false, waitForConnections: true });
      p.pool.on('connection', c => { c.query("SET time_zone='+00:00'"); });
      return p;
    }
    const pg = (await import('pg')).default;
    return new pg.Pool(url ? { connectionString: url, max: 10 } : { max: 10 });
  })();
  return poolP;
}

// ---------- dịch câu lệnh PostgreSQL sang MySQL ----------
const BOOL = new Set(['is_owner', 'active', 'must_change', 'ok']);
const JSONC = new Set(['data', 'member']);
const isPlain = v => v && typeof v === 'object' && !Array.isArray(v) && !(v instanceof Date) && !Buffer.isBuffer(v);
export function toMy(sql, params = []) {
  let s = sql
    .replace(/=\s*ANY\(\$(\d+)\)/gi, 'IN ($$$1)')
    .replace(/ON CONFLICT\s*\(\s*\w+\s*\)\s*DO UPDATE SET/gi, 'ON DUPLICATE KEY UPDATE')
    .replace(/EXCLUDED\.(\w+)/g, 'VALUES($1)')
    .replace(/\bnow\(\)/gi, 'UTC_TIMESTAMP(3)');
  const out = [];
  s = s.replace(/\$(\d+)/g, (_, n) => {
    let v = params[+n - 1];
    if (Array.isArray(v)) v = v.length ? v : [null];
    else if (isPlain(v)) v = JSON.stringify(v);
    out.push(v === undefined ? null : v);
    return '?';
  });
  return [s, out];
}
const fixRow = r => {
  for (const k in r) {
    if (BOOL.has(k) && r[k] !== null && typeof r[k] !== 'boolean') r[k] = !!Number(r[k]);
    else if (JSONC.has(k) && typeof r[k] === 'string') { try { r[k] = JSON.parse(r[k]); } catch { } }
  }
  return r;
};
async function myRun(conn, sql, params) {
  const [s, v] = toMy(sql, params);
  const [res] = await conn.query(s, v);
  if (Array.isArray(res)) return { rows: res.map(fixRow), rowCount: res.length };
  return { rows: [], rowCount: res.affectedRows };
}
// MySQL báo trùng khóa bằng ER_DUP_ENTRY: đổi sang mã PostgreSQL để phần còn lại dùng chung
const normErr = e => { if (e && (e.code === 'ER_DUP_ENTRY' || e.errno === 1062)) e.code = '23505'; return e; };

export async function q(sql, params) {
  const p = await pool();
  try { return DIALECT === 'mysql' ? await myRun(p, sql, params) : await p.query(sql, params); }
  catch (e) { throw normErr(e); }
}

export async function tx(fn) {
  const p = await pool();
  if (DIALECT === 'mysql') {
    const c = await p.getConnection();
    const w = { query: (s, v) => myRun(c, s, v).catch(e => { throw normErr(e); }) };
    try { await c.beginTransaction(); const r = await fn(w); await c.commit(); return r; }
    catch (e) { try { await c.rollback(); } catch { } throw e; }
    finally { c.release(); }
  }
  const c = await p.connect();
  try { await c.query('BEGIN'); const r = await fn(c); await c.query('COMMIT'); return r; }
  catch (e) { try { await c.query('ROLLBACK'); } catch { } throw e; }
  finally { c.release(); }
}

export async function end() { if (poolP) { const p = await poolP; poolP = null; await p.end(); } }

const SCHEMA_PG = `
CREATE TABLE IF NOT EXISTS users (
  id            text PRIMARY KEY,
  username      text NOT NULL,
  name          text NOT NULL DEFAULT '',
  password_hash text NOT NULL,
  is_owner      boolean NOT NULL DEFAULT false,
  active        boolean NOT NULL DEFAULT true,
  must_change   boolean NOT NULL DEFAULT false,
  created_at    timestamptz NOT NULL DEFAULT now(),
  last_login    timestamptz
);
CREATE UNIQUE INDEX IF NOT EXISTS users_username_lower ON users (lower(username));
CREATE TABLE IF NOT EXISTS sessions (
  token_hash text PRIMARY KEY,
  user_id    text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  ip         text,
  ua         text
);
CREATE INDEX IF NOT EXISTS sessions_user ON sessions (user_id);
CREATE TABLE IF NOT EXISTS docs (
  path       text PRIMARY KEY,
  parent     text NOT NULL,
  id         text NOT NULL,
  data       jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by text
);
CREATE INDEX IF NOT EXISTS docs_parent ON docs (parent);
CREATE TABLE IF NOT EXISTS doc_history (
  hid        bigserial PRIMARY KEY,
  path       text NOT NULL,
  data       jsonb NOT NULL,
  op         text NOT NULL,
  at         timestamptz NOT NULL DEFAULT now(),
  by_user    text
);
CREATE INDEX IF NOT EXISTS doc_history_path ON doc_history (path, at DESC);
CREATE TABLE IF NOT EXISTS login_log (
  id       bigserial PRIMARY KEY,
  at       timestamptz NOT NULL DEFAULT now(),
  username text,
  ok       boolean NOT NULL,
  ip       text
);`;

// MySQL / MariaDB: khóa dạng VARCHAR(191) (giới hạn chỉ mục utf8mb4), JSON lưu LONGTEXT (MariaDB coi JSON là LONGTEXT),
// tên đăng nhập so sánh không phân biệt hoa thường nhờ collation *_ci.
const SCHEMA_MY = [
  `CREATE TABLE IF NOT EXISTS users (
  id            VARCHAR(64) PRIMARY KEY,
  username      VARCHAR(80) NOT NULL,
  name          VARCHAR(160) NOT NULL DEFAULT '',
  password_hash VARCHAR(255) NOT NULL,
  is_owner      TINYINT(1) NOT NULL DEFAULT 0,
  active        TINYINT(1) NOT NULL DEFAULT 1,
  must_change   TINYINT(1) NOT NULL DEFAULT 0,
  created_at    DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  last_login    DATETIME(3) NULL,
  UNIQUE KEY users_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS sessions (
  token_hash VARCHAR(64) PRIMARY KEY,
  user_id    VARCHAR(64) NOT NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  expires_at DATETIME(3) NOT NULL,
  ip         VARCHAR(80),
  ua         VARCHAR(320),
  KEY sessions_user (user_id),
  CONSTRAINT sessions_user_fk FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS docs (
  path       VARCHAR(191) PRIMARY KEY,
  parent     VARCHAR(191) NOT NULL,
  id         VARCHAR(191) NOT NULL,
  data       LONGTEXT NOT NULL,
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_by VARCHAR(64),
  KEY docs_parent (parent)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin`,
  `CREATE TABLE IF NOT EXISTS doc_history (
  hid        BIGINT AUTO_INCREMENT PRIMARY KEY,
  path       VARCHAR(191) NOT NULL,
  data       LONGTEXT NOT NULL,
  op         VARCHAR(40) NOT NULL,
  at         DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  by_user    VARCHAR(64),
  KEY doc_history_path (path, at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin`,
  `CREATE TABLE IF NOT EXISTS login_log (
  id       BIGINT AUTO_INCREMENT PRIMARY KEY,
  at       DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  username VARCHAR(80),
  ok       TINYINT(1) NOT NULL,
  ip       VARCHAR(80)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`
];

let migrated = null;
export function migrate() {
  if (!migrated) migrated = (async () => {
    if (DIALECT === 'mysql') { for (const s of SCHEMA_MY) await q(s); }
    else await q(SCHEMA_PG);
  })().catch(e => { migrated = null; throw e; });
  return migrated;
}
