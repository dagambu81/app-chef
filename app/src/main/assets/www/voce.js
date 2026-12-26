/* Ricetta letta a voce: prepara i passaggi e li legge con la voce del dispositivo, anche senza rete.
   Tablet: ponte Android window.Voce. PC: voce del browser. */
const Lettura=(()=>{
  const UN={g:['grammo','grammi'],kg:['chilo','chili'],ml:['millilitro','millilitri'],cl:['centilitro','centilitri'],l:['litro','litri'],cm:['centimetro','centimetri'],mm:['millimetro','millimetri'],min:['minuto','minuti']};
  /* sigle e numeri come si dicono */
  const parlato=t=>String(t)
    .replace(/(\d)\s*-\s*(\d+(?:[.,]\d+)?)\s*°\s*C\b/g,'$1 - $2 gradi').replace(/(\d)\s*°\s*C\b/g,'$1 gradi').replace(/(^|[\s(])-(\d)/g,'$1meno $2')
    .replace(/(\d)\s*[x×]\s*(\d)/g,'$1 per $2')
    /* 16-18: «per 16 o 18 minuti», altrimenti «da 16 a 18» */
    .replace(/(?:\b(\p{L}+)\s+)?(\d+(?:[.,]\d+)?)\s*[-–]\s*(\d+(?:[.,]\d+)?)/gu,(m,p,a,b)=>/^(per|in|di|altri|altre)$/i.test(p||'')?`${p} ${a} o ${b}`:/^(a|da)$/i.test(p||'')?`da ${a} a ${b}`:`${p?p+' ':''}da ${a} a ${b}`)
    .replace(/(\d+(?:[.,]\d+)?)\s*(kg|g|ml|cl|l|cm|mm|min)\b/g,(m,n,u)=>n+' '+UN[u][n==='1'?0:1])
    .replace(/\bq\.?\s?b\.?(?=\W|$)/gi,'quanto basta').replace(/(\d)\.(\d{3})\b/g,'$1$2').replace(/[«»"()]/g,' ').replace(/\s+/g,' ').trim();
  const NOTA=/^(Resa|Attese|Etichette da controllare|Attenzione|Olio extravergine: la dose)/;
  const passi=s=>{const l=String(s||'').split('\n').map(x=>x.trim().replace(/^\d+[.)]\s+/,'')).filter(Boolean);return{note:l.filter(x=>NOTA.test(x)),passi:l.filter(x=>!NOTA.test(x))}};
  /* frasi brevi: alcune voci del browser si fermano sui testi lunghi */
  const frasi=t=>parlato(t).split(/(?<=[.;:!?])\s+/).filter(Boolean);
  const nativo=()=>typeof window!=='undefined'&&window.Voce,browser=()=>typeof window!=='undefined'&&window.speechSynthesis;
  let turno=0;
  const italiana=()=>{const l=browser().getVoices().filter(v=>/^it\b/i.test(v.lang));return l.find(v=>v.localService)||l[0]};
  function ferma(){turno++;try{nativo()?window.Voce.ferma():browser()&&window.speechSynthesis.cancel()}catch{}}
  /* manca: chiamata se non c'e' una voce italiana */
  function leggi(t,vel,manca){ferma();const io=turno,l=frasi(t);if(!l.length)return;
    if(nativo()){window.voceManca=manca;window.Voce.parla(l.join('\n'),vel);return}
    if(!browser()){manca();return}
    const via=()=>{if(io!==turno)return;const v=italiana();if(!v){manca();return}for(const f of l){const u=new SpeechSynthesisUtterance(f);u.voice=v;u.lang=v.lang;u.rate=vel;window.speechSynthesis.speak(u)}};
    if(browser().getVoices().length)via();else{let fatto=false;const una=()=>{if(!fatto){fatto=true;via()}};window.speechSynthesis.addEventListener('voiceschanged',una,{once:true});setTimeout(una,1500)}}
  let sveglia=null;
  async function schermo(si){if(nativo()){window.Voce.schermo(si);return}try{if(si)sveglia=await navigator.wakeLock?.request('screen');else{const s=sveglia;sveglia=null;await s?.release()}}catch{}}
  return{parlato,passi,frasi,leggi,ferma,schermo}})();
if(typeof module!=='undefined')module.exports=Lettura;
