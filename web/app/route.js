// Trang chính "/": ứng dụng HTML một file (phan-mem-ho-tro-khai-thue-nha-thau.html) + lớp nối shim.js
import { appPage } from '../lib/api.mjs';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const GET = req => appPage(req);
