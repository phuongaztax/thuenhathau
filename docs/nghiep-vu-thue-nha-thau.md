# Nghiệp vụ thuế nhà thầu nước ngoài: mua quảng cáo Meta

> Tài liệu mô tả quy tắc **đang được cài trong ứng dụng**. Khi chính sách thay đổi, cập nhật ở đây trước, rồi sửa code.

## 1. Đối tượng nộp thay

- Doanh nghiệp nộp GTGT theo **phương pháp khấu trừ** mua quảng cáo Meta mà biên lai không tính GTGT 10% → khấu trừ, kê khai, nộp thay GTGT và TNDN.
- Doanh nghiệp theo phương pháp trực tiếp: không thuộc diện nộp thay (cảnh báo `ppWarn` trong app).
- Căn cứ: Công văn 13194/TCS2-QLDN2 ngày 20/10/2026 (văn bản trả lời cho một đơn vị, nên đối chiếu với cơ quan thuế quản lý). `[cần lưu bản gốc vào van-ban-phap-ly/]`
- MST của Meta ghi trên tờ khai: 9000000327.

## 2. Thuế suất mặc định (`newCo` → `cfg`)

| Tham số | Mặc định | Ý nghĩa |
|---|---|---|
| `v` | 10 | Tỷ lệ GTGT (%) |
| `t` | 5 | Tỷ lệ TNDN (%) |
| `base` | `net` | Giá thanh toán **chưa** gồm thuế nộp thay (Meta nhận đủ) |
| `vm` | `gop` | Cách quy đổi doanh thu tính GTGT |
| `ky` | `thang` | Kỳ khai: `thang` hoặc theo lần phát sinh |

## 3. Công thức (`calc`)

A = số tiền thanh toán quy ra VND.

- `vm = 'gop'`, `base = 'net'`: DT = A / (1 − v − t); TNDN = DT × t; GTGT = DT × v.
- `vm = 'gop'`, đã gồm thuế: DT = A.
- `base = 'net'` (cách khác): DT_TNDN = A / (1 − t); DT_GTGT = DT_TNDN / (1 − v) (hoặc = DT_TNDN nếu `vm = 'suat'`).
- Các nhánh còn lại: xem `calc` trong file HTML.

Làm tròn từng dòng bằng `Math.round`, sau đó cộng theo kỳ (`groups`).

## 4. Kỳ khai và hạn nộp (`keyOf`, `due`)

- Theo lần phát sinh: chậm nhất ngày thứ 10 kể từ ngày thanh toán.
- Theo tháng (nhiều lần thanh toán trong tháng): chậm nhất ngày 20 tháng sau.
- Hạn rơi vào thứ Bảy, Chủ nhật được dời sang thứ Hai. **Chưa tính ngày lễ.**
- Lần đầu: đăng ký MST nộp thay (04.1-ĐKT, BK04.1-ĐKT) chậm nhất 10 ngày làm việc kể từ lần thanh toán đầu.

## 5. Biên lai Meta đã thu thuế (`taxOf`)

- Biên lai có dòng VAT/Thuế, có "Tạm tính" nhỏ hơn tổng, hoặc ghi "đã bao gồm thuế" → tự bỏ dấu "Tính", gắn nhãn *Meta đã thu thuế*, không đưa vào tờ khai.
- Từ 12/10/2026 Meta ngừng tính GTGT trên chứng từ, nên tháng 10/2026 thường có cả hai loại.

## 6. Hạch toán

Chỉ là gợi ý. Dịch vụ dùng cho hoạt động không chịu GTGT: thuế GTGT nộp thay tính vào chi phí thay vì khấu trừ.

Bộ bút toán trong `renderDecl` (YC-16):
- TK chi phí: `C.tkcp` (trống → `6418/6428`). TT200: 641/642 có TK cấp 2 (6418, 6428 = chi phí bằng tiền khác). TT133: chỉ có 642, cấp 2 là 6421 (bán hàng), 6422 (QLDN). TT99/2025/TT-BTC (thay TT200 từ 01/01/2026): TK 641/642 `[cần xác minh: còn quy định TK cấp 2 6418/6428 hay để doanh nghiệp tự mở chi tiết]`.
- Nộp tiền thuế GTGT/TNDN nộp thay: Nợ 3331, 3338 / Có 1111 (tiền mặt VND) hoặc 1121 (tiền gửi VND) — thuế nộp NSNN bằng đồng Việt Nam nên không dùng 1112/1122. Chọn theo từng kỳ (`C.nopTk[kỳ]`, mặc định `C.tknop`, rồi 1121).
- TNDN nộp thay (giá net) tính vào chi phí; được trừ khi tính TNDN nếu hợp đồng/điều khoản thỏa thuận doanh nghiệp VN nộp thay (TT96/2015 Điều 4 khoản 2.30) `[cần xác minh]`.
- Doanh nghiệp nộp GTGT theo phương pháp trực tiếp (`C.pp==='tt'`) hoặc dịch vụ dùng cho hoạt động không chịu GTGT: không có 1331; GTGT nộp thay ghi Nợ TK chi phí / Có 3331.

## 7. Chứng từ khách hàng tự lưu giữ (`KHDOC`, `KHLUU`)

Đưa vào email báo cáo và báo cáo khách hàng để nhắc trách nhiệm lưu bản gốc:
1. Biên lai / hóa đơn thanh toán của Meta (PDF gốc).
2. Sao kê thẻ / tài khoản ngân hàng có khoản trả Meta.
3. Điều khoản dịch vụ Meta + thông tin tài khoản quảng cáo (thay hợp đồng).
4. Hồ sơ đăng ký MST nộp thay (04.1-ĐKT, BK04.1-ĐKT, thông báo cấp mã).
5. Tờ khai 01/NTNN, NCCNN + thông báo chấp nhận.
6. Giấy nộp tiền thuế có xác nhận ngân hàng / Kho bạc.

Thời hạn lưu: tối thiểu 10 năm, căn cứ Luật Kế toán 88/2015/QH13 Điều 41 và Nghị định 174/2016/NĐ-CP Điều 12 `[cần xác minh nếu có văn bản thay thế]`.

## Nhật ký thay đổi chính sách

- 2026-12-15: tạo tài liệu từ mã hiện có.

## Tháng không phát sinh nghĩa vụ (YC-18)
- Tháng không thanh toán cho nhà thầu nước ngoài (Meta) thì không phát sinh thuế nhà thầu do bên Việt Nam khấu trừ, nộp thay. Tháng đó không phải nộp tờ khai 01/NTNN (không có tờ khai "không phát sinh") và không phải nộp thuế. MST nộp thay giữ nguyên. Căn cứ: Nghị định 126/2020/NĐ-CP, Điều 8 (khai theo tháng hoặc theo từng lần phát sinh); Thông tư 80/2021/TT-BTC. [cần xác minh: chưa đối chiếu nguyên văn điều khoản]
- Tháng được xác định theo **ngày thanh toán** (ngày Meta trừ tiền), không theo thời gian chạy quảng cáo.
- Phần mềm: tháng không có biên lai thì không có kỳ khai. Người dùng xác nhận "Không phát sinh" để phân biệt với trường hợp quên nhập biên lai.
