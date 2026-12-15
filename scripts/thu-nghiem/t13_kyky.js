await W(4000);
/* YC-13: ẩn thông tin công ty trên thanh tab, lọc bảng kê theo tháng, KPI kỳ gần nhất + cả năm, email 1 kỳ + chứng từ khách hàng lưu giữ, sơ đồ quy trình */
const HREF=[];HTMLAnchorElement.prototype.click=function(){HREF.push(this.href)};
location.hash='tong-quan';await W(500);
ok('curCoHidden',!vis($('#curCo'))&&vis($('#coNow')));
/* KPI */
const ky=$('#kpiKy');ok('kpiSelect',!!ky&&ky.options.length>0&&/kỳ gần nhất/.test(ky.options[0].text)&&ky.selectedIndex===0);
ok('kpiText',$$('#kpis .kpi em').every(e=>/cả năm \d{4}:/.test(e.textContent))&&$$('#kpis .kpi span')[0].textContent.includes(ky.options[0].text.replace(' (kỳ gần nhất)','')));
const sumRow=k=>{const tr=[...$$('#sum tbody tr')].find(t=>t.querySelector(`[data-htkk="${k}"]`));return tr?tr.children[7].textContent.trim():null};
ok('kpiMatchesSum',$$('#kpis .kpi strong')[3].textContent.replace(/[^\d]/g,'')===String(sumRow(ky.value)).replace(/[^\d]/g,''));
if(ky.options.length>1){ky.value=ky.options[1].value;ky.dispatchEvent(new Event('change',{bubbles:true}));await W(200);ok('kpiSwitch',$('#kpiKy').value===ky.options[1].value&&$$('#kpis .kpi strong')[3].textContent.replace(/[^\d]/g,'')===String(sumRow($('#kpiKy').value)).replace(/[^\d]/g,''))}else ok('kpiSwitch','n/a');
/* lọc theo tháng */
location.hash='bien-lai';await W(500);
const fk=$('#fKy'),all=$$('#rows tbody tr[data-id]').length;ok('fKyOptions',fk.options.length>1);
const m=fk.options[1].value;fk.value=m;fk.dispatchEvent(new Event('change'));await W(200);
const dates=$$('#rows tbody tr[data-id] input[data-f="date"]').map(i=>i.value);
ok('filterMonth',dates.length>0&&dates.length<=all&&dates.every(d=>d.startsWith(m))&&$('#delMonth').value===m);
const dm=$('#delMonth');if(dm.options.length>1){dm.value=dm.options[1].value;dm.dispatchEvent(new Event('change'));await W(200);ok('delMonthSyncs',$('#fKy').value===dm.options[1].value&&$$('#rows tbody tr[data-id] input[data-f="date"]').every(i=>i.value.startsWith(dm.options[1].value)))}else ok('delMonthSyncs','n/a');
fk.value='';fk.dispatchEvent(new Event('change'));await W(200);ok('filterAll',$$('#rows tbody tr[data-id]').length===all);
/* email một kỳ */
location.hash='tong-quan';await W(400);
const mb=$('#sum [data-mailk]');ok('mailBtn',!!mb);
if(mb){const k=mb.dataset.mailk;mb.click();await W(800);const f=$('#mForm'),b=f.elements.body.value;
 ok('mailOneKy',f.elements.ky.value===k&&/Tổng thuế nộp thay:/.test(b)&&/Hạn nộp tờ khai và tiền thuế/.test(b)&&/tháng|lần/i.test(f.elements.sub.value));
 ok('mailLuu',f.elements.luu.checked&&/Chứng từ gốc Quý công ty cần lưu giữ/.test(b)&&/tối thiểu 10 năm/.test(b)&&/Giấy nộp tiền/.test(b));
 f.elements.ky.value='all';f.elements.ky.dispatchEvent(new Event('change',{bubbles:true}));await W(200);ok('mailAll',/đến ngày/.test(f.elements.body.value));
 f.elements.luu.checked=false;f.elements.luu.dispatchEvent(new Event('change',{bubbles:true}));await W(200);ok('mailNoLuu',!/Chứng từ gốc/.test(f.elements.body.value));
 $('#mClose').click();await W(200)}
/* báo cáo khách hàng có danh sách chứng từ */
location.hash='bao-cao';await W(500);ok('reportLuu',vis($('#bcLuu'))&&$$('#bcLuu li').length===6);
/* sơ đồ quy trình */
$('#bFlowTop').click();await W(500);
ok('flowMap',$$('#flowMap li').length===6&&vis($('#flowMap'))&&$$('#flow li').length===6);
ok('flowMapState',$$('#flowMap li.cur').length<=1&&$$('#flowMap li.ok').length===$$('#flow li.ok').length);
$$('#flowMap [data-fstep]')[4].click();await W(300);ok('flowMapClick',$$('#flow li')[4].classList.contains('hl'));
