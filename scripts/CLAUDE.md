# scripts/ — Công cụ hỗ trợ

- `kiem-tra.mjs`: kiểm tra cú pháp mọi khối `<script>` nội tuyến (`node --check`), kiểm tra template JSON `tplHTKK` hợp lệ, phát hiện `id` trùng trong HTML tĩnh. Số dòng báo lỗi khớp với file HTML.
  - Chạy: `node scripts/kiem-tra.mjs [file.html]`. Thoát với mã 1 nếu có lỗi.

Quy tắc: script viết bằng Node thuần (ESM, không cần `npm install`), chạy được trên Windows (Git Bash / PowerShell). Thông báo bằng tiếng Việt.

## thu-nghiem/ — bộ thử nghiệm trên trình duyệt thật

Chạy: `sh scripts/thu-nghiem/run.sh "$(pwd)"` (cần Edge, ~5 phút). Mỗi kịch bản mở app trong Edge headless (thời gian thật, qua DevTools) với kho dữ liệu giả (`mock.js` mô phỏng đúng quy tắc `db` đã khai báo) và in `RESULT {...}`.

| Kịch bản | Kiểm tra |
|---|---|
| `t1_regress.js` | Bản cũ (`backups/..._0022.html`) và bản mới cho **số thuế giống hệt** trên dữ liệu thật đã sao lưu; mở app không làm đổi dữ liệu mây |
| `t2_admin.js` | Quản trị: tab, danh sách KH, tìm MST, lọc nhóm/hạn, bản chụp đầu tiên, nhắc sao lưu |
| `t3_staff.js` | Nhân viên chỉ thấy KH được giao, không thấy Phân quyền/Xóa DN |
| `t4_kh.js` | Khách hàng chỉ thấy báo cáo của mình, không ghi dữ liệu |
| `t5_none.js` | Chưa cấp quyền: màn chặn, gửi yêu cầu |
| `t6_assign.js` | Duyệt yêu cầu, giao KH, đổi vai trò, gỡ quyền, báo cáo tự cập nhật |
| `t7_backup.js` | Xóa tháng / kê khai / DN đều có bản chụp trước; khôi phục đúng số tiền; bản chụp hỏng bị từ chối |
| `t8_file.js` | Tải file sao lưu, nhập file có bản chụp trước |
| `t9_pick.js` | Màn chọn công ty sau đăng nhập: mở (hiện nhắc nhở, "không nhắc lại hôm nay"), đổi công ty, xóa (có bản chụp), thêm (chạy với `?pick=1`; kịch bản khác vào thẳng khu làm việc) |
| `t11_tongquan.js` | Nút cạnh "← Danh sách" mở cửa sổ: thẻ Lưu ý / Quy trình (6 bước, trạng thái, hạn) / Văn bản luật (thêm, ghim, tìm, lọc, sửa, xóa mềm, khôi phục); chạy cho quản trị và nhân viên |
| `t12_quantri.js` | Màn Quản trị (KPI, bảng chờ duyệt / đã khóa, nhật ký), khóa kỳ chặn sửa / xóa / chuyển biên lai, đổi cách tính, trạng thái nộp; gửi duyệt → trả lại → duyệt & khóa → mở khóa; email báo cáo (Gmail, mailto, nhật ký, văn bản kèm); văn bản: nguồn chính phủ, sửa mục mặc định, tệp lưu kèm tải về; chạy cho quản trị và nhân viên |
| `t13_kyky.js` | Ẩn thông tin công ty trên thanh tab, KPI kỳ gần nhất + cả năm (đổi kỳ, khớp bảng tổng hợp), lọc bảng kê theo tháng (nút xóa dữ liệu tháng theo bộ lọc, từ YC-17 không còn ô chọn tháng riêng), email một kỳ + danh sách chứng từ lưu giữ, hộp chứng từ ở báo cáo khách hàng, sơ đồ quy trình 6 bước; chạy cho quản trị và nhân viên |
| `t15_gon.js` | Thanh tab không còn Lưu trữ / Báo cáo khách hàng, thẻ Hướng dẫn "Bộ hồ sơ lưu trữ", nút email ở Tổng quan, ô ngày dd/mm/yyyy (gõ, từ chối sai, đồng bộ khi code gán giá trị); chạy cho quản trị và nhân viên |
| `t16_hachtoan.js` | Không còn cột Hồ sơ, có dòng nhắc lưu chứng từ; Thiết lập ban đầu chọn TK chi phí (từ chối giá trị sai) và nộp thuế bằng tiền mặt; bảng Hạch toán gợi ý theo TK đã chọn, tick tiền gửi theo từng kỳ; chạy cho quản trị và nhân viên |
| `t18_kps.js` | Tháng không có biên lai: hiện "Chưa xác nhận", bấm Không phát sinh, lưu ghi chú, cảnh báo khi tháng đã xác nhận lại có biên lai, bỏ xác nhận (bấm hai lần); chạy cho quản trị và nhân viên |
| `t19_drive.js` | Đầu trang không còn web, mô tả cạnh logo; không còn chức năng Google Drive (YC-23), kéo thả vẫn đủ; form Thiết lập ban đầu luôn là công ty đang khai (cả khi đổi công ty); thanh cuộn dọc bảng kê, tiêu đề cố định; nút Excel hạch toán; chạy cho quản trị và nhân viên |
| `t24_xuat.js` | Nhập 45 biên lai (5 Meta đã thu thuế, bỏ tích 2): ô lọc tháng tách số kê khai; Excel bảng kê theo tháng / chỉ kê khai / Meta đã thu thuế, dòng tổng; đối chiếu HTKK; bảng kê HTKK đủ 38 dòng, không có biên lai bị loại, không dòng nào bị ẩn (YC-25); nút Lưu Excel tờ khai: 38 dòng + dòng tổng khớp; chạy cho quản trị và nhân viên |
| `t26_menu.js` | Nút Phân quyền chỉ quản trị thấy, số điện thoại trên menu, chỗ nút đăng xuất; nhắc sao lưu ngay dưới thanh doanh nghiệp; KPI cả năm ở trên, kỳ ở dưới; hạch toán chọn ở Kê khai (không còn ở Thiết lập); không còn Tải bản in; hộp tự đối chiếu; Quy trình 6 nút + Lưu ý bên dưới; Văn bản luật link chính phủ, dán link Google Drive (từ chối link khác); chạy cho quản trị và nhân viên |
| `t10_luutru.js` | (Không còn chạy từ YC-16: màn không còn lối vào) Màn Lưu trữ hồ sơ: bảng tình trạng các kỳ, gợi ý từng giấy tờ, thư mục gợi ý, đánh dấu/ghi chú được lưu, lọc kỳ còn thiếu |

So sánh hồi quy: `cmp scripts/thu-nghiem/out_regress_old.txt scripts/thu-nghiem/out_regress_new.txt`. Sau khi đổi công thức thuế có chủ đích thì hai file sẽ khác – khi đó cần `soat-xet-thue` rà soát.
Từ YC-12, bảng tổng hợp kỳ của bản mới có thêm cột "Duyệt · khóa", nên `cmp` báo khác dù số thuế không đổi. So sánh sau khi bỏ các nhãn này:
Từ YC-13 ô `kpi` hiển thị số kỳ + cả năm (khác bản cũ có chủ đích) và bảng tổng hợp có thêm nút "✉ Email": chỉ so `sum` (bỏ nhãn `Duyệt · khóa|Gửi duyệt|Khóa|✉ Email`) và `rows`. Từ YC-16 bỏ cột Hồ sơ: bỏ thêm nhãn `Hồ sơ|hồ sơ n/6`.
`node -e "const f=require('fs'),g=p=>{const t=f.readFileSync(p,'utf8');const j=JSON.parse(t.slice(t.indexOf('RESULT ')+7).split('\n')[0]).data;return JSON.stringify(Object.entries(j).map(([k,v])=>[k,v.sum.replace(/Duyệt · khóa|Gửi duyệt|Khóa|✉ Email|Hồ sơ|hồ sơ \d+\/\d+/g,'').replace(/\s+/g,' '),v.rows]))};console.log(g('scripts/thu-nghiem/out_regress_old.txt')===g('scripts/thu-nghiem/out_regress_new.txt')?'GIỐNG HỆT':'KHÁC')"`
