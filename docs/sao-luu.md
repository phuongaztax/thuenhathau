# Sao lưu & khôi phục

Nguyên tắc: **không thao tác nào được làm mất dữ liệu mà không có bản chụp trước.** Mọi chỗ xóa trong code phải gọi `await guard(cos, lý do)` trước khi đổi dữ liệu.

## Ba lớp bảo vệ

| Lớp | Nơi lưu | Khi nào tạo | Giữ | Ai xem |
|---|---|---|---|---|
| Bản chụp trên mây | `snaps/{sid}` + `snaps/{sid}/rows/{yyyy-mm}` | Lần đầu mở; mỗi ngày khi có lưu (`autoSnaps`, `flush`); trước mọi thao tác xóa; chụp thủ công | 40 bản / doanh nghiệp (`KEEP_CLOUD`) | Quản trị; nhân viên chỉ thấy DN được giao |
| Bản chụp trên máy | IndexedDB `thue-nha-thau-saoluu`, store `snaps` | Trước khi đồng bộ mây (`boot`); trước khi xóa, kể cả xóa 1 biên lai | 60 bản (`KEEP_LOCAL`) | Người dùng trên trình duyệt đó |
| File .json | Máy người dùng | Bấm "Tải file sao lưu toàn bộ" | Do người dùng giữ | — |

## Thao tác được bảo vệ (`guard`)

Xóa doanh nghiệp (2 chỗ), xóa kê khai (`clearDecl`, 3 chỗ), xóa tháng / kỳ (`delWhere`), xóa tất cả biên lai, nhập file dữ liệu ghi đè, khôi phục bản chụp. Xóa 1 biên lai: chỉ chụp trên máy (`{local:true}`).

Nếu cả hai lớp chụp đều lỗi → hỏi người dùng có tiếp tục không.

## Định dạng bản chụp trên mây

- `snaps/{sid}`: `{ co, name, mst, at, by, reason, n, keys:[yyyy-mm], meta:{...company không kèm rows} }`
- Ghi phần biên lai (`rows/{k}`) **trước**, phần mô tả **sau**: có mô tả nghĩa là bản chụp đã đủ.
- Khi khôi phục, `cloudSnapData` kiểm tra đủ mọi tháng và đủ số biên lai `n`, nếu thiếu thì báo lỗi, không khôi phục.

## Khôi phục (`restoreCos`)

1. Hỏi xác nhận.
2. Chụp dữ liệu hiện tại ("Trước khi khôi phục…") → hoàn tác được.
3. Thay doanh nghiệp theo `id`; nếu đã bị xóa thì gỡ `deleted/{id}` để lần đồng bộ sau không xóa lại.
4. Đẩy lên mây toàn bộ các tháng (`delete known[id]`).

## Khuyến nghị vận hành

- Tải file sao lưu toàn bộ **mỗi tuần** (app nhắc quản trị khi quá 7 ngày) và lưu ở nơi khác (Drive công ty).
- File trong `backups/` của dự án chứa dữ liệu thật của khách hàng: không commit, không gửi ra ngoài.

## Bản web riêng (PostgreSQL)

Ngoài ba lớp trên (vẫn chạy y nguyên trong app), máy chủ có thêm hai lớp:

1. **Lịch sử tài liệu** (`doc_history`): mọi lần ghi đè hoặc xóa đều lưu bản cũ kèm người làm và thời điểm. Riêng bản chụp `snaps/*` khi ghi đè thì không lưu.
2. **`pg_dump` hằng ngày** (container `thuenhathau-backup`): vào `backups/postgres/thuenhathau_YYYYMMDD-HHMM.dump`, giữ 30 ngày. Đã thử khôi phục bản đầu tiên vào CSDL tạm: đủ 2 doanh nghiệp, 78 biên lai.

Nên chép thư mục `backups/postgres/` sang nơi khác (Drive công ty) mỗi tuần. Cách khôi phục: xem `db/CLAUDE.md`.
