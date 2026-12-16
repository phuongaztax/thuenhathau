await W(4000);
/* YC-18: tháng không có biên lai → xác nhận "Không phát sinh" để phân biệt với quên nhập */
const setDate=async(tr,v)=>{const n=tr.querySelector('input[data-f="date"]');n._tw.value=v;n._tw.dispatchEvent(new Event('change'));await W(400)};
const freeRows=()=>$$('#rows tbody tr[data-id]').filter(r=>!r.classList.contains('lk')&&r.querySelector('input[data-f="date"]').value);
location.hash='tong-quan';await W(300);ok('anKhiKhongCoKhoang',$('#kps').hidden);
/* tạo khoảng trống: một biên lai sang tháng 09/2026 → tháng 10/2026 không có biên lai */
location.hash='bien-lai';await W(400);
const addRow=async()=>{const ids=new Set($$('#rows tbody tr[data-id]').map(r=>r.dataset.id));$('#bAdd').click();await W(400);return $$('#rows tbody tr[data-id]').find(r=>!ids.has(r.dataset.id))};
const r1=await addRow();const id1=r1.dataset.id;await setDate(r1,'15/09/2026');
location.hash='tong-quan';await W(400);
const row10=()=>$$('#kps tbody tr').find(r=>r.cells[0].textContent.trim()==='Tháng 10/2026');
ok('hienThangTrong',!$('#kps').hidden&&!!row10()&&/Chưa xác nhận/.test(row10().textContent));
ok('khongHienThangCoBL',!$$('#kps tbody tr').some(r=>/Tháng (09|11)\/2026/.test(r.cells[0].textContent)));
/* xác nhận không phát sinh + ghi chú */
row10().querySelector('[data-kps]').click();await W(400);
ok('daXacNhan',/Không phát sinh/.test(row10().cells[1].textContent)&&!!row10().querySelector('[data-kpsn]'));
const ni=row10().querySelector('[data-kpsn]');ni.value='Tạm dừng quảng cáo';ni.dispatchEvent(new Event('change',{bubbles:true}));await W(300);
location.hash='bien-lai';await W(200);location.hash='tong-quan';await W(300);
ok('giuGhiChu',row10().querySelector('[data-kpsn]').value==='Tạm dừng quảng cáo');
/* mâu thuẫn: có biên lai trong tháng đã xác nhận */
location.hash='bien-lai';await W(400);
const r2=await addRow();await setDate(r2,'20/10/2026');
location.hash='tong-quan';await W(400);
ok('canhBaoMauThuan',/đã xác nhận không phát sinh nhưng lại có biên lai/.test(txt('#kps'))&&!row10());
const bx=$('#kps .warn [data-kpsx]');bx.click();await W(150);$('#kps .warn [data-kpsx]').click();await W(800);
ok('boXacNhan',!/đã xác nhận không phát sinh nhưng/.test(txt('#kps')));
/* khôi phục ngày */
location.hash='bien-lai';await W(400);
await setDate($(`#rows tr[data-id="${r2.dataset.id}"]`),'05/11/2026');await setDate($(`#rows tr[data-id="${id1}"]`),'05/11/2026');
location.hash='tong-quan';await W(400);ok('anLai',$('#kps').hidden);
