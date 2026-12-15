---
name: cap-nhat-docs
description: Cập nhật tài liệu dự án khi có yêu cầu mới hoặc vừa hoàn thành một thay đổi — ghi yêu cầu vào docs/yeu-cau.md, cập nhật docs nghiệp vụ, cấu trúc dữ liệu, phân quyền, CLAUDE.md cho khớp với code. Dùng khi người dùng đưa yêu cầu tính năng mới, đổi chính sách, đổi quyền, đổi giao diện, hoặc nói "cập nhật docs".
argument-hint: <mô tả yêu cầu mới hoặc thay đổi vừa làm>
---

# Cập nhật tài liệu theo yêu cầu mới

Yêu cầu / thay đổi: $ARGUMENTS

Tài liệu phải mô tả **đúng những gì code đang làm**. Không ghi tính năng chưa làm như đã có.

## Bước 1: Ghi nhận yêu cầu

Thêm một mục vào **đầu** danh sách trong `docs/yeu-cau.md` theo mẫu:

```
## YC-<số tiếp theo> · <YYYY-MM-DD> · <tên ngắn>
- **Yêu cầu:** <nguyên văn hoặc tóm tắt sát ý người dùng>
- **Trạng thái:** Mới | Đang làm | Xong | Tạm hoãn
- **Phạm vi đã làm:** <gạch đầu dòng, chỉ điền khi đã làm>
- **Chưa làm / giới hạn:** <những gì còn thiếu, rủi ro>
- **Tài liệu đã cập nhật:** <danh sách file>
```

Ngày lấy theo ngày hiện tại của hệ thống. Số YC tăng dần, không dùng lại số cũ.

## Bước 2: Xác định tài liệu bị ảnh hưởng

| Loại thay đổi | Cập nhật file |
|---|---|
| Công thức, thuế suất, kỳ khai, hạn nộp, văn bản pháp lý | `docs/nghiep-vu-thue-nha-thau.md` (kèm căn cứ + ngày hiệu lực) |
| Thêm/đổi trường dữ liệu, đường dẫn kho mây, khóa localStorage | `docs/cau-truc-du-lieu.md` |
| Vai trò, quyền, quy tắc `db`, khai báo capability | `docs/phan-quyen.md` |
| Thêm màn hình, hàm chính, quy ước mới | Bảng "Bản đồ mã nguồn" trong `CLAUDE.md` |
| Thư mục/công cụ mới | CLAUDE.md của thư mục đó + cây thư mục trong `CLAUDE.md` gốc |

## Bước 3: Đối chiếu với code trước khi viết

File HTML rất lớn: dùng Grep tìm tên hàm hoặc trường, rồi Read theo offset/limit. Không đọc dòng favicon base64 hoặc `tplHTKK`. Với mỗi điều định ghi vào docs, tìm thấy dòng code tương ứng; nếu không tìm thấy thì ghi vào mục "Chưa làm / giới hạn" thay vì mô tả như đã có.

## Bước 4: Viết

- Tiếng Việt, ngắn, dạng bảng hoặc gạch đầu dòng.
- Điều chưa chắc chắn về chính sách thì đánh dấu `[cần xác minh]`.
- Không chép dữ liệu thật của khách hàng (tên, MST, số tiền) vào docs; dùng ví dụ giả như `0312345678`, `Công ty mẫu ABC`.
- Giữ nguyên các mục cũ còn đúng; sửa mục đã sai, không để hai phiên bản mâu thuẫn.

## Bước 5: Báo lại

Liệt kê các file docs đã sửa, mỗi file một dòng nói thay đổi gì, và các điểm còn `[cần xác minh]`.
