const a=require('assert'),N=require('../app/src/main/assets/www/novita.js');
N.forEach((n,i)=>{a(Number.isInteger(n.v)&&n.v>0&&/^\d{4}-\d\d-\d\d$/.test(n.d)&&n.t&&n.x,JSON.stringify(n));if(i)a(N[i-1].v>=n.v&&N[i-1].d>=n.d,'ordine: '+n.t)});
a.equal(new Set(N.map(n=>n.t)).size,N.length);const b=+process.env.BUILD_N;if(b&&N[0].v!==b)console.log(`::warning::La versione ${b} non ha novità: l'ultima descritta è la ${N[0].v}`);
console.log('Novità: tutto a posto');
