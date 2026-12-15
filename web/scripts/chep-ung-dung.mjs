// Chép file ứng dụng HTML một file vào web/data/app.html (để đóng gói cùng bản web)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const src = path.join(HERE, '..', '..', 'phan-mem-ho-tro-khai-thue-nha-thau.html');
const dst = path.join(HERE, '..', 'data', 'app.html');
if (!fs.existsSync(src)) { console.log('Không thấy', src, '– giữ nguyên data/app.html'); process.exit(0); }
fs.mkdirSync(path.dirname(dst), { recursive: true });
fs.copyFileSync(src, dst);
console.log('Đã chép ứng dụng HTML →', path.relative(process.cwd(), dst));
