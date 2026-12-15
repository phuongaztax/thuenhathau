# samples/ — Dữ liệu mẫu để thử

- `bien-lai/`: biên lai mẫu (PDF/CSV/XLSX) **đã ẩn danh** để thử chức năng nhập. Nên có đủ các loại: biên lai VND, biên lai ngoại tệ, biên lai Meta đã thu thuế, biên lai trùng mã giao dịch.
- `thuc-te/`: nếu cần thử với chứng từ thật của khách hàng thì đặt ở đây. Thư mục này **bị chặn đọc** trong `.claude/settings.json` và nằm trong `.gitignore`; không commit, không đưa nội dung vào artifact hay tài liệu.

Khi tạo dữ liệu mẫu: dùng MST, tên công ty, số tài khoản quảng cáo giả (ví dụ `0312345678`, `Công ty mẫu ABC`).
