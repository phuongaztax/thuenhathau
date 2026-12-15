import './globals.css';

export const metadata = {
  title: 'Phần mềm hỗ trợ khai thuế nhà thầu',
  description: 'Kê khai, nộp thay thuế nhà thầu nước ngoài khi mua quảng cáo Meta',
  icons: { icon: '/favicon.png' }
};
export const viewport = { width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="vi">
      <head>
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@600;700&family=Inter:wght@400;500;600&display=swap" />
      </head>
      <body>{children}</body>
    </html>
  );
}
