await W(4000);
/* YC-26: menu (Phân quyền chỉ quản trị, số điện thoại, chỗ nút đăng xuất), nhắc sao lưu cạnh nút Xuất dữ liệu, KPI năm trên / kỳ dưới,
   hạch toán ở Kê khai, bỏ Tải bản in, tự đối chiếu, Quy trình 6 nút + Lưu ý bên dưới, Văn bản luật dán link Google Drive */
const adm=document.body.dataset.role==='admin';
ok('phanQuyenChiQuanTri',adm?vis($('#bAccTop'))&&vis($('#bAdmTop')):!vis($('#bAccTop'))&&!vis($('#bAdmTop')));
ok('soDienThoaiTrenMenu',vis($('#mbar a.tel'))&&/0901455988/.test(txt('#mbar'))&&!$('header.top .contact'));
ok('choNutDangXuat',!!$('#mbar #whoAct'));
const bk=$('#bkWarn');ok('nhacSaoLuuDuoiNutXuat',!!bk&&bk.previousElementSibling&&bk.previousElementSibling.classList.contains('cobar'));
location.hash='tong-quan';await W(400);
ok('kpiNamTrenKyDuoi',$$('#kpis .kpi').length===4&&$$('#kpis .kpi').every(k=>{const e=k.querySelector('em.ky'),s=k.querySelector('strong');return e&&s&&(e.compareDocumentPosition(s)&Node.DOCUMENT_POSITION_FOLLOWING)})&&!/biên lai|hạn kỳ/.test(txt('#kpis')));
location.hash='ho-so';await W(400);
ok('thietLapKhongConHachToan',!$('#pf').elements.tkcp&&!$('#pf').elements.tknop);
location.hash='to-khai';await W(500);
ok('khongConTaiBanIn',!$('#bCopyDecl'));
ok('hachToanCoChon',vis($('#decl input[name=tkcp]'))&&/Chuyển khoản \(1121\)/.test(txt('#nopTk'))&&/Tiền mặt \(1111\)/.test(txt('#nopTk')));
ok('tuDoiChieu',vis($('#autoChk'))&&/Tự đối chiếu/.test(txt('#autoChk')));
$('#bFlowTop').click();await W(400);
ok('quyTrinh6Nut',$$('#flowMap li').length===6&&!vis($('#flow'))&&!$('#otabs [data-ot="luu-y"]')&&vis($('#luuY'))&&/Lưu ý khi kê khai thuế nhà thầu/.test(txt('#luuY')));
$('#rClose').click();await W(200);
$('#bVbTop').click();await W(800);
ok('vbLinkChinhPhu',$$('#vbList tbody tr td:nth-child(2) b a').length>=9&&$$('#vbList tbody tr td:nth-child(2) b a').every(a=>/google\.com\/search.*(vbpl|chinhphu|gov)|\.gov\.vn|chinhphu\.vn|vbpl\.vn/.test(decodeURIComponent(a.href))));
const rt=navigator.clipboard;Object.defineProperty(navigator,'clipboard',{configurable:true,value:{readText:async()=>'https://drive.google.com/file/d/abc123/view'}});
$('#bVbGd').click();await W(500);
ok('danLinkDrive',!$('#vbForm').hidden&&$('#vbForm').elements.link.value==='https://drive.google.com/file/d/abc123/view');
$('#vbForm').elements.ten.value='Tài liệu thử Drive';$('#vbForm').requestSubmit();await W(800);
ok('hienLinkDrive',/Tài liệu Google Drive/.test(txt('#vbList')));
Object.defineProperty(navigator,'clipboard',{configurable:true,value:{readText:async()=>'https://example.com/x'}});
$('#bVbPaste').click();await W(300);ok('tuChoiLinkKhac',/không phải link Google Drive/.test(txt('#toast')));
