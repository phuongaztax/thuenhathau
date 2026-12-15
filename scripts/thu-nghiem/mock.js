(()=>{const Q=new URLSearchParams(location.search);const ME=Q.get('u')||'u_admin';
/* các kịch bản cũ vào thẳng khu làm việc; ?pick=1 để thử màn chọn công ty */
if(!Q.get('pick'))try{sessionStorage.setItem('tnt-co-picked','1')}catch(e){}const S=__STORE__;window.__S=S;window.__dl=[];window.__err=[];
/* mô phỏng đúng quy tắc db đã khai báo trên artifact */
const LVL={u_admin:'admin',u_staff:'interact',u_kh:'view',u_new:'interact'}[ME]||'view';
const rank={view:0,interact:1,admin:2};
const rule=p=>{const seg=p.split('/'),top=seg[0];
 if(top==='members')return{r:'interact',w:'admin'};
 if(top==='reports')return seg[1]===ME?{r:'view',w:'admin'}:{r:'interact',w:'interact'};
 if(top==='requests')return seg[1]===ME?{r:'interact',w:'interact'}:{r:'admin',w:'admin'};
 return{r:'interact',w:'interact'}};
const deny=()=>{const e=new Error('permission_denied');e.code='permission_denied';return e};
const can=(p,k)=>rank[LVL]>=rank[rule(p)[k]]&&!(k==='w'&&LVL==='view');
const cp=v=>v===undefined?v:JSON.parse(JSON.stringify(v));
const snap=(id,d)=>({id,exists:d!==undefined,data:()=>d});
const db={doc:p=>({get:async()=>{if(!can(p,'r'))throw deny();return snap(p.split('/').pop(),cp(S[p]))},set:async v=>{if(!can(p,'w'))throw deny();S[p]=cp(v)},delete:async()=>{if(!can(p,'w'))throw deny();delete S[p]}}),
 collection:p=>({get:async()=>{if(!can(p+'/x','r'))throw deny();const n=p.split('/').length+1;return{docs:Object.keys(S).filter(k=>k.startsWith(p+'/')&&k.split('/').length===n).map(k=>snap(k.split('/').pop(),cp(S[k])))}}})};
const names={u_admin:'Quản Trị',u_staff:'Nhân Viên A',u_kh:'Khách B',u_new:'Người Mới'};
const user={id:async()=>ME,isOwner:async()=>ME==='u_admin',canEdit:async()=>ME==='u_admin',profiles:async ids=>Object.fromEntries([].concat(ids).map(i=>[i,{id:i,name:names[i]||''}])),search:async q=>Object.keys(names).map(i=>({id:i,name:names[i]}))};
const dl={save:async o=>{window.__dl.push(o);return true}};
window.claude={use:async n=>n==='db'?db:n==='user'?user:n==='downloads'?dl:null};
addEventListener('error',e=>window.__err.push(e.message+' @'+e.lineno));
addEventListener('unhandledrejection',e=>window.__err.push('rej '+(e.reason&&e.reason.message)));
window.confirm=()=>true;})();
