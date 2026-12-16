# Phần mềm hỗ trợ khai thuế nhà thầu (Meta / quảng cáo nước ngoài)

Ứng dụng web **một file HTML** giúp doanh nghiệp Việt Nam kê khai, nộp thay thuế nhà thầu nước ngoài (GTGT + TNDN) khi mua quảng cáo Meta: nhập biên lai (PDF/CSV/XLSX), tính thuế theo kỳ, lập số liệu tờ khai 01/NTNN, xuất file nhập HTKK (.xlsx) và PDF.

## Cấu trúc thư mục

```
ThueNhaThau/
├── CLAUDE.md                                  ← file này
├── phan-mem-ho-tro-khai-thue-nha-thau.html    ← TOÀN BỘ ứng dụng (HTML + CSS + JS + template HTKK)
├── .claude/
│   ├── settings.json      ← quyền dùng chung cho dự án (commit)
│   ├── commands/          ← lệnh tắt: /kiem-tra, /sao-luu, /cap-nhat-chinh-sach
│   ├── skills/cap-nhat-docs/ ← skill: ghi yêu cầu mới + cập nhật docs cho khớp code
│   └── agents/            ← subagent soat-xet-thue (rà soát nghiệp vụ thuế)
├── docs/                  ← yêu cầu, nghiệp vụ thuế, cấu trúc dữ liệu, phân quyền, văn bản pháp lý
├── samples/               ← biên lai mẫu để thử nhập liệu (không chứa dữ liệu thật)
├── backups/               ← bản sao HTML trước mỗi thay đổi lớn; postgres/ = pg_dump hằng ngày
├── web/                   ← bản web Next.js (fct.ketoan.net.vn): đăng nhập, tài khoản, API; PostgreSQL hoặc MySQL; gói cPanel
├── .github/workflows/     ← build + kiểm thử + đóng gói bản web
├── server/                ← máy chủ Node: đăng nhập + kho dữ liệu PostgreSQL + shim.js (bản web riêng)
├── db/                    ← docker-compose: postgres + app + backup (http://127.0.0.1:8095)
└── scripts/               ← công cụ kiểm tra (kiem-tra.mjs)
```

**Hai cách chạy cùng một file HTML** (hai bản KHÔNG đồng bộ dữ liệu với nhau):
- **Bản Claude** (artifact `XvaDUa8j7TXRDv9YjMs2o6`): đăng nhập bằng tài khoản Claude, dữ liệu ở kho `db` của Claude.
- **Bản web riêng** (`server/` + `db/`): đăng nhập tên + mật khẩu, dữ liệu ở PostgreSQL, phân quyền thật ở `server/src/store.mjs`. File HTML không sửa; `shim.js` thay `window.claude`.

Mỗi thư mục con có CLAUDE.md riêng mô tả quy tắc của thư mục đó.

## Nguyên tắc bắt buộc

1. **Giữ nguyên dạng một file.** Không tách CSS/JS ra file riêng, không thêm bước build, không thêm framework. Ứng dụng chạy như Claude artifact; thư viện ngoài chỉ nạp qua CDN (pdf.js 3.11.174, SheetJS 0.18.5, Google Fonts).
2. **File rất lớn (~320 KB, có favicon base64 và template HTKK JSON nhúng).** Không đọc cả file một lần: dùng Grep tìm tên hàm rồi Read theo `offset/limit`. Không bao giờ in dòng `<link rel="icon"...>` hoặc `<script id="tplHTKK">`.
3. **Sao lưu trước khi sửa lớn**: chạy `/sao-luu` (chép vào `backups/`).
4. **Kiểm tra sau mỗi lần sửa**: `node scripts/kiem-tra.mjs` (kiểm tra cú pháp các khối `<script>`).
5. **Giao diện và nội dung bằng tiếng Việt**, định dạng số `vi-VN`, ngày `dd/mm/yyyy`.
6. **Không phá dữ liệu người dùng đã lưu.** Mọi thao tác xóa/ghi đè phải gọi `await guard(...)` trước (bản chụp mây + máy). Mọi thay đổi cấu trúc dữ liệu phải có migration (xem `migCfg`, khối `DB.companies.forEach(...)`). Không đổi khóa `localStorage` `meta-fct-multi-v1` / `meta-fct-v1` và đường dẫn kho mây `companies/{id}`, `companies/{id}/rows/{yyyy-mm}`, `deleted/{id}`.
7. **Có yêu cầu mới → chạy skill `/cap-nhat-docs`** để ghi vào `docs/yeu-cau.md` và cập nhật tài liệu liên quan.
8. **Phân quyền thật nằm ở quy tắc `db`** (bản Claude) **và ở `server/src/store.mjs`** (bản web riêng; `web/lib/store.mjs` là bản sao giống hệt, `kiem-tra` so sánh), không chỉ ở giao diện. Đổi đường dẫn dữ liệu hoặc vai trò → cập nhật cả hai, `docs/phan-quyen.md`, khai báo capability (khai báo trước, xuất bản sau) và chạy kiểm thử máy chủ.
9. **Giao diện xanh dương gradient**: dùng biến `--g`, `--grad`, `--grad2`, không viết cứng mã màu mới.
10. **Số liệu thuế phải đúng hơn là đẹp.** Sửa công thức, thuế suất, hạn nộp, chỉ tiêu tờ khai → nhờ subagent `soat-xet-thue` rà soát và ghi căn cứ vào `docs/nghiep-vu-thue-nha-thau.md`.

## Bản đồ mã nguồn (trong file HTML)

| Vùng | Nội dung |
|---|---|
| `<style>` đầu file | CSS toàn bộ giao diện |
| `<section data-v="...">` | Các màn hình: `tong-quan`, `bien-lai`, `ho-so`, `doanh-nghiep` (danh sách khách hàng), `to-khai`, `luu-tru` (bộ hồ sơ lưu, `renderArc`/`renderDocs`/`DOCH`; không còn lối vào từ YC-16 (bỏ cột Hồ sơ, chỉ nhắc khách hàng `#sumLuu`, bước 6 quy trình mở Hướng dẫn `g:g5`); nội dung hướng dẫn ở thẻ Hướng dẫn `g5`), nút email ở Tổng quan `#tqMail`; form Thiết lập ban đầu đồng bộ công ty đang khai `pfSync`; Excel hạch toán `jeOf`/`jeXlsx`; tháng không phát sinh `co.kps` (`#kps`, `renderKps`, `gapMonths`); hạch toán: TK chi phí `tkcp`, nộp thuế 1111/1121 `tknop`/`nopTk[kỳ]` (`renderDecl`, `#nopTk`); ô ngày dd/mm/yyyy: ô chữ `.dtx` bọc `.dpk` cạnh `input[type=date]` ẩn, `isoDmy`; `quan-tri` (màn Quản trị `renderAdm`: duyệt/khóa kỳ, tài khoản, email, nhật ký); thanh menu cố định `#mbar` (← Danh sách · Quy trình · Hướng dẫn · Văn bản luật · ⚙ Quản trị · 👥 Phân quyền `#bAccTop` · số điện thoại · tên + `#whoAct` đăng xuất bản web, mọi màn hình); tự đối chiếu kỳ `autoChk` (`#autoChk`); Lưu ý khi kê khai `#luuY` dưới Quy trình; dán link Google Drive ở Văn bản luật `gdPaste`/`isGd`; khóa kỳ KPI kỳ + cả năm (`renderKpi`, `#kpiHead`/`#kpiKy`, `KPIK`); lọc bảng kê theo tháng `#fKy`; chứng từ khách hàng lưu giữ `KHDOC`/`KHLUU` (`#bcLuu`, email); sơ đồ quy trình `#flowMap` (`FMAP`/`flowMap`); khóa kỳ `co.lock` (`lockOf`/`isLk`/`rowLk`/`anyLk`/`lkCell`/`setLock`/`cfgLk`); email khách hàng `#ovMail` (`openMail`/`mailText`/`mailGo`); tệp văn bản `reffiles/` (`upVbFiles`/`getVbFile`); cửa sổ `#ovRef`: Quy trình (`renderFlow`), Văn bản luật (`renderVb`, kho `refs/{id}`), Lưu ý; nhắc nhở khi vào công ty `showNote`/`coAlerts`, `bao-cao`, `tai-khoan` (phân quyền), `cho-duyet`; chuyển màn bằng `setView()` + `location.hash`, giới hạn theo vai trò bởi `allowed()` |
| `boot`, `ROLE`, `MEM`, `vis()`, `renderAcc`, `setMember` | **Phân quyền** quản trị / nhân viên / khách hàng (xem `docs/phan-quyen.md`). Phần tử có `data-adm` chỉ quản trị thấy |
| `guard`, `snapCloud`, `snapLocal`, `LDB`, `autoSnaps`, `restoreCos`, `renderBk` | **Sao lưu** (xem `docs/sao-luu.md`). Mọi thao tác xóa mới **bắt buộc** `await guard(...)` trước |
| `repCo`, `pubReport(s)`, `renderReport` | Báo cáo tóm tắt cho khách hàng, lưu `reports/{id}` |
| `renderCos`, `CF`, `hanOf`, `#impCos` | Danh sách khách hàng (tìm, lọc, nhóm, hạn sử dụng) + nhập danh sách MST |
| `<script type="application/json" id="tplHTKK">` | Template .xlsx HTKK đã giải nén (không sửa tay) |
| `newCo`, `migCfg`, `DB`, `saveLocal` | Mô hình dữ liệu nhiều doanh nghiệp, lưu localStorage |
| `setCloud`, `save`, `flush`, `pushCo`, `cloudLoad` | Đồng bộ kho mây qua `window.claude.use('db')` |
| `calc`, `keyOf`, `due`, `groups` | **Tính thuế**, gom kỳ (tháng / lần phát sinh), hạn nộp |
| `readPdf`, `parseCSV`, `parseReceipt`, `taxOf`, `isDup` | Đọc và nhận diện biên lai Meta, phát hiện trùng, nhận diện biên lai đã thu thuế |
| `render*` | Vẽ KPI, bảng kê, tổng hợp, tờ khai |
| `htkk*`, `htFix`, `zipStore`, `cfb` | Xuất file .xlsx nhập HTKK (`htFix` bỏ ẩn dòng dữ liệu, mẫu có dòng 28 ẩn) |
| `tk*`, `pdfFromJpegs` | Xuất tờ khai PDF; `tkXlsx` (`#bTkXls`) lưu tờ khai ra Excel |

## Quy ước code

- JS thuần, phong cách nén (một dòng dài, tên ngắn: `$`, `C`, `DB`, `fmt`, `esc`). Giữ đúng phong cách xung quanh khi sửa.
- Luôn dùng `esc()` khi chèn dữ liệu người dùng vào `innerHTML`.
- Làm tròn tiền bằng `Math.round` ở bước cuối của `calc`; hiển thị bằng `fmt`/`fmtA`.
- Tính năng phụ thuộc host (`window.claude.use('db' | 'downloads')`) phải có nhánh dự phòng khi không có.

## Chạy và kiểm thử

- Mở trực tiếp file HTML trên trình duyệt (cần mạng để nạp CDN), hoặc publish thành Claude artifact.
- Kiểm tra cú pháp: `node scripts/kiem-tra.mjs`.
- Thử nhập liệu với file trong `samples/bien-lai/`.
- Bản web riêng: `cd db && docker compose up -d --build` → http://127.0.0.1:8095. Kiểm thử máy chủ xem `server/CLAUDE.md` (chỉ chạy trên CSDL `*_test`).
