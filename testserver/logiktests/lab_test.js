const M=require('./mock.js'),ok=M.ok,fs=require('fs');const d='/home/claude/eifelcraft-server/server/kubejs/server_scripts/';
let S=M([d+'schattenlabyrinth_daten.js',d+'schattenlabyrinth.js']);const js=S.js;let st={},namen={},fehl=0,lmax=0;
for(let ring=1;ring<=11;ring++){let n=0,weg=[];for(let i=0;i<400;i++){const l=js(`slErzeugen(${ring})`);if(!l){fehl++;continue}
 const p=js('slPacken')(l);lmax=Math.max(lmax,p.length);const def=js('slDefinition')(p);n+=l.teile.length;l.teile.forEach(t=>namen[t.m]=(namen[t.m]||0)+1);
 // Unabhaengig pruefen: Oeffnungen aus Baustein+Drehung muessen paarweise passen, alles erreichbar
 const z={};let doppelt=0;for(const t of l.teile){let m=js('SL_MODULE')[t.m].maske;for(let r=0;r<t.r;r++)m=((m<<1)|(m>>3))&15;const k=[t.x,t.e,t.z].join();if(z[k])doppelt++;
  if(t.m==='treppe'){z[k]={m,t,hoch:1};let o=((m<<2)|(m>>2))&15;const k2=[t.x,1,t.z].join();if(z[k2])doppelt++;z[k2]={m:o,t,runter:1}}else z[k]={m,t}}
 let offen=0;const D=[[0,-1],[1,0],[0,1],[-1,0]];for(const k in z){const[x,e,y]=k.split(',').map(Number);if(x<0||y<0||x>4||y>4)offen++;for(let q=0;q<4;q++)if(z[k].m&(1<<q)){const n2=z[[x+D[q][0],e,y+D[q][1]].join()];if(!n2||!(n2.m&(1<<((q+2)%4))))offen++}}
 const s=Object.keys(z).find(k=>z[k].t.m==='start');const dist={[s]:0},Q=[s];while(Q.length){const k=Q.shift(),[x,e,y]=k.split(',').map(Number);const nb=[];for(let q=0;q<4;q++)if(z[k].m&(1<<q))nb.push([x+D[q][0],e,y+D[q][1]].join());if(z[k].hoch)nb.push([x,1,y].join());if(z[k].runter)nb.push([x,0,y].join());for(const b of nb)if(dist[b]===undefined){dist[b]=dist[k]+1;Q.push(b)}}
 const tor=Object.keys(z).filter(k=>z[k].t.m==='tor');if(doppelt||offen||Object.keys(dist).length!==Object.keys(z).length||tor.length!==1||!def.start||!def.tor){fehl++;if(fehl<4)console.log('Problem',ring,doppelt,offen,p)}
 weg.push(dist[tor[0]])}
 st[ring]=`${(n/400).toFixed(1)} Raeume, Weg zum Tor ${Math.min(...weg)}-${Math.max(...weg)} (Mittel ${(weg.reduce((a,b)=>a+b)/weg.length).toFixed(1)})`}
console.log(st);console.log(namen,'laengste Kurzform',lmax);ok(fehl===0,'alle 4400 Dungeons gueltig, Fehler '+fehl);ok(Object.keys(namen).length===18,'alle Bausteine kommen vor');
for(const r of [1,2,3,4,5,6,7,8,9,10,11])fs.writeFileSync(`/tmp/lab${r}.json`,JSON.stringify((()=>{const p=js('slPacken')(js(`slErzeugen(${r})`));return{p,def:js('slDefinition')(p),bef:js('slEntpacken')(p).teile.map(t=>js('slBefehl')(t,'x',{x:0,y:0,z:0}))}})()));
M.ende();
