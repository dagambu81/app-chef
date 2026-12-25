/* Menu per il cliente: un foglio A4 da stampare o salvare in PDF.
   Modello Ardesia. Carattere Hanken Grotesk, licenza OFL (menu-font-OFL.txt). Firma: le lettere della testata. */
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
  const MODELLI=[['ardesia','Ardesia']];
  const valido=t=>MODELLI.some(m=>m[0]===t)?t:MODELLI[0][0];
  const FONDO={ardesia:'#2a3236'};
  const CHIARO=['#fbeeb4','#ecc960','#d9ac3c','#f6dd8c'];
  /* numeri casuali sempre uguali: il disegno non cambia da una stampa all'altra */
  const caso=s=>()=>{s=(s*16807)%2147483647;return s/2147483647};
  const f1=x=>Math.round(x*10)/10,memo={},una=(k,f)=>memo[k]??=f();
  const DEC={
    /* piani di sfaldatura dell'ardesia, appena visibili */
    ardesia:()=>una('ard',()=>{const r=caso(1311);let d='';for(let i=0;i<12;i++){const y=8+i*30+r()*14,a=y-14-r()*16,b=a-16-r()*18;d+=`M-4 ${f1(y)}C${f1(50+r()*20)} ${f1(y-2)} ${f1(70+r()*20)} ${f1(a+4)} 118 ${f1(a)}S${f1(176+r()*16)} ${f1(b+6)} 214 ${f1(b)}`}
      return`<svg class="dec" viewBox="0 0 210 296.800" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" fill="none" stroke="#fff" stroke-opacity=".045" stroke-width=".45"/></svg>`})};
  /* righe: [{course,nome,des,all}] gia' in ordine di portata */
  function foglio({modello,titolo,quando,avviso,righe,segue}){const m=valido(modello),g='oroM'+(++n),stop=CHIARO,por=[...new Set(righe.map(r=>r.course))];
    return`<div class="foglio m-${m}${segue?' segue':''}">${DEC[m]()}<div class="testa"><svg class="fir" viewBox="-20 -799 5001 1203" role="img" aria-label="Lo Chèf Bry"><defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1">${stop.map((c,i)=>`<stop offset="${[0,.45,.6,1][i]}" stop-color="${c}"/>`).join('')}</linearGradient></defs><path fill="url(#${g})" stroke="url(#${g})" stroke-width="9" stroke-linejoin="round" d="${document.getElementById('scritta').getAttribute('d')}"/></svg>${titolo||quando?`<div class="tit">${titolo?`<h1>${esc(titolo)}</h1>`:''}${quando?`<p class="quando">${esc(quando)}</p>`:''}</div>`:''}</div>
    <div class="corpo">${por.map(c=>{const l=righe.filter(r=>r.course===c);return`<section>${SING[c]?`<h2>${l.length>1?PLUR[c]:SING[c]}</h2>`:'<h2></h2>'}<div class="piatti">${l.map(r=>`<div class="pia"><h3>${esc(r.nome)}</h3>${r.des?`<p class="des">${esc(r.des)}</p>`:''}${r.all?`<p class="alg">${esc(r.all)}</p>`:''}</div>`).join('')}</div></section>`}).join('')}</div>${avviso?`<p class="avv">${esc(avviso)}</p>`:''}</div>`}
  /* disegna i fogli dentro box. Una pagina sola se ci sta con un corpo leggibile, altrimenti piu' pagine bilanciate */
  const MAX=1.4;
  function impagina(box,d){const MIN=.76,metti=(righe,i)=>{box.insertAdjacentHTML('beforeend',foglio({...d,righe,...(i?{titolo:'',quando:'',segue:true}:{})}));return box.lastElementChild},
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
  return{MODELLI,FONDO,valido,spezza,allergeni,data,foglio,impagina}})();
if(typeof module!=='undefined')module.exports=Carta;
