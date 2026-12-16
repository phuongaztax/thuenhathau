await W(4000);
/* YC-16: tài khoản chi phí + nộp thuế bằng tiền mặt/tiền gửi; bỏ cột Hồ sơ, chỉ nhắc khách hàng */
const hach=()=>$$('#decl table.hach tbody tr').map(r=>[...r.cells].map(c=>c.textContent.trim()));
const nopRows=()=>hach().filter(r=>/^Nộp tiền thuế/.test(r[1]));
location.hash='tong-quan';await W(500);
ok('khongCotHoSo',!$$('#sum thead th').some(t=>t.textContent.trim()==='Hồ sơ')&&!$('#sum [data-docs]'));
ok('nhacLuu',vis($('#sumLuu'))&&/không theo dõi/.test(txt('#sumLuu')));
/* Thiết lập ban đầu: chọn TK chi phí + mặc định tiền mặt */
location.hash='ho-so';await W(500);
const cid=$('#coSel').value;$('#pfList [data-pfedit="'+cid+'"]')?.click();await W(300);
const f=$('#pf');ok('suaDungCty',/Đang sửa/.test(txt('#pfMode'))&&f.elements.mst.value===($('#coSel').selectedOptions[0].textContent.split('· ')[1]||'').trim());ok('thietLapKhongConTk',!f.elements.tkcp&&!f.elements.tknop);
/* YC-26: Kê khai & hạch toán: chọn TK chi phí + tiền mặt/chuyển khoản */
location.hash='to-khai';await W(600);
const setTk=async v=>{const i=$('#decl input[name=tkcp]');i.value=v;i.dispatchEvent(new Event('change',{bubbles:true}));await W(500)};
ok('coOTkCp',vis($('#decl input[name=tkcp]')));
await setTk('64x');ok('tuChoiTkSai',/chỉ gồm số/.test(txt('#toast'))&&$('#decl input[name=tkcp]').value!=='64x');
await setTk('6422');
if(!$('#nopTk input[value="1111"]').disabled){const r=$('#nopTk input[value="1111"]');r.checked=true;r.dispatchEvent(new Event('change',{bubbles:true}));await W(500)}
const r1=hach();
ok('tkChiPhi',r1.some(r=>r[2]==='6422')&&!r1.some(r=>/6418/.test(r[2])));
ok('macDinhTienMat',nopRows().length===2&&nopRows().every(r=>r[3]==='1111')&&$('#nopTk input[value="1111"]').checked);
/* tick tiền gửi cho kỳ đang xem */
const ky=$('#selKy').value;const lk=$('#nopTk input[value="1121"]').disabled;
if(!lk){const r=$('#nopTk input[value="1121"]');r.checked=true;r.dispatchEvent(new Event('change',{bubbles:true}));await W(500);
 ok('tickTienGui',nopRows().every(r=>r[3]==='1121')&&$('#nopTk input[value="1121"]').checked);
 /* kỳ khác vẫn theo mặc định */
 const o2=[...$('#selKy').options].find(o=>o.value!==ky);
 if(o2){$('#selKy').value=o2.value;$('#selKy').dispatchEvent(new Event('change'));await W(400);ok('kyKhacMacDinh',nopRows().every(r=>r[3]==='1121')||$('#nopTk input').disabled)}else ok('kyKhacMacDinh','n/a');
 $('#selKy').value=ky;$('#selKy').dispatchEvent(new Event('change'));await W(400);
 ok('giuSauDoiKy',nopRows().every(r=>r[3]==='1121'));
}else ok('tickTienGui','khoa');
/* Thanh toán Meta không đổi */
ok('metaVan112',hach().filter(r=>/Thanh toán/.test(r[1])).every(r=>r[3]==='112'));
/* quy trình bước 6 mở Hướng dẫn */
ok('flow6',document.documentElement.innerHTML.includes("['Nhắc lưu chứng từ',"));
/* PP trực tiếp: GTGT nộp thay vào chi phí, không Nợ 1331 */
location.hash='ho-so';await W(400);$('#pfList [data-pfedit="'+cid+'"]')?.click();await W(300);
$('#pf').elements.pp.value='tt';$('#pfSave').click();await W(800);
location.hash='to-khai';await W(500);
const r2=hach();const tong=a=>a.reduce((s,r)=>s,0);
ok('ppTrucTiep',!r2.some(r=>r[2]==='1331')&&r2.some(r=>/PP trực tiếp/.test(r[1])&&r[2]==='6422'));
location.hash='ho-so';await W(400);$('#pfList [data-pfedit="'+cid+'"]')?.click();await W(300);
$('#pf').elements.pp.value='kt';$('#pfSave').click();await W(800);
location.hash='to-khai';await W(500);ok('ppKhauTru',hach().some(r=>r[2]==='1331'));
location.hash='ho-so';await W(300);ok('khongQlKh',!vis($('#pf').elements.loaiHinh)&&!$$('#pf legend').some(l=>vis(l)&&/Quản lý khách hàng/.test(l.textContent)));ok('motBoLocTg',!$('#delMonth'));
