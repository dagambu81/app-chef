/* Menu per il cliente: un foglio A4 da stampare o salvare in PDF.
   Carattere: Cormorant Garamond (licenza OFL, vedi menu-font-OFL.txt). Firma: le stesse lettere della testata. */
const Carta=(()=>{
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
  /* «Barbagiuai (Ravioli Fritti di Zucca)» diventa nome + descrizione */
  const spezza=n=>{const m=String(n).match(/^(.+?)\s*\(([^()]+)\)\s*$/);return m?{nome:m[1],des:m[2]}:{nome:String(n),des:''}};
  /* allergeni solo se lo chef li ha confermati: altrimenti il foglio dice di chiedere, non tace */
  const allergeni=r=>{if(!r?.ok)return'Allergeni: chiedere allo chef';const tr=(r.tr||[]).filter(a=>!(r.all||[]).includes(a)),t=[];
    if(r.all?.length)t.push('Contiene '+r.all.join(', ').toLowerCase());if(tr.length)t.push((t.length?'può':'Può')+' contenere tracce di '+tr.join(', ').toLowerCase());
    return t.join('; ')||'Nessuno dei 14 allergeni tra gli ingredienti'};
  const data=d=>{const t=new Date(d+'T12:00').toLocaleDateString('it-IT',{weekday:'long',day:'numeric',month:'long',year:'numeric'});return t[0].toUpperCase()+t.slice(1)};
  const SING={'Entrée':'Entrée',Antipasto:'Antipasto',Primo:'Primo',Secondo:'Secondo',Contorno:'Contorno',Dolce:'Dolce',Altro:''},PLUR={'Entrée':'Entrée',Antipasto:'Antipasti',Primo:'Primi',Secondo:'Secondi',Contorno:'Contorni',Dolce:'Dolci',Altro:''};
  let n=0;
  /* righe: [{course,nome,des,all}] gia' in ordine di portata */
  function foglio({titolo,quando,scuro,avviso,righe,segue}){const g='oroM'+(++n),fregio=`<svg class="fregio" viewBox="0 0 220 14" aria-hidden="true"><path d="M4 7h84M132 7h84" stroke="currentColor" stroke-width="1"/><path d="M110 1.500 115.500 7 110 12.500 104.500 7z" fill="currentColor"/><circle cx="96" cy="7" r="1.600" fill="currentColor"/><circle cx="124" cy="7" r="1.600" fill="currentColor"/></svg>`,
    por=[...new Set(righe.map(r=>r.course))];
    const stop=scuro?['#fbeeb4','#ecc960','#d9ac3c','#f6dd8c']:['#c59a3a','#a87c1f','#8c6414','#b88c30'];
    return`<div class="foglio${scuro?' scuro':''}${segue?' segue':''}"><div class="corpo"><svg class="fir" viewBox="-20 -799 5001 1203" role="img" aria-label="Lo Chèf Bry"><defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1">${stop.map((c,i)=>`<stop offset="${[0,.45,.6,1][i]}" stop-color="${c}"/>`).join('')}</linearGradient></defs><path fill="url(#${g})" stroke="url(#${g})" stroke-width="9" stroke-linejoin="round" d="${document.getElementById('scritta').getAttribute('d')}"/></svg>
    ${titolo?`<h1>${esc(titolo)}</h1>`:''}${quando?`<p class="quando">${esc(quando)}</p>`:''}${fregio}
    ${por.map((c,k)=>{const l=righe.filter(r=>r.course===c);return`<section>${SING[c]?`<h2>${l.length>1?PLUR[c]:SING[c]}</h2>`:k?fregio:''}${l.map(r=>`<div class="pia"><h3>${esc(r.nome)}</h3>${r.des?`<p class="des">${esc(r.des)}</p>`:''}${r.all?`<p class="alg">${esc(r.all)}</p>`:''}</div>`).join('')}</section>`}).join('')}
    </div>${avviso?`<p class="avv">${esc(avviso)}</p>`:''}</div>`}
  /* disegna i fogli dentro box. Una pagina sola se ci sta con un corpo leggibile, altrimenti piu' pagine bilanciate */
  const MIN=.74,MAX=1.2;
  function impagina(box,d){const metti=(righe,i)=>{box.insertAdjacentHTML('beforeend',foglio({...d,righe,...(i?{titolo:'',quando:'',segue:true}:{})}));return box.lastElementChild},
      sta=(f,s)=>{f.style.setProperty('--s',s);const c=f.querySelector('.corpo');return c.scrollHeight<=c.clientHeight+1},
      migliore=l=>{let a=MIN,b=MAX;if(l.every(f=>sta(f,b)))return;for(let i=0;i<8;i++){const m=(a+b)/2;l.every(f=>sta(f,m))?a=m:b=m}for(const f of l)sta(f,a)};
    box.replaceChildren();const uno=metti(d.righe,0);if(sta(uno,MIN)||d.righe.length<2){migliore([uno]);return 1}
    /* riempie pagina per pagina con al massimo cap piatti */
    const dividi=cap=>{box.replaceChildren();const l=[];let k=0;while(k<d.righe.length){let n=Math.min(cap,d.righe.length-k),f=metti(d.righe.slice(k,k+n),l.length);while(n>1&&!sta(f,MIN)){f.remove();n--;f=metti(d.righe.slice(k,k+n),l.length)}
        /* se si puo', non spezza una portata fra due pagine */
        let t=n;while(k+n<d.righe.length&&t>0&&d.righe[k+t].course===d.righe[k+t-1].course)t--;if(t<n&&t>=n/2){n=t;f.remove();f=metti(d.righe.slice(k,k+n),l.length)}
        l.push(f);k+=n}return l};
    let l=dividi(d.righe.length);const pag=l.length;for(let cap=Math.ceil(d.righe.length/pag);cap<d.righe.length;cap++){l=dividi(cap);if(l.length===pag)break}
    if(l.length!==pag)l=dividi(d.righe.length);migliore(l);return pag}
  return{spezza,allergeni,data,foglio,impagina}})();
if(typeof module!=='undefined')module.exports=Carta;
