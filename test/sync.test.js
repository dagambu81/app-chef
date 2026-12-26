/* Due dispositivi e un finto GitHub: node test/sync.test.js */
const fs=require('fs'),path=require('path'),assert=require('assert');
let file=null,sha=0,priv=true,net=true,race=null,puts=0,foto={},occupato=0,perso=false;
const res=(s,j)=>({ok:s<300,status:s,json:async()=>j});
global.fetch=async(u,o)=>{if(!net)throw TypeError('rete');assert(o.headers.Authorization==='Bearer t');
  if(!u.includes('/contents/'))return res(200,{private:priv});
  if(u.includes('/contents/foto/')){const n=u.split('/').pop();if(o.method!=='PUT')return n in foto?res(200,{encoding:'base64',content:foto[n].replace(/(.{4})/g,'$1\n')}):res(404);
    if(occupato){occupato--;return res(409)}if(n in foto)return res(422);foto[n]=JSON.parse(o.body).content;return perso?(perso=false,Promise.reject(TypeError('rete'))):res(201,{})}
  if(o.method!=='PUT')return file===null?res(404):res(200,{sha:String(sha),encoding:'base64',content:Buffer.from(file).toString('base64').replace(/(.{60})/g,'$1\n')});
  if(race){const f=race;race=null;f()}
  const b=JSON.parse(o.body);if(file!==null&&b.sha!==String(sha))return res(b.sha?409:422);file=Buffer.from(b.content,'base64').toString();sha++;puts++;return res(200,{})};
const src=fs.readFileSync(path.join(__dirname,'../app/src/main/assets/www/sync.js'),'utf8');
const M=new Function(src+';return{fotoManda,fotoPrendi,sincronizza,unisci,vuoto,scrivi,Offline}')();
const cfg={repo:'a/b',token:'t'},dev=()=>{const d={s:M.vuoto()};d.sync=()=>M.sincronizza(cfg,()=>d.s,r=>{d.s=M.unisci(d.s,r)});d.put=(i,v,u)=>{d.s.items[i]={u,v}};return d};
const it=(name,qty)=>({name,qty,unit:'g'});
(async()=>{const T=Date.now(),a=dev(),b=dev();
  a.put('x',it('Caffè 😀',1),T);await a.sync();await b.sync();assert.equal(b.s.items.x.v.name,'Caffè 😀');
  const p=puts;await b.sync();await a.sync();assert.equal(puts,p,'nessuna scrittura inutile');
  a.put('y',it('Riso',5),T+1);b.put('x',null,T+2);race=()=>{const j=JSON.parse(file);j.dati.items.z={u:T,v:it('Uova',3)};file=JSON.stringify(j);sha++};
  await a.sync();await b.sync();await a.sync();assert.equal(M.scrivi(a.s),M.scrivi(b.s));assert.equal(a.s.items.x.v,null);assert(a.s.items.y&&a.s.items.z);
  b.put('y',it('Riso',2),T+9);a.put('y',it('Riso',4),T+8);await b.sync();await a.sync();assert.equal(a.s.items.y.v.qty,2);
  net=false;a.put('w',it('Sale',1),T);await assert.rejects(a.sync(),M.Offline);net=true;await a.sync();await b.sync();assert(b.s.items.w);
  const ok=file;for(const bad of['{rotto','{}','{"v":1,"dati":{"items":{"q":{"u":1,"v":{"name":"a","qty":1,"unit":"boh"}}}}}']){file=bad;await assert.rejects(a.sync());assert.equal(file,bad,'mai sovrascrivere')}file=ok;
  priv=false;const q=puts;a.put('k',it('Pepe',1),T);await assert.rejects(a.sync(),/pubblico/);assert.equal(puts,q);
  occupato=2;await M.fotoManda(cfg,'abcdefgh1','/9j/AAAA');assert.equal(await M.fotoPrendi(cfg,'abcdefgh1'),'/9j/AAAA');
  perso=true;await assert.rejects(M.fotoManda(cfg,'abcdefgh2','/9j/BBBB'),M.Offline);await M.fotoManda(cfg,'abcdefgh2','/9j/BBBB');assert.equal(await M.fotoPrendi(cfg,'abcdefgh3'),null);
  console.log('Sincronizzazione: tutto a posto')})().catch(e=>{console.error(e);process.exit(1)});
