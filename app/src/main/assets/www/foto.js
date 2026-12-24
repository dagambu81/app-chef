/* Dal testo riconosciuto in una foto ai campi della ricetta. Nessuna intelligenza artificiale: solo regole.
   righe = [{t:testo,x,y,w,h}] in pixel del ritaglio */
const Foto2Ricetta=(()=>{
const NUM={un:1,uno:1,una:1,"un'":1,due:2,tre:3,quattro:4,cinque:5,sei:6,sette:7,otto:8,nove:9,dieci:10,dodici:12,mezzo:.5,mezza:.5,"mezz'":.5};
const UNI=[[/^(kg|chil[oi]|kil[oi])$/,'g',1000],[/^(hg|ett[oi])$/,'g',100],[/^(g|gr|gramm[oi])$/,'g',1],[/^(l|lt|litr[oi])$/,'ml',1000],[/^(dl|decilitr[oi])$/,'ml',100],[/^(cl|centilitr[oi])$/,'ml',10],[/^(ml|millilitr[oi])$/,'ml',1]];
const VAGO=/^(grattatin[ae]|grattat[ae]|pizzic[oh]i?|pres[ae]|manciat[ae]|ciuff(?:o|i|etto|etti)|filo|spruzz(?:o|ata)|gocci[ae]|gocce|foglioline?|foglia|foglie|ramett[oi]|noce)\s+(?:di\s+|d['’]\s*)(.+)$/;
const LIQ=/\b(olio|aceto|latte|vino|acqua|panna|brodo|succo|liquore|marsala|rum)\b/;
const VIR=/(?<!\d),|,(?!\d)|;|\s[-–•·]\s|\.(?=\s+\d)/;
const r3=n=>Math.round(n*1000)/1000;
/* mette in fila i pezzi di testo che stanno sulla stessa riga */
function ordina(righe){const l=righe.filter(r=>r.t.trim()).map(r=>({...r,c:r.y+r.h/2})).sort((a,b)=>a.c-b.c),o=[];
  for(const r of l){const u=o[o.length-1];if(u&&Math.abs(r.c-u.c)<Math.min(r.h,u.h)*.5)u.p.push(r);else o.push({c:r.c,h:r.h,p:[r]})}
  return o.map(u=>{u.p.sort((a,b)=>a.x-b.x);const x=u.p[0].x,f=u.p[u.p.length-1];return{t:u.p.map(p=>p.t.trim()).join(' '),x,r:f.x+f.w,y:u.c}})}
const cuci=(a,b)=>/[a-zàèéìòù]-$/i.test(a)&&/^[a-zàèéìòù]/i.test(b)?a.slice(0,-1)+b:a?a+' '+b:b;
const maiuscola=s=>s.charAt(0).toUpperCase()+s.slice(1);
function nome(righe){let s=ordina(righe).reduce((a,r)=>cuci(a,r.t),'').replace(/\s+/g,' ').replace(/^[\W_]+|[\s.,;:_-]+$/g,'');
  const l=s.replace(/[^a-zà-ú]/gi,'');if(l&&l.replace(/[^A-ZÀ-Ú]/g,'').length>l.length*.4)s=s.toLowerCase();return maiuscola(s)}
function porzioni(t){const m=t.toLowerCase().match(/(?:per|x)\s+(\d{1,3}|[a-z]+)\s+(?:person[ae]|porzion[ei]|copert[oi]|commensali)/);if(!m)return 0;return +m[1]||NUM[m[1]]||0}
function preparazione(righe){const l=ordina(righe);if(!l.length)return'';const max=Math.max(...l.map(r=>r.r)),min=Math.min(...l.map(r=>r.x)),lar=max-min;let o='',p=null;
  for(const r of l){const t=r.t.replace(/\s+/g,' ');if(p&&/[.!?:)]$/.test(p.t.trim())&&(p.r<max-lar*.12||/^\d+[.)]?\s/.test(t)))o+='\n'+t;
    else{const i=o.lastIndexOf('\n')+1;o=o.slice(0,i)+cuci(o.slice(i),t)}p=r}
  return o.trim()}
function voce(s){const orig=s.trim().replace(/[\s.]+$/,'');let t=orig.toLowerCase().replace(/[’`´]/g,"'").replace(/\s+/g,' '),dub=false;
  const par=t.match(/\([^)]*\)?/);if(par){t=t.replace(/\s*\([^)]*\)?\s*/g,' ').trim();dub=true}
  let qb=false;t=t.replace(/\s*,?\s*(quanto bast[ai]|q\.?\s?b\.?)$/,()=>{qb=true;return''}).replace(/^[^a-zà-ú0-9]+/,'').trim();if(!t)return null;
  t=t.replace(/½/g,' 1/2').replace(/¼/g,' 1/4').replace(/¾/g,' 3/4').replace(/(\d)\s*\/\s*(\d)/g,'$1/$2').trim();
  let q=0,m=t.match(/^(\d+)\s+(\d)\/(\d)\s*/);
  if(m&&+m[3]){q=+m[1]+m[2]/m[3];t=t.slice(m[0].length)}
  else if((m=t.match(/^(\d+)\/(\d+)\s*/))&&+m[2]){q=m[1]/m[2];t=t.slice(m[0].length)}
  else if(m=t.match(/^(\d+(?:[.,]\d+)?)\s*(?:[-–]\s*(\d+)\s*)?/)){q=+m[1].replace(',','.');if(m[2]){q=+m[2];dub=true}t=t.slice(m[0].length)}
  else if(m=t.match(/^(un'|mezz'|[a-z]+)\s*/)){if(NUM[m[1]]&&(m[1].endsWith("'")||/\s$/.test(m[0]))){q=NUM[m[1]];t=t.slice(m[0].length)}}
  let u='';if(q){m=t.match(/^([a-z]+)\b\.?\s*/)||t.match(/^([kh]9)\b\.?\s*/);const b=m&&m[1].match(/^([kh])[eq9cs]$/);if(b){m[1]=b[1]+'g';dub=true}const x=m&&UNI.find(k=>k[0].test(m[1]));if(x){u=x[1];q*=x[2];t=t.slice(m[0].length)}}
  t=t.replace(/^(di|del|della|dei|delle|degli|dello)\s+/,'').replace(/^d'\s*/,'');
  if(m=t.match(VAGO)){t=m[2];if(!u){q=0;qb=true}}
  else if(m=t.match(/^spicchi?o?\s+(?:di\s+|d'\s*)aglio/)){t='aglio (spicchi)';u='pz'}
  else if(m=t.match(/^(cucchia(?:io|i|ino|ini)|bicchier(?:e|i|ino|ini)|tazz(?:a|e|ina|ine))\s+(?:di\s+|d'\s*)?(.+)$/)){dub=true;const c=/^cucchiain/.test(m[1])?5:/^cucchia/.test(m[1])?15:0;if(c&&LIQ.test(m[2])){q=(q||1)*c;u='ml';t=m[2]}else t=m[2]+' ('+m[1]+')'}
  else if(/^(ross[oi]|tuorl[oi]|album[ei])\b/.test(t)){t='uova';dub=true}
  t=t.replace(/\s+(grattugiat|tritat|sgranat|sbucciat|sminuzzat|affettat)[oaie]\b/g,'').replace(/[\s.,;:]+$/,'').trim();
  if(!/[a-zà-ú]{2}/.test(t))return null;
  if(q&&!u){u='pz';if(/^[a-z]{1,4}\.?\s+di\s/.test(t)||q%1&&q!==.5)dub=true}
  if(/\d/.test(t)&&t!=='farina 00'||/[^a-zà-ú0-9' ()\-]/.test(t)||t.length>45)dub=true;
  return{name:t,qty:qb?0:r3(q),unit:qb||!q?'':u,orig,dub}}
function ingredienti(righe){let l=ordina(righe).map(r=>r.t.replace(/\s+/g,' ').trim().replace(/(^|[,;-]\s*)(\d),\s+(\d+\s*(?:kg|hg|g|l|dl)\b)/gi,'$1$2,$3'));
  l=l.map(t=>t.replace(/^.{0,3}ingredient[ei]\b\s*(?:(?:per|x)\s+\S+\s+[a-z]+)?\s*[:.]?\s*/i,'').replace(/^(?:per|x)\s+\S+\s+(?:person[ae]|porzion[ei])\s*[:.]?\s*/i,'')).filter(Boolean);
  const vir=l.join(' ').match(/[,;](?!\d)/g)?.length||0,corrente=vir>=l.length*.5;
  let pezzi;if(corrente)pezzi=l.reduce((o,t)=>o&&/^\d+(?:[.,/]\d+)?\s*[a-z]/i.test(t)&&!/([,;:(\-–]|\s(?:di|da|con|e|o|circa|per)|\d)$/i.test(o)?o+', '+t:cuci(o,t),'').split(VIR);
  else{const u=[];for(const t of l){const p=u[u.length-1];if(p&&(/[a-z]-$/i.test(p)||/(\s(di|e|con|del|della)|d['’])$/i.test(p)))u[u.length-1]=cuci(p,t);else u.push(t)}
    pezzi=u.flatMap(t=>t.split(/;|\s[-–•·]\s|(?<!\d),(?=\s*\d)|,(?=\s+\d)/)).flatMap(t=>/^\W*\d/.test(t)?[t]:t.split(VIR))}
  return pezzi.flatMap(p=>{const m=p.trim().match(/^([a-zà-ú]+) e ([a-zà-ú]+)((?:\s+quanto bast[ai]|\s+q\.?\s?b\.?)?\.?)$/i);return m?[m[1]+' q.b.',m[2]+' q.b.']:[p]}).map(voce).filter(Boolean)}
return{nome,porzioni,preparazione,ingredienti,ordina}})();
if(typeof module!=='undefined')module.exports=Foto2Ricetta;
