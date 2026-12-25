/* Sipario d'apertura: una volta per avvio, mai se spento o se il dispositivo chiede meno animazioni */
(()=>{let si=true;try{si=localStorage.chefIntro!=='no'&&!sessionStorage.chefIntroVista;sessionStorage.chefIntroVista='1'}catch{}
if(!si||matchMedia('(prefers-reduced-motion:reduce)').matches)document.documentElement.classList.add('senzaIntro')})();
