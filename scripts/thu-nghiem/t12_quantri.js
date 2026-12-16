await W(4000);
/* YC-12: màn Quản trị, khóa kỳ / gửi duyệt, email khách hàng, nguồn chính phủ + tệp văn bản */
const AD=document.body.dataset.role==='admin';
const coName=()=>$('#curCo b').textContent,coDoc=()=>(Object.entries(S).find(([k,v])=>/^companies\/[^/]+$/.test(k)&&v.name===coName())||[0,{}])[1];
const toastT=()=>txt('#toast');const HREF=[];HTMLAnchorElement.prototype.click=function(){HREF.push(this.href)};
ok('role',document.body.dataset.role);
ok('admBtn',AD?vis($('#bAdmTop')):!vis($('#bAdmTop')));
if(AD){$('#bAdmTop').click();await W(500);
 ok('admView',location.hash==='#quan-tri'&&vis($('#adm'))&&!vis($('.vtabs'))&&$$('#admKpi .box').length===7);
 ok('admSections',['#admWait','#admDone','#admLocked','#admMail','#admLog'].every(s=>vis($(s))));}
else{location.hash='quan-tri';await W(400);ok('staffNoAdm',location.hash!=='#quan-tri'&&!vis($('#adm')))}
location.hash='tong-quan';await W(500);
const row0=()=>$$('#sum tbody tr').find(tr=>tr.querySelector('[data-lkact]'));const K=row0().querySelector('[data-lkact]').dataset.lkk;ok('period',K);
ok('btnsByRole',[...row0().querySelectorAll('[data-lkact]')].map(b=>b.dataset.lkact).join(','));
window.confirm=()=>true;
if(AD)row0().querySelector('[data-lkact="khoa"]').click();else row0().querySelector('[data-lkact="cho"]').click();await W(400);
ok('lockedState',/Đã khóa|Chờ duyệt/.test(row0().innerText));
ok('chip',!row0().querySelector('[data-delk]'));
location.hash='bien-lai';await W(400);
const lr=$$('#rows tr.lk');ok('rowsDisabled',lr.length>0&&lr.every(tr=>[...tr.querySelectorAll('input,select')].every(i=>i.disabled)&&!tr.querySelector('[data-del]')));
const rid=lr[0].dataset.id,amt=()=>$(`#rows tr[data-id="${rid}"] input[data-f="amount"]`),a0=amt().value,d0r=$(`#rows tr[data-id="${rid}"] input[data-f="date"]`).value;
{const inp=amt();inp.disabled=false;inp.value='123456789';inp.dispatchEvent(new Event('change',{bubbles:true}));await W(300)}
ok('editBlocked',amt().value===a0&&amt().disabled&&/không sửa được/.test(toastT()));
const fr=$$('#rows tr[data-id]:not(.lk)').find(tr=>tr.querySelector('input[data-f="date"]').value);
if(fr){const fid=fr.dataset.id,di=fr.querySelector('input[data-f="date"]'),d0=di.value;di.value=d0r;di.dispatchEvent(new Event('change',{bubbles:true}));await W(300);ok('moveIntoBlocked',$(`#rows tr[data-id="${fid}"] input[data-f="date"]`).value===d0)}else ok('moveIntoBlocked','n/a');
$('#fKy').value=K.slice(0,7);$('#fKy').dispatchEvent(new Event('change'));await W(200);const nr=()=>$$('#rows tr[data-id]').length,n0=nr();$('#bDelMonth').click();await W(100);$('#bDelMonth').click();await W(800);ok('delMonthBlocked',nr()===n0);
const v0=$('#cV').value;$('#cV').value='8';$('#cV').dispatchEvent(new Event('change',{bubbles:true}));await W(300);ok('cfgBlocked',$('#cV').value===v0&&/không đổi cách tính/.test(toastT()));
location.hash='tong-quan';await W(400);
ok('statusDisabled',[...row0().querySelectorAll('.stx input')].every(i=>i.disabled));
await W(2500);ok('lockSaved',((coDoc().lock||{})[K]||{}).st===(AD?'khoa':'cho'));
if(AD){window.prompt=()=>'Sửa số liệu tháng';$('#bAdmTop').click();await W(400);
 ok('admLockedRow',/Đã khóa/.test(txt('#admLocked'))&&$$('#admLocked [data-lkact="mo"]').length>0);
 $('#admLocked [data-lkact="mo"]').click();await W(300);ok('unlocked',!/Đã khóa/.test(txt('#admLocked'))&&/Mở khóa/.test(txt('#admLog')));
 location.hash='tong-quan';await W(300);row0().querySelector('[data-lkact="cho"]').click();await W(300);
 $('#bAdmTop').click();await W(300);ok('admWait',/Chờ duyệt/.test(txt('#admWait')));
 window.prompt=()=>'Thiếu chứng từ';$('#admWait [data-lkact="tra"]').click();await W(300);ok('returned',!/Chờ duyệt/.test(txt('#admWait'))&&/Trả lại/.test(txt('#admLog')));
 location.hash='tong-quan';await W(300);ok('returnedNote',/Bị trả lại/.test(row0().innerText)&&/Thiếu chứng từ/.test(row0().innerText));
 row0().querySelector('[data-lkact="cho"]').click();await W(200);$('#bAdmTop').click();await W(300);$('#admWait [data-lkact="khoa"]').click();await W(2800);
 ok('approved',coDoc().lock[K].st==='khoa'&&!!coDoc().lock[K].okAt);
 window.prompt=()=>'';$('#admLocked [data-lkact="mo"]').click();await W(2800);ok('unlocked2',!coDoc().lock[K])}
else{row0().querySelector('[data-lkact="rut"]').click();await W(300);ok('withdrawn',!!row0().querySelector('[data-lkact="cho"]')&&!/Chờ duyệt/.test(row0().innerText));ok('staffNoKhoa',!row0().querySelector('[data-lkact="khoa"]'))}
/* email */
location.hash='tong-quan';await W(400);ok('mailBtn',vis($('#tqMail')));
$('#tqMail').click();await W(800);const mf=$('#mForm');
ok('mailOpen',$('#ovMail').classList.contains('on')&&mf.elements.rep.checked&&mf.elements.body.value.includes(coName())&&/Tổng thuế nộp thay/.test(mf.elements.body.value));
mf.elements.to.value='ketoan@example.com';$('#mGmail').click();await W(300);
ok('gmail',HREF.length===1&&HREF[0].startsWith('https://mail.google.com/mail/?view=cm')&&HREF[0].includes('ketoan%40example.com'));
$('#mApp').click();await W(300);ok('mailto',!!HREF[1]&&HREF[1].startsWith('mailto:ketoan@example.com?subject='));
await W(2500);ok('mailLog',((coDoc().mlog||[])[0]||{}).to==='ketoan@example.com');
mf.elements.to.value='sai email';$('#mGmail').click();await W(200);ok('badEmail',HREF.length===2);
const vb1=$('#mVb input');vb1.checked=true;vb1.dispatchEvent(new Event('change',{bubbles:true}));await W(200);ok('vbInMail',/Văn bản pháp luật liên quan/.test(mf.elements.body.value));
$('#mClose').click();await W(200);
/* văn bản: nguồn chính phủ + tệp */
$('#bVbTop').click();await W(800);
const baseRow=$$('#vbList tbody tr').find(r=>/88\/2015\/QH13/.test(r.innerText));ok('findGovLink',!!baseRow.querySelector('a.fnd[href*="google.com/search"]'));
baseRow.querySelector('[data-vbed]').click();await W(200);const f=$('#vbForm');
ok('baseFieldsLocked',f.elements.so.disabled&&f.elements.ten.disabled&&!f.elements.gov.disabled);
f.elements.gov.value='https://example.com/luat';f.requestSubmit();await W(500);ok('nonGovRejected',!Object.keys(S).some(k=>k.startsWith('refs/m'))&&/cơ quan nhà nước/.test(toastT()));
f.elements.gov.value='https://vbpl.vn/TW/Pages/vbpq-toanvan.aspx?ItemID=96118';
const dt=new DataTransfer();dt.items.add(new File([new Uint8Array(1500000).fill(65)],'luat-ke-toan.pdf',{type:'application/pdf'}));$('#vbUp').files=dt.files;$('#vbUp').dispatchEvent(new Event('change'));await W(800);
ok('filePending',/luat-ke-toan\.pdf/.test(txt('#vbFiles')));
f.requestSubmit();await W(1500);
const ref=Object.entries(S).find(([k,v])=>k.startsWith('refs/')&&v.so==='88/2015/QH13');ok('govSaved',!!ref&&ref[1].gov.startsWith('https://vbpl.vn/')&&ref[1].base===1);
const fl=ref&&ref[1].files[0];ok('fileMeta',!!fl&&fl.name==='luat-ke-toan.pdf'&&fl.n===Object.keys(S).filter(k=>k.startsWith('reffiles/'+fl.fid+'-')).length&&fl.n>1&&!('_b64' in fl));
ok('rowShowsGov',/Nguồn chính phủ/.test(txt('#vbList'))&&$$('#vbList [data-vbfile]').length===1);
$('#vbList [data-vbfile]').click();await W(800);const d=window.__dl.slice(-1)[0];ok('fileDownload',!!d&&d.filename==='luat-ke-toan.pdf'&&d.data.length===1500000&&d.data[0]===65);
$$('#vbList [data-vbmail]')[0].click();await W(800);ok('vbMail',$('#ovMail').classList.contains('on')&&!$('#ovRef').classList.contains('on')&&$$('#mVb input:checked').length===1&&!$('#mForm').elements.rep.checked);
document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}));await W(200);ok('escMail',!$('#ovMail').classList.contains('on'));
