/* Firma d'apertura: una volta per avvio, mai se spenta o se il dispositivo chiede meno animazioni */
(()=>{const h=document.documentElement;let st='A';try{st=localStorage.chefStile||'A'}catch{}h.dataset.stile='ABC0'.includes(st)?st:'A';
let si=true;try{si=localStorage.chefIntro!=='no'&&!sessionStorage.chefIntroVista;sessionStorage.chefIntroVista='1'}catch{}
window.introVia=()=>h.classList.add('intro');
if(si&&!matchMedia('(prefers-reduced-motion:reduce)').matches)introVia()})();
