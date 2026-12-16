# Cấu trúc dữ liệu

## localStorage

| Khóa | Nội dung |
|---|---|
| `meta-fct-multi-v1` | `{ companies: Company[], cur: id }`: dữ liệu chính |
| `meta-fct-v1` | Định dạng cũ (một doanh nghiệp), chỉ đọc để chuyển đổi |
| `htFmt2` | Định dạng xuất HTKK ưa dùng (`xlsx` / `xls`) |

## Company (`newCo`)

```
id, name, mst, pp ('kt' khấu trừ | trực tiếp), upd (timestamp),
addr, dd, cqt, mstThay, ngayDK, lh, phone, email, tkqc, note,   // hồ sơ (PF)
loaiHinh, goi, hanSD (yyyy-mm-dd), nhom,                        // quản lý khách hàng (PF, từ YC-1)
cfg: { base, vm, v, t, ky, fx, m2 },                              // cấu hình tính thuế
rows: Row[], sel, cleared, st: { [kỳ]: 'chua' | 'tk' | 'nt' | 'xong' }, docs: {},
nop: { [kỳ]: { tk: bool, tkD: 'yyyy-mm-dd'|'', nt: bool, ntD: 'yyyy-mm-dd'|'' } }   // từ YC-7
tkcp, tknop ('1121' | '1111'), nopTk: { [kỳ]: '1111' | '1121' }   // hạch toán (YC-16)
driveM: { 'yyyy-mm': url }                                         // link thư mục hóa đơn từng tháng trên Drive (YC-21)
drive, driveAcc                                                    // thư mục Google Drive của khách (YC-19), email Google được phân quyền (YC-20)
kps: { 'yyyy-mm': { d: 'yyyy-mm-dd', by: uid, note } }            // tháng không phát sinh (YC-18)
lockLog: [], mlog: []                                              // nhật ký khóa kỳ, email (YC-12)
```

**Tháng không phát sinh (YC-18):** `kps[tháng]` ghi nhận tháng không có thanh toán cho Meta, tức không phát sinh nghĩa vụ thuế nhà thầu. Bản ghi có ngày xác nhận `d`, người xác nhận `by` và ghi chú. Tháng không có biên lai mà chưa có `kps` thì hiện "Chưa xác nhận". Từ YC-18, `newCo` giữ lại `lockLog`, `mlog`, `nopTk`, `kps` khi nạp từ kho mây hoặc khôi phục; trước đó các trường này bị mất sau khi tải lại.

**Hạch toán (YC-16):** `tkcp` = tài khoản chi phí quảng cáo (trống → 6418/6428); `tknop` = nộp thuế mặc định bằng tiền gửi 1121 hoặc tiền mặt 1111 (trống → 1121); `nopTk[kỳ]` = lựa chọn riêng từng kỳ ở bảng Hạch toán gợi ý (kỳ đã khóa / chờ duyệt không đổi được). Doanh nghiệp cũ không có các trường này thì dùng giá trị mặc định, không cần chuyển đổi dữ liệu. `docs` (đánh dấu hồ sơ lưu từng kỳ) từ YC-16 không còn giao diện nhập nhưng vẫn giữ nguyên dữ liệu cũ.

**Khóa kỳ (YC-12):** `lock[kỳ] = { st, by, at, okBy?, okAt?, note }`. Kỳ là khóa của `keyOf` (`yyyy-mm` hoặc `yyyy-mm-dd`).
- `st` = `cho` (nhân viên gửi duyệt), `khoa` (quản trị đã duyệt / khóa), `tra` (quản trị trả lại, `note` = lý do). Mở khóa hoặc rút lại thì xóa mục.
- `cho` và `khoa` chặn sửa số liệu kỳ (`isLk`, `rowLk`, `anyLk`). Doanh nghiệp cũ không có `lock` thì được bổ sung `{}`, không cần chuyển đổi dữ liệu.
- `lockLog`: 60 thao tác gần nhất `{ k, st: cho|khoa|tra|mo|rut, by, at, note }`.
- `mlog`: 30 lần mở email gần nhất cho khách hàng `{ at, by, to, sub, kind: gmail|app }`.

**Trạng thái kỳ (YC-7):** `nop[kỳ]` là nguồn chính, gồm đã nộp tờ khai, đã nộp thuế và ngày của từng việc.
- `stOf()` suy ra trạng thái từ `nop`: cả hai → `xong` (Hoàn thành); chỉ tờ khai → `tk`; chỉ thuế → `nt`; không có → `chua`.
- Kỳ chưa có `nop` thì đọc `st` cũ (không cần chuyển đổi dữ liệu): `tk` = đã nộp tờ khai, không có ngày; `xong` = đã nộp cả hai.
- Mỗi lần sửa, `setNop()` ghi lại cả `st[kỳ]` để các bản cũ của app và báo cáo vẫn đọc đúng.
- Tích "Tờ khai đã nộp" hoặc "Chứng từ nộp tiền" ở hồ sơ chứng từ cũng đánh dấu `nop` tương ứng, không ghi đè ngày đã có.

## Row (một chứng từ thanh toán)

```
id, src, date (yyyy-mm-dd), txid, account, amount, cur, fx,
include (có tính hay không), taxed (Meta đã thu thuế), vat, note, sample
```

## Kho mây (`window.claude.use('db')`)

- `companies/{id}`: Company không kèm `rows`
- `companies/{id}/rows/{yyyy-mm}`: `{ rows: Row[] }` chia theo tháng
- `deleted/{id}`: dấu đã xóa, để không khôi phục lại từ máy khác
- `members/{userId}`: `{ role: 'admin'|'staff'|'kh', cos: [companyId], upd, by }` (phân quyền)
- `reports/{userId}`: báo cáo tóm tắt cho khách hàng (xem `phan-quyen.md`)
- `refs/{id}`: mục **Văn bản luật** dùng chung mọi doanh nghiệp (YC-9): `{ loai, so, ten, ngay (yyyy-mm-dd), gov, link, ghi, ghim, files, by, at, upd, updBy, del?, delBy? }`. Xóa trong app là **xóa mềm** (`del` = thời điểm xóa), khôi phục được.
  - `gov` (YC-12): liên kết nguồn chính phủ, chỉ nhận https thuộc `gov.vn`, `chinhphu.vn`, `vbpl.vn`, `quochoi.vn`.
  - `files` (YC-12): `[{ fid, name, size, type, n, del? }]`.
  - Văn bản mặc định nằm trong code (`VB0`, id `m0`…`m8`). Khi được bổ sung, chúng lưu thành `refs/m{i}` có `base: 1` và đè lên bản trong code.
- `reffiles/{fid}-{i}` (YC-12): nội dung tệp lưu kèm văn bản, base64 chia phần 600.000 ký tự `{ fid, i, n, name, data }`. Mỗi tệp tối đa 3 MB. Bỏ tệp khỏi văn bản chỉ đánh dấu `del`, không xóa các phần. Khi không có kho mây: lưu `localStorage` khóa `tnt-refs-v1`.
- `localStorage` `tnt-nhac-an` = ngày (yyyy-mm-dd) người dùng chọn "Không nhắc lại hôm nay" ở cửa sổ nhắc nhở khi vào công ty (YC-10).
- `requests/{userId}`: `{ at }` yêu cầu truy cập đang chờ duyệt
- `snaps/{sid}`, `snaps/{sid}/rows/{yyyy-mm}`: bản chụp sao lưu (xem `sao-luu.md`)

Trên máy còn có: IndexedDB `thue-nha-thau-saoluu` (bản chụp cục bộ), localStorage `tnt-file-backup-at` (lần tải file sao lưu gần nhất).

`userId` là id mờ từ `claude.use('user').id()`; chỉ lưu id, không lưu tên (tên lấy lại bằng `profiles()` mỗi lần hiển thị).

Hợp nhất theo `upd` (bản mới hơn thắng). Doanh nghiệp mẫu (`rows[].sample`) không đẩy lên mây.

## Migration

Thêm trường mới → cho giá trị mặc định trong `newCo`. Đổi ý nghĩa trường → thêm cờ phiên bản (giống `cfg.m2` trong `migCfg`).
