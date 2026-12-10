// Checks every scene/variant/step: indices in range, finite numbers, stop/targets on correct side of entry.
const fs=require('fs'),vm=require('vm'),path=require('path');
const dir=path.join(__dirname,'../booklet/src/js');
const ctx={console};vm.createContext(ctx);
for(const f of ['engine.js','scenes-core.js','scenes-setups.js'])vm.runInContext(fs.readFileSync(path.join(dir,f),'utf8').replace(/^var TREX=/m,'TREX='),ctx,{filename:f});
const T=ctx.TREX;let bad=0,n=0;
const err=(id,v,m)=>{bad++;console.log('FAIL',id+(v?'/'+v:''),m)};
for(const id of T.ORDER){const def=T.A[id];const vs=def.variants?def.variants.map(v=>v[0]):[null];
 for(const v of vs){n++;let d;try{d=v?def.build(v):def.build()}catch(e){err(id,v,'build threw '+e.message);continue}
  const N=d.K.length;d.K.forEach((k,i)=>{if(k&&![k.o,k.h,k.l,k.c].every(Number.isFinite))err(id,v,'candle '+i+' not finite');if(k&&(k.h<Math.max(k.o,k.c)-1e-9||k.l>Math.min(k.o,k.c)+1e-9))err(id,v,'candle '+i+' h/l wrong')});
  let prev=-1;const roles={e:[],sl:[],tp:[]};
  d.steps.forEach((s,si)=>{if(!(s.bar>=0&&s.bar<N))err(id,v,`step ${si} bar ${s.bar} out of 0..${N-1}`);if(s.bar<prev)err(id,v,`step ${si} bar goes back`);prev=s.bar;
   if(!s.cap)err(id,v,'step '+si+' no caption');
   (s.add||[]).forEach(o=>{for(const k of ['x','x1','x2','y','y1','y2'])if(o[k]!=null&&!Number.isFinite(o[k]))err(id,v,`step ${si} ${o.t}.${k} not finite`);
     for(const k of ['x','x1'])if(o[k]!=null&&(o[k]<-1||o[k]>N))err(id,v,`step ${si} ${o.t}.${k}=${o[k]} outside`);
     if(o.role)roles[o.role].push(o.y)})});
  if(roles.e.length&&roles.sl.length){const e=roles.e[0],sl=roles.sl[0],dir=sl>e?-1:1;
    roles.tp.forEach(t=>{if((t-e)*dir<=0)err(id,v,`target ${t.toFixed(2)} on wrong side (entry ${e.toFixed(2)}, stop ${sl.toFixed(2)})`)})}
  // render smoke test
  const st=T.state(d);st.s=d.steps.length-1;st.b=d.steps[st.s].bar;const svg=T.draw(st);if(/NaN|undefined/.test(svg))err(id,v,'svg has NaN/undefined');
 }}
console.log(`${T.ORDER.length} scenes, ${n} variants checked, ${bad} problems`);process.exit(bad?1:0);
