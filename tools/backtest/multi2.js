// Run grid2 variants on several 1h symbols and pool the results (each symbol in its own process).
const {execFileSync}=require('child_process');
const files=(process.env.BT_FILES||'gc_1h.csv,si_1h.csv,eu_1h.csv,gu_1h.csv,uj_1h.csv,au_1h.csv,uc_1h.csv').split(',');
const V=require(process.env.BT_V||'./variants.js');
const tot=V.map(()=>({n:0,t1:0,t2:0,t3:0,sl0:0,R:0,closed:0}));const per={};
for(const f of files){
  const out=execFileSync('node',['-e',`const run=require('./bt.js');const V=require(process.env.BT_V||'./variants.js');console.log(JSON.stringify(V.map(([n,p])=>run(p))))`],{cwd:__dirname,env:Object.assign({},process.env,{BT_FILE:f,BT_TF:'60'}),maxBuffer:1e8}).toString();
  JSON.parse(out).forEach((r,j)=>{const T=tot[j];T.n+=r.n;T.t1+=r.t1;T.t2+=r.t2;T.t3+=r.t3;T.sl0+=r.sl0;T.R+=+r.R;T.closed+=r.n-r.openEnd;(per[j]=per[j]||[]).push((+r.avgR||0).toFixed(2))});
}
console.log('symbols:',files.join(' '));
console.log('variant | n  T1-win  T2%  avgR | avgR per symbol');
V.forEach(([name],j)=>{const T=tot[j];console.log(`${name.padEnd(36)} | ${T.n} ${(100*T.t1/(T.t1+T.sl0)).toFixed(0)}% ${(100*T.t2/T.n).toFixed(0)}% ${(T.R/T.closed).toFixed(2)} | ${per[j].join(' ')}`)});
