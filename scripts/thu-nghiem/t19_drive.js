await W(4000);
/* YC-19 (bỏ phần Google Drive ở YC-23): đầu trang, form Thiết lập ban đầu luôn là công ty đang khai, cuộn dọc bảng kê, Excel hạch toán */
ok('boWeb',!/dichvuketoannhanh/.test(txt('header.top'))&&/0901455988/.test(txt('#mbar')));
const br=$('.brand img').getBoundingClientRect(),sb=$('.brand .sub').getBoundingClientRect();
ok('moTaBenPhai',innerWidth<1000||sb.left>=br.right);
ok('khongConDrive',!$('#bDrive')&&!$('#dmBar')&&!/Google Drive/i.test(document.body.innerText));
const mstOf=()=>($('#coSel').selectedOptions[0].textContent.split('· ')[1]||'').trim();
location.hash='ho-so';await W(400);
ok('formDungCty',$('#pf').elements.mst.value===mstOf()&&!$('#pf').elements.drive&&!$('#pf').elements.driveAcc);
/* đổi công ty → form Thiết lập ban đầu đổi theo */
const s=$('#coSel');const o2=[...s.options].find(o=>o.value!==s.value);
if(o2){s.value=o2.value;s.dispatchEvent(new Event('change'));await W(600);location.hash='ho-so';await W(400);
 ok('formTheoCtyMoi',$('#pf').elements.mst.value===mstOf()&&$('#pf').elements.name.value===o2.textContent.split(' · ')[0].trim());
}else ok('formTheoCtyMoi','n/a');
/* kéo thả vẫn còn */
location.hash='bien-lai';await W(400);ok('keoThaConDu',vis($('#drop'))&&!!$('#dir')&&!!$('#file'));
/* cuộn dọc bảng kê */
const rw=$('#rowsWrap'),cs=getComputedStyle(rw);
ok('cuonDoc',cs.overflowY==='auto'&&cs.maxHeight!=='none'&&getComputedStyle($('#rows thead th')).position==='sticky');
/* Excel hạch toán */
location.hash='to-khai';await W(500);
ok('nutExcel',!!$('#decl [data-jex="1"]')&&!!$('#decl [data-jex="all"]'));
$('#decl [data-jex="all"]').click();await W(800);ok('xuatExcel',/Đã xuất Excel hạch toán|không cho tải/.test(txt('#toast')));
