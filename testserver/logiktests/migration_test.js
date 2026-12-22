const M=require('./mock.js'),ok=M.ok;const d='/home/claude/eifelcraft-server/server/kubejs/server_scripts/';
const alle=['blutmond.js','darkness.js','schattenlabyrinth.js','schattenlabyrinth_daten.js','schattensplitter.js','schattenwelt.js'].map(f=>d+f);
let S=M(alle);S.server.overworld=()=>({getDayTime:()=>1000,getSharedSpawnPos:()=>({getX:()=>0,getY:()=>400,getZ:()=>0})});S.tick(25);
// Zustand wie aus 0.2 herstellen: laufende Instanz ohne lab, ein besiegter Mini-Boss, ein Grab
let z=JSON.parse(S.daten.get('sw_state'));z.v=2;z.instanzen={'4':{id:4,portal:'test_1',dungeon:'gewoelbe',platz:2,o:{x:2048,y:64,z:1024},phase:'offen'}};z.plaetze={'2':4};z.portale.test_1.inst=4;z.portale.test_1.zellen=[[1,2,3]];z.ersteSiege={schattenvogt:5};z.geladen={};
const alt=JSON.stringify(z);S=M(alle);S.server.overworld=()=>({getDayTime:()=>1000,getSharedSpawnPos:()=>({getX:()=>0,getY:()=>400,getZ:()=>0})});S.daten.set('sw_state',alt);S.tick(200);
ok(S.js('swS.v')===3&&S.js('Object.keys(swS.instanzen).length')===0&&S.js('swS.portale.test_1.inst')===null,'Instanz verfallen');ok(S.js('swS.portale.test_1.zellen.length')===1,'Portalrahmen bleibt');ok(S.js('swS.geladen.schattenvogt')!==undefined,'alter Sieg: Schluessel steckt');ok(S.js('Object.keys(swS.plaetze).length')===0,'Platz geraeumt');ok(S.fehler.length===0,'Fehler '+S.fehler[0]);
M.ende();
