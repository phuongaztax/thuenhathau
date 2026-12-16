# Phân quyền

## Vai trò

| Vai trò | Ai | Mức chia sẻ artifact | Thấy gì | Làm được gì |
|---|---|---|---|---|
| Quản trị (`admin`) | Chủ sở hữu, Editor, hoặc thành viên được gán `admin` | Editor | Mọi màn hình, mọi khách hàng | Mọi thứ, kể cả Phân quyền, thêm/xóa khách hàng, nhập danh sách MST |
| Nhân viên (`staff`) | Thành viên được gán `staff` | Contributor | Chỉ khách hàng trong `members/{id}.cos` | Kê khai, sửa hồ sơ, xuất HTKK cho khách được giao. Không thêm/xóa DN, không phân quyền |
| Khách hàng (`kh`) | Thành viên được gán `kh` | Viewer | Chỉ màn "Báo cáo thuế nhà thầu" từ `reports/{id}` | Xem, in / lưu PDF |
| Chưa cấp quyền (`none`) | Người chưa có trong `members` | bất kỳ | Màn "Bạn chưa được cấp quyền" | Gửi yêu cầu truy cập |

## Cách xác định vai trò (`boot()`)

1. Chủ sở hữu hoặc Editor → `admin`.
2. Có `members/{id}` → vai trò ghi trong đó.
3. Collection `members` rỗng → `admin` (**chế độ cũ**: chưa thiết lập phân quyền thì ai có quyền Contributor trở lên vẫn dùng toàn quyền như trước).
4. Còn lại: nếu đọc được `reports/{id}` → `kh`, nếu không → `none`.
5. Nhân viên chưa được giao khách hàng nào → màn chặn.
6. Mở file trực tiếp (không có `window.claude`) → `admin`, chỉ lưu trên máy.

## Báo cáo khách hàng

- `reports/{id khách}` = `{ upd, cos: [ {id, name, mst, loaiHinh, goi, hanSD, mstThay, pp, ky, upd, per: [ {k, n, A, dtG, V, dtT, T, st, docs} ] } ] }`.
- Chỉ chứa số tổng theo kỳ, **không chứa biên lai gốc**.
- Tự cập nhật (`pubReports`) mỗi khi quản trị hoặc nhân viên lưu dữ liệu lên mây, và khi quản trị đổi phân công.

## Khai báo capability (đã áp dụng 15/12/2026)

Thứ tự đúng: **khai báo trước, rồi mới xuất bản code mới**.

```json
{
  "db": { "rules": [
    { "path": "",                "read": "interact", "write": "interact" },
    { "path": "members",         "read": "interact", "write": "admin" },
    { "path": "reports",         "read": "interact", "write": "interact" },
    { "path": "reports/{self}",  "read": "view",     "write": "admin" },
    { "path": "requests",        "read": "admin",    "write": "admin" },
    { "path": "requests/{self}", "read": "interact", "write": "interact" }
  ]},
  "downloads": {},
  "user": { "scopes": ["profile"] }
}
```

`refs/{id}` (Văn bản luật, YC-9) và `reffiles/{fid}-{i}` (tệp lưu kèm, YC-12) dùng quy tắc gốc `""` (Contributor đọc/ghi), **không cần khai báo thêm**.

**Khóa kỳ (YC-12)** ở bản Claude chỉ được kiểm tra trong giao diện:
- Nhân viên được Gửi duyệt / Rút lại; chỉ quản trị được Duyệt & khóa, Trả lại, Khóa, Mở khóa.
- Quy tắc `db` không xét được kỳ, nên nhân viên có thể ghi thẳng vào kho mà không qua giao diện.
- Màn **Quản trị** (`quan-tri`) chỉ dành cho quản trị (`allowed()`). Khách hàng (Viewer) không bao giờ thấy màn Tổng quan.

Ràng buộc máy chủ (đã gặp khi khai báo): mức `read` không được cao hơn `write`; `write: "view"` không có tác dụng vì **Viewer không bao giờ ghi được dữ liệu dùng chung**.

- `members` chỉ Editor/chủ sở hữu ghi được: người được gán "Quản trị" trong app nhưng chỉ là Contributor sẽ không lưu được phân quyền.
- `reports/{self}`: Viewer chỉ đọc được báo cáo của chính mình (đã kiểm tra: Viewer liệt kê `companies` và `reports` đều trống).
- Nhân viên (Contributor) đọc được mọi báo cáo – không thêm rủi ro vì họ đã đọc được dữ liệu gốc.

## Thêm tài khoản khách hàng

- **Khách hàng trong tổ chức:** chia sẻ mức Viewer → quản trị tìm tên ở ô "Thêm người" → bấm "Khách hàng" → giao doanh nghiệp.
- **Khách mời ngoài tổ chức:** ô tìm kiếm không thấy họ, và Viewer không gửi được yêu cầu. Cách làm: chia sẻ tạm mức Contributor → khách mở công cụ, bấm "Gửi yêu cầu truy cập" → quản trị duyệt "Khách hàng" và giao doanh nghiệp → **hạ ngay xuống Viewer**. Trong lúc là Contributor, khách đọc được dữ liệu gốc, nên làm nhanh và hạ quyền ngay.

## Giới hạn bảo mật

- Nhân viên là Contributor nên **đọc được dữ liệu gốc của mọi khách hàng** qua kho dữ liệu (công cụ dev của trình duyệt). Việc chỉ hiện khách hàng được giao là ở giao diện. Chỉ cấp vai trò nhân viên cho người nội bộ tin cậy.
- Dữ liệu tải về được lưu tạm trong `localStorage` trên máy người dùng.
- Ô tìm người chỉ tìm trong tổ chức; khách mời bên ngoài thì dùng luồng "Gửi yêu cầu truy cập".

## Bản web riêng (máy chủ + PostgreSQL)

Áp dụng từ 15/12/2026 (YC-3). Cùng ba vai trò, cùng tài liệu `members/{userId}` (`role`, `cos`), nhưng:

- **Đăng nhập:** tên đăng nhập + mật khẩu do quản trị tạo ở trang `/tai-khoan`. Người dùng phải đổi mật khẩu ở lần đăng nhập đầu tiên và sau mỗi lần được đặt lại. Sai 5 lần trong 15 phút thì bị khóa tạm. Khóa tài khoản thì người đó bị đăng xuất ngay.
- **Chủ sở hữu** (`users.is_owner`, hiện là `phuong.aztax`) luôn là quản trị. Không gỡ, khóa hay đổi quyền được trong giao diện. Tạo hoặc đặt lại bằng `scripts/tao-quan-tri.mjs`.
- **Phân quyền kiểm tra ở máy chủ** (`server/src/store.mjs`; bản Next.js dùng bản sao giống hệt `web/lib/store.mjs`) cho mọi lần đọc/ghi, đọc lại vai trò mỗi yêu cầu:

| Dữ liệu | Quản trị | Nhân viên | Khách hàng | Chưa cấp quyền |
|---|---|---|---|---|
| `companies/{id}` và `rows` | toàn quyền | đọc/ghi KH được giao; tạo DN mới (tự được giao); không xóa DN | — | — |
| `deleted/*` | toàn quyền | đọc | — | — |
| `members/*` | toàn quyền (trừ chủ sở hữu) | đọc | — | — |
| `reports/{uid}` | toàn quyền | ghi phần KH được giao (máy chủ giữ nguyên phần khác) | đọc của mình | đọc của mình |
| `requests/{uid}` | toàn quyền | của mình | của mình | của mình |
| `snaps/*` | toàn quyền | bản chụp của KH được giao | — | — |
| `refs/{id}` (Văn bản luật, mục chung) | toàn quyền | đọc/ghi/xóa | — | — |
| `reffiles/{fid}-{i}` (tệp lưu kèm văn bản) | toàn quyền | đọc/ghi/xóa | — | — |

- **Khóa kỳ ở máy chủ (YC-12)**, áp cho nhân viên (`staffLockCheck`):
  - Ghi `companies/{id}/rows/{tháng}` mà thêm, bớt hoặc sửa biên lai thuộc kỳ `lock[k].st === 'khoa'` → lỗi `locked` (HTTP 409). Xóa cả tài liệu tháng có biên lai kỳ khóa cũng bị chặn.
  - Ghi `companies/{id}`: máy chủ giữ nguyên các mục `khoa` đang có và bỏ mục `khoa` do nhân viên tự đặt. Khi còn kỳ khóa, giữ nguyên `cfg.base`, `vm`, `v`, `t`, `ky`, `fx`.
  - Quản trị không bị chặn, để mở khóa được.

- Khác bản Claude: nhân viên **không** đọc được dữ liệu khách hàng không được giao, kể cả qua công cụ dev của trình duyệt.
- Trên cùng trình duyệt, đổi tài khoản thì `shim.js` cất dữ liệu `localStorage` của người trước (khóa `tnt-srv-keep-{uid}`) và trả lại khi họ đăng nhập lại. Bản chụp IndexedDB trên máy vẫn dùng chung trình duyệt: mỗi nhân viên nên dùng trình duyệt hoặc hồ sơ trình duyệt riêng.


## Tài khoản khách hàng theo MST (YC-14)

`web/scripts/tao-tk-khach.mjs` tạo tài khoản vai trò `kh` cho từng doanh nghiệp: tên đăng nhập = MST, mật khẩu `report@` + MST, chỉ đọc `reports/{uid}` của mình. Mật khẩu đoán được từ MST (công khai) – giới hạn đã được người dùng chấp nhận; nên cho khách đổi mật khẩu.
