{
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const COURSES=['Entrée','Antipasto','Primo','Secondo','Contorno','Dolce','Altro'],PLUR={Antipasto:'Antipasti','Entrée':'Entrée',Primo:'Primi',Secondo:'Secondi',Contorno:'Contorni',Dolce:'Dolci',Altro:'Altro'},portata=r=>COURSES.includes(r.course)?r.course:'Altro',ALL=['Glutine','Crostacei','Uova','Pesce','Arachidi','Soia','Latte','Frutta a guscio','Sedano','Senape','Sesamo','Solfiti','Lupini','Molluschi'];
const D={items:new Map,recipes:new Map,menus:new Map,shop:new Map};
const BASE={g:['g',1],kg:['g',1000],ml:['ml',1],cl:['ml',10],l:['ml',1000],pz:['pz',1]};
/* aspetto: scelta del dispositivo, vuoto = come il sistema */
let tema='';try{tema=localStorage.chefTema||''}catch{}
function applicaTema(){tema?document.documentElement.dataset.theme=tema:delete document.documentElement.dataset.theme;for(const e of $('tema').querySelectorAll('input'))e.checked=e.value===tema}
applicaTema();$('tema').onchange=e=>{tema=e.target.value;try{localStorage.chefTema=tema}catch{}applicaTema()};
let port='';try{if(COURSES.includes(localStorage.chefPortata))port=localStorage.chefPortata}catch{}
const ICO={'Antipasto':'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 3.5 4 20M9.500 9.200a4.200 4.200 0 1 0 5.300 5.300M9.500 9.200a4.200 4.200 0 0 1 5.300 5.300M13.500 5.500l5 5"/></svg>','Entrée':'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h18a9 6.500 0 0 1-6 6.100V20H9v-1.900A9 6.500 0 0 1 3 12zM8 12c0-3 2-4 4-4s4 1 4 4M12 8V5"/></svg>','Primo':'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h18a9 8 0 0 1-5.500 7.500h-7A9 8 0 0 1 3 12zM8 8.500c-1-1.500 1-2.500 0-4M12 8.500c-1-1.500 1-2.500 0-4M16 8.500c-1-1.500 1-2.500 0-4"/></svg>','Secondo':'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12c3-5 8-6.500 13-3l4.500-3.500v13L16 15c-5 3.500-10 2-13-3zM7.500 11h.01M11.500 9.500c1 1.500 1 3.500 0 5"/></svg>','Contorno':'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19C4 10 9 4 20 4c0 11-6 16-15 15zM5 19 14 10"/></svg>','Dolce':'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12 14 5c4 0 7 3 7 7zM3 12v7h18v-7M3 15.500h18"/></svg>','Altro':'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a1 1 0 1 0 2 0 1 1 0 1 0-2 0M11 12a1 1 0 1 0 2 0 1 1 0 1 0-2 0M18 12a1 1 0 1 0 2 0 1 1 0 1 0-2 0"/></svg>',
'':'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h6.500v6.500H4zM13.500 4H20v6.500h-6.500zM4 13.500h6.500V20H4zM13.500 13.500H20V20h-6.500z"/></svg>','Frigo':'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M7.500 2h9A1.500 1.500 0 0 1 18 3.500v16a1.500 1.500 0 0 1-1.500 1.500h-9A1.500 1.500 0 0 1 6 19.500v-16A1.500 1.500 0 0 1 7.500 2zM6 9h12M9 5v1.500M9 12v3.500M8 21v1.500M16 21v1.500"/></svg>','Congelatore':'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path transform="rotate(0 12 12)" d="M12 2v20M9.500 3.800 12 6.300l2.500-2.500M9.500 20.200 12 17.700l2.500 2.500"/><path transform="rotate(60 12 12)" d="M12 2v20M9.500 3.800 12 6.300l2.500-2.500M9.500 20.200 12 17.700l2.500 2.500"/><path transform="rotate(120 12 12)" d="M12 2v20M9.500 3.800 12 6.300l2.500-2.500M9.500 20.200 12 17.700l2.500 2.500"/></svg>','Dispensa':'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M7.500 2.500h9V6h-9zM8 6C6 7 5.500 8 5.500 10v9.500a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V10c0-2-.5-3-2.500-4M5.500 11.500h13M5.500 17h13"/></svg>'};
/* firma d'apertura (firma.js): la copia serve per rivederla */
const apreNuovo=$('apre').cloneNode(true);
if(document.documentElement.classList.contains('intro'))firma($('apre'));else $('apre').remove();
try{$('intro').checked=localStorage.chefIntro!=='no'}catch{}
$('intro').onchange=e=>{try{localStorage.chefIntro=e.target.checked?'si':'no'}catch{}};
/* stile delle schede: scelta del dispositivo, applicata subito all'avvio da intro.js */
function segnaStile(){const s=document.documentElement.dataset.stile;for(const e of $('stile').querySelectorAll('input'))e.checked=e.value===s;$('temaNota').hidden=s!=='C'}
segnaStile();$('stile').onchange=e=>{document.documentElement.dataset.stile=e.target.value;try{localStorage.chefStile=e.target.value}catch{}segnaStile()};
const ZONE=['Frigo','Congelatore','Dispensa'];let zona='';try{if(ZONE.includes(localStorage.chefZona))zona=localStorage.chefZona}catch{}
let S=vuoto(),CFG=null,dirty=false,busy=false,last=0,err='',tab='oggi',edit=null,fromShop=null,prop=null,view=null;
const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const plus=n=>{const d=new Date;d.setDate(d.getDate()+n);return ymd(d)};
const today=()=>ymd(new Date);
const days=e=>e?Math.round((new Date(e+'T12:00')-new Date(today()+'T12:00'))/864e5):Infinity;
const num=s=>{s=String(s??'').trim();const f=s.match(/^(\d+)\/(\d+)$/);if(f)return +f[2]?f[1]/f[2]:NaN;return s===''?NaN:Number(s.replace(',','.'))};
const r3=n=>Math.round(n*1000)/1000,nf=n=>r3(n).toLocaleString('it-IT',{maximumFractionDigits:n<10?2:1});
const fmt=(q,d)=>q>=1000&&d!=='pz'?nf(q/1000)+(d==='g'?' kg':' l'):nf(q)+' '+d;
const dt=e=>new Date(e+'T12:00').toLocaleDateString('it-IT',{weekday:'short',day:'numeric',month:'short'});
const key=s=>String(s??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim().split(' ').map(w=>w.length>3?w.replace(/h?[aeiou]$/,''):w).join(' ');
const id=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const arr=c=>[...D[c]].map(([i,v])=>({...v,id:i}));
const expired=i=>days(i.exp)<0;
const when=e=>{const n=days(e);return n===Infinity?'Senza scadenza':n<-1?'Scaduto da '+-n+' giorni':n===-1?'Scaduto ieri':n===0?'Scade oggi':n===1?'Scade domani':n<8?'Scade fra '+n+' giorni':'Scade '+dt(e)};

/* salvataggio: subito sul dispositivo, poi su GitHub */
const LS={get(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}};
function carica(){for(const c of COLS)D[c]=new Map(Object.entries(S[c]).filter(([,r])=>r.v).map(([i,r])=>[i,r.v]))}
let salvaOk=true;
function salva(){S=unisci(S,LS.get('chefDati'));salvaOk=LS.set('chefDati',S);carica();if(!salvaOk)toast('Memoria del dispositivo piena: modifica non salvata')}
function status(){const h=last&&new Date(last).toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'});
  if($('dSync').open)setTimeout(impRiassunto);$('state').textContent=!salvaOk?'Non salvato':!CFG?'Solo su questo dispositivo':busy?'Sincronizzo…':err?err:dirty?'Salvato qui, da inviare':fNota?fNota:h?'Sincronizzato alle '+h:'In attesa'}
let st,fNota='';
function apply(ops,msg){const inv=ops.map(([c,i])=>[c,i,D[c].get(i)||null]);
  for(const [c,i,v] of ops)S[c][i]={u:Math.max(Date.now(),(S[c][i]?.u||0)+1),v};
  salva();dirty=true;LS.set('chefDirty',true);status();render();if(view&&ops.some(([c,i])=>c==='recipes'&&i===view.i))D.recipes.has(view.i)?showView(view.i,view.g):$('dView').close();if(msg&&salvaOk)toast(msg,()=>apply(inv));
  clearTimeout(st);st=setTimeout(sync,2500)}
function ricevi(rem){const a=scrivi(S);S=unisci(S,rem);if(scrivi(S)===a)return;salva();if(view)D.recipes.has(view.i)?showView(view.i,view.g):$('dView').close();render()}
async function sync(){if(!CFG||busy||document.hidden&&!dirty)return;busy=true;status();const cfg=CFG,c0=scrivi(S);let mandato=c0;
  try{await sincronizza(cfg,()=>{mandato=scrivi(S);return S},ricevi);if(cfg===CFG){err='';last=Date.now();if(mandato===scrivi(S)){dirty=false;LS.set('chefDirty',false)}fotoSync()}}
  catch(e){if(cfg===CFG)err=e instanceof Offline?'Offline, salvato qui':e.message}
  busy=false;status();if(dirty&&!err){clearTimeout(st);st=setTimeout(sync,1500)}}
let tt;function toast(m,undo){clearTimeout(tt);const t=$('toast');t.textContent=m;if(undo){const b=document.createElement('button');b.textContent='Annulla';b.onclick=()=>{t.hidden=true;undo()};t.append(b)}else t.style.paddingRight='';t.hidden=false;tt=setTimeout(()=>t.hidden=true,7000)}

/* ingredienti e scorte */
function parse(line){let s=line.trim().replace(/^[-•*]\s*/,'');if(!s)return null;
  const N='(\\d+/\\d+|\\d+(?:[.,]\\d+)?)',U='(kg|hg|etti|etto|gr|g|ml|cl|dl|lt|l|pz)',fix=u=>({gr:'g',lt:'l'})[u=(u||'pz').toLowerCase()]||u,cv=(name,qty,u)=>/^(hg|etti|etto)$/.test(u)?{name,qty:r3(qty*100),unit:'g'}:u==='dl'?{name,qty:r3(qty*100),unit:'ml'}:{name,qty,unit:u};
  let m=s.match(new RegExp('^'+N+'\\s*(?:'+U+'\\b\\.?)?\\s*(?:di\\s+|d[\'’])?(.+)$','i'));
  if(m)return cv(m[3].trim(),num(m[1]),fix(m[2]));
  m=s.match(new RegExp('^(.+?)[\\s,:]+'+N+'\\s*'+U+'?\\.?$','i'));
  if(m)return cv(m[1].trim(),num(m[2]),fix(m[3]));
  return{name:s.replace(/[\s,]*(q\.?\s?b\.?)$/i,'').trim()||s,qty:0,unit:''}}
/* prodotti finiti: restano come scheda a 0 finché non si ricomprano o si tolgono */
const finito=i=>!(i.qty>0),stesso=(a,b)=>key(a.name)===key(b.name)&&BASE[a.unit][0]===BASE[b.unit][0];
/* ops con le nuove quantità {id:qty}: se di un prodotto resta un'altra partita, quella a 0 sparisce e le lascia la scorta minima */
function quantita(q){const l=arr('items').map(i=>i.id in q?{...i,qty:q[i.id],m:1}:i),via=new Set;
  for(const i of l)if(i.m&&finito(i)){const altra=l.find(x=>x.id!==i.id&&!via.has(x.id)&&stesso(x,i)&&(x.qty>0&&!expired(x)||x.m&&finito(x)));if(!altra)continue;via.add(i.id);
    const f=i.min*BASE[i.unit][1]/BASE[altra.unit][1];if(f>altra.min){altra.min=r3(f);altra.m=1}}
  return l.filter(i=>i.m).map(({id:n,m,...v})=>['items',n,via.has(n)?null:v])}
const lines=t=>t.split('\n').map(parse).filter(Boolean);
const ingTxt=i=>i.qty?(i.unit==='pz'?nf(i.qty)+' '+i.name:String(r3(i.qty)).replace('.',',')+' '+i.unit+' '+i.name):i.name+' q.b.';
/* l'acqua resta nella ricetta ma non conta fra scorte e spesa */
function needs(rec,guests){return(rec.ing||[]).filter(i=>i.qty>0&&key(i.name)!=='acqu').map(i=>{const [d,f]=BASE[i.unit]||BASE.pz;return{name:i.name,k:key(i.name),d,q:i.qty*f*guests/(rec.serv||1)}})}
function sum(list){const m=new Map;for(const n of list){const j=n.k+'|'+n.d,o=m.get(j);o?o.q+=n.q:m.set(j,{...n})}return[...m.values()]}
function pool(){const p={};for(const i of arr('items')){if(expired(i))continue;const [d,f]=BASE[i.unit],j=key(i.name)+'|'+d;p[j]=(p[j]||0)+i.qty*f}return p}
/* porzioni di ogni piatto. pm = numero scritto dallo chef; gli altri piatti della portata si dividono i coperti che restano.
   tutti = ogni coperto mangia tutti i piatti, quindi niente divisione */
function dividi(ds,guests,tutti){const o=ds.map(d=>d.pm&&d.por>0?d.por:0);
  for(const c of new Set(ds.map(d=>d.course))){const auto=ds.map((d,i)=>i).filter(i=>ds[i].course===c&&!o[i]),resto=Math.max(0,guests-ds.reduce((t,d,i)=>t+(d.course===c?o[i]:0),0)),n=auto.length;
    auto.forEach((i,k)=>o[i]=tutti?guests:Math.max(1,Math.floor(resto/n)+(k<resto%n?1:0)))}
  return o}
const porMenu=m=>{const a=dividi(m.dishes,m.guests,m.tutti);return m.dishes.map((d,i)=>d.por>0?d.por:a[i])};
const menuNeeds=m=>{const q=porMenu(m);return sum(m.dishes.flatMap((x,i)=>D.recipes.has(x.id)?needs(D.recipes.get(x.id),q[i]):[]))};
const planned=()=>arr('menus').filter(m=>!m.done&&m.date>=today());
function freePool(){const p=pool();for(const n of sum(planned().filter(m=>m.id!==prop?.mid).flatMap(menuNeeds))){const j=n.k+'|'+n.d;p[j]=Math.max(0,(p[j]||0)-n.q)}return p}
function cover(rec,guests,p){const ns=sum(needs(rec,guests));let c=0;const miss=[];for(const n of ns){const h=p[n.k+'|'+n.d]||0;c+=Math.min(1,h/n.q);if(h<n.q-.01)miss.push({...n,q:n.q-h})}return{c:ns.length?c/ns.length:1,miss,ns}}
function soon(ns){const o=[];for(const n of ns){const e=arr('items').filter(i=>!expired(i)&&i.qty>0&&key(i.name)===n.k&&BASE[i.unit][0]===n.d).map(i=>i.exp).filter(Boolean).sort()[0];if(e&&days(e)<=7)o.push({name:n.name,n:days(e)})}return o.sort((a,b)=>a.n-b.n)}

/* proposta */
const picked=f=>[...$(f).querySelectorAll('input:checked')].map(e=>e.value);
function rank(course,av,guests,p,used){const recent=new Set(arr('menus').filter(m=>days(m.date)>=-14).flatMap(m=>m.dishes.map(d=>d.id)));
  return arr('recipes').filter(r=>portata(r)===course&&!used.has(r.id)&&(!av.length||r.ok&&!vieta(r,av).length&&!tracce(r,av).length)&&!cerca(r,prop.alt).length)
  .map(r=>{const v=cover(r,guests,p),s=soon(v.ns);return{r,v,s,score:v.c*100+Math.min(50,s.reduce((t,x)=>t+(x.n<=3?25:10),0))-(recent.has(r.id)?30:0)}}).sort((a,b)=>b.score-a.score)}
/* quanti piatti per portata: con un menu aperto conta quelli del menu, altrimenti l'ultima scelta */
const nPort=Object.fromEntries(COURSES.map(c=>[c,['Antipasto','Primo','Secondo','Dolce'].includes(c)?1:0]));
{const v=LS.get('chefPortate');if(v)for(const c of COURSES)if(Number.isInteger(v[c])&&v[c]>=0&&v[c]<=12)nPort[c]=v[c]}
function nuovoPosto(c,x={}){const k=COURSES.indexOf(c),i=prop.dishes.findIndex(d=>COURSES.indexOf(d.course)>k);prop.dishes.splice(i<0?prop.dishes.length:i,0,{course:c,skip:0,...x})}
function rNum(){if(prop){for(const c of COURSES)nPort[c]=prop.dishes.filter(d=>d.course===c).length}if(!prop||prop.dishes.length)LS.set('chefPortate',nPort);
  $('cNum').innerHTML=COURSES.map(c=>`<div class="np${nPort[c]?' si':''}">${ICO[c]}<span class="grow">${PLUR[c]}</span><button type="button" data-a="nMeno" data-id="${c}" aria-label="Meno ${PLUR[c]}"${nPort[c]?'':' disabled'}>−</button><b>${nPort[c]}</b><button type="button" data-a="nPiu" data-id="${c}" aria-label="Più ${PLUR[c]}"${nPort[c]>11?' disabled':''}>+</button></div>`).join('')}
function propose(man){const guests=Math.round(num($('guests').value));const cs=COURSES.flatMap(c=>Array(nPort[c]||0).fill(c));if(!(guests>0)||!cs.length){toast(guests>0?'Scegli almeno un piatto':'Scrivi quanti coperti');return}
  prop={guests,date:$('mdate').value||today(),av:picked('avoid'),alt:altre($('avAlt').value),man:!!man,tutti:tuttiScelto(),dishes:cs.map(c=>({course:c,skip:0}))};render();if(innerWidth<821)$('pOut').scrollIntoView({block:'start'})}
/* piatti: con id = scelto dallo chef, senza id = proposto (o ancora vuoto se il menu è scritto a mano) */
function solve(){const p=freePool();prop.dishes.sort((a,b)=>COURSES.indexOf(a.course)-COURSES.indexOf(b.course));for(const d of prop.dishes)if(d.id&&!D.recipes.has(d.id))d.id=null;const used=new Set(prop.dishes.map(d=>d.id).filter(Boolean));
  /* primo giro: ricette da proporre, contando come pieni anche i posti che si stanno riempiendo */
  const stima=dividi(prop.dishes,prop.guests,prop.tutti),q={...p},scala=v=>{for(const n of v.ns){const j=n.k+'|'+n.d;q[j]=Math.max(0,(q[j]||0)-n.q)}};
  prop.dishes.forEach((d,i)=>{d.n=0;d.x=null;
    if(d.id){const r={...D.recipes.get(d.id),id:d.id};d.course=portata(r);d.x={r}}
    else if(!prop.man){const l=rank(d.course,prop.av,stima[i],q,used);d.n=l.length;d.x=l.length?{r:l[d.skip%l.length].r}:null;if(d.x)used.add(d.x.r.id)}
    if(d.x)scala(cover(d.x.r,stima[i],q))});
  /* secondo giro: porzioni definitive solo per i piatti scelti */
  const pieni=prop.dishes.filter(d=>d.x),por=dividi(pieni,prop.guests,prop.tutti);
  pieni.forEach((d,i)=>{d.q=por[i];const v=cover(d.x.r,d.q,p);d.x.v=v;d.x.s=soon(v.ns);for(const n of v.ns){const j=n.k+'|'+n.d;p[j]=Math.max(0,(p[j]||0)-n.q)}});
  bozza()}
const bozza=()=>LS.set('chefBozza',prop&&{...prop,dishes:prop.dishes.map(({course,skip,id,por,pm})=>({course,skip,id,...(pm?{por,pm}:{})}))});
/* da evitare: i 14 allergeni (contiene o tracce) e le parole libere di «Altro da evitare» */
const senzaAcc=s=>String(s??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const altre=t=>[...new Set(String(t||'').split(/[,;\n]+/).map(x=>x.trim().toLowerCase()).filter(x=>x.length>1))].slice(0,20);
/* cerca la parola nel nome e negli ingredienti; dalle 6 lettere in su ignora l'ultima, così pomodoro trova anche pomodori */
const cerca=(r,alt)=>(alt||[]).filter(a=>{const k=senzaAcc(a).replace(/[^a-z0-9]+/g,' ').trim();if(k.length<2)return false;const s=k.length>=6?k.slice(0,-1):k,re=new RegExp('(^|[^a-z])'+s.replace(/ /g,' +'));return[r.name,...(r.ing||[]).map(i=>i.name)].some(n=>re.test(senzaAcc(n)))});
const vieta=(r,av,alt)=>[...(r.all||[]).filter(a=>av.includes(a)),...cerca(r,alt)];
const tracce=(r,av)=>(r.tr||[]).filter(a=>av.includes(a)&&!(r.all||[]).includes(a));
const evit=()=>[...prop.av,...(prop.alt||[])];
/* voci dell'elenco a discesa: prima le ricette per cui c'è più roba in casa */
/* porzioni che avrebbe un piatto in piu' in quella portata */
const porNuovo=c=>dividi([...prop.dishes.filter(d=>d.x),{course:c}],prop.guests,prop.tutti).at(-1);
function voci(course,scelta,q=porNuovo(course)){const p=freePool(),usate=new Set(prop.dishes.map(d=>d.x?.r.id).filter(Boolean));
  return arr('recipes').filter(r=>portata(r)===course).map(r=>({r,v:cover(r,q,p)})).sort((a,b)=>b.v.c-a.v.c||a.r.name.localeCompare(b.r.name)).map(({r,v})=>{const no=vieta(r,prop.av,prop.alt),tc=tracce(r,prop.av),n=v.miss.length;
    return`<option value="${esc(r.id)}"${r.id===scelta?' selected':usate.has(r.id)?' disabled':''}>${esc(r.name)}${r.id===scelta?'':` (${n?(n===1?'manca 1 ingrediente':'mancano '+n+' ingredienti'):'hai tutto'}${no.length?', contiene '+esc(no.join(', ').toLowerCase()):tc.length?', può contenere tracce di '+esc(tc.join(', ').toLowerCase()):prop.av.length&&!r.ok?', allergeni da controllare':''})`}</option>`}).join('')}
const attenti=(r,av)=>{const no=vieta(r,av,prop.alt),tc=tracce(r,av),T=l=>esc(l.join(', ').toLowerCase());return no.length?`<p class="hot">Attenzione: contiene ${T(no)}, da evitare.${tc.length?` Può contenere anche tracce di ${T(tc)}.`:''}</p>`:tc.length?`<p class="hot">Attenzione: può contenere tracce di ${T(tc)}, da evitare.</p>`:!av.length||r.ok?'':`<p class="row hot">Allergeni non ancora controllati. <button data-a="allerg" data-r="${esc(r.id)}">Controlla</button></p>`};
/* sotto l'ultimo piatto della portata: quante porzioni in tutto, se lo chef le ha cambiate o non tornano coi coperti */
function contaPor(c){const l=prop.dishes.filter(d=>d.course===c&&d.x),t=l.reduce((a,d)=>a+d.q,0),mano=l.some(d=>d.pm);if(!l.length||!mano&&(prop.tutti||t===prop.guests))return'';
  return`<p class="row mut conta">${prop.tutti?'Porzioni cambiate a mano.':`In tutto ${t} porzioni per ${prop.guests} coperti.`}${mano?`<button class="txt" data-a="porReset" data-id="${c}">${prop.tutti?'Una per coperto':'Dividi in parti uguali'}</button>`:''}</p>`}
function piatto(d,i){const x=d.x,ha=arr('recipes').some(r=>portata(r)===d.course);
  const D1=prop.dishes,primo=D1[i-1]?.course!==d.course,ultimo=D1[i+1]?.course!==d.course,altri=D1.some(y=>y!==d&&y.course===d.course&&y.x);
  return`${primo?`<h3 class="gr">${PLUR[d.course]||esc(d.course)}</h3>`:''}<div class="dish"><div>${ha?`<select id="ps${i}" aria-label="${esc(d.course)}" data-i="${i}" class="${x?'pieno':''}"><option value="">Scegli la ricetta…</option>${voci(d.course,x?.r.id,x?d.q:undefined)}</select>`:'<p>Nessuna ricetta in questa portata.</p>'}
  ${x?`<div class="por"><button data-a="porMeno" data-id="${i}" aria-label="Meno porzioni di ${esc(x.r.name)}"${d.q>1?'':' disabled'}>−</button><label><input id="po${i}" data-p="${i}" inputmode="numeric" value="${d.q}" aria-label="Porzioni di ${esc(x.r.name)}"> ${d.q===1?'porzione':'porzioni'}</label><button data-a="porPiu" data-id="${i}" aria-label="Più porzioni di ${esc(x.r.name)}">+</button></div>${x.s.length?`<p class="usa">Usa ${x.s.slice(0,3).map(s=>esc(s.name)+(s.n===0?' (oggi)':s.n===1?' (domani)':` (${s.n} giorni)`)).join(', ')}</p>`:''}<p class="${ok(x.v)}">${missTxt(x.v.miss)}</p>${attenti(x.r,prop.av)}`:prop.man||!ha?'':`<p>${daContr(d.course,prop.av,prop.alt).length?(altri?'Nessun\'altra ricetta':'Nessuna ricetta')+' con allergeni già controllati':(altri?'Nessun\'altra ricetta':'Nessuna ricetta')+' da proporre'+(evit().length?' senza '+esc(evit().join(', ').toLowerCase()):'')}.</p>`}${prop.man||!ultimo?'':avvisoAll(d.course)}${ultimo?contaPor(d.course):''}</div>
  <div class="az">${!prop.man&&(d.n>1||d.id)?`<button data-a="swap" data-id="${i}">Cambia</button>`:''}<button class="txt" data-a="viaPiatto" data-id="${i}" aria-label="Togli ${esc(x?x.r.name:d.course)}">Togli</button></div></div>`}
const missTxt=m=>m.length?'Manca: '+m.map(x=>esc(x.name)+' '+fmt(x.q,x.d)).join(', '):'Hai tutto';
const ok=v=>v.miss.length?'mut':'';

/* controllo allergeni: ricette non ancora confermate, una alla volta */
const daContr=(c,av,alt)=>arr('recipes').filter(r=>!r.ok&&(!c||portata(r)===c)&&!vieta(r,av,alt).length&&!tracce(r,av).length);
const avvisoAll=c=>{if(!prop.av.length)return'';const n=daContr(c,prop.av,prop.alt).length;return n?`<p class="row mut">${n===1?'1 ricetta da controllare':n+' ricette da controllare'} <button data-a="allerg" data-id="${c}" data-av="1">Controlla allergeni</button></p>`:''};
/* indizi dai nomi degli ingredienti: avvisano, non decidono */
const INDIZI=[['Glutine',/farina(?! di (ceci|riso|mais|castagne|mandorl|nocciol|cocco|grano saraceno))|\bpan[ei]\b|pangrattato|spaghett|trofie|trenette|bucatin|corzett|pansot|raviol|lasagn|gnocch|pasta\b|semol|gallett|biscott|savoiard|amarett|orzo|farro|segal|\bavena|kamut|spelt|bulgur|birra(?! fresc)|seitan|couscous|cous cous/],
 ['Crostacei',/gamber|scamp|aragost|astic|granch|mazzancoll|canocch|crostace/],['Uova',/\buov|\buova|tuorl|album|maiones|pasta fresca|savoiard|amarett|pansot|raviol|mandill/],
 ['Pesce',/pesc[ei]\b|acciug|alic[ei]|tonno|salmon|branzin|\borat[ae]|nasell|merluzz|stoccafiss|baccal|sardin|sgombr|trot[ae]|bottarg|colatura/],['Arachidi',/arachid/],['Soia',/\bsoia|tofu|edamame|tamari/],
 ['Latte',/\blatte(?! di (mandorl|cocco|riso|soia|avena))|burro(?! di (arachid|cacao))|panna|formagg|parmigian|grana\b|pecorin|ricott|mozzarell|burrat|mascarpon|prescinseua|stracchin|gorgonzol|yogurt|\bpesto|gelato|besciamell|pansot|raviol/],
 ['Frutta a guscio',/\bnoci\b(?! mosc)|\bnoce sgus|\bnoce (del )?brasil|nocciol|mandorl|pistacch|anacard|pecan|macadam|amarett/],['Sedano',/sedan|\bbrodo|fumetto|\bdado/],['Senape',/senap|mostard/],['Sesamo',/sesam|tahin/],
 ['Solfiti',/\bvino|aceto|marsala|uvett|canditi|spumant|prosecco/],['Lupini',/lupin/],['Molluschi',/calamar|sepp[iae]|totan|polp[oi]\b|moscardin|cozz|vongol|ostric|capesant|lumach|mollusc/]];
const indizi=(r,all)=>INDIZI.map(([a,re])=>all.includes(a)?null:[a,(r.ing||[]).map(i=>i.name).filter(n=>re.test(n.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')))]).filter(x=>x&&x[1].length);
let coda=[],qui=0;
function allMostra(){while(qui<coda.length&&!D.recipes.has(coda[qui]))coda.splice(qui,1);
  if(qui>=coda.length){$('dAll').close();const n=coda.filter(i=>!D.recipes.get(i)?.ok).length;if(coda.length)toast(n?(n===1?'Resta 1 ricetta':'Restano '+n+' ricette')+' da controllare':'Allergeni controllati');return}
  const r=D.recipes.get(coda[qui]);$('aN').textContent='Ricetta '+(qui+1)+' di '+coda.length+', '+portata(r)+(r.ok?', già confermata':'');$('aT').textContent=r.name;
  $('aIng').innerHTML=(r.ing||[]).map(i=>`<li><span>${esc(i.name)}</span><span class="mut">${i.qty?nf(i.qty)+' '+esc(i.unit):'q.b.'}</span></li>`).join('');
  segna('aAll',r.all,r.tr);$('aPrima').hidden=!qui;allDubbi();$('dAll').scrollTop=0}
function allDubbi(){const r=D.recipes.get(coda[qui]);if(r){const t=conTr('aAll');$('aDub').innerHTML=indizi(r,picked('aAll')).map(([a,l])=>`<li>${esc(a)} ${t.includes(a)?'è segnato solo come tracce':'non è segnato'}, ma c'è: ${esc([...new Set(l)].join(', '))}</li>`).join('')}}

const TIPI=[['pesce',/pesc[ei]\b|acciug|alici|tonno|salmon|branzin|\borat[ae]|nasell|merluzz|stoccafiss|baccal|sardin|gamber|scamp|calamar|sepp|totan|polp[oi]\b|moscardin|vongol|cozz|capesant|fumetto/,'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12c3-5 8-6.5 13-3l4.5-3.500v13L16 15c-5 3.500-10 2-13-3zM7.500 11h.01M11.500 9.500c1 1.500 1 3.500 0 5"/></svg>'],['carne',/carne|vitell|manzo|maial|agnell|conigli|poll[oi]|tacchin|salsicc|guancial|pancett|prosciutt|animell|cervell/,'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M14.500 4a5.500 5.500 0 0 1 3.200 10c-1.900 1.400-4.700 1-6.200 2.400L9 18.900a2 2 0 1 1-2.900.9 2 2 0 1 1 .9-2.900l2.500-2.500C10.900 12.900 9.500 10.500 10 8a5 5 0 0 1 4.500-4z"/></svg>'],['uova',/\buov/,'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.500c3.500 0 6.500 5.500 6.500 10a6.500 6.500 0 0 1-13 0c0-4.500 3-10 6.500-10zM9 13.500a3 3 0 0 0 2 2.800"/></svg>'],['latte',/latte|burro|panna|formagg|parmigian|grana|pecorin|ricott|mozzarell|burrat|mascarpon|prescins|yogurt|gelato/,'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 13 15.500 5.500C19 6 21 9 21 13zM3 13v6h18v-6M8 16h.01M13 15.500h.01M17 17h.01"/></svg>'],['frutta',/aranc|limon|mela\b|mele\b|per[ae]\b|fragol|frutti|lampon|pesche|uvett|castagn|noci|pinol|nocciol|mandorl|pistacch/,'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8c-2-1.800-7-1.500-7 4.500 0 4.500 3 8 5 8 1 0 1.300-.6 2-.6s1 .6 2 .6c2 0 5-3.500 5-8 0-6-5-6.300-7-4.500zM12 8c0-2 .8-3.800 2.800-4.500"/></svg>'],['verdura',/radicch|finocch|pomodor|cipoll|patat|carciof|basilic|bietol|fagiolin|zucca|zucchin|peperon|cetriol|melanzan|lattug|sedan|carot|prezzemol|maggioran|borragin|aglio|piselli|funghi|ceci|fagioli|insalat|spinac|rosmarin/,'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19C4 10 9 4 20 4c0 11-6 16-15 15zM5 19 14 10"/></svg>'],['grano',/farina|riso|past[ae]|spaghett|trofie|trenett|corzett|pansot|raviol|pane|gallett|savoiard|lievit|sfoglia|amarett/,'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21V9M12 9c-2.500-.5-3.500-2.500-3-5 2.500.5 3.500 2.500 3 5zM12 9c2.500-.5 3.500-2.500 3-5-2.500.5-3.500 2.500-3 5zM12 14.500c-3 0-4.500-2-4.500-4.500 3 0 4.500 2 4.500 4.500zM12 14.500c3 0 4.500-2 4.500-4.500-3 0-4.500 2-4.500 4.500zM12 20c-3 0-4.500-2-4.500-4.500 3 0 4.500 2 4.500 4.500zM12 20c3 0 4.500-2 4.500-4.500-3 0-4.500 2-4.500 4.500z"/></svg>'],['liquidi',/olio|vino|acet|brodo|passata|pesto|caff|marsala/,'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M10 2.500h4V7c0 1.500 2.500 2.500 2.500 5.500v7a2 2 0 0 1-2 2h-5a2 2 0 0 1-2-2v-7C7.500 9.500 10 8.500 10 7zM7.500 13h9M7.500 17.500h9"/></svg>']];
const tipo=n=>{n=n.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');const T=k=>TIPI.find(t=>t[0]===k);return(/^(zuccher|sale\b|pepe\b|semi |noce mosc|canditi|capper|oliv[ae]|cioccolat|cacao|miele)/.test(n)?null:/^(brodo|pesto|passata|olio|fumetto|succo|salsa|vino|aceto)/.test(n)?T('liquidi'):/^(farina|pasta|pane|lievit|raviol|pansot|gnocch|amarett)/.test(n)?T('grano'):TIPI.find(t=>t[1].test(n)))||['altro',0,ICO.Dispensa]};
const bollo=n=>{const t=tipo(n);return`<span class="bollo t-${t[0]}">${t[2]}</span>`};
/* disegno */
function render(){for(const b of document.querySelectorAll('nav button')){b.dataset.tab===tab?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current');$(b.dataset.tab).hidden=b.dataset.tab!==tab}
  $('names').innerHTML=[...new Set([...arr('items').map(i=>i.name),...arr('recipes').flatMap(r=>(r.ing||[]).map(i=>i.name))])].sort().map(n=>`<option value="${esc(n)}">`).join('');
  if(tab!=='oggi')$('oOut').innerHTML='';({oggi:rOggi,frigo:rFrigo,ricette:rRec,menu:rMenu,spesa:rShop})[tab]();if(kId&&$('dCarta').open){cartaVista();cartaMiniPoi()}}
/* ==== pagina Oggi ==== */
const oggiVoci=()=>{const v=LS.get('chefOggi');return Array.isArray(v)?v:['menu','scade','idee','spesa']};
function rOggi(){const vedi=oggiVoci(),p=planned().sort((a,b)=>a.date<b.date?-1:1),oggi=p.filter(m=>m.date===today()),poi=oggi.length?[]:p.slice(0,1),aperti=arr('menus').filter(m=>!m.done&&m.date<today()).sort((a,b)=>a.date<b.date?1:-1),
  g=new Date().toLocaleDateString('it-IT',{weekday:'long',day:'numeric',month:'long'}),vivi=arr('items').filter(i=>!finito(i)),scad=vivi.filter(i=>days(i.exp)<=3).sort((a,b)=>a.exp<b.exp?-1:1),out=[];
  const menu=m=>`<div class="ogm"><p class="mut">${m.date===today()?'':esc(dt(m.date))+', '}${esc(m.guests)} coperti</p>${COURSES.map(c=>[c,m.dishes.map((d,i)=>({...d,q:porMenu(m)[i]})).filter(d=>(COURSES.includes(d.course)?d.course:'Altro')===c)]).filter(x=>x[1].length).map(([c,ds])=>`<div class="ogp"><span class="mut">${PLUR[c]}</span><div>${ds.map(d=>D.recipes.has(d.id)?`<button class="lin" data-a="view" data-id="${esc(d.id)}" data-g="${esc(d.q)}">${esc(d.name)}<span class="mut">${d.q} ${d.q===1?'porzione':'porzioni'}</span></button>`:`<p class="lin">${esc(d.name)}<span class="mut">ricetta eliminata</span></p>`).join('')}</div></div>`).join('')}${avMenu(m)}<div class="row"><button class="go" data-a="cook" data-id="${esc(m.id)}">Cucinato, scala le scorte</button><button data-a="carta" data-id="${esc(m.id)}">Menu per il cliente</button></div></div>`;
  if(vedi.includes('menu'))out.push(`<section class="ask og largo"><h2>${oggi.length?'Menu di oggi':poi.length?'Prossimo menu':'Menu di oggi'}</h2>${[...oggi,...poi].map(menu).join('')||`<p>Nessun menu in programma.</p><div class="row"><button class="go" data-tab="menu">Componi un menu</button></div>`}${aperti.length?`<p class="row hot"><span class="grow">${aperti.length===1?'Il menu di '+esc(dt(aperti[0].date))+' non è segnato come cucinato':aperti.length+' menu passati non sono segnati come cucinati'}: le scorte non sono state scalate.</span><button data-tab="menu">Vedi</button></p>`:''}</section>`);
  if(vedi.includes('scade')){const n=8;out.push(`<section class="ask og"><h2>Da usare subito</h2>${scad.length?`<div>${scad.slice(0,n).map(i=>`<button class="lin" data-a="editItem" data-id="${esc(i.id)}">${esc(i.name)}<span class="${days(i.exp)<=1?'hot':'mut'}">${nf(i.qty)} ${esc(i.unit)}, ${esc(when(i.exp).toLowerCase())}</span></button>`).join('')}</div>${scad.length>n?`<p class="mut">E altri ${scad.length-n} prodotti.</p>`:''}<div class="row"><button data-tab="frigo">Apri le scorte</button></div>`:vivi.length?'<p>Niente in scadenza nei prossimi 3 giorni.</p>':'<p>Le scorte sono vuote.</p><div class="row"><button class="go" data-a="newItem">Aggiungi ingrediente</button></div>'}</section>`)}
  if(vedi.includes('idee')){const q=freePool(),l=arr('recipes').map(r=>{const v=cover(r,r.serv,q),s=soon(v.ns);return{r,v,s,k:s.reduce((t,x)=>t+(x.n<=3?3:1),0)}}).filter(x=>x.s.some(y=>y.n<=3)&&x.v.c>=.5).sort((a,b)=>b.v.c*4+b.k-a.v.c*4-a.k).slice(0,4);
    if(l.length)out.push(`<section class="ask og"><h2>Ricette per usarlo</h2><div>${l.map(x=>`<button class="lin" data-a="view" data-id="${esc(x.r.id)}">${esc(x.r.name)}<span class="mut">Usa ${esc(x.s.filter(y=>y.n<=3).slice(0,3).map(y=>y.name).join(', '))}. ${x.v.miss.length?(x.v.miss.length===1?'Manca 1 ingrediente':'Mancano '+x.v.miss.length+' ingredienti'):'Hai tutto'} per ${esc(x.r.serv)}</span></button>`).join('')}</div></section>`)}
  if(vedi.includes('spesa')){const a=[...shopList().map(x=>[x.name,x.q?fmt(x.q,x.d):'']),...arr('shop').map(x=>[x.name,x.qty?nf(x.qty)+' '+x.unit:''])],n=8;out.push(`<section class="ask og"><h2>Da comprare</h2>${a.length?`<div>${a.slice(0,n).map(([t,u])=>`<p class="lin">${esc(t)}<span class="mut">${esc(u)}</span></p>`).join('')}</div>${a.length>n?`<p class="mut">E altri ${a.length-n} prodotti.</p>`:''}<div class="row"><button data-tab="spesa">Apri la spesa</button><button data-a="copy">Copia la lista</button></div>`:'<p>Niente da comprare.</p>'}</section>`)}
  const nn=novitaNuove();$('oOut').innerHTML=`${nn.length?`<div class="row avviso nn"><span class="grow"><b>${nn.length===1?'Novità':'Novità dell\'app'}</b><br>${esc(nn.slice(0,3).map(n=>n.t).join(', '))}${nn.length>3?' e altro':''}</span><button data-a="vediNovita">Vedi</button><button class="txt" data-a="novitaOk">Nascondi</button></div>`:''}<h2 class="ogt">${esc(g[0].toUpperCase()+g.slice(1))}</h2><div class="ogg">${out.join('')||'<p>Scegli cosa mostrare qui in Impostazioni, Pagina iniziale.</p>'}</div>`}
/* ==== ricetta letta a voce ==== */
const VOCE='<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500h3.500L12 5.500v13l-4.500-4H4zM15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11"/></svg>',voVel=()=>LS.get('chefVelocita')||1,voOpz=()=>({vel:voVel(),voce:LS.get('chefVoceId')||'',rete:LS.get('chefVoceRete')!==false});
/* i passaggi hanno le dosi scritte per le porzioni della ricetta: se si cucina per un altro numero va detto */
const dosiFisse=(r,g)=>g!==r.serv&&/\d\s*(?:g|kg|ml|cl|l|cucchiai\w*|uov\w|tuorl\w)\b/i.test(r.steps||''),avvisoDosi=(r,g)=>dosiFisse(r,g)?`<p class="hot">Le dosi scritte nei passaggi qui sotto sono per ${esc(r.serv)} porzioni. Per ${g} vale l'elenco degli ingredienti.</p>`:'';
let vo=null;
function voApri(){const{i,g}=view,r=D.recipes.get(i),{note,passi}=Lettura.passi(r.steps),ing=(r.ing||[]).map(x=>{if(!x.qty)return[x.name,'q.b.'];const[d,f]=BASE[x.unit]||BASE.pz;return[x.name,fmt(x.qty*f*g/(r.serv||1),d)]});
  if(dosiFisse(r,g))note.unshift(`Attenzione: le dosi dette nei passaggi sono per ${r.serv} porzioni. Per ${g} vale questo elenco.`);
  vo={n:0,nome:r.name,p:[{h:`<b>Ingredienti per ${g} ${g===1?'porzione':'porzioni'}</b>${note.map(x=>`<small>${esc(x)}</small>`).join('')}<span class="voIng">${ing.map(([a,b])=>`<span>${esc(a)}<b>${esc(b)}</b></span>`).join('')}</span>`,t:`${r.name}. Ingredienti per ${g} ${g===1?'porzione':'porzioni'}. `+Lettura.ingredienti(ing)+' '+note.join(' ')},...passi.map(x=>({h:esc(x),t:x}))]};
  $('voErr').textContent='';$('dVoce').showModal();Lettura.schermo(true);voMostra()}
function voMostra(){const c=vo.p[vo.n],tot=vo.p.length-1,ult=vo.n===tot;$('voT').textContent=vo.nome;$('voN').textContent=vo.n?`Passaggio ${vo.n} di ${tot}`:'Prima di iniziare';$('voTxt').innerHTML=c.h;$('voPasso').classList.toggle('elenco',!vo.n);$('voPasso').scrollTop=0;
  $('voIndietro').disabled=!vo.n;$('voAvanti').textContent=ult?'Fine':vo.n?'Avanti':'Inizia';const on=LS.get('chefVoce')!==false;$('voVoce').textContent=on?'Voce accesa':'Voce spenta';$('voVoce').setAttribute('aria-pressed',on);voDi()}
function voDi(){if(LS.get('chefVoce')===false){Lettura.ferma();return}Lettura.leggi(vo.p[vo.n].t,voOpz(),()=>{$('voErr').textContent=SENZA})}
const SENZA='Su questo dispositivo manca la voce italiana. Si scarica dalle impostazioni del sistema, alla voce Sintesi vocale. Intanto puoi seguire i passaggi scritti.';
function voFine(){vo=null;Lettura.ferma();Lettura.schermo(false)}
const none=()=>!D.items.size&&!D.recipes.size&&!D.menus.size&&!D.shop.size;
const demoOn=()=>COLS.some(c=>arr(c).some(x=>x.demo));
function rFrigo(){const q=key($('qf').value),z=zona,quanti=x=>arr('items').filter(i=>!finito(i)&&(!x||i.zone===x)).length;
  $('zone').innerHTML=['',...ZONE].map(x=>`<button data-a="zona" data-id="${x}" aria-pressed="${x===z}">${ICO[x]}<b>${x||'Tutte'}</b> <span>${quanti(x)}</span></button>`).join('');
  if(!D.items.size){$('fOut').innerHTML=`<div class="empty"><h2>Nessuna scorta</h2><p>Aggiungi il primo ingrediente con quantità e scadenza.${none()?' Per provare subito l\'app puoi caricare degli esempi e toglierli quando vuoi.':''}</p><div class="row"><button class="go" data-a="newItem">Aggiungi ingrediente</button>${none()?'<button data-a="demo" style="background:var(--bg)">Carica esempi</button>':''}</div></div>`;return}
  const vis=arr('items').filter(i=>(!z||i.zone===z)&&(!q||key(i.name).includes(q))),fin=vis.filter(finito).sort((a,b)=>a.name.localeCompare(b.name)),l=vis.filter(i=>!finito(i)).sort((a,b)=>(a.exp||'9')<(b.exp||'9')?-1:(a.exp||'9')>(b.exp||'9')?1:a.name.localeCompare(b.name));
  const S=[['Scaduti',i=>expired(i)],['Da usare subito',i=>!expired(i)&&days(i.exp)<=3],['Entro una settimana',i=>days(i.exp)>3&&days(i.exp)<=7],['Con calma',i=>days(i.exp)>7]];
  $('fOut').innerHTML=(demoOn()?'<p class="row mut" style="margin-bottom:14px">Ci sono dati di esempio. <button class="txt" data-a="undemo">Togli gli esempi</button></p>':'')+(S.map(([t,f])=>{const g=l.filter(f);return g.length?`<div class="shelf"><h2>${t}</h2><div class="grid">${g.map(i=>`<div class="it">${bollo(i.name)}<button class="nm" data-a="editItem" data-id="${esc(i.id)}">${esc(i.name)}<small class="${days(i.exp)<=3?'hot':''}">${esc(when(i.exp))}${z?'':', '+esc(i.zone)}</small></button><div class="step"><button data-a="dec" data-id="${esc(i.id)}" aria-label="Togli ${esc(i.name)}">−</button><b>${nf(i.qty)} ${esc(i.unit)}</b><button data-a="inc" data-id="${esc(i.id)}" aria-label="Aggiungi ${esc(i.name)}">+</button></div></div>`).join('')}</div></div>`:''}).join('')||(fin.length?'':q?`<p>Nessun ingrediente trovato${z?' in '+z.toLowerCase():''}.</p>`:`<div class="empty"><h2>${z} vuot${z==='Dispensa'?'a':'o'}</h2><button class="go" data-a="newItem">Aggiungi ingrediente</button></div>`))+(fin.length?`<div class="shelf finiti"><h2>Finiti</h2><div class="grid">${fin.map(i=>`<div class="it">${bollo(i.name)}<button class="nm" data-a="editItem" data-id="${esc(i.id)}">${esc(i.name)}<small>${arr('items').some(x=>x.id!==i.id&&x.qty>0&&!expired(x)&&stesso(x,i))?'Ne resta un\'altra partita':'Finito, è nella spesa'}${z?'':', '+esc(i.zone)}</small></button><div class="row"><button class="go" data-a="ricarica" data-id="${esc(i.id)}">Comprato</button><button class="txt" data-a="basta" data-id="${esc(i.id)}">Non lo ricompro</button></div></div>`).join('')}</div></div>`:'')}
function rRec(){const q=key($('qr').value),p=pool(),trova=r=>!q||key(r.name).includes(q)||(r.ing||[]).some(i=>key(i.name).includes(q)),
  tutte=arr('recipes').filter(trova).sort((a,b)=>a.name.localeCompare(b.name)),quante=c=>tutte.filter(r=>!c||portata(r)===c).length;
  $('port').innerHTML=['',...COURSES].map(c=>`<button data-a="port" data-id="${c}" aria-pressed="${c===port}">${ICO[c]}<b>${PLUR[c]||'Tutte'}</b> <span>${quante(c)}</span></button>`).join('');
  if(!D.recipes.size){$('rOut').innerHTML='<div class="empty"><h2>Il ricettario è vuoto</h2><p>Scrivi o incolla gli ingredienti uno per riga: l\'app riconosce le dosi e le confronta con le scorte.</p><button class="go" data-a="newRec">Scrivi la prima ricetta</button></div>';return}
  const card=r=>{const v=cover(r,r.serv,p);return`<button class="rc" data-a="view" data-id="${esc(r.id)}">${Piatto.mini.has(fotoDi(r))?`<img class="fmini" src="${Piatto.mini.get(fotoDi(r))}" alt="">`:`<span class="bollo c-${COURSES.indexOf(portata(r))}">${ICO[portata(r)]}</span>`}${r.time?`<span class="mut">${esc(r.time)} min</span>`:''}<h3>${esc(r.name)}</h3><span class="cov"><i style="width:${Math.round(v.c*100)}%"></i></span><span class="mut">${v.miss.length?(v.miss.length===1?'Manca 1 ingrediente':'Mancano '+v.miss.length+' ingredienti'):'Hai tutto'} per ${esc(r.serv)}</span></button>`};
  const nc=q?0:daContr(port,[]).length;
  $('rOut').innerHTML=(nc?`<div class="row avviso"><span class="grow">${nc===1?'1 ricetta ha':nc+' ricette hanno'} gli allergeni da controllare${port?' in '+PLUR[port]:''}.</span><button data-a="allerg" data-id="${port}">Controlla allergeni</button></div>`:'')+(COURSES.filter(c=>!port||c===port).map(c=>{const l=tutte.filter(r=>portata(r)===c);return l.length?`<div class="shelf"><h2>${PLUR[c]}</h2><div class="grid">${l.map(card).join('')}</div></div>`:''}).join('')||(q?`<p>Nessuna ricetta trovata${port?' in '+PLUR[port]:''}.</p>`:`<div class="empty"><h2>Ancora niente in ${PLUR[port]}</h2><button class="go" data-a="newRec">Nuova ricetta</button></div>`))}
/* allergeni da evitare ricordati nel menu salvato, con i piatti da rivedere */
function avMenu(m){const av=m.av||[],alt=m.alt||[];if(!av.length&&!alt.length)return'';const R=m.dishes.map(d=>D.recipes.get(d.id)).filter(Boolean),no=R.filter(r=>vieta(r,av,alt).length),tc=R.filter(r=>!vieta(r,av,alt).length&&tracce(r,av).length),dub=av.length?R.filter(r=>!vieta(r,av,alt).length&&!tracce(r,av).length&&!r.ok):[];
  return`<p class="mut" style="margin-top:8px">Da evitare: ${esc([...av,...alt].join(', ').toLowerCase())}</p>${no.length?`<p class="hot">Attenzione, contengono cose da evitare: ${esc(no.map(r=>r.name).join(', '))}</p>`:''}${tc.length?`<p class="hot">Possono contenere tracce di allergeni da evitare: ${esc(tc.map(r=>r.name).join(', '))}</p>`:''}${dub.length?`<p class="hot">Allergeni da controllare: ${esc(dub.map(r=>r.name).join(', '))}</p>`:''}`}
function rMenu(){if(prop)solve();rNum();
  $('pOut').innerHTML=!prop?`<div class="empty"><h2>${D.recipes.size?'Cosa si cucina?':'Prima servono le ricette'}</h2><p>${D.recipes.size?'Scegli coperti e numero di piatti: fatti proporre il menu oppure scrivilo tu, scegliendo le ricette da un elenco.':'Le proposte pescano dal tuo ricettario.'}</p></div>`:
  `<h2 style="font-size:28px">${prop.mid?'Modifica menu':'Menu'} per ${prop.guests}, ${esc(dt(prop.date))}</h2>${prop.dishes.map(piatto).join('')}
  <label class="piu">Aggiungi un piatto<select id="psNuovo"><option value="">Scegli dal ricettario…</option>${COURSES.map(c=>{const v=voci(c);return v?`<optgroup label="${PLUR[c]}">${v}</optgroup>`:''}).join('')}</select></label>
  <div class="row" style="margin-top:16px">${prop.dishes.some(d=>d.x)?`<button class="go" data-a="saveMenu">${prop.mid?'Salva le modifiche':'Salva il menu'}</button>`:''}<button data-a="viaBozza">${prop.mid?'Annulla modifiche':'Scarta'}</button></div>${evit().length?`<p class="mut" style="margin-top:12px">Il filtro usa gli allergeni scritti nelle ricette${prop.alt?.length?' e cerca «'+esc(prop.alt.join(', '))+'» nei nomi degli ingredienti':''}. Controlla sempre etichette e contaminazioni.</p>`:''}`;
  const l=arr('menus').sort((a,b)=>(!!a.done-!!b.done)||(a.done?(a.date<b.date?1:-1):(a.date<b.date?-1:1)));
  $('mOut').innerHTML=l.length?l.map(m=>`<div class="mn"><div class="row"><h3 class="grow">${esc(dt(m.date))}, ${esc(m.guests)} coperti</h3>${m.done?'<span class="mut">Cucinato</span>':''}<button data-a="carta" data-id="${esc(m.id)}">Menu per il cliente</button>${m.done?'':`<button class="go" data-a="cook" data-id="${esc(m.id)}">Cucinato, scala le scorte</button><button data-a="modMenu" data-id="${esc(m.id)}">Modifica</button>`}<button class="txt" data-a="delMenu" data-id="${esc(m.id)}">Elimina</button></div>${COURSES.map(c=>[c,m.dishes.map((d,i)=>({...d,q:porMenu(m)[i]})).filter(d=>(COURSES.includes(d.course)?d.course:'Altro')===c)]).filter(x=>x[1].length).map(([c,ds])=>`<div class="row" style="margin-top:8px"><span class="mut" style="width:76px">${PLUR[c]}</span>${ds.map(d=>D.recipes.has(d.id)?`<button data-a="view" data-id="${esc(d.id)}" data-g="${esc(d.q)}">${esc(d.name)} <span class="mut">${d.q} porz.</span></button>`:`<span class="mut">${esc(d.name)} (ricetta eliminata)</span>`).join('')}</div>`).join('')}${avMenu(m)}</div>`).join(''):'<p class="mut">I menu che salvi compaiono qui e riempiono la lista della spesa.</p>'}
function shopList(){const p=pool(),o=[];
  for(const n of sum(planned().flatMap(menuNeeds))){const j=n.k+'|'+n.d,h=p[j]||0;p[j]=h-n.q;if(h<n.q-.01)o.push({...n,q:n.q-h,why:'Per i menu salvati'})}
  const mins={};for(const i of arr('items'))if(i.min>0){const [d,f]=BASE[i.unit],j=key(i.name)+'|'+d;if(!mins[j]||mins[j].q<i.min*f)mins[j]={name:i.name,k:key(i.name),d,q:i.min*f}}
  for(const j in mins){const h=Math.max(0,p[j]||0),g=mins[j].q-h;if(g>.01){const e=o.find(x=>x.k+'|'+x.d===j);if(e){e.q+=g;e.why='Per i menu e la scorta minima'}else o.push({...mins[j],q:g,why:'Sotto la scorta minima'})}}
  for(const i of arr('items').filter(finito)){const d=BASE[i.unit][0],e=o.find(x=>x.k===key(i.name)&&x.d===d);
    if(e){e.fin??=i.id;if(e.why==='Sotto la scorta minima')e.why='Finito, fino alla scorta minima'}
    else if(!arr('items').some(x=>x.qty>0&&!expired(x)&&stesso(x,i))&&!arr('shop').some(x=>key(x.name)===key(i.name)))o.push({name:i.name,k:key(i.name),d,q:0,fin:i.id,why:'Finito'})}
  return o.sort((a,b)=>a.name.localeCompare(b.name))}
function rShop(){const a=shopList(),m=arr('shop');
  $('sOut').innerHTML=a.length||m.length?a.map((x,i)=>`<div class="sp"><div><b>${esc(x.name)}</b> ${x.q?fmt(x.q,x.d):''}<p class="mut">${x.why}</p></div><div class="row"><button data-a="bought" data-id="${i}">Comprato</button>${x.fin&&!x.why.includes('menu')?`<button class="txt" data-a="basta" data-id="${esc(x.fin)}">Non lo ricompro</button>`:''}</div></div>`).join('')+m.map(x=>`<div class="sp"><div><b>${esc(x.name)}</b> ${x.qty?nf(x.qty)+' '+esc(x.unit):''}<p class="mut">Aggiunto a mano</p></div><div class="row"><button data-a="boughtM" data-id="${esc(x.id)}">Comprato</button><button class="txt" data-a="delShop" data-id="${esc(x.id)}">Togli</button></div></div>`).join('')+'<div class="row" style="margin-top:18px"><button data-a="copy">Copia la lista</button></div>':'<div class="empty"><h2>Niente da comprare</h2><p>Qui arrivano da soli gli ingredienti che mancano per i menu salvati e quelli sotto la scorta minima.</p></div>'}
function showView(i,g){const r=D.recipes.get(i);if(!r)return;view={i,g};const p=pool();
  const fn=fotoDi(r),fq=fn&&Piatto.qui(fn);
  $('vOut').innerHTML=`${fq?'<button class="vFoto" data-a="piatto" aria-label="Foto del piatto: tocca per vederla intera o cambiarla"><img alt=""></button>':''}<div><span class="mut">${esc(r.course)}${r.time?', '+esc(r.time)+' min':''}</span><h2 id="vT">${esc(r.name)}</h2></div><div class="step" style="max-width:300px"><button data-a="vg" data-id="-1" style="background:var(--soft)" aria-label="Meno porzioni">−</button><b>${g} porzioni</b><button data-a="vg" data-id="1" style="background:var(--soft)" aria-label="Più porzioni">+</button></div>
  <ul class="ing">${(r.ing||[]).map(x=>{if(!x.qty)return`<li><span>${esc(x.name)}</span><span class="mut">q.b.</span></li>`;const [d,f]=BASE[x.unit]||BASE.pz,q=x.qty*f*g/(r.serv||1),h=key(x.name)==='acqu'?q:p[key(x.name)+'|'+d]||0;return`<li><span>${esc(x.name)}${h<q-.01?`<br><span class="mut">In casa: ${fmt(h,d)}</span>`:''}</span><b class="${h<q-.01?'hot':''}">${fmt(q,d)}</b></li>`}).join('')}</ul>
  ${avvisoDosi(r,g)}${r.steps?`<div class="steps">${esc(r.steps)}</div>`:''}<p class="mut">${esc(allTxt(r))}</p>
  <div class="row foot"><button class="go" data-a="voApri">${VOCE}Leggi a voce</button>${fq?'':`<button data-a="piatto">${FOTO}Foto del piatto</button>`}<button data-a="editRec" data-id="${esc(i)}">Modifica</button><button data-a="close">Chiudi</button></div>`;
  if(fq)fotoGrande($('vOut').querySelector('.vFoto img'),fn);
  $('dView').setAttribute('aria-labelledby','vT');if(!$('dView').open){$('dView').showModal();Lettura.prepara()}}

/* ==== foto del piatto finito ==== */
const FOTO='<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8.500a2 2 0 0 1 2-2h2.500L9 4h6l1.500 2.500H19a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM8.500 13a3.500 3.500 0 1 0 7 0 3.500 3.500 0 1 0-7 0"/></svg>';
const fotoDi=r=>Piatto.valido(r?.foto)?r.foto:'';
let pId=null,pGiro=0,fRete=false,gr={n:'',u:''};
/* la foto grande resta pronta finché non se ne apre un'altra */
async function fotoGrande(img,n){img.dataset.n=n;if(gr.n===n){img.src=gr.u;return}const m=Piatto.mini.get(n);if(m)img.src=m;
  try{const b=await Piatto.grande(n);if(!b||img.dataset.n!==n)return;if(gr.n!==n){const u=URL.createObjectURL(b);if(gr.u)URL.revokeObjectURL(gr.u);gr={n,u}}img.src=gr.u}catch{}}
/* dopo ogni sincronizzazione riuscita: manda le foto nuove e prende quelle fatte altrove, una alla volta */
async function fotoSync(){if(fRete||!CFG||!Piatto.pronto())return;fRete=true;const cfg=CFG,usate=()=>new Set(arr('recipes').map(fotoDi).filter(Boolean));let nuove=0;
  try{for(const n of usate()){if(cfg!==CFG)return;
      if(!Piatto.qui(n)){const b=await fotoPrendi(cfg,n);if(b){await Piatto.arrivata(n,b,cfg.repo).then(()=>nuove++,()=>{});if(view&&fotoDi(D.recipes.get(view.i))===n)showView(view.i,view.g)}}
      else if(!Piatto.inviataA(n,cfg.repo)){fNota='Invio le foto…';status();await fotoManda(cfg,n,await Piatto.b64(n));await Piatto.inviata(n,cfg.repo)}}
    fNota='';await Piatto.pulisci(usate())}
  catch{fNota=[...usate()].some(n=>Piatto.qui(n)&&!Piatto.inviataA(n,cfg.repo))?'Foto da inviare':''}
  finally{fRete=false;status();if(nuove&&tab==='ricette')render()}}
function piattoVista(){const r=D.recipes.get(pId),n=fotoDi(r),qui=n&&Piatto.qui(n);$('pT').textContent=r.name;$('pImg').hidden=!qui;if(qui)fotoGrande($('pImg'),n);else $('pImg').removeAttribute('src');
  $('pAiuto').textContent=qui?'':n?'La foto è su un altro dispositivo: arriva con la prossima sincronizzazione. Se ne metti una nuova, prende il suo posto.':(scatta?'Scatta il piatto dall\'alto o di tre quarti, con buona luce.':'Scegli una foto del piatto, oppure scattala dal tablet.')+' La ritrovi in cima alla ricetta.';$('pAiuto').hidden=qui;
  $('pScattaT').textContent=n?'Rifai la foto':'Scatta';$('pVia').hidden=!n}
async function piattoFoto(e){const f=e.target.files[0],i=pId,g=++pGiro;e.target.value='';if(!f)return;$('pErr').textContent='';$('pAiuto').hidden=false;$('pAiuto').textContent='Preparo la foto…';
  try{const n=await Piatto.nuova(f,id());if(g!==pGiro)return;const r=D.recipes.get(i);if(!r)return;apply([['recipes',i,{...r,foto:n}]],'Foto salvata');if(pId===i)$('dPiatto').close()}
  catch(x){if(g!==pGiro)return;if(pId===i){piattoVista();$('pErr').textContent=x?.name==='QuotaExceededError'?'Memoria del dispositivo piena: foto non salvata.':'Non riesco ad aprire questa foto. Provane un\'altra.'}}}
$('pScatta').onchange=$('pScegli').onchange=piattoFoto;const scatta=!!window.Lettore||matchMedia('(pointer:coarse)').matches;if(!scatta){$('pScatta').parentNode.hidden=true;$('pScegli').parentNode.classList.add('go')}

/* ==== Impostazioni: un elenco di sezioni; sullo schermo largo elenco e sezione stanno affiancati ==== */
const largo=matchMedia('(min-width:760px)');let impQui='';
function impVai(k){impQui=k;const v=k||(largo.matches?'aspetto':'');$('imp').dataset.vista=k;Lettura.ferma();
  for(const x of document.querySelectorAll('#impP section'))x.hidden=x.dataset.imp!==v;for(const b of $('impN').children)b.dataset.id===v?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current');
  $('dSync').scrollTop=0;$('impP').scrollTop=0;impRiassunto();if(v==='voce')vociMostra();if(v==='novita')novitaMostra()}
$('imp').addEventListener('change',()=>setTimeout(impRiassunto));largo.addEventListener('change',()=>{if($('dSync').open)impVai(impQui)});
const scritta=(id,v)=>[...$(id).querySelectorAll('input')].find(e=>e.checked)?.parentNode.textContent.trim()||v;
function impRiassunto(){const m=(k,t)=>{$('imp-'+k).textContent=t};m('aspetto',[scritta('colore','Basilico'),scritta('stile','Rilievo'),scritta('tema','Automatico').toLowerCase()].join(', '));m('pagina',$('inizio').selectedOptions[0].textContent);
  m('voce','Velocità '+scritta('voVel','Normale').toLowerCase());m('sync',$('state').textContent);m('novita',novitaNuove().length?'Versione '+BUILD.n+', da vedere':BUILD.n?'Versione '+BUILD.n:'Versione di prova')}
/* voci disponibili su questo dispositivo: toccandone una si sente subito */
function vociMostra(){const rete=LS.get('chefVoceRete')!==false;$('voRete').checked=rete;$('voAltre').hidden=!window.Voce;
  Lettura.voci(l=>{const q=LS.get('chefVoceId')||'',c=l.some(v=>v.id===q)?q:'',f=$('voVoci');f.querySelectorAll('label').forEach(x=>x.remove());
    f.insertAdjacentHTML('beforeend',[{id:'',nome:'La migliore'},...l].map(v=>`<label><input type="radio" name="voVoci" value="${esc(v.id)}"${v.id===c?' checked':''}>${esc(v.nome)}</label>`).join(''));f.hidden=!l.length;
    $('voNota').textContent=!l.length?SENZA:window.Voce?(l.length<2?'Per averne altre tocca «Scarica altre voci» e scegli Italiano.':'Tocca una voce per ascoltarla.'):!rete?'Tocca una voce per ascoltarla. Con le voci via internet ne hai di più naturali.':l.some(v=>v.naturale)?'Tocca una voce per ascoltarla.':/Edg\//.test(navigator.userAgent)?'Le voci naturali di Edge compaiono quando c\'è internet.':'Tocca una voce per ascoltarla. In Microsoft Edge ci sono voci italiane più naturali: se apri lì l\'app, le trovi qui.'},rete)}
$('voVoci').addEventListener('change',e=>{LS.set('chefVoceId',e.target.value);ACT.voProva()});$('voRete').onchange=e=>{LS.set('chefVoceRete',e.target.checked);vociMostra()};
if(!window.Voce&&window.speechSynthesis?.addEventListener)speechSynthesis.addEventListener('voiceschanged',()=>{if($('dSync').open&&!document.querySelector('[data-imp=voce]').hidden)vociMostra()});
/* novità: quelle non ancora viste hanno un segno sul pulsante e una riga nella pagina Oggi */
const novitaNuove=()=>{const u=LS.get('chefNovita')??34;return NOVITA.filter(n=>n.v>u)};
function novitaViste(){LS.set('chefNovita',NOVITA[0].v);$('sBtn').classList.remove('punto');if(tab==='oggi')render()}
function novitaMostra(){const u=LS.get('chefNovita')??34,g=[...new Set(NOVITA.map(n=>n.d))];$('ver').textContent='Stai usando la versione '+(BUILD.n||'di prova')+'.';
  $('nOut').innerHTML=g.map(d=>`<h4>${esc(new Date(d+'T12:00').toLocaleDateString('it-IT',{day:'numeric',month:'long',year:'numeric'}))}</h4><ul class="nov">${NOVITA.filter(n=>n.d===d).map(n=>`<li><div class="row"><b class="grow">${esc(n.t)}</b>${n.v>u?'<span class="nuovo">Nuovo</span>':''}<span class="mut">Versione ${n.v}</span></div><p>${esc(n.x)}</p></li>`).join('')}</ul>`).join('');novitaViste();$('imp-novita').textContent=BUILD.n?'Versione '+BUILD.n:'Versione di prova'}

/* moduli */
function openItem(i,pre){edit=i||null;const v=i?{...D.items.get(i),...pre}:{name:'',qty:'',unit:'g',zone:zona||'Frigo',exp:'',min:'',...pre};
  $('iT').textContent=pre?'Metti via la spesa':i?'Modifica ingrediente':'Nuovo ingrediente';const s=n=>n?String(n).replace('.',','):n===0?'0':'';
  $('iName').value=v.name;$('iQty').value=s(v.qty);$('iUnit').value=v.unit||'pz';$('iZone').value=v.zone;$('iExp').value=v.exp||'';$('iMin').value=v.min?s(v.min):'';$('iErr').textContent='';$('iDel').hidden=!i||!!pre;$('dItem').showModal()}
function openRec(i){edit=i||null;const v=i?D.recipes.get(i):{name:'',course:port||'Primo',serv:4,time:'',ing:[],steps:'',all:[],ok:false};
  $('rT').textContent=i?'Modifica ricetta':'Nuova ricetta';$('rName').value=v.name;$('rCourse').value=portata(v);$('rServ').value=v.serv;$('rTime').value=v.time||'';$('rIng').value=(v.ing||[]).map(ingTxt).join('\n');$('rSteps').value=v.steps||'';segna('rAll',v.all,v.tr);$('rOk').checked=!!v.ok;$('rErr').textContent='';$('rDel').hidden=!i;for(const x of['rFoto','rPrep','rConfF'])$(x).hidden=true;$('dRec').classList.remove('larga');$('rImg').replaceChildren();$('rImg2').replaceChildren();$('rConf').checked=false;prev();$('dRec').showModal()}
/* la scorta minima è scritta nell'unità della scheda: se l'unità cambia, si converte */
function cambioMin(i,u){const v=D.items.get(i);return v.min?{min:r3(v.min*BASE[v.unit][1]/BASE[u][1])}:{}}
function prev(){const l=lines($('rIng').value);$('rPrev').textContent=l.length?'Letto così: '+l.map(i=>i.name+' '+(i.qty?nf(i.qty)+' '+i.unit:'q.b.')).join(' · '):'Scrivi dose, unità e nome. Senza dose vale come q.b.'}
$('rIng').oninput=prev;
$('fItem').onsubmit=e=>{e.preventDefault();const q=num($('iQty').value),m=$('iMin').value.trim()?num($('iMin').value):0,n=$('iName').value.trim();
  if(!n||!(q>=0)||!(m>=0)){$('iErr').textContent='Controlla nome e quantità: servono numeri, per esempio 1,5.';return}
  const v={...(edit?D.items.get(edit):{}),name:n,qty:q,unit:$('iUnit').value,zone:$('iZone').value,exp:$('iExp').value,min:m};delete v.demo;
  if(edit&&q===0&&D.items.get(edit)?.qty>0&&!e.sicuro){chiediFinito(edit,()=>$('fItem').onsubmit({preventDefault(){},sicuro:true}));return}
  const ops=[['items',edit||id(),v]];if(fromShop)ops.push(['shop',fromShop,null]);$('dItem').close();apply(ops,n+' salvato')};
$('fRec').onsubmit=e=>{e.preventDefault();const s=Math.round(num($('rServ').value)),n=$('rName').value.trim(),t=$('rTime').value.trim()?Math.round(num($('rTime').value)):0,ing=lines($('rIng').value);
  if(!n||!(s>0)||!(t>=0)||!ing.length){$('rErr').textContent=!ing.length?'Aggiungi almeno un ingrediente.':'Controlla nome, porzioni e minuti.';return}
  if(!$('rConfF').hidden&&!$('rConf').checked){$('rErr').textContent='Confronta le dosi con la foto e spunta la casella.';return}
  $('dRec').close();apply([['recipes',edit||id(),{name:n,course:$('rCourse').value,serv:s,time:t,ing,steps:$('rSteps').value.trim(),all:picked('rAll'),tr:conTr('rAll'),ok:$('rOk').checked,...(edit&&fotoDi(D.recipes.get(edit))?{foto:fotoDi(D.recipes.get(edit))}:{})}]],n+' salvata')};
for(const d of document.querySelectorAll('dialog'))d.addEventListener('close',()=>{if(d.id==='dItem')fromShop=null;if(d.id==='dView')view=null;if(d.id==='dFoto')fotoFine();if(d.id==='dCarta')cartaChiudi();if(d.id==='dVoce')voFine();if(d.id==='dPiatto')pId=null;if(d.id==='dSync')Lettura.ferma()});
$('ask').onsubmit=e=>{e.preventDefault();seBozza(()=>propose())};
function togli(d){const p=prop;conferma('Togliere '+d.x.r.name+' dal menu?',['La ricetta resta nel ricettario.'],'Sì, togli',()=>{if(prop===p){p.dishes=p.dishes.filter(x=>x!==d);render()}})}
$('pOut').onchange=e=>{const t=e.target;if(t.id==='psNuovo'){const r=D.recipes.get(t.value);if(!r)return;const c=portata(r),v=prop.dishes.find(d=>d.course===c&&!d.x);if(v)v.id=t.value;else nuovoPosto(c,{id:t.value})}
  else if(t.dataset.p){const n=Math.round(num(t.value));if(n>0&&n<=9999)cambiaPor(t.dataset.p,n);else render();return}
  else if(t.dataset.i){const d=prop.dishes[t.dataset.i];d.id=t.value||null;if(!t.value)prop.dishes.splice(t.dataset.i,1,{course:d.course,skip:0})}render()};
function cambiaPor(i,n,b){const d=prop.dishes[i];if(!d?.x)return;d.por=n;d.pm=true;render();if(b)(document.querySelector(`[data-a=${b}][data-id="${i}"]:not(:disabled)`)||$('po'+i))?.focus()}
/* coperti, data e allergeni valgono subito anche per il menu aperto */
$('guests').onchange=$('mdate').onchange=$('avoid').onchange=$('avAlt').onchange=$('serve').onchange=()=>{LS.set('chefServe',tuttiScelto());if(!prop)return;prop.tutti=tuttiScelto();const g=Math.round(num($('guests').value));if(g>0)prop.guests=g;if($('mdate').value)prop.date=$('mdate').value;prop.av=picked('avoid');prop.alt=altre($('avAlt').value);render()};
const tuttiScelto=()=>$('serve').querySelector('input:checked')?.value==='tutti',segnaServe=t=>{for(const e of $('serve').querySelectorAll('input'))e.checked=(e.value==='tutti')===!!t};
function campiMenu(){segnaServe(prop.tutti);$('guests').value=prop.guests;$('mdate').value=prop.date;for(const e of $('avoid').querySelectorAll('input'))e.checked=prop.av.includes(e.value);$('avAlt').value=(prop.alt||[]).join(', ')}
$('addShop').onsubmit=e=>{e.preventDefault();const p=parse($('shopTxt').value);if(!p)return;$('shopTxt').value='';apply([['shop',id(),p]])};
for(const i of['qf','qr'])$(i).oninput=render;

/* ricetta da foto: lo chef segna i riquadri, il tablet legge il testo (ponte Android window.Lettore) */
const PARTI=[['ing','Ingredienti','#c8f250'],['prep','Preparazione','#8fd3ff'],['nome','Nome','#ffc56b']];
let fSrc=null,fRid=null,fParte='ing',fBox=[],fPezzi=[],fGiu=null,fGiro=0;const attesa=new Map;
function fotoFine(){fSrc=fRid=fGiu=null;fBox=[];fPezzi=[];fGiro++;for(const a of attesa.values())a(null);attesa.clear()}
window.fotoLetta=(n,r)=>{attesa.get(n)?.(r);attesa.delete(n)};
const legge=can=>new Promise(f=>{const n=++fGiro+'-'+Math.random().toString(36).slice(2,8);attesa.set(n,f);setTimeout(()=>fotoLetta(n,null),40000);window.Lettore.leggi(n,can.toDataURL('image/jpeg',.92).split(',')[1])});
function tela(w,h){const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c}
function fotoVista(){const m=Math.min(1,1400/Math.max(fSrc.width,fSrc.height));fRid=tela(fSrc.width*m,fSrc.height*m);fRid.getContext('2d').drawImage(fSrc,0,0,fRid.width,fRid.height);const c=$('fCan');c.width=fRid.width;c.height=fRid.height;fotoDisegna()}
function fotoDisegna(){const c=$('fCan'),x=c.getContext('2d');x.drawImage(fRid,0,0);const l=fGiu?[...fBox,fGiu]:fBox,s=c.width/900+1;
  for(const b of l){const p=PARTI.find(p=>p[0]===b.p);x.fillStyle=p[2]+'44';x.strokeStyle='#10241d';x.lineWidth=5*s;const r=[b.x*c.width,b.y*c.height,b.w*c.width,b.h*c.height];x.fillRect(...r);x.strokeRect(...r);x.strokeStyle=p[2];x.lineWidth=2.5*s;x.strokeRect(...r);
    x.font='600 '+16*s+'px system-ui';const w=x.measureText(p[1]).width+14*s;const ty=Math.max(0,r[1]-24*s);x.fillStyle='#10241d';x.fillRect(r[0],ty,w,24*s);x.fillStyle=p[2];x.fillText(p[1],r[0]+7*s,ty+18*s)}
  fotoStato()}
function fotoStato(){const n=p=>[...fBox,...fPezzi].filter(b=>b.p===p).length;
  $('fZone').innerHTML=PARTI.map(p=>`<button data-a="fParte" data-id="${p[0]}" aria-pressed="${p[0]===fParte}"><b>${p[1]}</b> <span>${n(p[0])||''}</span></button>`).join('');
  $('fLav').hidden=!fSrc;$('fRuota').hidden=!fSrc;$('fVia').hidden=!fBox.length;$('fLeggi').disabled=!(fBox.length+fPezzi.length);
  $('fAiuto').textContent=!fSrc?'Tieni il libro ben aperto e il tablet parallelo alla pagina, con luce uniforme. La foto viene letta sul tablet e non viene salvata.':'Scegli una parte e trascina il dito sulla foto per racchiuderla in un riquadro. Se la ricetta continua, scatta un\'altra pagina: i riquadri già fatti restano.'}
const ritaglia=b=>{const w=b.w*fSrc.width,h=b.h*fSrc.height,m=Math.min(2,Math.max(1,900/w),2600/Math.max(w,h)),c=tela(w*m,h*m);c.getContext('2d').drawImage(fSrc,b.x*fSrc.width,b.y*fSrc.height,w,h,0,0,c.width,c.height);return{p:b.p,c}};
async function fotoApri(e){const f=e.target.files[0];e.target.value='';if(!f)return;$('fErr').textContent='';const u=URL.createObjectURL(f),im=new Image;
  try{im.src=u;await im.decode();if(!$('dFoto').open)return;if(fSrc)fPezzi.push(...fBox.map(ritaglia));fBox=[];const m=Math.min(1,3600/Math.max(im.naturalWidth,im.naturalHeight));fSrc=tela(im.naturalWidth*m,im.naturalHeight*m);fSrc.getContext('2d').drawImage(im,0,0,fSrc.width,fSrc.height);$('fLav').hidden=false;fotoVista()}
  catch{$('fErr').textContent='Non riesco ad aprire questa foto.'}finally{URL.revokeObjectURL(u)}}
$('fScatta').onchange=$('fScegli').onchange=fotoApri;
{const c=$('fCan'),pt=e=>{const r=c.getBoundingClientRect();return[Math.min(1,Math.max(0,(e.clientX-r.left)/r.width)),Math.min(1,Math.max(0,(e.clientY-r.top)/r.height))]};let o=null;
 c.onpointerdown=e=>{if(!e.isPrimary)return;o=pt(e);c.setPointerCapture(e.pointerId)};
 c.onpointermove=e=>{if(!o||!e.isPrimary)return;const[x,y]=pt(e);fGiu={p:fParte,x:Math.min(o[0],x),y:Math.min(o[1],y),w:Math.abs(x-o[0]),h:Math.abs(y-o[1])};fotoDisegna()};
 c.onpointerup=()=>{o=null;if(fGiu&&fGiu.w>.03&&fGiu.h>.01){fBox.push(fGiu);const i=PARTI.findIndex(p=>p[0]===fParte),n=PARTI.slice(i+1).find(p=>![...fBox,...fPezzi].some(b=>b.p===p[0]));if(n)fParte=n[0]}fGiu=null;if(fRid)fotoDisegna()};
 c.onpointercancel=()=>{o=fGiu=null;if(fRid)fotoDisegna()}}
async function fotoLeggi(){const b=$('fLeggi'),pz=[...fPezzi,...fBox.map(ritaglia)],g={ing:[],prep:[],nome:[]};b.disabled=true;b.textContent='Leggo…';$('fErr').textContent='';let male=false;
  for(const p of pz){const r=await legge(p.c);if(!$('dFoto').open){b.textContent='Leggi la ricetta';return}let l=null;try{l=JSON.parse(r)}catch{}if(!Array.isArray(l)){male=true;break}g[p.p].push(l)}
  b.textContent='Leggi la ricetta';b.disabled=false;
  if(male||!Object.values(g).flat(2).length){$('fErr').textContent=male?'La lettura non è riuscita. Riprova.':'Non ho trovato testo nei riquadri. Prova a ruotare la foto o a scattarla più da vicino.';return}
  const F=Foto2Ricetta,ing=g.ing.flatMap(F.ingredienti),prep=g.prep.map(F.preparazione).filter(Boolean).join('\n'),tutto=Object.values(g).flat(2).map(r=>r.t).join(' ');
  $('dFoto').close();openRec();$('rT').textContent='Ricetta da foto';$('rName').value=g.nome.map(F.nome).join(' ').slice(0,100);$('rServ').value=F.porzioni(tutto)||'';$('rIng').value=ing.map(ingTxt).join('\n');$('rSteps').value=prep;prev();
  const img=(k,d)=>$(d).replaceChildren(...pz.filter(p=>p.p===k).map(p=>{p.c.setAttribute('role','img');p.c.setAttribute('aria-label','Ritaglio della foto');return p.c}));img('ing','rImg');img('prep','rImg2');
  const kp=' '+key(prep)+' ',ki=ing.map(i=>key(i.name)).join(' | '),fuori=[...new Set(arr('items').map(i=>i.name))].filter(n=>{const k=key(n);return k.length>3&&kp.includes(' '+k+' ')&&!ki.includes(k)});
  const dub=[...ing.filter(i=>i.dub).map(i=>'«'+i.orig+'» → '+(i.qty?nf(i.qty)+' '+i.unit+' ':'')+i.name+(i.qty?'':' q.b.')),...(fuori.length?['Nella preparazione compare anche: '+fuori.join(', ')]:[]),...($('rServ').value?[]:['Porzioni non trovate: scrivile tu'])];
  $('rDub').replaceChildren(...dub.map(t=>{const l=document.createElement('li');l.textContent=t;return l}));
  $('rFoto').hidden=$('rConfF').hidden=false;$('dRec').classList.add('larga');$('rPrep').hidden=!g.prep.length;$('dRec').scrollTop=0}
if(window.Lettore)$('bFoto').hidden=false;
/* ==== menu per il cliente ==== */
let kId=null,kC=null,kPrima='';const copia=x=>JSON.parse(JSON.stringify(x));
/* nome e descrizione: quelli scritti per questo menu, poi gli ultimi usati altrove, poi il nome della ricetta */
function cartaNome(d){const w=kC.piatti[d.id];if(w)return w;const x=arr('menus').filter(m=>m.carta?.piatti?.[d.id]).sort((a,b)=>a.date<b.date?1:-1)[0];return x?x.carta.piatti[d.id]:Carta.spezza(D.recipes.get(d.id)?.name||d.name)}
const cartaPiatti=m=>m.dishes.map(d=>({...d,course:COURSES.includes(d.course)?d.course:'Altro'})).sort((a,b)=>COURSES.indexOf(a.course)-COURSES.indexOf(b.course));
function cartaApri(i){const m=D.menus.get(i);if(!m)return;kId=i;kC=copia({tit:'Menu',data:true,des:true,all:true,tema:LS.get('chefCarta'),piatti:{},...m.carta});kC.tema=Carta.valido(kC.tema);kPrima=JSON.stringify(kC);
  $('kTit').value=kC.tit;$('kData').checked=kC.data;$('kDes').checked=kC.des;$('kAll').checked=kC.all;
  $('kMod').hidden=Carta.MODELLI.length<2;$('kMini').innerHTML=Carta.MODELLI.map(([v,t])=>`<label><input type="radio" name="kTema" value="${v}"${v===kC.tema?' checked':''}><span class="mini" data-m="${v}"></span>${t}</label>`).join('');
  $('kPia').innerHTML=cartaPiatti(m).map((d,n)=>{const w=cartaNome(d);return`<div class="kp"><label>${esc(d.course)}<input data-k="nome" data-id="${esc(d.id)}" maxlength="90" value="${esc(w.nome)}" autocomplete="off"></label><input data-k="des" data-id="${esc(d.id)}" maxlength="160" value="${esc(w.des)}" placeholder="Descrizione, facoltativa" aria-label="Descrizione di ${esc(w.nome)}" autocomplete="off"></div>`}).join('');
  $('dCarta').showModal();$('dCarta').scrollTop=0;cartaVista();cartaMini();document.fonts?.ready.then(()=>{if(kId===i){cartaVista();cartaMini()}})}
/* le cinque anteprime piccole: prima pagina di ogni modello, con i piatti veri */
let kT;function cartaMini(){const m=D.menus.get(kId);if(!m||!$('dCarta').open||Carta.MODELLI.length<2)return;for(const b of $('kMini').querySelectorAll('.mini')){Carta.impagina(b,{...cartaDati(m),modello:b.dataset.m});while(b.children.length>1)b.lastChild.remove();const f=b.firstElementChild;f.setAttribute('aria-hidden','true');f.style.transform=`scale(${b.clientWidth/f.offsetWidth})`}}
const cartaMiniPoi=()=>{clearTimeout(kT);kT=setTimeout(cartaMini,350)};
function cartaDati(m){const qualcuna=m.dishes.some(d=>D.recipes.get(d.id)?.ok);return{titolo:kC.tit.trim(),quando:kC.data?Carta.data(m.date):'',modello:kC.tema,avviso:(qualcuna||!kC.all?'':'Per gli allergeni dei piatti chiedete allo chef. ')+'In caso di allergie o intolleranze, avvisate lo chef prima di ordinare.',
  righe:cartaPiatti(m).map(d=>{const w=cartaNome(d);return{course:d.course,nome:w.nome.trim()||d.name,des:kC.des?w.des.trim():'',all:kC.all&&qualcuna?Carta.allergeni(D.recipes.get(d.id)):''}})}}
function cartaVista(){const m=D.menus.get(kId);if(!m){$('dCarta').close();return}const box=$('kCarta'),pag=Carta.impagina(box,cartaDati(m)),k=box.clientWidth/box.firstElementChild.offsetWidth;
  for(const f of box.children){f.style.transform=`scale(${k})`;f.style.marginBottom=(f===box.lastElementChild?0:14)-f.offsetHeight*(1-k)+'px'}
  $('kPag').textContent=pag>1?'I piatti sono tanti: il menu occupa '+pag+' pagine.':'';
  const no=kC.all?[...new Set(m.dishes.map(d=>d.id))].filter(i=>D.recipes.has(i)&&!D.recipes.get(i).ok):[];
  $('kAvv').innerHTML=no.length?`<p class="row hot">${no.length===1?'1 piatto ha':no.length+' piatti hanno'} gli allergeni non ancora controllati: sul foglio il cliente trova scritto di chiedere allo chef. <button data-a="allerg" data-r="${esc(no.join(','))}">Controlla</button></p>`:''}
function cartaSalva(){const m=D.menus.get(kId);if(!m||!kC||JSON.stringify(kC)===kPrima)return;kPrima=JSON.stringify(kC);apply([['menus',kId,{...m,carta:copia(kC)}]])}
function cartaChiudi(){cartaSalva();kId=kC=null;$('kCarta').replaceChildren();$('stampa').replaceChildren()}
$('kForm').addEventListener('input',e=>{const t=e.target,p=t.dataset.k;if(!kC)return;
  if(p){const m=D.menus.get(kId),d=m?.dishes.find(x=>x.id===t.dataset.id);if(!d)return;kC.piatti[d.id]={...cartaNome(d),[p]:t.value}}
  else{kC.tit=$('kTit').value;kC.data=$('kData').checked;kC.des=$('kDes').checked;kC.all=$('kAll').checked;}
  cartaVista();cartaMiniPoi()});
$('kMini').addEventListener('change',e=>{if(!kC)return;kC.tema=e.target.value;LS.set('chefCarta',kC.tema);cartaVista()});
/* PC: stampa del browser; tablet: stampa di Android (ponte window.Stampante). Da entrambe si puo' salvare in PDF */
function cartaStampa(){const m=D.menus.get(kId);if(!m)return;cartaSalva();$('stampa').innerHTML=$('kCarta').innerHTML.replaceAll('oroM','oroP');for(const f of $('stampa').children)f.style.transform=f.style.marginBottom='';document.documentElement.style.setProperty('--foglio',Carta.FONDO[kC.tema]);
  const nome=('Lo Chèf Bry - '+(kC.tit.trim()||'Menu')+' '+m.date).replace(/[\\/:*?"<>|]/g,' ');
  if(window.Stampante)window.Stampante.stampa(nome);else{const t=document.title;document.title=nome;addEventListener('afterprint',()=>{document.title=t},{once:true});print()}}
addEventListener('resize',()=>{if(kId){cartaVista();cartaMiniPoi()}});
const ACT={
 piatto:()=>{pId=view.i;$('pErr').textContent='';piattoVista();$('dPiatto').showModal()},
 pVia:()=>{const i=pId,r=D.recipes.get(i);conferma('Togliere la foto di '+r.name+'?',['La ricetta resta com\'è.'],'Sì, togli la foto',()=>{const v={...D.recipes.get(i)};delete v.foto;$('dPiatto').close();apply([['recipes',i,v]],'Foto tolta')})},
 carta:i=>cartaApri(i),stampa:()=>cartaStampa(),
 voApri:()=>voApri(),voAvanti:()=>{if(vo.n===vo.p.length-1)$('dVoce').close();else{vo.n++;voMostra()}},voIndietro:()=>{if(vo.n){vo.n--;voMostra()}},voRipeti:()=>{LS.set('chefVoce',true);voMostra()},
 voVoce:()=>{LS.set('chefVoce',LS.get('chefVoce')===false);voMostra()},voProva:()=>{$('voProvaE').textContent='';Lettura.leggi('Rosola la cipolla con un filo d\'olio, poi unisci 1,5 kg di pomodori. Lascia cuocere a fuoco dolce per 30-35 minuti, mescolando ogni tanto.',voOpz(),()=>{$('voProvaE').textContent=SENZA})},voAltre:()=>window.Voce?.scarica(),
 rivedi:()=>{$('dSync').close();scrollTo(0,0);introVia();firma(apreNuovo.cloneNode(true))},
 allerg:(c,b)=>{coda=b.dataset.r?b.dataset.r.split(','):daContr(c,b.dataset.av?prop.av:[],b.dataset.av?prop.alt:[]).sort((a,b)=>COURSES.indexOf(portata(a))-COURSES.indexOf(portata(b))||a.name.localeCompare(b.name)).map(r=>r.id);qui=0;if(coda.length){$('dAll').showModal();allMostra()}},
 aSi:()=>{const i=coda[qui],v=D.recipes.get(i);if(v)apply([['recipes',i,{...v,all:picked('aAll'),tr:conTr('aAll'),ok:true}]]);qui++;allMostra()},aSalta:()=>{qui++;allMostra()},aPrima:()=>{qui=Math.max(0,qui-1);allMostra()},
 foto:()=>{fParte='ing';fotoFine();fotoStato();$('fErr').textContent='';$('dFoto').showModal()},fParte:p=>{fParte=p;fotoStato()},fVia:()=>{fBox.pop();fotoDisegna()},fLeggi:()=>fotoLeggi(),
 fRuota:()=>{const c=tela(fSrc.height,fSrc.width),x=c.getContext('2d');x.translate(c.width,0);x.rotate(Math.PI/2);x.drawImage(fSrc,0,0);fSrc=c;fBox=[];fotoVista()},
 port:c=>{port=c;try{localStorage.chefPortata=c}catch{}render();document.querySelector('#port [aria-pressed=true]').focus()},
 zona:z=>{zona=z;try{localStorage.chefZona=z}catch{}render();document.querySelector('#zone [aria-pressed=true]').focus()},
 newItem:()=>openItem(),editItem:i=>openItem(i),ricarica:i=>openItem(i,{qty:'',exp:''}),
 basta:i=>{const v=D.items.get(i);if(v)apply(arr('items').filter(x=>finito(x)&&stesso(x,v)).map(x=>['items',x.id,null]),v.name+' tolto da scorte e spesa')},
 newRec:()=>openRec(),editRec:i=>{$('dView').close();openRec(i)},close:(i,b)=>b.closest('dialog').close(),
 delItem:()=>{const e=edit,n=D.items.get(e)?.name;conferma('Eliminare '+n+'?',['Sparisce dalle scorte.'],'Sì, elimina',()=>{$('dItem').close();if(D.items.has(e))apply([['items',e,null]],n+' eliminato')})},
 delRec:()=>{const e=edit,n=D.recipes.get(e)?.name,u=planned().filter(m=>m.dishes.some(d=>d.id===e)).length;conferma('Eliminare la ricetta '+n+'?',['Sparisce dal ricettario.',u?(u===1?'È usata in un menu salvato':'È usata in '+u+' menu salvati')+': i suoi ingredienti usciranno dalla spesa.':''],'Sì, elimina',()=>{$('dRec').close();if(D.recipes.has(e))apply([['recipes',e,null]],n+' eliminata')})},
 inc:i=>bump(i,1),dec:i=>bump(i,-1),view:(i,b)=>showView(i,+b.dataset.g||D.recipes.get(i).serv),vg:n=>showView(view.i,Math.max(1,view.g+ +n)),
 porMeno:i=>cambiaPor(i,Math.max(1,prop.dishes[i].q-1),'porMeno'),porPiu:i=>cambiaPor(i,prop.dishes[i].q+1,'porPiu'),porReset:c=>{for(const d of prop.dishes)if(d.course===c){delete d.por;delete d.pm}render()},
 swap:i=>{const d=prop.dishes[i];if(d.id)d.id=null;else d.skip++;render()},
 nPiu:c=>{if(prop)nuovoPosto(c);else nPort[c]=Math.min(12,nPort[c]+1);render();document.querySelector(`[data-a=nPiu][data-id="${c}"]`)?.focus()},
 nMeno:c=>{if(!prop)nPort[c]=Math.max(0,nPort[c]-1);else{const p=prop,prima=[...p.dishes],l=prima.filter(d=>d.course===c),d=l.findLast(d=>!d.x)||l.findLast(d=>!d.id)||l.at(-1);if(d?.id){togli(d);return}if(d)p.dishes=prima.filter(x=>x!==d)}render()},
 aMano:()=>seBozza(()=>propose(true)),viaPiatto:i=>{const d=prop.dishes[i];if(d.x)togli(d);else{prop.dishes.splice(i,1);render()}},
 viaBozza:()=>{const via=()=>{prop=null;bozza();render()},n=prop.dishes.filter(d=>d.x).length;if(!n&&!prop.mid)via();else if(prop.mid)conferma('Annullare le modifiche?',['Il menu salvato resta com\'era prima.'],'Sì, annulla le modifiche',via);else conferma('Scartare questo menu?',['Non è ancora salvato: '+(n===1?'il piatto scelto andrà perso.':'i '+n+' piatti scelti andranno persi.')],'Sì, scarta',via)},
 modMenu:i=>seBozza(()=>{const m=D.menus.get(i);if(!m)return;prop={guests:m.guests,date:m.date,av:m.av||[],alt:m.alt||[],man:true,mid:i,tutti:!!m.tutti,dishes:m.dishes.filter(d=>D.recipes.has(d.id)).map(d=>({course:d.course,skip:0,id:d.id,...(d.pm?{por:d.por,pm:true}:{})}))};campiMenu();render();$('pOut').scrollIntoView({block:'start'})}),
 saveMenu:()=>{const mid=prop.mid&&D.menus.has(prop.mid)?prop.mid:id(),m={date:prop.date,guests:prop.guests,done:false,av:prop.av,alt:prop.alt||[],tutti:!!prop.tutti,...(D.menus.get(mid)?.carta?{carta:D.menus.get(mid).carta}:{}),dishes:prop.dishes.filter(d=>d.x).map(d=>({id:d.x.r.id,name:d.x.r.name,course:d.course,por:d.q,...(d.pm?{pm:true}:{})}))},fai=()=>{prop=null;bozza();apply([['menus',mid,m]],'Menu salvato, la spesa è aggiornata')};
  if(prop.mid===mid)conferma('Salvare le modifiche?',['Sostituisce il menu salvato: '+chi(D.menus.get(mid))+'.','Diventa: '+chi(m)+'.'],'Sì, salva',fai,false);else fai()},
 delMenu:i=>{const m=D.menus.get(i);conferma('Eliminare questo menu?',[chi(m)+'.',m.done?'È già stato cucinato: le scorte non cambiano.':'I suoi ingredienti usciranno dalla spesa.'],'Sì, elimina',()=>{if(D.menus.has(i)){if(prop?.mid===i){prop=null;bozza()}apply([['menus',i,null]],'Menu eliminato')}})},
 cook:i=>{const m=D.menus.get(i),c=cotto(m),fin=c.ops.filter(o=>o[2]&&finito(o[2])).map(o=>o[2].name);
  conferma('Hai cucinato questo menu?',[chi(m)+'.',c.tocca?'Vengono scalate le scorte di '+(c.tocca===1?'1 prodotto':c.tocca+' prodotti')+'.':'Nessuna scorta da scalare.',fin.length?'Finiranno: '+fin.join(', ')+'.':'',c.short.length?'Non bastano: '+c.short.join(', ')+'.':''],'Sì, scala le scorte',()=>{const m=D.menus.get(i);if(!m||m.done)return;const c=cotto(m);if(prop?.mid===i){prop=null;bozza()}
    apply([['menus',i,{...m,done:true}],...c.ops],'Scorte aggiornate'+(c.short.length?'. Non bastavano: '+c.short.join(', '):''))},false)},
 bought:i=>{const x=shopList()[i],big=x.q>=1000&&x.d!=='pz',o=arr('items').find(y=>key(y.name)===x.k);openItem(x.fin||null,x.q?{qty:r3(big?x.q/1000:x.d==='pz'?Math.ceil(x.q-.01):Math.ceil(x.q)),unit:big?(x.d==='g'?'kg':'l'):x.d,exp:'',...(x.fin?cambioMin(x.fin,big?(x.d==='g'?'kg':'l'):x.d):{name:x.name,zone:o?.zone||'Frigo'})}:{qty:'',exp:''})},
 boughtM:i=>{const x=D.shop.get(i),f=arr('items').find(y=>finito(y)&&key(y.name)===key(x.name)&&(!x.qty||BASE[y.unit][0]===(BASE[x.unit]||BASE.pz)[0]));if(f)openItem(f.id,{exp:'',qty:x.qty||'',...(x.qty?{unit:x.unit,...cambioMin(f.id,x.unit)}:{})});else openItem(null,{name:x.name,qty:x.qty||'',unit:x.unit==='cl'?'ml':x.unit||'pz',...(x.unit==='cl'?{qty:x.qty*10}:{})});fromShop=i},
 delShop:i=>{const n=D.shop.get(i).name;conferma('Togliere '+n+' dalla spesa?',[],'Sì, togli',()=>{if(D.shop.has(i))apply([['shop',i,null]],'Tolto dalla lista')})},
 copy:async()=>{const t=[...shopList().map(x=>x.name+(x.q?' '+fmt(x.q,x.d):'')),...arr('shop').map(x=>x.name+(x.qty?' '+nf(x.qty)+' '+x.unit:''))].join('\n');try{await navigator.clipboard.writeText(t);toast('Lista copiata')}catch{toast('Copia non riuscita')}},
 sync:()=>{$('sRepo').value=CFG?.repo||'';$('sTok').value='';$('sTok').placeholder=CFG?'Già salvato, scrivi solo per cambiarlo':'github_pat_…';$('sErr').textContent=err;$('sOff').hidden=!CFG;$('sGo').textContent=CFG?'Salva e sincronizza':'Collega';impVai(err&&err!=='Offline, salvato qui'?'sync':'');$('dSync').showModal()},
 impVai:k=>{const da=impQui;impVai(k);(k?$('impH-'+k):document.querySelector(`#impN [data-id="${da}"]`))?.focus({preventScroll:true})},vediNovita:()=>{ACT.sync();impVai('novita')},novitaOk:()=>novitaViste(),
 unlink:()=>{CFG=null;err='';LS.set('chefCfg',null);$('dSync').close();status();toast('Scollegato. I dati restano su questo dispositivo')},
 demo:()=>apply(demo(),'Esempi caricati'),
 undemo:()=>{const n=c=>arr(c).filter(x=>x.demo).length;conferma('Togliere tutti gli esempi?',['Spariscono '+n('items')+' prodotti dalle scorte e '+n('recipes')+' ricette, su tutti i dispositivi.','Ciò che hai aggiunto o modificato tu resta.'],'Sì, togli gli esempi',()=>apply(COLS.flatMap(c=>arr(c).filter(x=>x.demo).map(x=>[c,x.id,null])),'Esempi tolti'))}};
function bump(i,s){const v=D.items.get(i);if(!v)return;const st={g:50,kg:.1,ml:50,l:.1,pz:1}[v.unit],q=Math.max(0,r3(v.qty+s*st));if(q===v.qty)return;if(q>0){apply([['items',i,{...v,qty:q}]]);return}
  chiediFinito(i,()=>{const o=quantita({[i]:0});if(o.length)apply(o,v.name+(o.some(x=>x[1]===i&&x[2])?' finito, aggiunto alla spesa':': partita finita, ne resta altra'))})}
/* conferma generica: frasi = righe di testo; via = azione che elimina */
function conferma(titolo,frasi,si,fai,via=true){$('cT').textContent=titolo;$('cP').replaceChildren(...frasi.filter(Boolean).map(t=>{const p=document.createElement('p');p.textContent=t;return p}));
  const b=$('cSi');b.textContent=si;b.className=via?'via':'go';b.onclick=()=>{$('dConf').close();fai()};$('dConf').showModal()}
const chi=m=>dt(m.date)+', '+m.guests+' coperti, '+(m.dishes.length===1?'1 piatto':m.dishes.length+' piatti');
/* prima di sostituire un menu in preparazione con piatti scelti a mano */
const seBozza=fai=>prop?.dishes.some(d=>d.id)?conferma('Lasciare il menu in preparazione?',['I piatti che hai scelto e non hai salvato andranno persi.'],'Sì, continua senza salvarlo',fai):fai();
/* cosa succede alle scorte cucinando un menu */
function cotto(m){const short=[],nq={};
  for(const n of menuNeeds(m)){let q=n.q;for(const it of arr('items').filter(x=>!expired(x)&&x.qty>0&&key(x.name)===n.k&&BASE[x.unit][0]===n.d).sort((a,b)=>(a.exp||'9')<(b.exp||'9')?-1:1)){if(q<=.01)break;const f=BASE[it.unit][1],use=Math.min(q,it.qty*f),left=r3(it.qty-use/f);q-=use;nq[it.id]=left}if(q>.01)short.push(n.name)}
  return{ops:quantita(nq),short,tocca:Object.keys(nq).length}}
/* conferma prima di portare a 0: evita che un tocco di troppo sposti il prodotto tra i finiti */
function chiediFinito(i,si){const v=D.items.get(i),altre=arr('items').filter(x=>x.id!==i&&x.qty>0&&!expired(x)&&stesso(x,v));
  $('zT').textContent=v.name+(altre.length?': partita finita?':': è finito?');
  $('zP').textContent='Quantità attuale: '+nf(v.qty)+' '+v.unit+'. '+(altre.length?'Ne resta un\'altra partita da '+altre.map(x=>nf(x.qty)+' '+x.unit).join(' e ')+', quindi non va nella spesa.':'Se confermi, passa tra i Finiti e nella lista della spesa.');
  $('zSi').textContent=altre.length?'Sì, partita finita':'Sì, mettilo nella spesa';$('zBasta').hidden=!!altre.length;
  $('zSi').onclick=()=>{$('dFin').close();if(D.items.has(i))si()};
  $('zBasta').onclick=()=>{$('dFin').close();$('dItem').close();if(D.items.has(i))apply([['items',i,null]],v.name+' tolto dalle scorte')};
  $('dFin').showModal()}
document.addEventListener('click',e=>{const t=e.target.closest('[data-tab]');if(t){tab=t.dataset.tab;try{localStorage.chefTab=tab}catch{}render();scrollTo(0,0);return}
  const b=e.target.closest('[data-a]');if(!b)return;ACT[b.dataset.a](b.dataset.id,b)});

function demo(){const I=(n,q,u,z,d,m=0)=>['items',id(),{name:n,qty:q,unit:u,zone:z,exp:d===null?'':plus(d),min:m,demo:true}],
 R=(name,course,serv,time,ing,all,steps)=>['recipes',id(),{name,course,serv,time,ing:lines(ing.replaceAll('; ','\n')),all,steps,ok:true,demo:true}];
 return[I('Radicchio',600,'g','Frigo',2),I('Filetto di branzino',800,'g','Frigo',1),I('Burrata',4,'pz','Frigo',3),I('Uova',12,'pz','Frigo',14,6),I('Burro',250,'g','Frigo',30),I('Parmigiano',400,'g','Frigo',40,200),I('Mascarpone',500,'g','Frigo',6),I('Finocchi',5,'pz','Frigo',5),I('Arance',6,'pz','Frigo',7),I('Pomodori',800,'g','Frigo',4),I('Riso carnaroli',1,'kg','Dispensa',200,.5),I('Cipolle',4,'pz','Dispensa',20),I('Savoiardi',300,'g','Dispensa',90),I('Zucchero',1,'kg','Dispensa',null),I('Patate',1.5,'kg','Dispensa',15),I('Caffè',150,'ml','Frigo',2),
 R('Risotto al radicchio','Primo',4,30,'320 g riso carnaroli; 300 g radicchio; 1 cipolla; 60 g burro; 80 g parmigiano; 100 ml vino rosso; brodo vegetale q.b.',['Latte','Solfiti','Sedano'],'Appassisci la cipolla con metà del burro.\nTosta il riso, sfuma con il vino, unisci il radicchio.\nPorta a cottura con il brodo e manteca con burro e parmigiano.'),
 R('Spaghetti al pomodoro','Primo',4,25,'360 g spaghetti; 600 g pomodori; basilico q.b.; olio q.b.',['Glutine'],'Cuoci i pomodori con olio e basilico.\nScola la pasta al dente e saltala nel sugo.'),
 R('Branzino al forno con patate','Secondo',4,40,'700 g filetto di branzino; 800 g patate; olio q.b.; rosmarino q.b.',['Pesce'],'Affetta le patate sottili e inforna a 190 °C per 25 minuti.\nAdagia il pesce e cuoci fino a quando è opaco e si sfalda.'),
 R('Frittata di cipolle','Secondo',4,25,'8 uova; 2 cipolle; 50 g parmigiano',['Uova','Latte'],'Stufa le cipolle.\nUnisci uova e parmigiano e cuoci bene da entrambi i lati.'),
 R('Burrata e pomodori','Antipasto',4,10,'4 burrata; 400 g pomodori; basilico q.b.',['Latte'],'Condisci i pomodori e servi con la burrata al centro.'),
 R('Insalata di finocchi e arance','Contorno',4,15,'2 finocchi; 3 arance; olio q.b.',[],'Affetta i finocchi sottili, pela le arance a vivo e condisci.'),
 R('Tiramisù','Dolce',6,30,'500 g mascarpone; 5 uova; 100 g zucchero; 250 g savoiardi; 300 ml caffè; cacao q.b.',['Uova','Latte','Glutine'],'Monta i tuorli con lo zucchero, unisci il mascarpone e gli albumi montati.\nAlterna savoiardi bagnati nel caffè e crema. Riposo in frigo 4 ore.\nLe uova restano crude: usa uova pastorizzate.')]}

/* avvio */
/* allergeni delle ricette: un tocco «contiene», due «può contenere tracce», tre niente */
const metti=(e,s)=>{e.dataset.s=s;e.checked=s==='c';e.indeterminate=s==='t'};
const segna=(f,all,tr)=>{for(const e of $(f).querySelectorAll('input'))metti(e,(all||[]).includes(e.value)?'c':(tr||[]).includes(e.value)?'t':'')};
const conTr=f=>[...$(f).querySelectorAll('input')].filter(e=>e.dataset.s==='t').map(e=>e.value);
const allTxt=r=>{const t=[];if(r.all?.length)t.push('Contiene: '+r.all.join(', '));if(r.tr?.length)t.push('Può contenere tracce di: '+r.tr.join(', '));if(r.ok&&!t.length)t.push('Nessuno dei 14 allergeni indicato');if(!r.ok)t.push('Allergeni non ancora controllati');return t.join('. ')};
const chip=(l,on=[])=>l.map(x=>`<label><input type="checkbox" value="${x}"${on.includes(x)?' checked':''}>${x}</label>`).join('');
$('avoid').insertAdjacentHTML('beforeend',chip(ALL));$('rAll').insertAdjacentHTML('beforeend',chip(ALL));$('aAll').insertAdjacentHTML('beforeend',chip(ALL));for(const f of['rAll','aAll'])$(f).addEventListener('change',e=>{const t=e.target;metti(t,t.dataset.s==='c'?'t':t.dataset.s==='t'?'':'c')},true);$('aAll').onchange=allDubbi;
$('rCourse').innerHTML=COURSES.map(c=>`<option>${c}</option>`).join('');
$('mdate').value=today();
/* pagina iniziale e contenuti di Oggi: scelte del dispositivo */
const TAB=['oggi','frigo','ricette','menu','spesa'];try{const i=localStorage.chefInizio||'oggi',u=i==='ultima'?localStorage.chefTab:i;if(TAB.includes(u))tab=u}catch{}
try{$('inizio').value=localStorage.chefInizio||'oggi'}catch{}$('inizio').onchange=e=>{try{localStorage.chefInizio=e.target.value}catch{}};
for(const e of $('oVoci').querySelectorAll('input'))e.checked=oggiVoci().includes(e.value);$('oVoci').onchange=()=>{LS.set('chefOggi',picked('oVoci'));render()};
{let c='';try{c=localStorage.chefColore||''}catch{}for(const e of $('colore').querySelectorAll('input'))e.checked=e.value===(c in COLORI?c:'')}
$('colore').onchange=e=>{applicaColore(e.target.value);try{localStorage.chefColore=e.target.value}catch{}};
for(const e of $('voVel').querySelectorAll('input'))e.checked=+e.value===voVel();$('voVel').onchange=e=>LS.set('chefVelocita',+e.target.value);
$('fSync').onsubmit=async e=>{e.preventDefault();const repo=$('sRepo').value.trim().replace(/^https:\/\/github\.com\//,'').replace(/(\.git)?\/?$/,''),token=$('sTok').value.trim()||(repo===CFG?.repo?CFG.token:'');
  if(!/^[\w.-]+\/[\w.-]+$/.test(repo)||!token){$('sErr').textContent=token?'Scrivi il repository come utente/nome.':'Incolla il token.';return}
  $('sGo').disabled=true;$('sErr').textContent='';const cfg={repo,token};
  try{await verifica(cfg);CFG=cfg;err='';LS.set('chefCfg',cfg);$('sTok').value='';$('dSync').close();sync()}catch(x){$('sErr').textContent=x instanceof Offline?'Nessuna connessione a internet.':x.message}
  $('sGo').disabled=false};
/* tasto Indietro di Android */
window.indietro=()=>{const d=document.querySelector('dialog[open]');if(d){if(d.id==='dSync'&&impQui&&!largo.matches)ACT.impVai('');else d.close();return true}if(tab!=='oggi'){tab='oggi';try{localStorage.chefTab=tab}catch{}render();return true}return false};
/* aggiornamenti: solo nell'app Android, il PC prende da solo l'ultima versione */
const APK=location.host==='appassets.androidplatform.net';
async function aggiorna(){if(!APK||!BUILD.repo)return;try{const r=await fetch('https://api.github.com/repos/'+BUILD.repo+'/releases/latest');if(!r.ok)return;const n=+String((await r.json()).tag_name).slice(1);
  if(n>BUILD.n){$('updA').href='https://github.com/'+BUILD.repo+'/releases/latest/download/ChefBryApp.apk';$('upd').hidden=false}}catch{}}
if(!APK&&'serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js');
S=unisci(S,LS.get('chefDati'));CFG=LS.get('chefCfg');dirty=!!LS.get('chefDirty');carica();segnaServe(LS.get('chefServe'));{const b=LS.get('chefBozza');if(b&&b.date>=today()&&b.guests>0&&Array.isArray(b.dishes)&&Array.isArray(b.av)){prop=b;if(prop.mid&&!D.menus.has(prop.mid))delete prop.mid;campiMenu()}}$('sBtn').classList.toggle('punto',!!novitaNuove().length);status();render();Piatto.inizia().then(()=>{if(Piatto.mini.size)render()},()=>{}).then(sync);aggiorna();
setInterval(sync,60000);setInterval(aggiorna,6*36e5);addEventListener('online',sync);
document.addEventListener('visibilitychange',()=>{if(document.hidden)Lettura.ferma();else{if(vo)Lettura.schermo(true);render();sync()}});
addEventListener('storage',e=>{if(e.key==='chefDati'){S=unisci(S,LS.get('chefDati'));carica();render()}if(e.key==='chefCfg'){CFG=LS.get('chefCfg');err='';status()}});
}
