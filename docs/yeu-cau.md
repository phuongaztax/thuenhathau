# Nhật ký yêu cầu

Mục mới nhất ở trên cùng. Cập nhật bằng skill `/cap-nhat-docs`.

## YC-26 · 2026-12-17 · Gọn menu, KPI năm/kỳ, hạch toán ở Kê khai, tự đối chiếu, Quy trình 6 nút
- **Yêu cầu:** nút đăng xuất cạnh tên quản trị, bỏ thanh tài khoản góc phải dưới; số điện thoại cạnh nút Quản trị; dòng nhắc sao lưu ngay dưới nút Xuất dữ liệu phần mềm; KPI bỏ số biên lai, hạn kỳ, cả năm ở trên có đường kẻ, kỳ đang xem ở dưới; tài khoản hạch toán chuyển từ Thiết lập ban đầu sang Kê khai & hạch toán (TK chi phí, tiền mặt/chuyển khoản); bỏ Tải bản in; tự đối chiếu và cảnh báo; Phân quyền thành nút riêng cạnh Quản trị, chỉ quản trị thấy; Quy trình chỉ 6 nút; Văn bản luật dùng link chính phủ, thêm nút dán tài liệu Google Drive; "Lưu ý khi dùng" đổi thành "Lưu ý khi kê khai thuế nhà thầu", đặt dưới Quy trình.
- **Trạng thái:** Xong
- **Phạm vi đã làm:**
  - Thanh menu `#mbar`: nút `#bAccTop` 👥 Phân quyền (`data-adm`; bản web mở `/tai-khoan`, bản Claude mở màn `tai-khoan`), số điện thoại `a.tel`, ô `#whoAct` cạnh tên. `shim.js` đặt nút Đổi mật khẩu / Đăng xuất vào `#whoAct`, không còn thanh `#tntBar` góc dưới (chỉ dùng khi không có `#whoAct`).
  - `#bkWarn` chuyển lên ngay dưới thanh doanh nghiệp (`.cobar`, nút Xuất dữ liệu phần mềm).
  - `renderKpi`: mỗi thẻ: tên chỉ tiêu, `em.ky` "Cả năm yyyy" có đường kẻ dưới, rồi kỳ đang xem và số lớn; bỏ số biên lai, hạn kỳ.
  - Bỏ fieldset Hạch toán ở Thiết lập ban đầu (dữ liệu `tkcp`, `tknop` giữ nguyên). Bảng Hạch toán gợi ý có ô TK chi phí (lưu `C.tkcp`, kiểm tra chỉ gồm số) và chọn Tiền mặt (1111) / Chuyển khoản (1121) theo kỳ (`nopTk`).
  - Bỏ nút Tải bản in (`#bCopyDecl`). Thêm hộp `#autoChk` (`autoChk(o)`): biên lai đã thu thuế còn tick Tính, mã giao dịch trùng, ngoại tệ thiếu tỷ giá, số tiền ≤ 0, biên lai chưa có ngày, bảng kê HTKK lệch số liệu kỳ, thiếu MST nộp thay, PP trực tiếp, tháng chưa xác nhận không phát sinh, kỳ quá hạn chưa nộp đủ.
  - Quy trình: chỉ còn 6 nút `#flowMap`; bấm một bước mở đúng màn hình (danh sách chi tiết `#flow` ẩn). Bỏ thẻ "Lưu ý khi dùng"; nội dung đặt dưới quy trình (`#luuY`) với tiêu đề "Lưu ý khi kê khai thuế nhà thầu"; hộp nhắc nhở dùng cùng tiêu đề.
  - Văn bản luật: số hiệu mở link nguồn chính phủ (trường `gov`, chưa có thì tìm trên vbpl.vn / chinhphu.vn / gov.vn). Nút "📋 Dán tài liệu từ Google Drive" và "📋 Dán link Google Drive" trong form (đọc bộ nhớ tạm, chỉ nhận drive.google.com / docs.google.com, lưu ở trường `link`); danh sách hiện "📁 Tài liệu Google Drive".
- **Chưa làm / giới hạn:** Văn bản mặc định chưa có link chính phủ trực tiếp (dùng link tìm kiếm). Chỉ lưu link Drive, không tải nội dung tài liệu. Kiểm thử đầu-cuối bản web (`web/test/e2e.mjs`) đã sửa theo nút mới nhưng chưa chạy lại.
- **Tài liệu đã cập nhật:** docs/yeu-cau.md, scripts/CLAUDE.md, CLAUDE.md

## YC-25 · 2026-12-17 · Bảng kê HTKK hiện đủ dòng, tờ khai thêm nút Lưu Excel
- **Yêu cầu:** "vẫn có 3 dòng, tờ khai ngoài nút lưu PDF thêm nút lưu excel"
- **Trạng thái:** Xong
- **Phạm vi đã làm:**
  - Nguyên nhân: trong mẫu HTKK, dòng thứ 4 của mục "I Nhà cung cấp nước ngoài" (dòng 28) bị ẩn (`hidden="true"`). Biên lai từ thứ 4 trở đi được chép từ dòng này nên cũng bị ẩn: file vẫn đủ dữ liệu nhưng Excel/HTKK chỉ hiện 3 dòng.
  - `htkkSheet` + `htFix`: mọi dòng có dữ liệu bỏ ẩn (`hidden="false"`), định dạng ô theo dòng đầu của mục (dòng 27 trong mẫu thiếu định dạng cột K). Áp dụng cho cả 3 mục (ntnn, nccnn, cá nhân không cư trú). Bản .xls (BIFF) vốn không mang cờ ẩn.
  - Nút **Lưu Excel** (`#bTkXls`, `tkXlsx`) cạnh Lưu PDF ở hộp Tờ khai: xuất tờ khai 01/NTNN của kỳ đang chọn ra .xlsx, gồm phần đầu [01]–[05], bảng phần I/II với 15 cột như HTKK, dòng Tổng cộng. Số liệu lấy từ `htkkData()`, cùng nguồn với bảng kê HTKK.
- **Chưa làm / giới hạn:** File Lưu Excel là bản xem/lưu hồ sơ, không phải file nhập HTKK (file nhập vẫn là nút Xuất HTKK).
- **Tài liệu đã cập nhật:** docs/yeu-cau.md, scripts/CLAUDE.md, CLAUDE.md

## YC-24 · 2026-12-17 · Xuất Excel theo bộ lọc, đối chiếu số biên lai khi xuất HTKK
- **Yêu cầu:** "kiểm tra lại chức năng xuất excel, xuất dữ liệu sau khi lọc tháng và loại biên lai, xuất bảng kê đưa vào HTKK đang bị lỗi xuất không đủ chứng từ"
- **Trạng thái:** Xong
- **Kết quả kiểm tra:**
  - Thử với 47 biên lai của một tháng. Bảng kê HTKK (cả .xlsx lẫn .xls trong .zip) có đủ mọi biên lai đang tích "Tính" của kỳ. Không tìm thấy lỗi mất dòng khi chèn thêm dòng vào mẫu.
  - Chỗ lệch nằm ở số đếm của ô lọc tháng: số này tính cả biên lai "Meta đã thu thuế" và biên lai đã bỏ tích. Hai loại này đúng nghiệp vụ là không đưa vào tờ khai. Biên lai chưa có ngày cũng không thuộc kỳ nào.
  - Nút **Tải file Excel** và **Sao chép bảng kê** trước đây xuất toàn bộ biên lai, không theo bộ lọc.
- **Phạm vi đã làm:**
  - `visRows()`: Excel bảng kê và sao chép chỉ lấy các biên lai đang hiện theo bộ lọc tháng (`#fKy`) và loại biên lai (`#flt`), cuối có dòng "Tổng (biên lai tính vào tờ khai)". Tên file theo tháng đang lọc. Thông báo ghi số biên lai và bộ lọc. Sheet tờ khai và hạch toán lấy theo tháng đang lọc nếu tháng đó là một kỳ.
  - Ô lọc tháng ghi tách: "Tháng 10/2026 (45 · 38 kê khai)".
  - Màn Kê khai, dòng thông tin HTKK (`htRecon`): số biên lai vào bảng kê HTKK, số không đưa vào (Meta đã thu thuế / đã bỏ tích "Tính"), cảnh báo biên lai chưa có ngày, và ghi chú khi doanh nghiệp khai theo từng lần phát sinh.
- **Chưa làm / giới hạn:** chưa thử nhập trực tiếp vào phần mềm HTKK. Nếu HTKK vẫn báo thiếu dòng, cần gửi file đã xuất và ảnh màn hình HTKK để kiểm tra.
- **Tài liệu đã cập nhật:** docs/yeu-cau.md, scripts/CLAUDE.md

## YC-23 · 2026-12-17 · Hủy chức năng Google Drive, giữ kéo thả
- **Yêu cầu:** "hủy chức năng google drive, giữa lại phương án kéo thả hóa đơn hoặc file excel"
- **Trạng thái:** Xong
- **Phạm vi đã làm:**
  - Bỏ hết giao diện Google Drive: nút **📁 Google Drive** (YC-19), ô đường dẫn Drive và email phân quyền ở Thiết lập ban đầu (YC-19, YC-20), thanh **Hóa đơn trên Google Drive** theo tháng (YC-21).
  - Bỏ chức năng lấy hóa đơn từ Drive (YC-22). Phần này đang làm dở, chưa đưa lên máy chủ: chưa có mục YC riêng, máy chủ (CSP, `GOOGLE_CLIENT_ID`) giữ nguyên như cũ. Bản lưu nằm ở `backups/…i-yc22.html`.
  - Giữ nguyên cách nhập: kéo thả biên lai PDF, file CSV/Excel, hoặc **Chọn cả thư mục**.
  - Dữ liệu đã nhập (`drive`, `driveAcc`, `driveM`) vẫn giữ trong hồ sơ công ty, chỉ không hiển thị, không bị xóa.
- **Tài liệu đã cập nhật:** docs/yeu-cau.md, docs/cau-truc-du-lieu.md, CLAUDE.md, scripts/CLAUDE.md

## YC-21 · 2026-12-16 · Mở thư mục hóa đơn trên Google Drive theo tháng (đã hủy ở YC-23)
- **Yêu cầu:** "khách chia sẻ 1 thư mục như vậy [thư mục năm, bên trong là các thư mục con 'Hoá đơn thuế T1/2026' … 'T12/2026'], cần thiết lập để gọi thư mục hóa đơn của tháng đó ra kê khai"
- **Trạng thái:** Xong (mở thư mục). Tự đọc hóa đơn từ Drive vào phần mềm: chưa làm.
- **Phạm vi đã làm:**
  - Dưới ô thả biên lai có thanh **📁 Hóa đơn trên Google Drive** (`#dmBar`, `renderDm`), gồm chọn tháng (mặc định tháng trước, danh sách "Tháng mm/yyyy"), nút **Mở thư mục mm/yyyy**, ô dán link và nút **Lưu link**.
  - Link từng tháng lưu ở `co.driveM['yyyy-mm']`. Tháng đã gán thì nút mở thẳng thư mục tháng. Tháng chưa gán thì mở thư mục chung `co.drive` để người dùng vào thư mục tháng và sao chép link. Nếu có `driveAcc` thì thêm `authuser`.
  - Gán theo link, không dựa vào tên thư mục, nên khách đặt tên không thống nhất (T7 / T07) vẫn dùng được.
- **Chưa làm / giới hạn:** phần mềm chưa tự tải hóa đơn từ Drive. Người dùng tải về rồi kéo thả vào phần mềm. Muốn tự đọc thì cần Google Drive API (tài khoản Google Cloud, OAuth).
- **Tài liệu đã cập nhật:** docs/yeu-cau.md, docs/cau-truc-du-lieu.md, scripts/CLAUDE.md, CLAUDE.md

## YC-20 · 2026-12-16 · Email Google phân quyền thư mục Drive của từng khách (đã hủy ở YC-23)
- **Yêu cầu:** "mỗi khách sẽ có 1 google drive khác nhau, nếu cần email phân quyền, bổ sung email phân quyền trong mục thiết lập ban đầu, màn hình chọn công ty làm việc ko cần gắn nút google drive"
- **Trạng thái:** Xong
- **Phạm vi đã làm:**
  - Trường `driveAcc` (email Google được khách chia sẻ thư mục) ở Thiết lập ban đầu, ngay dưới đường dẫn Drive, có kiểm tra định dạng email.
  - Nút **📁 Google Drive** thêm `authuser=<email>` vào đường dẫn, để Google mở bằng đúng tài khoản đó thay vì tài khoản mặc định trên máy.
  - Màn chọn công ty (`body.pick`) không hiện nút Google Drive.
- **Chưa làm / giới hạn:** phần mềm không tự chia sẻ thư mục; khách phải chia sẻ cho email này. Nếu trình duyệt chưa đăng nhập email đó, Google yêu cầu đăng nhập.
- **Tài liệu đã cập nhật:** docs/yeu-cau.md, docs/cau-truc-du-lieu.md, scripts/CLAUDE.md

## YC-19 · 2026-12-16 · Google Drive theo MST (phần Drive đã hủy ở YC-23), đồng bộ bàn làm việc, đầu trang, cuộn bảng kê, Excel hạch toán
- **Yêu cầu:** "tạo đường dẫn đến google của từng khách hàng (mst), kiểm tra lại thông tin bàn làm việc khách hàng phải đồng nhất thông tin, hiện nay thông tin không đồng nhất, bỏ web dichvuketoannhanh.com, phần nội dung thả biên lai ... có khoảng trống phía bên phải cần bố trí lại cho đẹp, tạo thanh trượt dọc trong bảng kê chứng từ thanh toán, phần gợi ý hạch toán cho xuất excel"
- **Trạng thái:** Xong
- **Phạm vi đã làm:**
  - Trường `drive` (đường dẫn thư mục Google Drive của khách) ở Thiết lập ban đầu, chỉ nhận `https://drive.google.com/…` hoặc `https://docs.google.com/…`. Nút **📁 Google Drive** trên thanh doanh nghiệp đang khai (`openDrive`/`driveUrl`): có đường dẫn thì mở thư mục, chưa có thì mở trang tìm kiếm Drive theo MST.
  - Bàn làm việc đồng nhất. Trước đây form Thiết lập ban đầu chỉ nạp công ty một lần lúc mở app, nên có thể hiện một công ty khác với công ty đang khai. Nay `pfSync()` trong `render()` luôn nạp công ty đang khai. Bấm **Sửa** một công ty khác trong danh sách hồ sơ thì bàn làm việc cũng chuyển sang công ty đó.
  - Đầu trang bỏ dichvuketoannhanh.com, chỉ giữ số điện thoại. Đoạn mô tả nằm trong cột chữ cạnh logo, trải hết bề ngang.
  - Bảng kê chứng từ thanh toán có thanh cuộn dọc (`#rowsWrap.vscroll`, cao tối đa 68% màn hình), dòng tiêu đề cố định khi cuộn.
  - Hạch toán gợi ý: tách thành hàm `jeOf(o)`. Có nút **⬇ Excel kỳ này** / **⬇ Excel tất cả các kỳ** (`jeXlsx`), các cột Kỳ, Hạn nộp, STT, Diễn giải, TK Nợ, TK Có, Số tiền. File Excel tổng ("Tải file Excel") có thêm sheet "Hach toan ky chon".
- **Chưa làm / giới hạn:** máy chủ chưa tự đọc biên lai từ Drive (xem đề xuất tự động hóa); nút Drive chỉ mở trang trên trình duyệt.
- **Tài liệu đã cập nhật:** docs/yeu-cau.md, docs/cau-truc-du-lieu.md, CLAUDE.md, scripts/CLAUDE.md

## YC-18 · 2026-12-16 · Ghi nhận tháng không phát sinh nghĩa vụ thuế nhà thầu
- **Yêu cầu:** "có tạo thêm 1 ghi chú ko phát sinh nghĩa vụ (để phân biệt với việc quên không thực hiện hay không)"
- **Trạng thái:** Xong
- **Phạm vi đã làm:**
  - Tổng quan có hộp **Tháng không có biên lai** (`#kps`, `renderKps`, `gapMonths`). Hộp liệt kê các tháng không có biên lai nào được tính, từ tháng đầu tiên có biên lai (hoặc đã xác nhận) đến tháng trước tháng hiện tại.
  - Mỗi tháng có trạng thái "Chưa xác nhận", hoặc "Không phát sinh" kèm ngày xác nhận và ô ghi chú. Nút **Không phát sinh** dùng để ghi nhận; **Bỏ xác nhận** phải bấm hai lần và có bản chụp trước (`guard`).
  - Tháng đã xác nhận không phát sinh mà sau đó lại có biên lai thì hiện cảnh báo mâu thuẫn.
  - Nhắc nhở khi vào công ty (`coAlerts`) liệt kê tối đa 6 tháng chưa có biên lai và chưa xác nhận.
  - Sửa lỗi có từ trước: khi nạp từ kho mây hoặc khôi phục, `newCo` làm rơi các trường `lockLog`, `mlog`, `nopTk`. Nay các trường này (và `kps`) được giữ lại.
- **Chưa làm / giới hạn:** báo cáo và email gửi khách hàng chưa liệt kê các tháng không phát sinh.
- **Tài liệu đã cập nhật:** docs/yeu-cau.md, docs/cau-truc-du-lieu.md, docs/nghiep-vu-thue-nha-thau.md, CLAUDE.md, scripts/CLAUDE.md

## YC-17 · 2026-12-16 · Một bộ lọc thời gian, bỏ nhóm Quản lý khách hàng ở Thiết lập ban đầu, logo mới
- **Yêu cầu:** "có 2 bộ lọc về thời gian, sửa 1 bộ lọc, bỏ phần quản lý khách hàng trong thiết lập ban đầu (trùng), đổi logo"
- **Trạng thái:** Xong
- **Phạm vi đã làm:**
  - Bảng kê chứng từ thanh toán chỉ còn bộ lọc tháng `#fKy`; bỏ ô chọn tháng cần xóa `#delMonth`. Nút xóa đổi theo tháng đang lọc ("Xóa dữ liệu tháng mm/yyyy"), bị tắt khi đang xem tất cả các tháng; vẫn bấm hai lần và chụp bản sao lưu trước khi xóa.
  - Thiết lập ban đầu ẩn nhóm "Quản lý khách hàng" (loại hình, gói, hạn sử dụng, nhóm). Các trường vẫn nằm ẩn trong form nên khi lưu dữ liệu cũ không bị xóa.
  - Logo FCT · ketoan.net.vn mới ở đầu trang ứng dụng và ở các trang đăng nhập / tài khoản của bản web (`web/public/logo.png`).
- **Chưa làm / giới hạn:** chưa đổi biểu tượng tab trình duyệt (favicon).
- **Tài liệu đã cập nhật:** docs/yeu-cau.md, scripts/CLAUDE.md

## YC-16 · 2026-12-16 · Hạch toán nộp thuế tiền mặt/tiền gửi, TK chi phí, bỏ cột Hồ sơ
- **Yêu cầu:** "thêm hạch toán nộp thuế bằng tiền mặt hoặc tiền gửi ngân hàng (có thể tick chọn để định khoản đúng), để hạch toán được chuẩn, phần thiết lập ban đầu cho chọn tài khoản chi phí hạch toán, bảng tổng hợp khai theo kỳ xóa cột hồ sơ hiện nhắc nhở khách hàng thôi ko phải trách nhiệm của app với theo dõi"
- **Trạng thái:** Xong
- **Phạm vi đã làm:**
  - Thiết lập ban đầu có nhóm **Hạch toán**: tài khoản chi phí quảng cáo (`tkcp`, gợi ý 6418/6428/6421/6422/641/642, chỉ nhận số) và "Nộp thuế nhà thầu bằng" tiền gửi 1121 / tiền mặt 1111 (`tknop`).
  - Bảng Hạch toán gợi ý: dùng `tkcp` cho bút toán chi phí; có nút chọn Tiền mặt (1111) / Tiền gửi ngân hàng (1121) cho từng kỳ (`nopTk[kỳ]`), áp vào bút toán nộp thuế GTGT và TNDN nộp thay. Kỳ đã khóa hoặc chờ duyệt thì khóa nút chọn. Bút toán thanh toán cho Meta vẫn Có 112.
  - Bỏ cột Hồ sơ ở bảng tổng hợp kỳ, ở danh sách khách hàng và ở báo cáo khách hàng; bỏ nhắc "bộ hồ sơ lưu còn thiếu"; thay bằng dòng nhắc khách hàng tự lưu chứng từ gốc. Bước 6 của quy trình thành "Nhắc khách hàng lưu chứng từ", nút mở Hướng dẫn › Bộ hồ sơ lưu trữ. Màn `luu-tru` không còn lối vào (mã và dữ liệu `docs` cũ giữ nguyên).
- **Chưa làm / giới hạn:** chọn tài khoản chỉ ảnh hưởng bảng gợi ý, chưa xuất file bút toán sang phần mềm kế toán.
- **Tài liệu đã cập nhật:** docs/yeu-cau.md, docs/cau-truc-du-lieu.md, docs/nghiep-vu-thue-nha-thau.md (rà soát hạch toán), CLAUDE.md, scripts/CLAUDE.md

## YC-15 · 2026-12-16 · Gọn menu, bộ hồ sơ vào Hướng dẫn, ngày dd/mm/yyyy, nhắc nộp
- **Yêu cầu:** "về phần bộ hồ sơ lưu trữ đưa vào mục hướng dẫn, bỏ menu lưu trữ hồ sơ, nhắc lại trong mail khi gửi cho khách, phần tổng quan và báo cáo khách hàng đang trùng nhau (bỏ báo cáo khách hàng), chỉnh định dạng ngày/tháng/năm (dd/mm/yyyy), nếu tôi liên kết với google drive để máy tự sao lưu định kỳ được không hoặc sẽ nhận được nhắc nhở qua 1 công cụ nào trên màn hình điện thoại, máy tính ngày 01 đến ngày 20 phải nộp báo cáo thuế nhà thầu, nếu báo cáo đã nộp thì nhắc nộp thuế, email cho khách hàng mỗi ngày nếu chưa đóng thuế nhà thầu"
- **Trạng thái:** Đang làm (phần giao diện xong; sao lưu Google Drive và nhắc nhở chờ người dùng chọn kênh)
- **Phạm vi đã làm:**
  - Hướng dẫn có thẻ mới "Bộ hồ sơ lưu trữ" (`g5`): danh sách giấy tờ, gợi ý `DOCH`, cách đặt tên file, chứng từ khách hàng phải lưu (`KHDOC`/`KHLUU`). Thẻ này cũng nằm trong menu Hướng dẫn.
  - Bỏ hai tab "Lưu trữ hồ sơ" và "Báo cáo khách hàng" khỏi thanh tab. Màn `luu-tru` vẫn mở được từ ô Hồ sơ của bảng tổng hợp và từ bước 6 của quy trình. Màn `bao-cao` vẫn là màn chính của khách hàng (kh).
  - Tổng quan có nút "✉ Gửi email cho khách hàng" (`#tqMail` → `openMail`). Email vẫn mặc định kèm danh sách chứng từ khách hàng phải lưu.
  - Ẩn khung "Tên doanh nghiệp / Mã số thuế / Phương pháp tính thuế GTGT" cạnh vùng thả biên lai (`.co` có `hidden`, vùng thả biên lai chiếm cả hàng). Các thông tin này vẫn sửa trong hộp Thông tin doanh nghiệp.
  - Ô ngày hiện và nhập theo dạng dd/mm/yyyy: mỗi `input[type=date]` có thêm ô chữ `.dtx` (bọc trong `.dpk`) và nút 📅 để mở lịch. `isoDmy` đọc được d/m/yyyy, d-m-yyyy và ddmmyyyy. Dữ liệu bên trong vẫn lưu dạng yyyy-mm-dd như cũ, không cần chuyển đổi dữ liệu.
- **Chưa làm / giới hạn:**
  - Tự sao lưu lên Google Drive (rclone trên VPS) cần người dùng cấp quyền Google một lần.
  - Nhắc nhở trên điện thoại/máy tính: từ ngày 01 đến 20 nhắc nộp tờ khai, đã nộp thì nhắc nộp thuế.
  - Gửi email hằng ngày cho khách chưa nộp thuế cần tài khoản SMTP và tác vụ chạy theo lịch trên máy chủ.
- **Tài liệu đã cập nhật:** docs/yeu-cau.md, CLAUDE.md, scripts/CLAUDE.md

## YC-14 · 2026-12-16 · Tài khoản xem báo cáo cho khách hàng theo MST
- **Yêu cầu:** "tạo tài khoản xem cho khách đăng nhập là mã số thuế công ty (pass : report@ + mã số thuế)"
- **Trạng thái:** Xong (bản web VPS)
- **Phạm vi đã làm:**
  - `web/scripts/tao-tk-khach.mjs`: mỗi doanh nghiệp có MST hợp lệ (10 số hoặc 10-3) → tài khoản vai trò `kh`, tên đăng nhập = MST, mật khẩu `report@` + MST, `members/{uid}.cos=[id doanh nghiệp]`. Chạy lại an toàn: tài khoản đã có giữ nguyên mật khẩu (trừ `--dat-lai`), chỉ bổ sung quyền. `--bat-doi-mat-khau`: bắt đổi ở lần đầu. Bỏ qua chủ sở hữu, người đang có vai trò khác, doanh nghiệp đã xóa / chưa có MST.
  - Ứng dụng: `fillReports()` – quản trị mở phần mềm thì đăng báo cáo `reports/{uid}` cho khách hàng chưa có báo cáo (tài khoản tạo bằng script chưa có báo cáo).
  - Đã chạy trên VPS 2026-12-16: tạo 2 tài khoản (2 doanh nghiệp). Sao lưu CSDL trước khi chạy: `/opt/thuenhathau/backups/truoc-tk-khach_*.dump`.
- **Chưa làm / giới hạn:**
  - Mật khẩu đoán được từ MST (MST là thông tin công khai): ai biết MST đều xem được báo cáo. Người dùng chọn cách này; nên bật `--bat-doi-mat-khau` hoặc cho khách tự đổi ở `/doi-mat-khau`.
  - Doanh nghiệp thêm sau: chạy lại `docker exec fct-web node scripts/tao-tk-khach.mjs` trên VPS (chưa tự động khi thêm doanh nghiệp).
  - Khách chỉ thấy báo cáo sau khi quản trị mở phần mềm ít nhất một lần.
- **Kiểm thử:** CSDL thử: tạo/chạy lại/bỏ qua đúng; đăng nhập MST → vai trò kh, không xem được danh sách doanh nghiệp, không đọc báo cáo người khác. t2, t4, t6 không lỗi JS. Đăng nhập thật trên https://fct.ketoan.net.vn đạt.
- **Tài liệu đã cập nhật:** `docs/yeu-cau.md`, `docs/phan-quyen.md`, `web/CLAUDE.md`

## YC-13 · 2026-12-15 · Thanh tab gọn, lọc bảng kê theo tháng, KPI theo kỳ + cả năm, email một kỳ, chứng từ khách hàng lưu giữ, sơ đồ quy trình, Next.js
- **Yêu cầu:** "phần thông tin công ty không cần thiết hiện ra ở đây, mục chứng từ thanh toán khi lọc từng tháng vẫn hiện hết không đúng tháng cần tìm, số liệu thể hiện kỳ gần nhất ví dụ tháng 11 và số liệu tổng của năm, phần gửi mail cho khách hàng, cho phép gửi 1 kỳ, nhắc nhở khách hàng có trách nhiệm lưu giữ chứng từ gốc (làm danh sách chứng từ khách hàng cần lưu trữ), phần quy trình có thể vẽ thành sơ đồ không (chốt 6 bước), triển khai làm giao diện web bằng nextjs hoàn chỉnh, đưa github, domain và host đang ở inet: fct.ketoan.net.vn"
- **Trạng thái:** Xong phần HTML; Next.js xong bước 1 (vỏ Next), đã đưa GitHub, đã chạy trên VPS
- **Phạm vi đã làm:**
  - Thanh tab khu làm việc: ẩn dòng thông tin công ty `#curCo` (MST, phương pháp, số biên lai…). Tên + MST vẫn có ở `#coNow` trên thanh doanh nghiệp. `#curCo` vẫn được cập nhật vì các kịch bản thử đọc nó.
  - Chứng từ thanh toán: bộ lọc mới `#fKy` (Tất cả các tháng / từng tháng có số biên lai / Chưa có ngày) lọc bảng `#rows`; trước đây ô `#delMonth` chỉ để chọn tháng cần xóa nên bảng không lọc. Chọn tháng ở `#fKy` hoặc `#delMonth` thì ô còn lại đi theo; dòng tổng ghi "(theo bộ lọc)".
  - KPI đầu trang: số liệu của **một kỳ** (mặc định kỳ gần nhất, đổi bằng `#kpiKy` trong `#kpiHead`), dòng dưới là **lũy kế cả năm** của kỳ đó; kỳ chọn nhớ theo từng công ty (`KPIK[C.id]`, không lưu). Biên lai chưa có ngày không vào KPI (có ghi số lượng).
  - Email khách hàng: ô **Kỳ báo cáo** (tất cả / các kỳ chưa hoàn thành / từng kỳ) thay cho ô tích "Chỉ các kỳ chưa hoàn thành"; chọn một kỳ thì email ghi chi tiết DT tính thuế, GTGT, TNDN, hạn nộp, tình trạng. Nút **✉ Email** trên từng dòng bảng tổng hợp kỳ mở sẵn kỳ đó. Ô tích **Nhắc lưu giữ chứng từ gốc** (mặc định bật) thêm danh sách `KHDOC` (6 loại) + thời hạn lưu `KHLUU`.
  - Báo cáo khách hàng: hộp `#bcLuu` "Chứng từ gốc Quý công ty cần lưu giữ" (6 loại, thời hạn, trách nhiệm thuộc doanh nghiệp); in kèm báo cáo.
  - Quy trình: sơ đồ 6 bước `#flowMap` (3 cột, đường đi hình chữ S; màn hẹp thành 1 cột), bước đã xong có ✓, bước tiếp theo được viền nổi; bấm ô để cuộn tới giải thích chi tiết bên dưới.
- **Chưa làm / giới hạn:**
  - Không đổi công thức thuế; bảng tổng hợp kỳ giống hệt bản cũ (chỉ thêm nút ✉ Email). KPI đổi cách hiển thị có chủ đích nên ô `kpi` trong file hồi quy khác bản cũ.
  - Thời hạn lưu 10 năm lấy theo Luật Kế toán 2015 Điều 41 và NĐ 174/2016 Điều 12 `[cần xác minh nếu có văn bản thay thế]`.
  - Next.js (người dùng chọn "vỏ Next trước"): thư mục `web/`. Next 16 phục vụ trang đăng nhập / đổi mật khẩu / tài khoản bằng React, API giống `server/` và ứng dụng HTML tại `/`. Màn hình tính thuế chưa viết lại bằng React (bước sau).
  - CSDL: hosting cPanel (người dùng chọn) thường chỉ có MySQL, nên `web/lib/db.mjs` chạy được cả PostgreSQL và MySQL/MariaDB.
  - Đóng gói `goi-cpanel.zip` + hướng dẫn `docs/trien-khai-cpanel.md`; GitHub Actions `.github/workflows/ban-web.yml`.
  - Đã đưa lên GitHub `phuongaztax/thuenhathau` (người dùng chọn **công khai**, 2026-12-15). Không có mật khẩu hay dữ liệu khách hàng trong kho; GitHub Actions build + kiểm thử MariaDB + đóng gói đạt.
  - Hosting iNet cPanel chỉ có Node 16 → người dùng chuyển sang VPS azvps (42.96.2.64). **Đã chạy 2026-12-15:** https://fct.ketoan.net.vn (Docker `fct-db`/`fct-web`/`fct-backup` ở `/opt/thuenhathau`, Caddy dùng chung `/opt/caddy`); đã tạo chủ sở hữu, chưa chuyển dữ liệu từ máy. Xem `docs/trien-khai-vps.md`.
  - Kiểm thử Next: API 17/17 trên PostgreSQL và trên MariaDB 10.11; e2e Edge đạt hết, số thuế khớp bản Claude.
- **Kiểm thử:** `t13_kyky.js` (quản trị và nhân viên) đạt hết; bộ 17 kịch bản không lỗi JS; bảng tổng hợp kỳ khớp bản cũ.
- **Tài liệu đã cập nhật:** `docs/yeu-cau.md`, `docs/nghiep-vu-thue-nha-thau.md` (mục 7), `docs/trien-khai-cpanel.md`, `docs/phan-quyen.md`, `CLAUDE.md`, `web/CLAUDE.md`, `server/CLAUDE.md`, `scripts/CLAUDE.md`

## YC-12 · 2026-12-15 · Màn hình Quản trị, duyệt và khóa kỳ, email khách hàng, nguồn chính phủ và tệp văn bản
- **Yêu cầu:** "Quản trị có màn hình riêng, có thể cấp quyền bổ sung tài khoản, duyệt hồ sơ, nút báo cáo khách hàng cho phép gửi mail báo cáo công việc cho khách hàng hoặc gửi các văn bản luật liên quan, có chức năng khóa theo kỳ tháng/từng lần phát sinh để tránh thao tác sai trên các dữ liệu đã xử lý, phần văn bản thêm link dẫn chứng từ nguồn chính phủ, hoặc cho tải file lưu."
- **Trạng thái:** Xong. Bản Claude chưa xuất bản.
- **Phạm vi đã làm:**
  - **Màn Quản trị** (`#adm`, view `quan-tri`, nút **⚙ Quản trị** trên thanh menu cố định, chỉ quản trị thấy):
    - Ô số liệu: khách hàng, kỳ chưa nộp xong, kỳ quá hạn, chờ duyệt, đã khóa, yêu cầu truy cập, thành viên.
    - Bảng **Hồ sơ chờ duyệt**, **Kỳ đã nộp xong nhưng chưa khóa**, **Kỳ đã khóa**, mỗi dòng có nút thao tác.
    - **Tài khoản & phân quyền**: nút mở màn Phân quyền (duyệt yêu cầu, giao khách hàng). Bản web riêng có thêm nút "Tạo / quản lý tài khoản đăng nhập" (`/tai-khoan`).
    - **Báo cáo & email**: từng khách hàng, email, số kỳ chưa xong, lần soạn email gần nhất, nút "✉ Soạn email".
    - **Nhật ký duyệt / khóa** (30 thao tác gần nhất).
  - **Duyệt và khóa kỳ** (theo kỳ khai: tháng hoặc từng lần thanh toán), cột "Duyệt · khóa" ở bảng tổng hợp kỳ:
    - Nhân viên: **Gửi duyệt**, **Rút lại**. Quản trị: **Duyệt & khóa**, **Trả lại** (kèm lý do), **Khóa** trực tiếp, **Mở khóa** (kèm lý do).
    - Kỳ **chờ duyệt** hoặc **đã khóa** không sửa được:
      - Không thêm, sửa, xóa biên lai; không chuyển biên lai vào kỳ đó.
      - Nhập file bỏ qua biên lai thuộc kỳ đó.
      - Không xóa tháng, xóa kỳ hay xóa toàn bộ biên lai.
      - Không đổi trạng thái nộp tờ khai/thuế.
      - Không đổi cách tính thuế, thuế suất, tỷ giá mặc định, kỳ khai của doanh nghiệp.
    - Bộ hồ sơ lưu (tích giấy tờ) vẫn cập nhật được.
    - Kỳ bị trả lại: lý do hiện ở bảng kỳ và trong nhắc nhở khi vào công ty.
    - Báo cáo khách hàng ghi "Đã chốt" cho kỳ đã khóa.
  - **Email cho khách hàng** (`#ovMail`), mở từ: nút "✉ Gửi email cho khách hàng" ở tab Báo cáo khách hàng, màn Quản trị, hoặc nút "✉ Gửi" ở từng văn bản luật.
    - Chọn khách hàng. Nội dung gồm báo cáo các kỳ (hoặc chỉ kỳ chưa xong), nhắc hạn nộp, văn bản luật kèm liên kết. Nội dung sửa được.
    - Bấm **Mở Gmail** (soạn sẵn trên Gmail web) hoặc **Mở ứng dụng email** (mailto). Nếu nội dung dài, phần mềm sao chép để dán.
    - Mỗi lần mở email ghi vào nhật ký `mlog` của doanh nghiệp.
  - **Văn bản luật:**
    - Trường **Liên kết nguồn chính phủ** chỉ nhận trang https của cơ quan nhà nước (…gov.vn, chinhphu.vn, vbpl.vn, quochoi.vn). Có lối tắt tới vbpl.vn, vanban.chinhphu.vn, Công báo, gdt.gov.vn, cùng liên kết "Tìm nguồn chính phủ" theo số hiệu (tìm kiếm Google giới hạn trong các trang nhà nước).
    - 9 văn bản mặc định có thêm nút **Sửa**, để bổ sung nguồn chính phủ, ghi chú và tệp; số hiệu và tên giữ nguyên.
    - **Tệp lưu kèm** tối đa 3 MB mỗi tệp, tải về được. Bỏ tệp khỏi văn bản không xóa dữ liệu tệp.
  - **Máy chủ web riêng** (`store.mjs`):
    - Nhân viên không sửa, thêm, bớt biên lai của kỳ đã khóa (mã lỗi `locked`, HTTP 409).
    - Khi nhân viên lưu doanh nghiệp, máy chủ giữ nguyên các kỳ khóa và cách tính thuế; nhân viên không tự khóa được.
    - Có thêm kho `reffiles`.
- **Chưa làm / giới hạn:**
  - Phần mềm **không tự gửi email** (không có máy chủ SMTP); người dùng bấm Gửi trong Gmail hoặc ứng dụng email. Tệp văn bản phải tải về rồi đính kèm thủ công. Nhật ký `mlog` ghi lần *mở* email, không xác nhận đã gửi.
  - Bản Claude: khóa kỳ chỉ được kiểm tra trong giao diện. Quy tắc `db` không xét được nội dung kỳ, nên người có quyền ghi vẫn có thể ghi trực tiếp vào kho. Bản web riêng có chặn ở máy chủ.
  - Quản trị không bị máy chủ chặn khi sửa kỳ khóa: đây là chủ đích, để mở khóa và khôi phục được.
  - Tệp văn bản chiếm dung lượng kho dữ liệu; ở bản Claude nên dùng ít, ưu tiên dán liên kết nguồn chính phủ.
  - Liên kết nguồn chính phủ của 9 văn bản mặc định chưa được điền sẵn (chưa kiểm chứng đường dẫn chính xác). `[cần xác minh]` khi bổ sung.
- **Đã kiểm thử:** `t12_quantri.js` cho quản trị và nhân viên; toàn bộ kịch bản trình duyệt (số thuế giống hệt sau khi bỏ nhãn cột mới); 17 kiểm thử API (thêm `reffiles` và khóa kỳ); e2e máy chủ.
- **Tài liệu đã cập nhật:** `docs/yeu-cau.md`, `docs/cau-truc-du-lieu.md`, `docs/phan-quyen.md`, `CLAUDE.md`, `server/CLAUDE.md`, `scripts/CLAUDE.md`.

## YC-11 · 2026-12-15 · Đổi logo FCT; thanh menu cố định luôn hiển thị
- **Yêu cầu:** "Đổi logo (ảnh FCT · ketoan.net.vn). Phần hướng dẫn, quy trình, văn bản luật: menu cố định luôn hiển thị để người dùng tra cứu, không phụ thuộc vào việc ở trang danh sách hay trang làm việc."
- **Trạng thái:** Xong. Bản Claude chưa xuất bản.
- **Phạm vi đã làm:**
  - **Logo:**
    - Ảnh người dùng gửi, cắt viền trắng, thu về 322×160 px, nhúng base64 trong file HTML (~10 KB); hiện trên nền trắng bo góc ở đầu trang.
    - Biểu tượng tab (favicon) là phần chữ FCT và vòng elip, 64×64 px.
    - Bản web riêng: trang đăng nhập, đổi mật khẩu, tài khoản dùng `/logo.png` và `/favicon.png` (`server/public/`).
    - Chữ "dichvuketoannhanh.com | ĐT" dưới tiêu đề giữ nguyên.
  - **Thanh menu cố định** (`#mbar`) tách khỏi đầu trang, dính ở mép trên khi cuộn, gồm: ← Danh sách doanh nghiệp · Quy trình · Hướng dẫn ▾ · Văn bản luật · tên người dùng.
    - Thanh tab khu làm việc dính ngay dưới thanh menu (biến CSS `--mbh` theo chiều cao thanh menu).
    - Bỏ nút "← Danh sách" trùng ở thanh tab.
  - Quy trình và Văn bản luật hiện ở mọi màn hình và với mọi vai trò:
    - **Quy trình** ở màn danh sách, với khách hàng hoặc người chưa có quyền: là quy trình chung 6 bước, không có trạng thái công ty.
    - **Văn bản luật** với khách hàng hoặc người chưa có quyền: chỉ 9 văn bản mặc định, không thêm/sửa, không đọc kho `refs/`.
- **Đã kiểm thử:** `t11` (logo, thanh menu còn hiện khi cuộn), `t9` (menu ở màn danh sách, quy trình chung), `t4` (khách hàng xem Văn bản luật chỉ đọc), cả bộ kịch bản, API, e2e máy chủ.
- **Tài liệu đã cập nhật:** `docs/yeu-cau.md`, `CLAUDE.md`, `server/CLAUDE.md`.

## YC-10 · 2026-12-15 · Quy trình, Hướng dẫn, Văn bản luật cạnh nút Danh sách; nhắc nhở khi vào công ty
- **Yêu cầu:** "Quy trình, hướng dẫn, văn bản luật để kế bên nút danh sách doanh nghiệp; lưu ý khi dùng có thể hiện thông báo nhắc nhở khi vào công ty."
- **Trạng thái:** Xong. Bản Claude chưa xuất bản.
- **Phạm vi đã làm:**
  - Thanh trên cùng: **← Danh sách doanh nghiệp · Quy trình · Hướng dẫn ▾ · Văn bản luật** nằm liền nhau bên trái.
    - Ở màn danh sách: ẩn nút quay lại và Quy trình (vì Quy trình theo công ty).
    - Khách hàng và người chưa được cấp quyền: không thấy Quy trình và Văn bản luật.
  - Quy trình và Văn bản luật mở trong **cửa sổ** (`#ovRef`), có thẻ chuyển Quy trình / Văn bản luật / Lưu ý khi dùng. Màn Tổng quan bỏ khung thẻ ở cuối trang (thay cho YC-9).
  - **Nhắc nhở khi vào công ty** (`#ovNote`): mỗi lần bấm Mở một công ty từ danh sách, hiện cửa sổ "Nhắc nhở · tên công ty":
    - **Việc cần làm của doanh nghiệp:** chưa có MST nộp thay; từng kỳ chưa nộp tờ khai/tiền thuế kèm hạn và số ngày còn lại/quá hạn; kỳ đã xong nhưng hồ sơ lưu còn thiếu (tối đa 3 kỳ); chưa có biên lai.
    - Bên dưới là **Lưu ý khi dùng**.
    - Có nút "Xem quy trình", "Đã hiểu" và ô "Không nhắc lại hôm nay" (`localStorage` khóa `tnt-nhac-an`).
    - Không hiện khi tải lại trang trong khu làm việc, khi thêm công ty mới, hoặc với khách hàng.
- **Đã kiểm thử:** `t11_tongquan` (22 mục, quản trị + nhân viên), `t9_pick` thêm kiểm tra nhắc nhở, cả bộ kịch bản, so số thuế, e2e máy chủ.
- **Tài liệu đã cập nhật:** `docs/yeu-cau.md`, `docs/cau-truc-du-lieu.md`, `scripts/CLAUDE.md`, `CLAUDE.md`.

## YC-9 · 2026-12-15 · Tổng quan: thêm Quy trình và Văn bản luật
- **Yêu cầu:** "Phần tổng quan có mục lưu ý khi dùng, thêm menu quy trình: đăng ký MST đến hạn kê khai và nộp; thêm mục văn bản luật (đây là mục chung để tham khảo hoặc lưu dấu trong quá trình làm việc)."
- **Trạng thái:** Xong. Bản Claude chưa xuất bản.
- **Phạm vi đã làm:**
  - Cuối màn Tổng quan có 3 thẻ: **Lưu ý khi dùng** (nội dung cũ), **Quy trình**, **Văn bản luật**.
  - **Quy trình** 6 bước theo doanh nghiệp đang mở, mỗi bước có trạng thái và nút mở đúng màn:
    1. Đăng ký MST nộp thay: đã có MST nộp thay và ngày cấp chưa; ngày thanh toán đầu trong phần mềm (để đối chiếu hạn 10 ngày làm việc; phần mềm **không** tự tính hạn này).
    2. Thu thập biên lai (số biên lai).
    3. Tính thuế, lập tờ khai (kỳ đang theo dõi và số thuế).
    4. Nộp tờ khai, 5. Nộp tiền thuế: đã nộp kèm ngày, hoặc hạn nộp và số ngày còn lại / quá hạn (dùng `due`, không đổi công thức).
    6. Lưu hồ sơ (x/6).
    - Kỳ đang theo dõi = kỳ cũ nhất chưa xong; hết kỳ chưa xong thì là kỳ mới nhất.
  - **Văn bản luật** là mục chung mọi doanh nghiệp, lưu ở `refs/{id}`:
    - 9 văn bản mặc định (lấy từ slide Căn cứ + Luật Kế toán, NĐ 174/2016), không sửa/xóa được.
    - Quản trị và nhân viên thêm văn bản hoặc ghi chú (loại, số hiệu, ngày, tên, liên kết, ghi chú), ghim lên đầu, tìm, lọc theo loại, sửa.
    - Xóa là xóa mềm, có "Hiện mục đã xóa" để khôi phục. Bản web riêng còn lưu mọi bản cũ trong `doc_history`.
  - Máy chủ: thêm `refs` vào `TOPS` và luật đọc/ghi (quản trị, nhân viên; khách hàng bị chặn). Bản Claude dùng quy tắc gốc, không cần khai báo thêm.
- **Đã kiểm thử:**
  - `t11_tongquan` 19 mục, chạy cho quản trị và nhân viên.
  - API máy chủ 15/15 (thêm kiểm thử `refs`).
  - Cả bộ kịch bản, so số thuế, e2e máy chủ.
- **Tài liệu đã cập nhật:** `docs/yeu-cau.md`, `docs/phan-quyen.md`, `docs/cau-truc-du-lieu.md`, `scripts/CLAUDE.md`, `server/CLAUDE.md`, `CLAUDE.md`.
- **Cần xác minh:** ngày ban hành của các văn bản 2025–2026 trong danh sách mặc định chưa điền; tên trích yếu ghi theo nội dung đang dùng trong app.

## YC-8 · 2026-12-15 · Menu "Lưu trữ hồ sơ" gợi ý công ty lưu hồ sơ
- **Yêu cầu:** "Bộ hồ sơ lưu này nên tạo 1 menu lưu trữ để gợi ý công ty lưu hồ sơ."
- **Trạng thái:** Xong. Bản Claude chưa xuất bản.
- **Phạm vi đã làm:**
  - Tab mới **Lưu trữ hồ sơ** trong khu làm việc (view `luu-tru`, sau "Kê khai & hạch toán"). Bộ hồ sơ lưu theo kỳ chuyển từ màn kê khai sang đây; màn kê khai còn ô tóm tắt "hồ sơ x/6" và nút "Mở Lưu trữ hồ sơ".
  - Bảng **Tình trạng hồ sơ các kỳ**: mỗi kỳ một dòng, ✓/– cho 6 giấy tờ, tổng x/6, nút "Xem" để chọn kỳ; lọc "Chỉ kỳ còn thiếu"; dòng tóm tắt số kỳ đủ hồ sơ và số giấy tờ còn thiếu.
  - Mỗi giấy tờ có **gợi ý lấy ở đâu** và **tên file gợi ý** (`{số thứ tự}_{loại}_{kỳ}.pdf`). Mỗi kỳ có **thư mục gợi ý** `NTNN_{MST}/{năm}/{kỳ}` với nút chép.
  - Khung **Gợi ý cách lưu trữ**: thư mục theo kỳ, giữ file gốc, lưu 2 nơi, thời hạn lưu tối thiểu 10 năm (Luật Kế toán 2015 Điều 41; Nghị định 174/2016/NĐ-CP Điều 12), ghi nơi lưu vào ô ghi chú.
  - Không đổi cấu trúc dữ liệu: vẫn dùng `docs[kỳ][loại] = {ok, note}`.
- **Đã kiểm thử:** `t10_luutru` (14 mục, dữ liệu demo và dữ liệu thật), cả bộ kịch bản, so số thuế với bản cũ.
- **Tài liệu đã cập nhật:** `docs/yeu-cau.md`, `scripts/CLAUDE.md`, `CLAUDE.md`.

## YC-7 · 2026-12-15 · Trạng thái kỳ có ngày nộp; tách biệt doanh nghiệp khi làm việc
- **Yêu cầu:** "Trạng thái: cho chọn nhiều: nộp tờ khai, nộp thuế, hoặc bố cục mới dạng ngày nộp tờ khai và ngày nộp thuế để tiện tra cứu. Khi đã chọn 1 doanh nghiệp làm việc thì vào đúng cơ sở dữ liệu của doanh nghiệp đó; muốn chọn doanh nghiệp khác thì quay lại danh sách. Khi vào 1 công ty làm việc thì không thấy được các công ty khác."
- **Trạng thái:** Xong. Bản Claude chưa xuất bản.
- **Phạm vi đã làm:**
  - Cột trạng thái kỳ có hai mục "☑ Tờ khai [ngày]" và "☑ Nộp thuế [ngày]". Tích một mục thì ngày tự điền là hôm nay, nhập ngày thì mục tự được tích, bỏ tích thì xóa ngày. Tích đủ hai mục hiện **Hoàn thành**.
  - Trường mới `nop` (xem `docs/cau-truc-du-lieu.md`). Dữ liệu cũ không bị đổi: kỳ đang ở trạng thái "Đã nộp tờ khai" hiện ô Tờ khai đã tích, chưa có ngày.
  - Lịch nộp dưới tên công ty và báo cáo khách hàng hiện ngày: "Tờ khai dd/mm/yyyy · Nộp thuế dd/mm/yyyy".
  - Khu làm việc chỉ có dữ liệu của công ty đang mở:
    - Bỏ ô chọn doanh nghiệp và nút "+ Thêm doanh nghiệp" ở đầu trang; thay bằng tên công ty cố định.
    - Bỏ các tab Khách hàng, Sao lưu, Phân quyền khỏi khu làm việc.
    - Danh sách hồ sơ chỉ còn công ty đang mở, bỏ nút "Nhập mới".
    - Xóa công ty đang mở thì quay về danh sách.
  - "Sao lưu & khôi phục" và "Phân quyền" là màn chung, mở từ nút trên màn danh sách; có nút "← Danh sách doanh nghiệp" để quay lại.
  - Thêm khách hàng mới: form hồ sơ ẩn các tab và số liệu của công ty cũ; lưu xong thì vào làm việc với công ty mới.
- **Đã kiểm thử:**
  - `t9_pick` 26 mục, các kịch bản cũ đã chỉnh theo bố cục mới.
  - Số thuế giống hệt bản cũ; kịch bản hồi quy và e2e chỉ so phần số liệu, bỏ qua ô trạng thái.
  - e2e máy chủ đều đạt, gồm dữ liệu thật trạng thái cũ hiện đúng và mở app không ghi đổi dữ liệu.
- **Tài liệu đã cập nhật:** `docs/yeu-cau.md`, `docs/cau-truc-du-lieu.md`.

## YC-6 · 2026-12-15 · Gọn bảng danh sách công ty, gộp lịch nộp dưới tên
- **Yêu cầu:** "Tại cửa sổ danh sách, bảng khách hàng bỏ cột gói dịch vụ, hạn sử dụng, nhóm (bỏ luôn tag nhóm), gộp lịch nộp tờ khai bên dưới tên công ty, có nút sổ ra để xem; nếu đã nộp tờ khai và tiền thuế thì hiện Hoàn thành; thiết kế gọn, đơn giản." Kèm yêu cầu trước đó "chưa có nút quay lại màn hình danh sách doanh nghiệp".
- **Trạng thái:** Xong. Bản Claude chưa xuất bản.
- **Phạm vi đã làm:**
  - Bảng còn 4 cột: Khách hàng · lịch nộp tờ khai, Phụ trách, Thuế chưa nộp xong, Thao tác.
    - Bỏ các cột gói dịch vụ, hạn sử dụng, nhóm, kỳ đến hạn.
    - Cột Loại hình chuyển thành chữ nhỏ cạnh MST, chỉ hiện khi khác "Doanh nghiệp".
  - Ẩn chip nhóm, bộ lọc hạn sử dụng, tab Nhóm và bảng "Lịch hạn nộp" riêng (đã gộp vào từng dòng).
    - Dữ liệu `goi`, `hanSD`, `nhom` vẫn giữ và sửa được trong hồ sơ.
  - Dưới tên công ty có một dòng tóm tắt: "Kỳ tới … · hạn … · còn/quá hạn …", hoặc "Hoàn thành tất cả các kỳ".
  - Nút **Lịch nộp (n kỳ)** sổ ra từng kỳ, mỗi kỳ một dòng gồm kỳ, hạn, tổng thuế, trạng thái và nút **Mở kỳ** (vào Kê khai đúng kỳ).
    - Kỳ ở trạng thái `xong` (đã nộp tiền thuế, sau khi nộp tờ khai) hiện **Hoàn thành**.
    - Trạng thái sổ ra được giữ khi bảng vẽ lại.
  - Nút **← Danh sách doanh nghiệp** ở góc trên trái khu làm việc. Trên điện thoại rút gọn thành "← Danh sách".
- **Đã kiểm thử:** toàn bộ 10 kịch bản trên trình duyệt, gồm `t9_pick` 20 mục; số thuế giống hệt bản cũ; e2e máy chủ đều đạt.

## YC-5 · 2026-12-15 · Màn chọn công ty sau khi đăng nhập
- **Yêu cầu:** "Khi đăng nhập vào có thể làm 1 list danh sách công ty ở trang ngoài để chọn hoặc thêm, xóa công ty; sau khi chọn công ty muốn làm việc, hiện giao diện làm việc, lưu trữ thông tin."
- **Trạng thái:** Xong, áp dụng cho cả bản web riêng và bản Claude. Bản Claude chưa xuất bản.
- **Phạm vi đã làm:**
  - View mới `chon-cong-ty` dùng lại danh sách khách hàng (`#ds`). Khi `body.pick` bật thì ẩn các tab làm việc, KPI, thanh chọn doanh nghiệp và đổi tiêu đề thành "Chọn công ty để làm việc".
  - Màn này là trang đầu sau khi đăng nhập hoặc mở app, cho đến khi chọn công ty trong phiên (`sessionStorage` `tnt-co-picked`, bị xóa khi đăng xuất). Tải lại trang sau khi đã chọn thì giữ nguyên chỗ đang làm.
  - Trên từng dòng: **Mở** (nổi bật) vào Tổng quan của công ty đó, **Sửa**, **Xóa** hiện rõ (chỉ quản trị, bấm 2 lần, có bản chụp trước khi xóa). **+ Thêm khách hàng** mở form hồ sơ để nhập rồi lưu.
  - Nút **⇄ Đổi công ty** trên thanh tab làm việc để quay lại danh sách.
- **Đã kiểm thử:** `t9_pick.js` 12/12 mục, toàn bộ bộ thử cũ, e2e máy chủ 29/29 mục (nhân viên không thấy nút Xóa).
- **Tài liệu đã cập nhật:** `docs/yeu-cau.md`, `scripts/CLAUDE.md`.

## YC-4 · 2026-12-15 · Đọc dữ liệu từ Google Drive
- **Yêu cầu:** "Thêm mục đọc dữ liệu từ Google Drive".
- **Trạng thái:** Chưa làm.
- **Ghi chú:** Bản Claude chỉ làm được qua kết nối Google Drive (claude.ai → Settings → Connectors), mà tài khoản hiện chưa kết nối. Bản máy chủ riêng (YC-3) làm được qua Google Drive API + Google Picker, cần mã OAuth trên Google Cloud. Tạm thời: dùng Google Drive for desktop (ổ `G:`) rồi chọn file như bình thường.

## YC-3 · 2026-12-15 · Màn hình đăng nhập (tên + mật khẩu), PostgreSQL trên Docker
- **Yêu cầu:** "Chưa có màn hình đăng nhập"; chọn "Tên + mật khẩu riêng"; "Cài đặt server database PostgreSQL trên Docker (user phuong.aztax)"; "làm" (chuyển sang web riêng có máy chủ).
- **Trạng thái:** Xong, chạy trên máy này: http://127.0.0.1:8095 (Docker, 3 container `thuenhathau-postgres`, `thuenhathau-app`, `thuenhathau-backup`).
- **Phạm vi đã làm:**
  - Máy chủ Node thuần (`server/`, chỉ phụ thuộc `pg`). Không dùng Next.js vì app là một file HTML có sẵn.
  - Đăng nhập bằng tên + mật khẩu (scrypt), cookie httpOnly SameSite=Strict, hết phiên sau 12 giờ không dùng (tối đa 7 ngày), chặn dò mật khẩu (5 lần sai / 15 phút), bắt đổi mật khẩu lần đầu và sau khi đặt lại.
  - Trang Tài khoản (quản trị): tạo tài khoản kèm vai trò, đặt lại mật khẩu, khóa / mở khóa, sửa tên.
  - Lớp nối `shim.js` cung cấp `window.claude.use('db'|'user'|'downloads')` bằng API máy chủ, nên **file HTML không phải sửa**, số thuế giữ nguyên.
  - Phân quyền **thật ở máy chủ** (`server/src/store.mjs`): nhân viên chỉ đọc/ghi khách hàng được giao, khách hàng chỉ đọc báo cáo của mình. Khắc phục giới hạn của YC-1, khi trên bản Claude giới hạn này chỉ nằm ở giao diện.
  - Chống mất dữ liệu: bảng `doc_history` giữ mọi bản cũ trước khi ghi đè hoặc xóa, `pg_dump` hằng ngày vào `backups/postgres/` (giữ 30 ngày). Bản chụp trong app vẫn chạy như cũ.
  - Chuyển dữ liệu: 2 doanh nghiệp, 78 biên lai từ `backups/du-lieu-may_20261215_truoc-xuat-ban.json` (khớp kho Claude lúc chuyển).
- **Đã kiểm thử:**
  - 14 kiểm thử API (`npm test`).
  - 26 mục đầu-cuối trên Edge (`server/test/e2e.mjs`): số thuế khớp bản Claude (4.764.051 và 23.610.469), mở app không đổi dữ liệu, phân quyền đúng, đổi tài khoản trên cùng máy không lộ dữ liệu người trước.
  - Khôi phục thử bản `pg_dump`: đủ 2 doanh nghiệp, 78 biên lai.
- **Chưa làm / giới hạn:**
  - Chỉ chạy trên máy này (127.0.0.1). Muốn truy cập từ ngoài cần VPS, tên miền và HTTPS (đặt `COOKIE_SECURE=true`).
  - Bản Claude vẫn chạy song song, **hai bản không đồng bộ với nhau**: cần chọn một bản làm chính.
  - Mật khẩu CSDL phải nằm trong `db/.env` (người dùng tự tạo) để chạy lại `docker compose up`.
- **Tài liệu đã cập nhật:** `CLAUDE.md`, `server/CLAUDE.md`, `db/CLAUDE.md`, `docs/phan-quyen.md`, `docs/sao-luu.md`, `docs/yeu-cau.md`.

## YC-2 · 2026-12-15 · Chế độ sao lưu chống mất dữ liệu (ưu tiên cao nhất)
- **Yêu cầu:** "Xây dựng chế độ back dữ liệu để không bị mất là điều quan trọng nhất", rồi xuất bản YC-1.
- **Trạng thái:** Xong.
- **Phạm vi đã làm:**
  - Bản chụp trên mây `snaps/` cho từng doanh nghiệp: tự động lần đầu, mỗi ngày (khi có lưu), và **trước mọi thao tác xóa** (xóa DN, xóa kê khai, xóa tháng/kỳ, xóa tất cả biên lai, nhập file ghi đè, khôi phục). Giữ 40 bản / doanh nghiệp.
  - Bản chụp trên máy (IndexedDB `thue-nha-thau-saoluu`): trước khi đồng bộ với mây, trước khi xóa (kể cả xóa 1 biên lai). Giữ 60 bản.
  - Màn "Sao lưu & khôi phục": xem, khôi phục, tải .json từng bản chụp; chụp thủ công; tải file sao lưu toàn bộ; khôi phục từ file. Khôi phục doanh nghiệp đã xóa được (gỡ dấu `deleted/`).
  - Khôi phục luôn chụp dữ liệu hiện tại trước → hoàn tác được.
  - Nhắc quản trị tải file sao lưu khi quá 7 ngày.
  - Trước khi xuất bản: sao lưu kho dữ liệu thật ra `backups/du-lieu-may_20261215_truoc-xuat-ban.json` (2 DN, 3 + 75 biên lai) và bản HTML cũ.
- **Đã kiểm thử:** vòng xóa DN → bản chụp "Trước khi xóa" → khôi phục → đủ biên lai, đúng số tiền, dấu xóa được gỡ (Edge headless, kho dữ liệu giả).
- **Chưa làm / giới hạn:** Bản chụp mây do người có quyền Contributor trở lên đọc/xóa được (quy tắc `db` không tách quyền xóa). File `.json` tải về là lớp bảo vệ độc lập duy nhất ngoài công cụ – nên tải hằng tuần.
- **Tài liệu đã cập nhật:** `docs/sao-luu.md`, `docs/cau-truc-du-lieu.md`, `CLAUDE.md`, `docs/yeu-cau.md`.

## YC-1 · 2026-12-15 · Phân quyền, danh sách khách hàng, giao diện xanh dương
- **Yêu cầu:** Tài khoản khách hàng chỉ xem báo cáo; tài khoản quản trị quản lý mọi thứ; tài khoản nhân viên được phân công làm cho khách hàng cụ thể. Danh sách mã số thuế khách hàng tham khảo bố cục MISA ASP. Đổi màu sang xanh dương có gradient. Tạo skill cập nhật docs khi có yêu cầu mới.
- **Trạng thái:** Xong, đã xuất bản 15/12/2026 (bản `1797270107-7f6a`).
- **Phạm vi đã làm:**
  - Ba vai trò Quản trị / Nhân viên / Khách hàng + trạng thái "Chưa cấp quyền" có nút gửi yêu cầu truy cập.
  - Màn "Phân quyền" (chỉ quản trị): duyệt yêu cầu, tìm và thêm người, đổi vai trò, giao khách hàng, gỡ quyền.
  - Khách hàng chỉ thấy màn "Báo cáo thuế nhà thầu" (tóm tắt theo kỳ), in / lưu PDF được.
  - Nhân viên chỉ thấy khách hàng được giao; không thêm/xóa doanh nghiệp, không vào Phân quyền.
  - Danh sách khách hàng: avatar chữ cái đầu, tên + MST, loại hình đăng ký, gói dịch vụ, hạn sử dụng (đỏ khi hết hạn, cam khi còn ≤ 30 ngày), nhóm, nhân viên phụ trách; tìm kiếm, lọc theo hạn và nhân viên, chip nhóm, tab Nhóm.
  - Nhập danh sách MST từ Excel/CSV, tải file mẫu.
  - Giao diện xanh dương gradient.
  - Skill `.claude/skills/cap-nhat-docs`.
- **Chưa làm / giới hạn:**
  - Đã khai báo capability mới (xem `docs/phan-quyen.md`).
  - Nhân viên (Contributor) vẫn đọc được dữ liệu gốc của mọi khách hàng qua kho dữ liệu; giới hạn "chỉ khách được giao" là ở giao diện.
  - Viewer không ghi được dữ liệu nên khách mời ngoài tổ chức phải theo quy trình chia sẻ tạm Contributor (xem `docs/phan-quyen.md`).
- **Tài liệu đã cập nhật:** `CLAUDE.md`, `docs/phan-quyen.md`, `docs/cau-truc-du-lieu.md`, `docs/yeu-cau.md`.
