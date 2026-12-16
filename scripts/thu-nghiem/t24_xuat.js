await W(4000);
/* YC-24: Excel bảng kê theo bộ lọc tháng + loại biên lai; HTKK đủ biên lai và đối chiếu số bị loại */
location.hash='bien-lai';await W(400);
let csv='Ngày,Mã giao dịch,Số tiền,Thuế,Tiền tệ\n';
for(let i=1;i<=45;i++)csv+=`${String(1+(i%27)).padStart(2,'0')}/10/2026,XT-${String(i).padStart(3,'0')},${100000*i},${i>40?10000*i:0},VND\n`;
const dt=new DataTransfer();dt.items.add(new File([csv],'thang10.csv',{type:'text/csv'}));$('#file').files=dt.files;$('#file').dispatchEvent(new Event('change',{bubbles:true}));for(let i=0;i<30&&!/thêm \d+ giao dịch/.test(txt('#stat'));i++)await W(500);await W(300);
ok('nhap45',/thêm 45 giao dịch/.test(txt('#stat')));
const fk=$('#fKy');fk.value='2026-10';fk.dispatchEvent(new Event('change'));await W(300);
/* bỏ tích 2 biên lai thường */
for(const id of ['XT-001','XT-002']){const tr=$$('#rows tbody tr[data-id]').find(r=>[...r.querySelectorAll('input')].some(i=>i.value===id));const cb=tr.querySelector('input[data-f="include"]');cb.click();cb.dispatchEvent(new Event('change',{bubbles:true}));await W(300)}
fk.value='2026-10';fk.dispatchEvent(new Event('change'));await W(300);
ok('demTachKeKhai',/Tháng 10\/2026 \(45 · 38 kê khai\)/.test(fk.selectedOptions[0].textContent));
const xl=async()=>{const n0=window.__dl.length;$('#bDl').click();await W(1500);const f=window.__dl[n0];if(!f)return null;const wb=XLSX.read(f.data,{type:'array'});const A=XLSX.utils.sheet_to_json(wb.Sheets['Bang ke bien lai'],{header:1,raw:true,defval:''});return{f,A,sheets:wb.SheetNames}};
$('#bDl').hidden=false;
/* tất cả biên lai của tháng 10 */
let r=await xl();ok('excelThang',r&&r.A.length===1+45+1&&r.A.slice(1,-1).every(x=>/\/10\/2026$/.test(x[0]))&&/2026-10/.test(r.f.filename));
ok('dongTong',r&&r.A[r.A.length-1][0]==='Tổng (biên lai tính vào tờ khai)');
ok('toastSo',/45 biên lai/.test(txt('#toast')));
/* chỉ biên lai phải kê khai */
$('#flt').value='in';$('#flt').dispatchEvent(new Event('change'));await W(300);
r=await xl();ok('excelKeKhai',r&&r.A.length===1+38+1&&r.A.slice(1,-1).every(x=>x[14]==='Có'));
/* Meta đã thu thuế */
$('#flt').value='tax';$('#flt').dispatchEvent(new Event('change'));await W(300);
r=await xl();ok('excelMetaThu',r&&r.A.length===1+5+1);
$('#flt').value='all';$('#flt').dispatchEvent(new Event('change'));await W(300);
/* HTKK tháng 10 */
location.hash='to-khai';await W(400);$('#selKy').value='2026-10';$('#selKy').dispatchEvent(new Event('change'));await W(400);
ok('doiChieu',/38<\/b>|38 biên lai vào bảng kê/.test($('#htInfo').innerHTML)&&/5 Meta đã thu thuế/.test(txt('#htInfo'))&&/2 đã bỏ tích/.test(txt('#htInfo')));
const n0=window.__dl.length;$('#bHtkk').click();await W(2500);const f=window.__dl[n0];
let bytes=new Uint8Array(f.data);if(/\.zip$/.test(f.filename)){const dv=new DataView(bytes.buffer,bytes.byteOffset);const nl=dv.getUint16(26,true),sz=dv.getUint32(18,true);bytes=bytes.slice(30+nl,30+nl+sz)}
const wb=XLSX.read(bytes,{type:'array'}),A=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,raw:true,defval:''});
const tx=A.filter(x=>String(x[1]).includes('Meta')).map(x=>String(x[5]));
ok('htkkDu38',tx.length===38&&!tx.includes('XT-001')&&!tx.some(t=>/XT-04[1-5]/.test(t)));
/* YC-25: không dòng dữ liệu nào bị ẩn (mẫu HTKK có dòng 28 ẩn) */
const wbS=XLSX.read(bytes,{type:'array',cellStyles:true}),wsS=wbS.Sheets[wbS.SheetNames[0]],RI=wsS['!rows']||[];
const hid=A.map((x,i)=>String(x[1]).includes('Meta')&&RI[i]&&RI[i].hidden?i+1:0).filter(Boolean);
const raw=new TextDecoder().decode(bytes),hidRaw=[...raw.matchAll(/<row [^>]*r="(\d+)"[^>]*hidden="(?:true|1)"/g)].map(m=>+m[1]).filter(r=>r>=25&&r<25+38);
ok('htkkKhongAn',hid.length===0&&hidRaw.length===0);if(hid.length||hidRaw.length)console.log('HIDDEN',hid.slice(0,5),hidRaw.slice(0,5));
/* YC-25: nút Lưu Excel ở tờ khai */
ok('nutTkXls',vis($('#bTkXls'))&&/Lưu Excel/.test(txt('#bTkXls')));
const m0=window.__dl.length;$('#bTkXls').click();await W(1500);const g=window.__dl[m0];
const wt=g&&XLSX.read(g.data,{type:'array'}),T=wt?XLSX.utils.sheet_to_json(wt.Sheets[wt.SheetNames[0]],{header:1,raw:true,defval:''}):[];
const tr=T.filter(x=>String(x[0]).includes('Meta')),tt=T.find(x=>x[0]==='Tổng cộng');
ok('tkXls38',!!g&&/\.xlsx$/.test(g.filename)&&tr.length===38&&!!tt&&tt[9]===tr.reduce((a,x)=>a+x[9],0)&&tt[13]===tr.reduce((a,x)=>a+x[13],0)&&tt[14]===tt[9]+tt[13]);
