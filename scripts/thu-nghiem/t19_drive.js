await W(4000);
/* YC-19: Drive theo MST, Thiết lập ban đầu luôn là công ty đang làm, đầu trang, cuộn dọc bảng kê, Excel hạch toán */
const OPEN=[];window.open=(u)=>{OPEN.push(u);return{}};
ok('boWeb',!/dichvuketoannhanh/.test(txt('header.top'))&&/0901455988/.test(txt('header.top')));
const br=$('.brand img').getBoundingClientRect(),sb=$('.brand .sub').getBoundingClientRect();
ok('moTaBenPhai',innerWidth<1000||sb.left>=br.right);
/* Drive */
const mstOf=()=>($('#coSel').selectedOptions[0].textContent.split('· ')[1]||'').trim();
$('#bDrive').click();await W(200);
ok('driveTimMst',OPEN.length===1&&OPEN[0]==='https://drive.google.com/drive/search?q='+mstOf());
location.hash='ho-so';await W(400);
const f=$('#pf');ok('formDungCty',f.elements.mst.value===mstOf());
f.elements.drive.value='http://abc.com';$('#pfSave').click();await W(400);ok('tuChoiLinkSai',!$('#pfErr').hidden&&/Google Drive/.test(txt('#pfErr')));
f.elements.drive.value='https://drive.google.com/drive/folders/THU123';$('#pfSave').click();await W(800);
$('#bDrive').click();await W(200);ok('driveLinkLuu',OPEN[1]==='https://drive.google.com/drive/folders/THU123');
/* đổi công ty → form Thiết lập ban đầu đổi theo */
const s=$('#coSel');const o2=[...s.options].find(o=>o.value!==s.value);
if(o2){s.value=o2.value;s.dispatchEvent(new Event('change'));await W(600);location.hash='ho-so';await W(400);
 ok('formTheoCtyMoi',$('#pf').elements.mst.value===mstOf()&&$('#pf').elements.name.value===o2.textContent.split(' · ')[0].trim()&&$('#pf').elements.drive.value==='');
 /* bấm Sửa công ty khác trong danh sách → bàn làm việc đổi theo */
 const other=$$('#pfList [data-pfedit]').find(b=>b.dataset.pfedit!==s.value);
 if(other){const id=other.dataset.pfedit;other.click();await W(500);ok('suaCtyKhacDoiBan',s.value===id&&$('#pf').elements.mst.value===mstOf())}else ok('suaCtyKhacDoiBan','n/a');
}else ok('formTheoCtyMoi','n/a');
/* cuộn dọc bảng kê */
location.hash='bien-lai';await W(400);const rw=$('#rowsWrap'),cs=getComputedStyle(rw);
ok('cuonDoc',cs.overflowY==='auto'&&cs.maxHeight!=='none'&&getComputedStyle($('#rows thead th')).position==='sticky');
/* Excel hạch toán */
location.hash='to-khai';await W(500);
ok('nutExcel',!!$('#decl [data-jex="1"]')&&!!$('#decl [data-jex="all"]'));
$('#decl [data-jex="all"]').click();await W(800);ok('xuatExcel',/Đã xuất Excel hạch toán|không cho tải/.test(txt('#toast')));
/* YC-20: email Google phân quyền → authuser; màn chọn công ty không có nút Drive */
location.hash='ho-so';await W(400);const pf=$('#pf');pf.elements.driveAcc.value='sai-email';$('#pfSave').click();await W(400);ok('tuChoiEmail',!$('#pfErr').hidden&&/Email Google/.test(txt('#pfErr')));
pf.elements.drive.value='https://drive.google.com/drive/folders/KH9';pf.elements.driveAcc.value='kt.mau@gmail.com';$('#pfSave').click();await W(800);OPEN.length=0;$('#bDrive').click();await W(200);ok('authUser',OPEN[0]==='https://drive.google.com/drive/folders/KH9?authuser=kt.mau%40gmail.com');
location.hash='chon-cong-ty';await W(500);ok('pickKhongDrive',document.body.classList.contains('pick')&&!vis($('#bDrive')));location.hash='tong-quan';await W(400);ok('banLamViecCoDrive',vis($('#bDrive')));
