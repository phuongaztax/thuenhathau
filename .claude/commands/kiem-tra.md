---
description: Kiểm tra cú pháp và rà soát nhanh file HTML sau khi sửa
---

1. Chạy `node scripts/kiem-tra.mjs` và báo kết quả.
2. Nếu có lỗi cú pháp: chỉ ra dòng lỗi (Read theo offset quanh dòng đó, không đọc cả file) và đề xuất cách sửa.
3. Rà nhanh các điểm dễ hỏng:
   - Dữ liệu người dùng chèn vào `innerHTML` có qua `esc()` không.
   - Thay đổi cấu trúc dữ liệu có migration chưa (`migCfg`, khối `DB.companies.forEach`).
   - Khóa `localStorage` và đường dẫn kho mây có bị đổi không.
4. Nếu lần sửa có đụng tới `calc`, `due`, `taxOf`, `htkk*` → gợi ý chạy subagent `soat-xet-thue`.

$ARGUMENTS
