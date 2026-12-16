await W(4000);
/* YC-21: link thư mục Drive theo tháng */
const OPEN=[];window.open=(u)=>{OPEN.push(u);return{}};
location.hash='bien-lai';await W(400);
const t=new Date(),pm=new Date(t.getFullYear(),t.getMonth()-1,1),def=`${pm.getFullYear()}-${String(pm.getMonth()+1).padStart(2,'0')}`;
ok('coThanh',vis($('#dmBar'))&&$('#dmM').value===def&&/Chưa gán/.test(txt('#dmSt')));
$('#dmOpen').click();await W(200);ok('chuaGanKhongMo',OPEN.length===0&&/dán link/.test(txt('#toast')));
$('#dmLink').value='http://abc';$('#dmSave').click();await W(200);ok('tuChoiLinkSai',/drive.google.com/.test(txt('#toast')));
$('#dmM').value='2026-11';$('#dmM').dispatchEvent(new Event('change'));await W(200);
$('#dmLink').value='https://drive.google.com/drive/folders/T11X';$('#dmSave').click();await W(500);
ok('daGan',/Đã gán/.test(txt('#dmSt'))&&/11\/2026/.test($('#dmOpen').textContent));
$('#dmOpen').click();await W(200);ok('moDungThang',OPEN[0]==='https://drive.google.com/drive/folders/T11X');
$('#dmM').value='2026-10';$('#dmM').dispatchEvent(new Event('change'));await W(200);ok('thangKhacChuaGan',/Chưa gán/.test(txt('#dmSt'))&&$('#dmLink').value==='');
$('#dmM').value='2026-11';$('#dmM').dispatchEvent(new Event('change'));await W(200);ok('giuLink',$('#dmLink').value==='https://drive.google.com/drive/folders/T11X');
/* có email phân quyền → authuser */
location.hash='ho-so';await W(400);$('#pf').elements.driveAcc.value='kt.mau@gmail.com';$('#pf').elements.drive.value='https://drive.google.com/drive/folders/NAM2026';$('#pfSave').click();await W(800);
location.hash='bien-lai';await W(400);$('#dmM').value='2026-11';$('#dmM').dispatchEvent(new Event('change'));await W(200);
$('#dmOpen').click();await W(200);ok('authUser',OPEN[1]==='https://drive.google.com/drive/folders/T11X?authuser=kt.mau%40gmail.com');
$('#dmM').value='2026-09';$('#dmM').dispatchEvent(new Event('change'));await W(200);$('#dmOpen').click();await W(200);
ok('chuaGanMoThuMucChung',OPEN[2]==='https://drive.google.com/drive/folders/NAM2026?authuser=kt.mau%40gmail.com');
