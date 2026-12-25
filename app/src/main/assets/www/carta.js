/* Menu per il cliente: un foglio A4 da stampare o salvare in PDF.
   Cinque modelli, ispirati a Genova e alla Liguria. Caratteri con licenza OFL (menu-font-OFL.txt). Firma: le lettere della testata. */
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
  const MODELLI=[['lorenzo','San Lorenzo'],['riviera','Riviera'],['ardesia','Ardesia'],['basilico','Basilico'],['risseu','Risseu']];
  const valido=t=>MODELLI.some(m=>m[0]===t)?t:MODELLI[0][0];
  const FONDO={lorenzo:'#fbfbf9',riviera:'#fbfaf6',ardesia:'#2a3236',basilico:'#fbfcf7',risseu:'#ffffff'};
  const CHIARO=['#fbeeb4','#ecc960','#d9ac3c','#f6dd8c'],SCURO=['#c59a3a','#a87c1f','#8c6414','#b88c30'];
  /* numeri casuali sempre uguali: il disegno non cambia da una stampa all'altra */
  const caso=s=>()=>{s=(s*16807)%2147483647;return s/2147483647};
  const f1=x=>Math.round(x*10)/10,memo={},una=(k,f)=>memo[k]??=f();
  const DEC={
    lorenzo:()=>'',
    /* la palazzata: case alte e strette sul mare, con le persiane verdi */
    riviera:()=>una('riv',()=>{const r=caso(20),C=['#d9a05b','#c96f52','#ecd6a8','#d9a79b','#b9584a','#e4bd7e','#c98f7e'],BASE=278,o={};let x=-6,k=0,h='';const metti=(c,d)=>o[c]=(o[c]||'')+d;
      while(x<212){const col=2+(r()<.45?1:0),w=col*6.6+3.4+r()*2,piani=3+Math.floor(r()*3),alt=piani*6.3+4.5+r()*2.4,y=BASE-alt;h+=`<path d="M${f1(x)} ${f1(y)}h${f1(w+.15)}V${BASE}h${f1(-w-.15)}z" fill="${C[k%C.length]}"/>`;metti('#5b6468',`M${f1(x-.4)} ${f1(y-1.1)}h${f1(w+.8)}v1.300h${f1(-w-.8)}z`);
        const p=(w-1.6)/col;for(let i=0;i<piani;i++)for(let j=0;j<col;j++){const cx=x+.8+p*(j+.5),t=y+2.7+i*6.3;if(i===piani-1){if(j===Math.floor(col/2))metti('#2a3236',`M${f1(cx-1.5)} ${BASE}v-4.400a1.500 1.500 0 0 1 3 0v4.400z`);else metti('#2a3236',`M${f1(cx-.9)} ${f1(t+1)}h1.800v2.600h-1.800z`);continue}
          const chiusa=r()<.28;if(!chiusa)metti('#33454b',`M${f1(cx-.8)} ${f1(t)}h1.600v3.500h-1.600z`);metti('#2e5e4b',chiusa?`M${f1(cx-.85)} ${f1(t)}h.8v3.500h-.8zM${f1(cx+.05)} ${f1(t)}h.8v3.500h-.8z`:`M${f1(cx-1.75)} ${f1(t)}h.9v3.500h-.9zM${f1(cx+.85)} ${f1(t)}h.9v3.500h-.9z`)}
        x+=w;k+=1+(r()<.3?1:0)}
      let q='';for(let i=0;i<16;i++)q+=`M${f1(r()*190)} ${f1(BASE+2.4+(i%3)*1.5)}h${f1(5+r()*17)}`;
      return`<svg class="dec" viewBox="0 0 210 296.800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${h}${Object.entries(o).map(([c,d])=>`<path d="${d}" fill="${c}"/>`).join('')}<path d="M0 ${BASE}h210v20H0z" fill="#123c56"/><path d="${q}" stroke="#7fa3b5" stroke-opacity=".55" stroke-width=".35" stroke-linecap="round" fill="none"/></svg>`}),
    /* piani di sfaldatura dell'ardesia, appena visibili */
    ardesia:()=>una('ard',()=>{const r=caso(1311);let d='';for(let i=0;i<12;i++){const y=8+i*30+r()*14,a=y-14-r()*16,b=a-16-r()*18;d+=`M-4 ${f1(y)}C${f1(50+r()*20)} ${f1(y-2)} ${f1(70+r()*20)} ${f1(a+4)} 118 ${f1(a)}S${f1(176+r()*16)} ${f1(b+6)} 214 ${f1(b)}`}
      return`<svg class="dec" viewBox="0 0 210 296.800" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" fill="none" stroke="#fff" stroke-opacity=".045" stroke-width=".45"/></svg>`}),
    /* ramo di basilico che entra dal bordo destro */
    basilico:()=>{const V=['#2f6b34','#3f8440','#5b9c4c','#24562b'],foglia=(x,y,a,l,w,c)=>{let v='';const B=(u,p)=>3*u*(1-u)*(1-u)*p[0]+3*u*u*(1-u)*p[1]+(p[2]||0)*u*u*u;
        for(let i=0;i<5;i++){const u=.24+i*.135,X=l*(.05+i*.155);for(const[px,py]of[[[.1,.5,1],[-.52,-.74]],[[.12,.55,1],[.56,.70]]]){const ex=X+(l*B(u,px)-X)*.86,ey=w*B(u,py)*.84;v+=`M${f1(X)} ${f1(Math.sign(ey)*.1)}Q${f1(X+(ex-X)*.35)} ${f1(ey*.62)} ${f1(ex)} ${f1(ey)}`}}
        return`<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0 0C${f1(l*.1)} ${f1(-w*.52)} ${f1(l*.5)} ${f1(-w*.74)} ${l} 0C${f1(l*.55)} ${f1(w*.70)} ${f1(l*.12)} ${f1(w*.56)} 0 0z" fill="${V[c]}"/><path d="M0 0C${f1(l*.12)} ${f1(w*.56)} ${f1(l*.55)} ${f1(w*.70)} ${l} 0Q${f1(l*.5)} ${f1(w*.05)} 0 0z" fill="#0c3315" fill-opacity=".16"/><path d="M0 0Q${f1(l*.5)} ${f1(w*.04)} ${f1(l*.97)} 0${v}" fill="none" stroke="#e8f2d6" stroke-opacity=".5" stroke-width=".4" stroke-linecap="round"/></g>`};
      return`<svg class="dec" viewBox="0 0 210 296.800" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M206 300C200 250 196 214 187 176S172 112 176 74" fill="none" stroke="#3f7a3b" stroke-width="2.200" stroke-linecap="round"/>${[[204,272,-158,62,46,3],[204,268,-28,50,40,0],[195,220,-150,56,44,0],[196,216,-34,46,38,1],[186,172,-162,48,38,1],[187,168,-22,46,36,3],[178,128,-150,40,31,2],[178,125,-30,38,30,0],[175,94,-160,27,21,1],[175,92,-26,30,22,2],[176,78,-122,21,14,2],[176,78,-66,23,15,1]].map(l=>foglia(...l)).join('')}</svg>`},
    /* risseu: mosaico di ciottoli bianchi e neri dei sagrati liguri, onde intrecciate con un tondo al centro */
    risseu:()=>una('ris',()=>{const r=caso(4242),L=['','','',''],H=46,mot=(x,y)=>{if(y<3.4||y>H-3.4)return 1;if(y<6||y>H-6)return 0;const A=12.5,k=Math.PI/30,c=y-H/2,s=A*Math.sin(x*k);if(Math.abs(c-s)<2.7||Math.abs(c+s)<2.7)return 1;const u=((x%30)+30)%30-15,R=Math.hypot(u,c);return R<5.6&&!(R>2.2&&R<3.7)?1:0};
      for(let j=0,y=1.2;y<H;j++,y+=1.82)for(let x=-1+(j%2)*1.25;x<212;x+=2.5){const X=x+(r()-.5)*.3,Y=y+(r()-.5)*.2,a=(r()-.5)*24,rx=1.1+r()*.15,ry=.78+r()*.12,b=mot(X,Y),q=b*2+(r()<.4?1:0),t=a*Math.PI/180,dx=f1(rx*Math.cos(t)*10)/10,dy=f1(rx*Math.sin(t)*10)/10;
        L[q]+=`M${f1(X-dx)} ${f1(Y-dy)}a${f1(rx)} ${f1(ry)} ${Math.round(a)} 1 0 ${f1(2*dx)} ${f1(2*dy)}a${f1(rx)} ${f1(ry)} ${Math.round(a)} 1 0 ${f1(-2*dx)} ${f1(-2*dy)}`}
      return`<svg class="dec" viewBox="0 0 210 ${H}" aria-hidden="true"><path d="M0 0h210v${H}H0z" fill="#8b8a84"/>${L.map((d,i)=>`<path d="${d}" fill="${['#25282b','#3a3e42','#f7f5ef','#e4e1d8'][i]}"/>`).join('')}</svg>`})};
  /* righe: [{course,nome,des,all}] gia' in ordine di portata */
  function foglio({modello,titolo,quando,avviso,righe,segue}){const m=valido(modello),g='oroM'+(++n),stop=m==='ardesia'?CHIARO:SCURO,por=[...new Set(righe.map(r=>r.course))];
    return`<div class="foglio m-${m}${segue?' segue':''}">${DEC[m]()}<div class="testa"><svg class="fir" viewBox="-20 -799 5001 1203" role="img" aria-label="Lo Chèf Bry"><defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1">${stop.map((c,i)=>`<stop offset="${[0,.45,.6,1][i]}" stop-color="${c}"/>`).join('')}</linearGradient></defs><path fill="url(#${g})" stroke="url(#${g})" stroke-width="9" stroke-linejoin="round" d="${document.getElementById('scritta').getAttribute('d')}"/></svg>${titolo||quando?`<div class="tit">${titolo?`<h1>${esc(titolo)}</h1>`:''}${quando?`<p class="quando">${esc(quando)}</p>`:''}</div>`:''}</div>
    <div class="corpo">${por.map(c=>{const l=righe.filter(r=>r.course===c);return`<section>${SING[c]?`<h2>${l.length>1?PLUR[c]:SING[c]}</h2>`:'<h2></h2>'}<div class="piatti">${l.map(r=>`<div class="pia"><h3>${esc(r.nome)}</h3>${r.des?`<p class="des">${esc(r.des)}</p>`:''}${r.all?`<p class="alg">${esc(r.all)}</p>`:''}</div>`).join('')}</div></section>`}).join('')}</div>${avviso?`<p class="avv">${esc(avviso)}</p>`:''}</div>`}
  /* disegna i fogli dentro box. Una pagina sola se ci sta con un corpo leggibile, altrimenti piu' pagine bilanciate */
  const MAX=1.4;
  function impagina(box,d){const MIN=valido(d.modello)==='riviera'?.88:.76,metti=(righe,i)=>{box.insertAdjacentHTML('beforeend',foglio({...d,righe,...(i?{titolo:'',quando:'',segue:true}:{})}));return box.lastElementChild},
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
