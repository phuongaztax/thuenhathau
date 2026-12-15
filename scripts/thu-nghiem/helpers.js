const W=ms=>new Promise(r=>setTimeout(r,ms));const $=s=>document.querySelector(s);const $$=s=>[...document.querySelectorAll(s)];
const S=window.__S;const R={};const ok=(k,v)=>R[k]=v;
const snaps=()=>Object.entries(S).filter(([k])=>/^snaps\/[^/]+$/.test(k)).map(([k,v])=>({id:k.split('/')[1],...v}));
const vis=el=>!!el&&el.getClientRects().length>0;
const txt=s=>($(s)?.innerText||'').replace(/\s+/g,' ');
const cosKeys=()=>Object.keys(S).filter(k=>k.startsWith('companies/'));
const idb=()=>new Promise(r=>{const q=indexedDB.open('thue-nha-thau-saoluu',1);q.onupgradeneeded=()=>q.result.createObjectStore('snaps',{keyPath:'id',autoIncrement:true});q.onsuccess=()=>{try{const g=q.result.transaction('snaps').objectStore('snaps').getAll();g.onsuccess=()=>{r(g.result.map(x=>x.reason));q.result.close()}}catch(e){r(['ERR '+e.message])}};q.onerror=()=>r(['ERR'])});
