/* Archivio locale + sincronizzazione con un repository GitHub privato.
   Ogni scheda è {u: istante modifica, v: valore | null se eliminata}. Vince la modifica più recente. */
const FILE='app-chef.json',COLS=['items','recipes','menus','shop'],TOMB=180*864e5;
const vuoto=()=>Object.fromEntries(COLS.map(c=>[c,{}]));
function unisci(a,b){const o=vuoto();for(const c of COLS)for(const s of[a,b])for(const [i,r] of Object.entries(s?.[c]||{})){
  const x=o[c][i];if(!x||r.u>x.u||r.u===x.u&&JSON.stringify(r.v)>JSON.stringify(x.v))o[c][i]=r}
  for(const c of COLS)for(const i in o[c])if(o[c][i].v===null&&Date.now()-o[c][i].u>TOMB)delete o[c][i];
  return o}
const UN=['g','kg','ml','l','pz'],str=x=>typeof x==='string',nn=x=>Number.isFinite(x)&&x>=0;
const VAL={items:v=>str(v.name)&&nn(v.qty)&&UN.includes(v.unit),recipes:v=>str(v.name)&&nn(v.serv)&&v.serv>0&&Array.isArray(v.ing)&&v.ing.every(i=>i&&str(i.name)&&nn(i.qty)),menus:v=>str(v.date)&&/^\d{4}-\d\d-\d\d$/.test(v.date)&&nn(v.guests)&&Array.isArray(v.dishes)&&v.dishes.every(d=>d&&str(d.id)&&str(d.name)),shop:v=>str(v.name)&&nn(v.qty)};
/* Un file rovinato non deve mai essere sovrascritto né entrare nell'app */
function leggi(t){let j;try{j=JSON.parse(t)}catch{throw Error('Il file dati su GitHub è rovinato: ripristina una versione precedente')}
  const bad=()=>{throw Error('Il file dati su GitHub non è valido: ripristina una versione precedente')};
  if(j?.v!==1||!j.dati||typeof j.dati!=='object')bad();const o=vuoto();
  for(const c of COLS)for(const [i,r] of Object.entries(j.dati[c]||{})){if(!r||!nn(r.u)||r.v!==null&&(typeof r.v!=='object'||!VAL[c](r.v)))bad();o[c][i]={u:r.u,v:r.v}}return o}
const ordina=x=>x&&typeof x==='object'&&!Array.isArray(x)?Object.fromEntries(Object.keys(x).sort().map(k=>[k,ordina(x[k])])):x;
const scrivi=d=>JSON.stringify({v:1,dati:ordina(d)},null,1);
const b64=t=>{let s='';for(const b of new TextEncoder().encode(t))s+=String.fromCharCode(b);return btoa(s)};
const unb64=t=>new TextDecoder().decode(Uint8Array.from(atob(t.replace(/\s/g,'')),c=>c.charCodeAt(0)));
class Offline extends Error{}
async function gh(cfg,path,opt={}){const ac=new AbortController,t=setTimeout(()=>ac.abort(),opt.ms||20000);
  try{return await fetch('https://api.github.com/repos/'+cfg.repo+path,{...opt,cache:'no-store',signal:ac.signal,headers:{Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28',Authorization:'Bearer '+cfg.token}})}
  catch{throw new Offline('Offline')}finally{clearTimeout(t)}}
function errore(r){return Error(r.status===401?'Token scaduto o sbagliato':r.status===403||r.status===429?'GitHub rifiuta l\'accesso: controlla i permessi del token o riprova più tardi':r.status===404?'Repository non trovato, o il token non può vederlo':'Errore GitHub '+r.status)}
/* Il repository dati deve essere privato: altrimenti non si invia nulla */
async function verifica(cfg){const r=await gh(cfg,'');if(!r.ok)throw errore(r);const j=await r.json();if(!j.private)throw Error('Il repository dei dati è pubblico: rendilo privato')}
/* locale() restituisce i dati del momento; ricevi(d) li aggiorna */
async function sincronizza(cfg,locale,ricevi){await verifica(cfg);
  for(let n=0;n<5;n++){const r=await gh(cfg,'/contents/'+FILE);let sha,rem=vuoto(),testo='';
    if(r.ok){const j=await r.json();sha=j.sha;if(j.encoding!=='base64'||!j.content)throw Error('File dati vuoto o oltre 1 MB su GitHub');testo=unb64(j.content);rem=leggi(testo)}
    else if(r.status!==404)throw errore(r);
    ricevi(rem);const out=scrivi(unisci(locale(),rem));
    if(testo&&out===scrivi(rem))return;
    const w=await gh(cfg,'/contents/'+FILE,{method:'PUT',body:JSON.stringify({message:'Dati Lo Chèf Bry',content:b64(out),...(sha?{sha}:{})})});
    if(w.ok)return;if(w.status!==409&&w.status!==422)throw errore(w);
    await new Promise(f=>setTimeout(f,300*(n+1)+Math.random()*300))}
  throw Error('GitHub è occupato: riprovo fra poco')}
/* Foto dei piatti: un file ciascuna, scritto una volta sola. Da usare solo dopo verifica() */
const fotoVia=n=>'/contents/foto/'+n+'.jpg';
async function fotoManda(cfg,n,b){for(let k=0;k<5;k++){const r=await gh(cfg,fotoVia(n),{ms:90000,method:'PUT',body:JSON.stringify({message:'Foto di un piatto',content:b})});
  if(r.ok)return;if(r.status===422){if((await gh(cfg,fotoVia(n),{ms:90000})).ok)return;throw errore(r)}if(r.status!==409)throw errore(r);
  await new Promise(f=>setTimeout(f,300*(k+1)+Math.random()*300))}throw Error('GitHub è occupato: riprovo fra poco')}
async function fotoPrendi(cfg,n){const r=await gh(cfg,fotoVia(n),{ms:90000});if(r.status===404)return null;if(!r.ok)throw errore(r);const j=await r.json();return j.encoding==='base64'&&j.content?j.content.replace(/\s/g,''):null}
