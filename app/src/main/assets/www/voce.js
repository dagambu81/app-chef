/* Ricetta letta a voce: prepara il testo come lo direbbe una persona e lo legge con la voce migliore del dispositivo.
   Tablet: ponte Android window.Voce. PC: voci del browser. Senza rete si passa da sole alle voci del dispositivo. */
const Lettura=(()=>{
  const UN={g:['grammo','grammi'],kg:['chilo','chili'],ml:['millilitro','millilitri'],cl:['centilitro','centilitri'],dl:['decilitro','decilitri'],l:['litro','litri'],cm:['centimetro','centimetri'],mm:['millimetro','millimetri'],min:['minuto','minuti']};
  /* 1,5 kg: «un chilo e mezzo»; 1,25 kg: «1 chilo e 250 grammi» */
  function misura(n,u){const v=+n.replace(',','.'),i=Math.floor(v),r=Math.round((v-i)*1000)/1000,[s,p]=UN[u],un=k=>k===1?'un '+s:k+' '+p;
    if(!r)return un(i);if(r===.5)return i?un(i)+' e mezzo':'mezzo '+s;
    if(u==='kg'||u==='l'){const m=Math.round(r*1000),x=UN[u==='kg'?'g':'ml'][m===1?0:1];return(i?un(i)+' e ':'')+m+' '+x}
    return n+' '+p}
  /* 1 teglia, 1 uovo: «una teglia», «un uovo» */
  const uno=p=>/[aà]$/i.test(p)?/^[aeiou]/i.test(p)?"un'":'una ':/^(s[^aeiou]|z|gn|ps|x)/i.test(p)&&/o$/i.test(p)?'uno ':/o$|^dolce$/i.test(p)?'un ':'';
  const UNITA='kg|g|ml|cl|dl|l|cm|mm|min',LET='A-Za-zÀ-ÖØ-öø-ÿ';
  /* sigle, numeri e grafie dialettali come si dicono */
  const parlato=t=>String(t).replace(/[âäáãå]/g,'à').replace(/[êë]/g,'è').replace(/[îïí]/g,'ì').replace(/[ûüú]/g,'ù').replace(/[ôõó]/g,'ò')
    .replace(/½/g,' 1/2').replace(/\b1\/2\b/g,'mezzo').replace(/\b1\/3\b/g,'un terzo').replace(/\b1\/4\b/g,'un quarto').replace(/\b3\/4\b/g,'tre quarti').replace(/\be\/o\b/g,'o')
    .replace(/\bfarina 00\b/gi,'farina doppio zero').replace(/\bfarina 0\b/gi,'farina zero')
    .replace(/^Attese:\s*(.+?)\.?$/gim,(m,x)=>'Calcola '+x.split(/\s*,\s*/).map(y=>y.replace(/^(\d\S*(?:\s*[-–]\s*\d+)?\s+(?:ore|ora|min|minuti|minuto|giorni|giorno|secondi))\s+(?!di\b|in\b|a\b|e\b)/i,'$1 di ')).join(', ')+'.')
    .replace(/\bResa:\s*/g,'Dose per ').replace(/\bAttese:\s*(\d+\s+(?:ore|ora|min|minuti|giorni|giorno))\s+(?!di\b|in\b|a\b)/g,'Calcola $1 di ').replace(/\bAttese:\s*/g,'Calcola ')
    .replace(/(\d)\s*[-–]\s*(\d+(?:[.,]\d+)?)\s*°\s*C?(?![A-Za-z])/g,'$1 - $2 gradi').replace(/(\d)\s*°\s*C?(?![A-Za-z])/g,'$1 gradi').replace(/(^|[\s(])-(\d)/g,'$1meno $2')
    .replace(/(\d)\s*[x×]\s*(\d)/g,'$1 per $2')
    /* 16-18: «per 16 o 18 minuti», altrimenti «da 16 a 18» */
    .replace(/(?:\b(\p{L}+)\s+)?(\d+(?:[.,]\d+)?)\s*[-–]\s*(\d+(?:[.,]\d+)?)/gu,(m,p,a,b)=>/^(per|in|di|altri|altre)$/i.test(p||'')?`${p} ${a} o ${b}`:/^(a|da)$/i.test(p||'')?`da ${a} a ${b}`:`${p?p+' ':''}da ${a} a ${b}`)
    .replace(/(\d)\.(\d{3})\b/g,'$1$2').replace(new RegExp('(\\d+(?:[.,]\\d+)?)\\s*('+UNITA+')\\b','g'),(m,n,u)=>misura(n,u))
    .replace(new RegExp('(^|[^\\d.,])1\\s+(['+LET+']{3,})','g'),(m,a,p)=>a+(uno(p)||'1 ')+p)
    .replace(/\bq\.?\s?b\.?(?=\W|$)/gi,'quanto basta')
    .replace(/\b(tortiera|tortiere|teglia|teglie|stampo|stampi)\s+(?=(?:un|\d+)\b[^.,;]*centimetr)/gi,'$1 da ')
    /* le parentesi diventano una piccola pausa */
    .replace(/\s*\(([^)]*)\)/g,', $1,').replace(/[«»"=_*]/g,' ').replace(/\s*\/\s*/g,' o ').replace(/\s+/g,' ').replace(/\s+([.,;:!?])/g,'$1').replace(/,+(?=[.,;:!?])/g,'').replace(/,$/,'').trim();
  /* un ingrediente come lo detta lo chef: «300 grammi di farina», «2 uova» */
  const D_A=/^(acqua|olio|aglio|aceto|arance|acciughe|alloro|uvetta|erbe|origano)\b/i;
  function dose(nome,q){const m=q.match(/^([\d.,]+)\s*(kg|g|ml|l|pz)$/);if(!m)return nome+': '+q;const n=m[1].replace(/\./g,''),di=x=>(D_A.test(x)?"d'":'di ')+x;
    if(m[2]!=='pz')return misura(n,m[2])+' '+di(nome);
    const s=nome.match(/^(.+) \(spicchi\)$/);if(s)return n==='1'?'uno spicchio '+di(s[1]):/^\d+$/.test(n)?n+' spicchi '+di(s[1]):s[1]+', spicchi: '+n.replace(/,5$/,' e mezzo');
    if(/^uova\b/i.test(nome)){const k=n.replace(/,5$/,''),z=n!==k;if(/^\d+$/.test(k))return k==='0'?'mezzo uovo':(k==='1'?'un uovo':k+' '+nome)+(z?' e mezzo':'')}
    return n!=='1'&&/^\d+$/.test(n)?n+' '+nome:nome+': '+n.replace(/^0,5$/,'mezzo').replace(/,5$/,' e mezzo')}
  function ingredienti(l){const con=l.filter(x=>x[1]!=='q.b.').map(x=>dose(x[0],x[1])),qb=l.filter(x=>x[1]==='q.b.').map(x=>x[0]);
    return[...con.map(x=>x[0].toUpperCase()+x.slice(1)+'.'),...(qb.length?[(con.length?'E poi, quanto basta: ':'Quanto basta: ')+(qb.length>1?qb.slice(0,-1).join(', ')+' e '+qb[qb.length-1]:qb[0])+'.']:[])].join(' ')}
  const NOTA=/^(Resa|Attese|Etichette da controllare|Attenzione|Olio extravergine: la dose)/;
  const passi=s=>{const l=String(s||'').split('\n').map(x=>x.trim().replace(/^\d+[.)]\s+/,'')).filter(Boolean);return{note:l.filter(x=>NOTA.test(x)),passi:l.filter(x=>!NOTA.test(x))}};
  /* pezzi da leggere: frasi intere unite fin che ci stanno, così la voce tiene l'intonazione. Le voci del browser si fermano sui testi lunghi */
  const pezzi=(t,max)=>{const o=[];for(const f of parlato(t).split(/(?<=[.!?])\s+/).filter(Boolean))for(const x of f.length>max?f.split(/(?<=[,;:])\s+/):[f]){const u=o[o.length-1];if(u&&(u+' '+x).length<=max)o[o.length-1]=u+' '+x;else o.push(x)}return o};
  const nativo=()=>typeof window!=='undefined'&&window.Voce,browser=()=>typeof window!=='undefined'&&window.speechSynthesis;
  let turno=0;
  /* voci del PC, dalla più naturale: Edge ha le «Natural», Chrome la voce Google, Windows quelle di sistema */
  const PUNTI=n=>/natural/i.test(n)?(/isabella/i.test(n)?9:/elsa/i.test(n)?8:/diego/i.test(n)?7:6):/^google/i.test(n)?4:/elsa/i.test(n)?2:1;
  const nomePc=v=>{if(/^google/i.test(v.name))return'Google';const n=v.name.replace(/^Microsoft\s+/,'').replace(/Multilingual/,'').split(/\s+(?:Online|Desktop|-)|\s*\(/)[0].trim()||v.name;return/natural/i.test(v.name)?n:n+' (di Windows)'};
  const vociPc=rete=>browser().getVoices().filter(v=>/^it\b/i.test(v.lang)&&!/undefined/i.test(v.name)&&(rete||v.localService)).sort((a,b)=>PUNTI(b.name)-PUNTI(a.name)||a.name.localeCompare(b.name));
  const PRONTE=f=>{if(browser().getVoices().length){f();return}let fatto=false;const una=()=>{if(!fatto){fatto=true;f()}};window.speechSynthesis.addEventListener('voiceschanged',una,{once:true});setTimeout(una,1500)};
  /* voci di Google sul tablet: i codici sono fissi */
  const NOMI={kda:'Femminile 1',itb:'Femminile 2',ita:'Femminile 3',itc:'Maschile 1',itd:'Maschile 2'},nomeTab=(id,i)=>NOMI[(id.match(/-x-([a-z]+)/)||[])[1]]||'Voce '+(i+1);
  function ferma(){turno++;try{nativo()?window.Voce.ferma():browser()&&window.speechSynthesis.cancel()}catch{}}
  /* elenco delle voci italiane: f([{id,nome}]) */
  function voci(f,rete=true){if(nativo()){window.vociPronte=l=>f(l.map((x,i)=>({id:x.id,nome:nomeTab(x.id,i),soloRete:x.soloRete})).filter(x=>rete||!x.soloRete).sort((a,b)=>a.nome.localeCompare(b.nome)));window.Voce.elenco();return}
    if(!browser()){f([]);return}PRONTE(()=>f(vociPc(rete).map(v=>({id:v.name,nome:nomePc(v),naturale:PUNTI(v.name)>=6}))))}
  /* o = {vel, voce: id scelto o '', rete: usare anche le voci che passano da internet}; manca: chiamata se non c'e' una voce italiana */
  function leggi(t,o,manca){ferma();const io=turno,{vel=1,voce='',rete=true}=o||{};
    if(nativo()){const l=pezzi(t,400);if(!l.length)return;window.voceManca=manca;window.Voce.parla(l.join('\n'),vel,voce,rete);return}
    const l=pezzi(t,180);if(!l.length)return;if(!browser()){manca();return}
    PRONTE(()=>{if(io!==turno)return;const S=window.speechSynthesis,linea=rete&&navigator.onLine!==false,tutte=vociPc(linea);const scelta=tutte.find(v=>v.name===voce)||tutte[0]||vociPc(true)[0];if(!scelta){manca();return}
      /* se la voce via internet non parte o cade, si riprende dalla stessa frase con quella del PC */
      const dice=(v,da)=>{const g=++turno;let vivo=false,n=da;const riserva=()=>{if(g!==turno)return;const x=vociPc(false)[0];if(v.localService||!x)return;S.cancel();dice(x,n)};
        l.slice(da).forEach((f,i)=>{const u=new SpeechSynthesisUtterance(f);u.voice=v;u.lang=v.lang;u.rate=vel;u.onstart=()=>{vivo=true;n=da+i};u.onerror=e=>{if(!/interrupted|canceled/.test(e.error||''))riserva()};S.speak(u)});
        if(!v.localService)setTimeout(()=>{if(!vivo)riserva()},5000)};
      dice(scelta,0)})}
  /* il motore del tablet ci mette qualche secondo ad avviarsi: si sveglia quando si apre una ricetta */
  const prepara=()=>{if(nativo())try{window.Voce.elenco()}catch{}};
  let sveglia=null;
  async function schermo(si){if(nativo()){window.Voce.schermo(si);return}try{if(si)sveglia=await navigator.wakeLock?.request('screen');else{const s=sveglia;sveglia=null;await s?.release()}}catch{}}
  return{parlato,passi,pezzi,ingredienti,dose,leggi,voci,prepara,ferma,schermo}})();
if(typeof module!=='undefined')module.exports=Lettura;
