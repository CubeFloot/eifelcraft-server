// prueft: nur ASCII, const nur oben, keine Deklaration in inneren Bloecken
const fs=require('fs');const acorn=require('acorn');
let bad=0;
for(const f of process.argv.slice(2)){const s=fs.readFileSync(f,'utf8');
 s.split('\n').forEach((l,i)=>{if(/[^\x00-\x7f]/.test(l)){console.log(f,i+1,'nicht ASCII');bad++}});
 const ast=acorn.parse(s,{ecmaVersion:2020,locations:true});
 (function w(n,fn,blk){if(!n||typeof n.type!=='string')return;
  if(n.type==='VariableDeclaration'&&fn&&(n.kind==='const'||blk)){console.log(f,n.loc.start.line,n.kind,'im Block');bad++}
  if(n.type==='VariableDeclaration'&&!fn&&blk){console.log(f,n.loc.start.line,n.kind,'im Block oben');bad++}
  const isFn=/Function/.test(n.type);
  for(const k in n){const v=n[k];const go=c=>{let nf=fn||isFn,nb=blk;if(isFn)nb=(k!=='body')?blk:false;
    else if(n.type==='BlockStatement'&&!n._fnBody)nb=true;else if(/^(For|While|Do|If|Try|Catch)/.test(n.type))nb=true;
    if(isFn&&k==='body'&&c.type==='BlockStatement')c._fnBody=true;w(c,nf,nb)};
   if(Array.isArray(v))v.forEach(c=>c&&c.type&&go(c));else if(v&&v.type)go(v)}})(ast,false,false)}
console.log(bad?'FEHLER '+bad:'Rhino-Regeln ok');process.exit(bad?1:0)
