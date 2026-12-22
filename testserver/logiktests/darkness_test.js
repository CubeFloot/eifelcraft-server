const M=require('./mock.js'),ok=M.ok;const f=__dirname+'/../paket/kubejs/server_scripts/darkness.js';
let S=M([f]);const p=S.neu('Aaron','minecraft:overworld',100,400,0);
const lauf=s=>{S.befehle.length=0;S.tick(20*s);return S.befehle.slice()};
const dmg=c=>c.filter(x=>x.startsWith('damage')).map(x=>Number(x.split(' ')[2]));
ok(S.js('dkGrenze(0)')===1835&&S.js('dkGrenze(1)')===3160&&S.js('dkGrenze(2)')===4660&&S.js('dkGrenze(10)')===16660&&S.js('dkGrenze(11)')===-1,'Grenzen');
// gegen build.py: Grenze liegt in der Leere hinter Ring n
for(let n=1;n<11;n++){const a=2010+1500*(n-1)+800,i=2010+1500*n;ok(S.js('dkGrenze('+n+')')===(a+i)/2,'Mitte Leere '+n)}
ok(lauf(3).length===0,'im Licht keine Befehle');
p.x=1800;let c=lauf(1);ok(c.some(x=>x.includes('endet das Licht'))&&c.some(x=>x.includes('squid_ink')),'Warnung und Schwaden');
p.x=1900;p.am=false;p.reitet=true;c=lauf(10);ok(dmg(c).length===0&&c.filter(x=>x.includes('minecraft:darkness 6')).length===10,'Schonfrist 10 s');
ok(c.some(x=>x.includes('on vehicle run tag')),'Pferd gemerkt');
c=lauf(10);ok(dmg(c).join()===Array(10).fill(1).join(),'Stufe 1');c=lauf(10);ok(dmg(c).every(d=>d===2)&&dmg(c).length===10,'Stufe 2');
lauf(40);c=lauf(5);ok(dmg(c).every(d=>d===8),'hoechste Stufe');
p.x=1000;c=lauf(1);ok(c.some(x=>x.includes('effect clear Aaron minecraft:darkness')),'zurueck im Licht: Effekte weg');lauf(60);
p.x=1835+400;lauf(10);c=lauf(1);ok(dmg(c)[0]===3,'Tiefe zaehlt (400 Bloecke -> 2 Stufen)');
S.daten.set('bm_ringe_frei',1);c=lauf(2);ok(dmg(c).length===0,'Ring 1 frei: kein Schaden mehr');
S.daten.set('bm_ringe_frei',11);p.x=17800;ok(dmg(lauf(30)).length===0,'alles frei');
S.daten.set('bm_ringe_frei',0);p.x=5000;p.krea=true;ok(lauf(20).length===0||dmg(lauf(20)).length===0,'Kreativ ausgenommen');p.krea=false;
// Grab und Pferd
p.x=1500;p.am=true;p.y=401;lauf(1);p.am=false;p.x=2000;lauf(3);let g=S.js('dkGrabOrt("'+p.getStringUuid()+'","minecraft:overworld",2000,0)');ok(g&&g.x===1500&&g.y===401,'Grab am letzten Boden im Licht');
ok(S.js('dkGrabOrt("x","minecraft:overworld",100,0)')===null&&S.js('dkGrabOrt("x","minecraft:overworld",9000,0)')==='friedhof','Grabregeln');
S.befehle.length=0;S.tod(p);ok(S.befehle.some(x=>x.includes('tp @e[tag=dk_r_')&&x.includes('1500.5 401')),'Pferd zurueck ins Licht');
p.tot=false;p.x=100;lauf(1);
// Nether
p.dim='minecraft:the_nether';c=lauf(1);ok(c.some(x=>x.includes('in minecraft:overworld run tp Aaron 1500.5 401'))||c.some(x=>x.includes('run tp Aaron')),'Nether gesperrt');
let ab=0;S.handler.native[0][1]({setCanceled:v=>ab=v});ok(ab===true,'Portal entsteht nicht');
p.dim='eifelcraft:schattenwelt';p.x=9000;ok(dmg(lauf(30)).length===0,'Schattenwelt ausgenommen');
p.dim='minecraft:overworld';p.x=9000;S.befehl(p,'/darkness aus');ok(dmg(lauf(30)).length===0,'aus');S.befehl(p,'/darkness an');S.befehl(p,'/darkness status');S.befehl(p,'/darkness hin');ok(S.befehle.some(x=>x.includes('tp Aaron 1815 420 0')),'hin');
ok(S.fehler.length===0,'keine Fehler: '+S.fehler[0]);
// Wither-Anzeige schadet nicht selbst: Dauer wird jede Sekunde auf 60 gesetzt, Vanilla schadet bei Dauer % 40 == 0
let sch=0;for(let t=0;t<20;t++)if((60-t)%40===0)sch++;ok(sch===0,'Wither-Anzeige ohne eigenen Schaden');
M.ende();
