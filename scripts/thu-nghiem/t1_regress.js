const before=JSON.stringify(cosKeys().sort().map(k=>[k,S[k]]));
await W(4000);
const out={};
for(const o of [...$('#coSel').options]){ $('#coSel').value=o.value; $('#coSel').dispatchEvent(new Event('change')); await W(500); out[o.value]={sum:(()=>{const t=$('#sum').cloneNode(true);t.querySelectorAll('select,.stx').forEach(x=>x.remove());return t.innerText.replace(/\s+/g,' ')})(),kpi:txt('#kpis'),rows:$$('#rows tbody tr').length} }
ok('data',out);
await W(3000);
ok('cloudCompaniesUnchanged', JSON.stringify(cosKeys().sort().map(k=>[k,S[k]]))===before);
