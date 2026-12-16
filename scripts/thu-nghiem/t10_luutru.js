await W(4000);
/* màn Lưu trữ hồ sơ (từ YC-15 không còn ở menu, mở từ ô Hồ sơ ở Tổng quan): tổng quan các kỳ, gợi ý từng giấy tờ, đánh dấu cập nhật */
ok('tabRemoved',!$$('#vt button').some(b=>b.dataset.view==='luu-tru'));
location.hash='tong-quan';await W(400);const hs=$('#sum [data-docs]');ok('openFromSum',!!hs);hs.click();await W(400);
ok('viewShown',location.hash==='#luu-tru'&&vis($('#arc'))&&vis($('#docs')));
const rows=()=>$$('#arc tbody tr');
ok('arcRows',rows().length);
ok('docsItems',$$('#docs li').length===6&&$$('#docs li .dh').length===6);
ok('hintText',/Trình quản lý quảng cáo/.test($$('#docs li')[1].innerText)&&/Tên file gợi ý: 2_BienLai_Meta_/.test($$('#docs li')[1].innerText));
ok('folder',/^NTNN_[0-9A-Za-z-]+\/\d{4}\/\d{4}-\d{2}/.test(txt('#foldTxt')));
const cur=()=>$('#arc tr.on');
const nOk=()=>cur().querySelectorAll('.ok').length;
const before=nOk();
$('#docs [data-doc="bl"]').click();await W(400);
ok('tickUpdatesOverview',nOk()===before+1);
await W(2500);ok('tickSaved',Object.values(S).some(v=>v&&v.docs&&Object.values(v.docs).some(d=>d.bl&&d.bl.ok)));
$('#docs [data-docn="bl"]').value='Ổ D:/HoSo';$('#docs [data-docn="bl"]').dispatchEvent(new Event('change',{bubbles:true}));await W(2500);
ok('noteSaved',Object.values(S).some(v=>v&&v.docs&&Object.values(v.docs).some(d=>d.bl&&d.bl.note==='Ổ D:/HoSo')));
if(rows().length>1){const other=rows().find(r=>!r.classList.contains('on'));const k=other.querySelector('[data-arck]').dataset.arck;other.querySelector('[data-arck]').click();await W(400);
 ok('switchPeriod',cur()&&cur().querySelector('[data-arck]').dataset.arck===k&&txt('#foldTxt').endsWith(k))}
else ok('switchPeriod','chỉ 1 kỳ');
for(const id of ['dk','bl','tt','tk','cn','nt']){const c=$('#docs [data-doc="'+id+'"]');if(!c.checked){c.click();await W(250)}}
ok('fullChip',/hồ sơ 6\/6/.test(cur().innerText));
$('#arcMiss').click();await W(300);
ok('filterMissing',!cur()&&$$('#arc tbody tr').every(r=>!/6\/6/.test(r.innerText)));
$('#arcMiss').click();await W(300);
location.hash='to-khai';await W(400);
ok('miniChip',/hồ sơ \d\/6/.test(txt('#docMini')));
$('#bGoArc').click();await W(400);
ok('goArc',location.hash==='#luu-tru');
