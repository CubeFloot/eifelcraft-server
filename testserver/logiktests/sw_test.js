const M=require('./mock.js'),ok=M.ok;const d='/home/claude/eifelcraft-server/server/kubejs/server_scripts/';
const alle=['blutmond.js','darkness.js','schattenlabyrinth.js','schattenlabyrinth_daten.js','schattensplitter.js','schattenwelt.js'].map(f=>d+f);
let S;try{S=M(alle)}catch(e){console.log(e.stack);process.exit(1)}
const dim='eifelcraft:schattenwelt',ow='minecraft:overworld';
const gl=S.server.getLevel;S.server.getLevel=x=>{const l=gl(x);const g=l.getBlock;l.getBlock=(a,b,c)=>{const q=S.welt.get(x+'|'+a+'|'+b+'|'+c);return q?g(a,b,c):{id:x===dim?'minecraft:stone':'minecraft:air',getEntity:()=>null}};return l};
S.server.overworld=()=>({getDayTime:()=>1000,getSharedSpawnPos:()=>({getX:()=>0,getY:()=>400,getZ:()=>0})});
S.beiBefehl=c=>{let m=c.match(/^(?:execute in (\S+) run )?tp (\w+) (\S+) (\S+) (\S+)/);const p=m&&S.spieler.find(q=>q.username===m[2]);if(p){p.dim=m[1]||p.dim;p.x=+m[3];p.y=+m[4];p.z=+m[5]}};
const A=S.neu('Aaron',ow,100,400,0),B=S.neu('Ben',ow,300,400,0);S.tick(40);
S.js(`(function(){let z=[];for(let y=400;y<403;y++)for(let x=9;x<11;x++)z.push([x,y,0]);swS.portale.test_1.zellen=z;swS.portale.test_1.achse='x';swS.portale.test_1.pos={x:9,y:400,z:0};swS.portale.test_1.ziel={x:10,y:400,z:4,yaw:0}})()`);
const klick=(p,id)=>{let c=0,sh=0;S.handler.item.forEach(f=>f({player:p,item:{id,shrink:n=>sh+=n},cancel:()=>c++}));S.tick(12);return{c,sh}};
A.x=10;A.y=400;A.z=1.5;
ok(klick(A,'kubejs:dungeonschluessel_r3').sh===0,'falscher Ring: Schluessel bleibt');
ok(S.js('swS.portale.test_1.inst')===null,'falscher Ring: nichts geoeffnet');
let id,inst;
S.befehle.length=0;let k=klick(A,'kubejs:dungeonschluessel_r1');ok(k.sh===1&&k.c===1,'Schluessel verbraucht '+JSON.stringify(k));
id=S.js('swS.portale.test_1.inst');inst=S.js(`swS.instanzen["${id}"]`);ok(inst&&inst.lab&&inst.schluessel==='kubejs:dungeonschluessel_r1','Labyrinth gewuerfelt');
A.z=8;S.tick(200);ok(inst.phase==='bereit','aufgebaut: '+inst.phase);
const pl=S.befehle.filter(c=>c.includes('place template eifelcraft:labyrinth'));const teile=S.js('slEntpacken')(inst.lab).teile.length;
ok(pl.length===teile+1&&pl.every(c=>c.includes('labyrinth/jungle/')),'Bausteine gesetzt '+pl.length+' zu '+teile);
const mobs=S.befehle.filter(c=>c.includes('summon minecraft:')&&c.includes('sw_mob'));ok(mobs.length>=5,'Gegner '+mobs.length);console.log('Bausteine',teile,'Gegner',mobs.length);
ok(S.befehle.filter(c=>c.includes('summon minecraft:skeleton')||c.includes('summon minecraft:bogged')).every(c=>c.includes('minecraft:bow')),'Schuetzen haben Bogen');
ok(S.befehle.some(c=>/(fill|setblock).*schattenportal_schwarz_[xz]/.test(c)),'Bosstor gefuellt');
// hinein
A.z=0.5;S.tick(6);ok(A.dim===dim,'drin: '+A.dim);const def=S.js('swDungeonDef')(inst);const o=inst.o;
ok(Math.abs(A.x-(o.x+def.start.x))<1&&Math.abs(A.z-(o.z+def.start.z))<1,'am Startpunkt');
S.tick(40);ok(A.dim===dim,'kein Rueckzug');
const t=def.tor;A.x=o.x+(t.achse==='x'?(t.x1+t.x2+1)/2:t.x+.5);A.z=o.z+(t.achse==='x'?t.z+.5:(t.z1+t.z2+1)/2);A.y=o.y+t.y1;S.tick(6);
const ad=S.js('swArenaDef')(inst),ao=S.js('swArenaOrigin')(inst);ok(Math.abs(A.x-(ao.x+ad.eingang.x))<1,'im Bossraum');
S.tick(120);ok(S.befehle.some(c=>c.includes('summon')&&c.includes('sw_boss')),'Boss erschienen');
S.js('swBossBesiegt')(S.js(`swS.instanzen["${id}"]`),0,0,0);S.tick(20);
ok(S.js('swS.geladen.schattenvogt')!==undefined&&S.js('swS.ersteSiege.schattenvogt')!==undefined,'erster Sieg: Schluessel steckt');
ok(S.js('swRingStatus(1).bereit')===false,'Ringboss noch zu');S.js('swS.ersteSiege.moderfuerst=1;swS.geladen.moderfuerst=1');ok(S.js('swRingStatus(1).bereit')===true,'Ringboss bereit');
ok(S.js('swRingbossOeffnen(1)')!==false&&S.js('swS.geladen.schattenvogt')===undefined&&S.js('swRingStatus(1).bereit')===false,'Oeffnen verbraucht auch beim ersten Mal');
const u=ad.ausgang;A.x=ao.x+(u.x1+u.x2+1)/2;A.z=ao.z+u.z+.5;A.y=ao.y+u.y1;S.tick(6);console.log(S.befehle.filter(c=>c.includes('tp Aaron')).slice(-4));ok(A.dim===ow&&Math.abs(A.x-10)<1,'raus zum Portal '+A.dim+' '+A.x);
S.tick(60);ok(S.js(`swS.instanzen["${id}"]`)===undefined,'Instanz weg');S.tick(80);ok(Object.keys(S.js('swS.plaetze')).length===0,'Platz geraeumt und frei');
const fill=S.befehle.filter(c=>/fill .* minecraft:air$/.test(c)).map(c=>c.match(/fill (-?\d+) (-?\d+) (-?\d+) (-?\d+) (-?\d+) (-?\d+)/).slice(1).map(Number));
ok(fill.every(f=>(f[3]-f[0]+1)*(f[4]-f[1]+1)*(f[5]-f[2]+1)<=32768),'fill-Grenze');
// alles innerhalb des Platzes?
const bx=S.js('SW_PLATZ_BOX');ok(o.x+bx.max.x>=ao.x+47&&o.z+bx.max.z>=ao.z+47&&bx.max.x>=80&&bx.max.y>=38&&S.js('SW_ARENA_VERSATZ').z>=80,'Platz reicht');
// eigener Cooldown: Schluessel bleibt
S.js('swS.portale.test_1.cdEnde=0');A.x=10;A.y=400;A.z=1.5;k=klick(A,'kubejs:dungeonschluessel_r1');ok(k.sh===0&&S.js('swS.portale.test_1.inst')===null,'eigener Cooldown: Schluessel bleibt');
B.x=10;B.y=400;B.z=1.5;k=klick(B,'kubejs:dungeonschluessel_r1');ok(k.sh===1,'Ben darf');
for(let r=1;r<=11;r++){S.befehle.length=0;S.befehl(A,'/schattenwelt labyrinth '+r);S.tick(300);ok(A.dim===dim&&S.befehle.some(c=>c.includes('/'+S.js(`SL_RINGE["${r}"].ordner`)+'/arena')),'Testbefehl Ring '+r)}
S.tick(400);ok(Object.values(S.js('swS.plaetze')).filter(x=>x==='raeumt').length===0,'keine haengenden Plaetze');
// Splitter
S.js('Math').random=()=>0.01;S.server.overworld=()=>({getDayTime:()=>50000,getSharedSpawnPos:()=>({getX:()=>0,getY:()=>0,getZ:()=>0})});
const E=S.js('(function(){BM_ENEMY=function(){};return BM_ENEMY})()');const mob=(x)=>{const e=new E();return Object.assign(e,{x,y:300,z:0,level:{dimension:ow},isPlayer:()=>false,getServer:()=>S.server,getTags:()=>({contains:()=>false})})};
const tot=(x,q)=>{S.befehle.length=0;S.handler.death.forEach(f=>f({entity:mob(x),source:{getEntity:()=>q}}));return S.befehle.find(c=>c.includes('schattensplitter'))};
ok((tot(2400,A)||'').includes('_r1"'),'Splitter Ring 1');ok((tot(17400,A)||'').includes('_r11"'),'Splitter Ring 11');ok(!tot(500,A),'Spawn: keiner');ok(!tot(3150,A),'Leere: keiner');ok(!tot(2400,null),'ohne Spieler: keiner');
let n=2;for(let i=0;i<20;i++)if(tot(2400,A))n++;ok(n===8,'Tagesmaximum '+n);ok(!!tot(2400,B),'Ben zaehlt eigen');
ok(S.fehler.length===0,'Fehler im Log: '+S.fehler.slice(0,4).join(' || '));
M.ende();
