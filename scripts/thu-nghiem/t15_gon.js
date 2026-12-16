await W(4000);
/* YC-15: bỏ menu Lưu trữ hồ sơ / Báo cáo khách hàng, Bộ hồ sơ lưu trữ trong Hướng dẫn, nút email ở Tổng quan, ô ngày dd/mm/yyyy */
const HREF=[];HTMLAnchorElement.prototype.click=function(){HREF.push(this.href)};
location.hash='tong-quan';await W(500);
const views=$$('#vt [data-view]').map(b=>b.dataset.view);
ok('menuGon',!views.includes('luu-tru')&&!views.includes('bao-cao')&&views.includes('tong-quan'));
/* Hướng dẫn → Bộ hồ sơ lưu trữ */
$('#gTabs [data-guide="g5"]')?.click()||openGuide('g5');await W(300);
ok('guideG5',$('#ov').classList.contains('on')&&$$('#gBody ol')[0].children.length===6&&/tối thiểu 10 năm/.test(txt('#gBody'))&&/Nhắc lưu giữ chứng từ gốc/.test(txt('#gBody')));
ok('menuHdCoG5',!!$('#menuHD [data-guide="g5"]'));
$('#gClose').click();await W(200);
/* nút email ở Tổng quan, mặc định nhắc lưu chứng từ */
ok('tqMail',vis($('#tqMail')));$('#tqMail').click();await W(800);
ok('mailLuuMacDinh',$('#mForm').elements.luu.checked&&/Chứng từ gốc Quý công ty cần lưu giữ/.test($('#mForm').elements.body.value));
$('#mClose').click();await W(200);
/* ô ngày dd/mm/yyyy */
location.hash='bien-lai';await W(500);
const tr=$$('#rows tbody tr[data-id]').find(r=>!r.classList.contains('lk')&&r.querySelector('input[data-f="date"]').value);
const nat=tr.querySelector('input[data-f="date"]'),tw=nat._tw,id=tr.dataset.id;
ok('twinShown',!!tw&&vis(tw)&&tw.value===nat.value.split('-').reverse().join('/')&&/^\d{2}\/\d{2}\/\d{4}$/.test(tw.value));
const d0=nat.value,y=d0.slice(0,4),m=d0.slice(5,7);
tw.value='3/'+m+'/'+y;tw.dispatchEvent(new Event('change'));await W(400);
const nat2=$(`#rows tr[data-id="${id}"] input[data-f="date"]`);
ok('typeDmy',nat2&&nat2.value===`${y}-${m}-03`&&nat2._tw.value===`03/${m}/${y}`);
nat2._tw.value='31/02/2026';nat2._tw.dispatchEvent(new Event('change'));await W(300);
ok('rejectBad',$(`#rows tr[data-id="${id}"] input[data-f="date"]`).value===`${y}-${m}-03`&&/dd\/mm\/yyyy/.test(txt('#toast')));
const n3=$(`#rows tr[data-id="${id}"] input[data-f="date"]`);n3._tw.value=d0.split('-').reverse().join('/');n3._tw.dispatchEvent(new Event('change'));await W(300);
ok('restored',$(`#rows tr[data-id="${id}"] input[data-f="date"]`).value===d0);
/* code gán .value → ô chữ đi theo */
const any=$('#htHdNgay');if(any){any.value='2026-11-05';ok('setterSync',any._tw&&any._tw.value==='05/11/2026');any.value=''}else ok('setterSync','n/a');
ok('noNativeVisible',$$('input[type=date]').filter(vis).every(i=>i.classList.contains('dnat')));
