// Bản web Next.js. output 'standalone': gói chạy độc lập (server.js) để đưa lên hosting cPanel / VPS.
import { CSP } from './lib/csp.mjs';

const SEC = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'same-origin' },
  { key: 'X-Frame-Options', value: 'DENY' }
];

export default {
  output: 'standalone',
  poweredByHeader: false,
  serverExternalPackages: ['pg', 'mysql2'],
  async headers() {
    // CSP chỉ bật khi chạy thật (next dev cần eval)
    const csp = process.env.NODE_ENV === 'production' ? [{ key: 'Content-Security-Policy', value: CSP }] : [];
    return [{ source: '/:path*', headers: [...SEC, ...csp] }];
  }
};
