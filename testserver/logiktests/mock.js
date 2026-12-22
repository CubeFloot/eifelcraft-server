// Nachgebauter Server fuer Logik-Tests (KubeJS-Oberflaeche, Welt als Map)
const fs=require('fs'),vm=require('vm');
class Pos{constructor(x,y,z){this._=[x,y,z]}getX(){return this._[0]}getY(){return this._[1]}getZ(){return this._[2]}}
module.exports=function(dateien,opt={}){
 const h={tick:[],death:[],spawned:[],login:[],logout:[],item:[],blockR:[],blockB:[],cmd:[],native:[]};
 const S={befehle:[],spieler:[],daten:new Map(),welt:new Map(),log:[],fehler:[],handler:h,entities:[]};
 const liste=a=>({size:()=>a.length,get:i=>a[i]});
 S.server={get players(){return liste(S.spieler)},
  persistentData:{contains:k=>S.daten.has(k),getInt:k=>S.daten.get(k)??0,putInt:(k,v)=>S.daten.set(k,v),getString:k=>S.daten.get(k)??'',putString:(k,v)=>S.daten.set(k,v),getBoolean:k=>!!S.daten.get(k),putBoolean:(k,v)=>S.daten.set(k,v),remove:k=>S.daten.delete(k)},
  runCommandSilent:c=>{S.befehle.push(c);if(S.beiBefehl)S.beiBefehl(c)},
  overworld:()=>({getSharedSpawnPos:()=>new Pos(0,400,0)}),
  getLevel:d=>({dimension:d,getMinBuildHeight:()=>0,getBlock:(x,y,z)=>{const b=S.welt.get(d+'|'+x+'|'+y+'|'+z);return{id:b&&b.id||'minecraft:air',getEntity:()=>b&&b.be||null}}})};
 S.neu=(name,dim,x,y,z)=>{const tags=new Set();const p={username:name,x,y,z,dim,am:true,tot:false,krea:false,reitet:false,tags,inv:Array(41).fill(true),
   getStringUuid:()=>'0000000'+name.length+'-0000-0000-0000-'+Buffer.from(name.padEnd(6,'_')).toString('hex').slice(0,12),
   get level(){return{dimension:p.dim}},isCreative:()=>p.krea,isSpectator:()=>false,isAlive:()=>!p.tot,onGround:()=>p.am,isPlayer:()=>true,getYaw:()=>p.yaw||0,
   isPassenger:()=>p.reitet,isFallFlying:()=>false,getTags:()=>({contains:t=>tags.has(t)}),experienceLevel:0,experienceProgress:0,
   inventory:{getItem:i=>({isEmpty:()=>p.inv[i]})}};S.spieler.push(p);return p};
 const node=n=>({n,k:[],req(){return this},requires(){return this},then(c){this.k.push(c);return this},executes(f){this.f=f;return this}});
 const sb={console:{info:m=>S.log.push(String(m)),error:m=>S.fehler.push(String(m)),warn:m=>S.fehler.push(String(m))},Math:Object.create(Math),JSON,Number,String,isNaN,isFinite,parseInt,parseFloat,Object,Array,Date,
  ServerEvents:{tick:f=>h.tick.push(f),commandRegistry:f=>h.cmd.push(f),recipes(){},tags(){},loaded(){},basicCommand(){}},
  EntityEvents:{death:f=>h.death.push(f),spawned:f=>h.spawned.push(f)},PlayerEvents:{loggedIn:f=>h.login.push(f),loggedOut:f=>h.logout.push(f)},
  ItemEvents:{rightClicked:f=>h.item.push(f)},BlockEvents:{rightClicked:f=>h.blockR.push(f),broken:f=>h.blockB.push(f)},Java:{loadClass:c=>c},NativeEvents:{onEvent:(c,f)=>h.native.push([String(c),f])}};
 Object.getOwnPropertyNames(Math).forEach(k=>sb.Math[k]=Math[k]);if(opt.rnd)sb.Math.random=opt.rnd;
 vm.createContext(sb);S.sb=sb;
 // gemeinsamer Namensraum wie bei KubeJS: alle Dateien in einem Lauf
 vm.runInContext(dateien.map(f=>fs.readFileSync(f,'utf8')).join('\n;\n')+'\n;var __ev=(s)=>eval(s);',sb,{filename:'alle.js'});
 S.js=s=>sb.__ev(s);
 S.tick=(n=1)=>{for(let i=0;i<n;i++)h.tick.forEach(f=>f({server:S.server}))};
 const wurzeln=[];h.cmd.forEach(f=>f({commands:{literal:node,argument:node},register:r=>wurzeln.push(r)}));
 S.befehl=(p,text)=>{let t=text.replace(/^\//,'').split(' ');let c=wurzeln.find(r=>r.n===t[0]);for(const w of t.slice(1)){c=c&&c.k.find(x=>x.n===w)}
  if(!c||!c.f)throw new Error('Befehl unbekannt: '+text);return c.f({getSource:()=>({getServer:()=>S.server,getPlayer:()=>p})})};
 S.tod=p=>{h.death.forEach(f=>f({entity:p}));p.tot=true};
 return S;
};
let n=0,b=0;module.exports.ok=(c,t)=>{n++;if(!c){b++;console.log('  FEHLT: '+t)}};module.exports.ende=()=>{console.log(`${n-b} von ${n} Pruefungen bestanden`);process.exit(b?1:0)};
