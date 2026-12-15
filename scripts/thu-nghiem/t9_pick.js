await W(3500);
const shown=s=>vis($(s));
ok('pickMode',document.body.classList.contains('pick'));
ok('pickTitle',shown('#ds')&&/Chọn công ty để làm việc/.test(txt('#ds h2')));
ok('tabsHidden',!shown('.vtabs'));
ok('menuInPick',shown('#bFlowTop')&&shown('#bVbTop')&&shown('#menuHD'));$('#bFlowTop').click();await W(300);ok('genericFlow',/Quy trình chung/.test(txt('#flowKy'))&&$$('#flow li').length===6&&!$('#flow [data-goflow]'));document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}));await W(100);
ok('listRows',$$('#coList [data-open]:not([data-k])').length);
ok('delVisible',$$('#coList [data-delco]').filter(vis).length);
$('#coList [data-open="c2"]:not([data-k])').click();await W(400);
ok('openedWork',!document.body.classList.contains('pick')&&shown('.vtabs')&&location.hash==='#tong-quan');
ok('curIsC2',/HAI/.test(txt('#curCo')));
await W(200);ok('remindOnEnter',$('#ovNote').classList.contains('on')&&/HAI/.test(txt('#nTitle'))&&$$('#nList li').length>=5&&$$('#nCo li, #nCo .chip').length>0);
$('#nHide').checked=true;$('#nOk').click();await W(200);ok('remindClosed',!$('#ovNote').classList.contains('on')&&localStorage.getItem('tnt-nhac-an')===new Date().toLocaleDateString('sv'));
ok('topBtnVisible',shown('#bPickTop')&&$('#bPickTop').getBoundingClientRect().top<120);$('#bPickTop').click();await W(300);ok('topBtnHiddenInPick',!shown('#bPickTop'));
ok('backToPick',document.body.classList.contains('pick')&&location.hash==='#chon-cong-ty');
/* lịch nộp dưới tên: tóm tắt, sổ ra, Hoàn thành khi đã nộp tiền thuế, Mở kỳ */
ok('schedSummary',/Kỳ tới: Tháng 11\/2026/.test(txt('[data-sc="c2"] summary')));
$('[data-sc="c2"] summary').click();await W(200);
ok('schedOpen',$('[data-sc="c2"]').open&&$$('[data-sc="c2"] li').length===2);
for(const f of ['tk','nt']){$('#dueList .stx[data-co="c2"][data-k="2026-11"] input[data-f='+f+']').click();await W(250)}
ok('schedKeptOpen',$('[data-sc="c2"]').open);
ok('doneShowsHoanThanh',/Hoàn thành/.test($$('[data-sc="c2"] li')[0].innerText)&&/Kỳ tới: Tháng 12\/2026/.test(txt('[data-sc="c2"] summary')));
for(const f of ['tk','nt']){$('#dueList .stx[data-co="c2"][data-k="2026-12"] input[data-f='+f+']').click();await W(250)}
ok('allDone',/Hoàn thành/.test(txt('[data-sc="c2"] summary')));
$('[data-sc="c2"] [data-open][data-k="2026-12"]').click();await W(400);
ok('openPeriod',location.hash==='#to-khai'&&/HAI/.test(txt('#curCo')));
/* khu làm việc chỉ thấy công ty đang mở */
ok('isolated',!vis($('#coSel'))&&!vis($('#bNewCo'))&&!$$('#vt button').some(b=>/Khách hàng|Sao lưu|Phân quyền/.test(b.textContent))&&$$('#pfList tbody tr').length===1&&/HAI/.test($('#coNow').textContent));
/* ngày tự điền = hôm nay; bỏ tích tờ khai → còn "đã nộp thuế, chưa nộp tờ khai" */
const today=new Date().toLocaleDateString('vi-VN',{day:'2-digit',month:'2-digit',year:'numeric'});
ok('datesShown',$$('#sum .stx[data-k="2026-12"] input[type=date]').map(i=>i.value).every(v=>v===new Date().toLocaleDateString('sv')));
$('#sum .stx[data-k="2026-12"] input[data-f=tk]').click();await W(300);
ok('uncheckTk',!$('#sum .stx[data-k="2026-12"] input[data-f=tk]').checked&&$('#sum .stx[data-k="2026-12"] input[data-f=nt]').checked&&!$('#sum .stx[data-k="2026-12"] input[data-f=tkD]').value&&!$('#sum .stx[data-k="2026-12"] .chip.ok'));
const di=$('#sum .stx[data-k="2026-12"] input[data-f=tkD]');di.value='2026-12-10';di.dispatchEvent(new Event('change',{bubbles:true}));await W(300);
ok('dateInputChecks',$('#sum .stx[data-k="2026-12"] input[data-f=tk]').checked&&!!$('#sum .stx[data-k="2026-12"] .chip.ok'));
$('#bPickTop').click();await W(300);
ok('scheduleShowsDates',/Tờ khai 10\/12\/2026 · Nộp thuế /.test(txt('[data-sc="c2"]'))&&txt('[data-sc="c2"]').includes(today));
/* màn chung mở từ danh sách */
$('#ds [data-goview="sao-luu"]').click();await W(500);
ok('backupFromList',location.hash==='#sao-luu'&&document.body.classList.contains('glob')&&!vis($('.vtabs'))&&vis($('#bPickTop')));
$('#bPickTop').click();await W(300);
/* xóa công ty: bấm 2 lần, có bản chụp trước */
const n0=snaps().length;
$('#coList [data-delco="c3"]').click();await W(200);$('#coList [data-delco="c3"]').click();await W(2500);
ok('deleted',!cosKeys().includes('companies/c3')&&!!S['deleted/c3']);
ok('snapBeforeDelete',snaps().length>n0&&snaps().some(x=>x.co==='c3'));
/* thêm công ty: mở form hồ sơ */
$('#bNewCo2').click();await W(400);
ok('addOpensForm',!document.body.classList.contains('pick')&&shown('#pf'));
const f=$('#pf');f.elements.name.value='CÔNG TY THÊM MỚI';f.elements.mst.value='0109999999';f.requestSubmit();await W(2500);
ok('added',Object.values(S).some(v=>v&&v.mst==='0109999999'));
