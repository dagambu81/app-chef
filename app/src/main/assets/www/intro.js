/* Firma d'apertura: una volta per avvio, mai se spenta o se il dispositivo chiede meno animazioni */
(()=>{const h=document.documentElement;let st='A';try{st=localStorage.chefStile||'A'}catch{}h.dataset.stile='ABC0'.includes(st)?st:'A';
/* colore dell'app: vuoto = basilico */
window.COLORI={ardesia:'#3e535b',notte:'#335078',vinaccia:'#753a47'};
window.applicaColore=c=>{c in COLORI?h.dataset.colore=c:delete h.dataset.colore;const m=document.querySelector('meta[name=theme-color]');if(m)m.content=COLORI[c]||'#0b5d4b'};
try{applicaColore(localStorage.chefColore||'')}catch{}
let si=true;try{si=localStorage.chefIntro!=='no'&&!sessionStorage.chefIntroVista;sessionStorage.chefIntroVista='1'}catch{}
window.introVia=()=>h.classList.add('intro');
if(si&&!matchMedia('(prefers-reduced-motion:reduce)').matches)introVia()})();
