// Mọi đường dẫn /api/* → lib/api.mjs (đăng nhập, kho dữ liệu, tài khoản)
import { api } from '../../../lib/api.mjs';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const GET = req => api(req);
export const POST = req => api(req);
export const PUT = req => api(req);
export const DELETE = req => api(req);
