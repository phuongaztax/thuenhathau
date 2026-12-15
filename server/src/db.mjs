// Kết nối PostgreSQL + tạo bảng (chạy lại nhiều lần vẫn an toàn)
import pg from 'pg';

// DATABASE_URL (vd: postgresql://user:matkhau@127.0.0.1:5436/thuenhathau – ký tự @ trong mật khẩu viết %40)
// hoặc các biến chuẩn PGHOST, PGPORT, PGUSER, PGPASSWORD, PGDATABASE (dùng trong Docker)
const url = process.env.DATABASE_URL;
if (!url && !process.env.PGHOST) {
  console.error('Thiếu DATABASE_URL hoặc PGHOST/PGUSER/PGPASSWORD/PGDATABASE');
  process.exit(1);
}
export const pool = new pg.Pool(url ? { connectionString: url, max: 10 } : { max: 10 });

export const q = (sql, params) => pool.query(sql, params);

export async function tx(fn) {
  const c = await pool.connect();
  try { await c.query('BEGIN'); const r = await fn(c); await c.query('COMMIT'); return r; }
  catch (e) { try { await c.query('ROLLBACK'); } catch {} throw e; }
  finally { c.release(); }
}

const SCHEMA = `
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

-- Kho tài liệu: cùng đường dẫn như kho dữ liệu của bản Claude (companies/{id}, companies/{id}/rows/{yyyy-mm}, ...)
CREATE TABLE IF NOT EXISTS docs (
  path       text PRIMARY KEY,
  parent     text NOT NULL,
  id         text NOT NULL,
  data       jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by text
);
CREATE INDEX IF NOT EXISTS docs_parent ON docs (parent);

-- Lịch sử: bản cũ của mọi tài liệu trước khi bị ghi đè hoặc xóa (chống mất dữ liệu)
CREATE TABLE IF NOT EXISTS doc_history (
  hid        bigserial PRIMARY KEY,
  path       text NOT NULL,
  data       jsonb NOT NULL,
  op         text NOT NULL,
  at         timestamptz NOT NULL DEFAULT now(),
  by_user    text
);
CREATE INDEX IF NOT EXISTS doc_history_path ON doc_history (path, at DESC);

-- Nhật ký đăng nhập
CREATE TABLE IF NOT EXISTS login_log (
  id       bigserial PRIMARY KEY,
  at       timestamptz NOT NULL DEFAULT now(),
  username text,
  ok       boolean NOT NULL,
  ip       text
);
`;

export async function migrate() { await q(SCHEMA); }
