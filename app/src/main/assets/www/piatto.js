/* Foto del piatto finito, tenute sul dispositivo (IndexedDB) e uguali su tutti i dispositivi tramite il repository privato.
   Ogni foto ha un nome unico e non cambia mai: cambiarla vuol dire crearne una nuova.
   Scheda = {n: nome, g: foto (Blob), m: miniatura (Blob), su: repository dove è già stata inviata, t: quando} */
const Piatto=(()=>{
const valido=n=>typeof n==='string'&&/^[a-z0-9]{8,24}$/.test(n),MAX=700e3,mini=new Map;let db=null,viste=null;
const apri=()=>db??=new Promise((ok,no)=>{const r=indexedDB.open('chefFoto',1);r.onupgradeneeded=()=>r.result.createObjectStore('foto',{keyPath:'n'});r.onsuccess=()=>ok(r.result);r.onerror=()=>{db=null;no(r.error)}});
async function op(modo,f){const d=await apri();return new Promise((ok,no)=>{const t=d.transaction('foto',modo),r=f(t.objectStore('foto'));t.oncomplete=()=>ok(r.result);t.onerror=t.onabort=()=>no(t.error||Error('Archivio foto'))})}
const leggi=n=>op('readonly',s=>s.get(n)),mostra=x=>{if(!mini.has(x.n))mini.set(x.n,URL.createObjectURL(x.m))};
async function metti(x){await op('readwrite',s=>s.put(x));viste?.set(x.n,x.su);mostra(x)}
/* disegna la foto ridotta: intera entro max pixel, oppure ritagliata quadrata al centro */
function disegna(im,w,h,max,quadra){const c=document.createElement('canvas'),l=Math.min(w,h),k=quadra?max/l:Math.min(1,max/Math.max(w,h));c.width=quadra?max:Math.max(1,Math.round(w*k));c.height=quadra?max:Math.max(1,Math.round(h*k));
  const x=c.getContext('2d');x.imageSmoothingQuality='high';x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);quadra?x.drawImage(im,(w-l)/2,(h-l)/2,l,l,0,0,max,max):x.drawImage(im,0,0,c.width,c.height);return c}
const jpeg=(c,q)=>new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(Error('Foto non leggibile')),'image/jpeg',q));
async function conImmagine(b,f){const u=URL.createObjectURL(b),im=new Image;try{im.src=u;await im.decode();return await f(im,im.naturalWidth,im.naturalHeight)}finally{URL.revokeObjectURL(u)}}
return{valido,mini,pronto:()=>!!viste,
/* carica le miniature all'avvio */
async inizia(){const l=await op('readonly',s=>s.getAll());viste=new Map(l.map(x=>[x.n,x.su]));l.forEach(mostra)},
/* riduce la foto scelta e la salva: restituisce il nome */
async nuova(file,n){await conImmagine(file,async(im,w,h)=>{const c=disegna(im,w,h,1600);let g;for(const q of[.86,.76,.64,.5]){g=await jpeg(c,q);if(g.size<=MAX)break}
  await metti({n,g,m:await jpeg(disegna(im,w,h,240,true),.82),su:'',t:Date.now()})});navigator.storage?.persist?.().catch(()=>{});return n},
/* foto arrivata da un altro dispositivo, in base64 */
async arrivata(n,b64,repo){if(!b64.startsWith('/9j/'))throw Error('Foto rovinata');const g=new Blob([Uint8Array.from(atob(b64),c=>c.charCodeAt(0))],{type:'image/jpeg'});
  await conImmagine(g,async(im,w,h)=>metti({n,g,m:await jpeg(disegna(im,w,h,240,true),.82),su:repo,t:Date.now()}))},
async grande(n){return(await leggi(n))?.g||null},
async b64(n){const g=(await leggi(n)).g;return new Promise((ok,no)=>{const f=new FileReader;f.onload=()=>ok(f.result.split(',')[1]);f.onerror=()=>no(f.error);f.readAsDataURL(g)})},
async inviata(n,repo){const x=await leggi(n);if(x)await metti({...x,su:repo})},
qui:n=>!!viste?.has(n),inviataA:(n,repo)=>viste?.get(n)===repo,
/* toglie le foto che nessuna ricetta usa più: solo se sono già al sicuro su GitHub e non recenti, così Annulla funziona */
async pulisci(usate){for(const x of await op('readonly',s=>s.getAll()))if(!usate.has(x.n)&&x.su&&Date.now()-x.t>7*864e5){await op('readwrite',s=>s.delete(x.n));viste?.delete(x.n);const u=mini.get(x.n);if(u)URL.revokeObjectURL(u);mini.delete(x.n)}}}})();
