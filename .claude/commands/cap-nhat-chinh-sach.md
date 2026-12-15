---
description: Cập nhật ứng dụng theo văn bản/chính sách thuế mới
argument-hint: <số hiệu văn bản hoặc mô tả thay đổi>
---

Thay đổi chính sách: $ARGUMENTS

1. Đọc `docs/nghiep-vu-thue-nha-thau.md` để nắm quy tắc đang áp dụng.
2. Xác định phần mã bị ảnh hưởng (thuế suất mặc định trong `newCo`, công thức `calc`, hạn nộp `due`, nhận diện biên lai `taxOf`, mục "Lưu ý khi dùng", chỉ tiêu tờ khai `htkk*`/`tk*`).
3. Trình bày kế hoạch sửa và chờ người dùng đồng ý trước khi sửa.
4. Chạy `/sao-luu cập nhật theo $ARGUMENTS`, rồi sửa.
5. Cập nhật `docs/nghiep-vu-thue-nha-thau.md` (thêm căn cứ, ngày hiệu lực) và `docs/van-ban-phap-ly/` nếu có văn bản.
6. Chạy `node scripts/kiem-tra.mjs`, sau đó nhờ subagent `soat-xet-thue` rà soát.
