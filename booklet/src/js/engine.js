/* TREX scene engine.
   A scene = synthetic candles (prices in ATR-ish units) + steps.
   Each step reveals candles up to `bar`, shows a caption and adds overlays.
   Scenes register with S(id, meta, build). build(variantKey) returns {K, atr, atrLabel, steps}. */
var TREX=(function(){
const FA=d=>String(d).replace(/\d/g,c=>'۰۱۲۳۴۵۶۷۸۹'[c]).replace('.','٫').replace(/^-/,'−');
const f2=(x,d=2)=>FA((+x).toFixed(d));

/* ---------- candle generation ---------- */
function rng(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
/* walk(start, [[n, to, amp?], ...], seed): n candles drifting from the current close to `to`. */
function walk(start,segs,seed){const R=rng(seed||7);const K=[];let p=start;
  for(const sg of segs){const n=sg[0],to=sg[1],from=p,step=Math.abs(to-from)/n,amp=sg[2]!=null?sg[2]:0.18*step+0.05;
    for(let j=1;j<=n;j++){const base=from+(to-from)*j/n;const c=j===n?to:base+(R()-0.5)*2*amp;const o=p,b=Math.abs(c-o);
      const w=x=>(0.06+0.22*R())*(b+0.3)*x;K.push({o,c,h:Math.max(o,c)+w(1),l:Math.min(o,c)-w(1)});p=c}}
  return K}
/* explicit closes (old style) */
function mk(start,closes,over){over=over||{};let prev=start;
  return closes.map((c,i)=>{const o=prev;prev=c;const b=Math.abs(c-o),w=0.06+0.1*b+0.03*((i*7)%3);
    const k={o,c,h:Math.max(o,c)+w*0.8,l:Math.min(o,c)-w};if(over[i])Object.assign(k,over[i]);return k})}
/* set candle i (keeps next open linked when c changes) */
function fix(K,i,v){const k=K[i];Object.assign(k,v);k.h=Math.max(k.h,k.o,k.c);k.l=Math.min(k.l,k.o,k.c);
  if(v.c!=null&&K[i+1]){K[i+1].o=v.c;const n=K[i+1];n.h=Math.max(n.h,n.o);n.l=Math.min(n.l,n.o)}return k}
function cnd(o,h,l,c){return{o,h:Math.max(h,o,c),l:Math.min(l,o,c),c}}
function tline(K,i1,i2,key){const y1=K[i1][key],y2=K[i2][key],m=(y2-y1)/(i2-i1);return{i1,i2,y1,y2,m,at:i=>y1+m*(i-i1)}}
function firstBreak(K,from,test){for(let i=from;i<K.length;i++)if(K[i]&&test(K[i],i))return i;return K.length-1}
const maxH=(K,a,b)=>Math.max(...K.slice(a,b+1).filter(Boolean).map(k=>k.h));
const minL=(K,a,b)=>Math.min(...K.slice(a,b+1).filter(Boolean).map(k=>k.l));

/* ---------- overlay helpers ---------- */
const Z=(x1,x2,y1,y2,c,label,o)=>Object.assign({t:'zone',x1,x2,y1:Math.min(y1,y2),y2:Math.max(y1,y2),c,label},o);
const HL=(x1,y,c,label,o)=>Object.assign({t:'hl',x1,y,c,label},o);
const LN=(x1,y1,x2,y2,c,label,o)=>Object.assign({t:'line',x1,y1,x2,y2,c,label},o);
const MK=(x,y,c,label,below,o)=>Object.assign({t:'mark',x,y,c,label,below},o);
const RU=(x,y1,y2,c,label,left)=>({t:'ruler',x,y1,y2,c,label,left});
const VL=(x,label)=>({t:'vl',x,label});
const GH=(n,from,to,c,label)=>({t:'ghost',n,from,to,c,label});
const TX=(x,y,label,c,anchor)=>({t:'text',x,y,label,c,anchor});
const ENT=(x,y,lbl)=>HL(x,y,'ink',(lbl||'ورود')+' · '+f2(y),{role:'e'});
const STP=(x,y,lbl)=>HL(x,y,'sell',(lbl||'استاپ')+' · '+f2(y),{role:'sl'});
const TP=(x,y,lbl)=>HL(x,y,'buy',lbl+' · '+f2(y),{role:'tp'});
/* text-model targets: T1=a, T2=3a-a, T3=7a-a (ATR ratio 1:3:7 as in fig 12-8) */
const TPS=(e,a,dir,x)=>[TP(x,e+dir*a,'T1'),TP(x,e+dir*2*a,'T2'),TP(x,e+dir*6*a,'T3')];

/* ---------- registry ---------- */
const A={},ORDER=[];
function S(id,meta,build){A[id]=Object.assign({id,build},meta);ORDER.push(id)}

/* ---------- renderer ---------- */
const COL={accent:'var(--accent)',buy:'var(--buy)',sell:'var(--sell)',warn:'var(--warn)',muted:'var(--muted)',ink:'var(--ink)'};
const W=720,H=330,PL=10,PR=122,PT=18,PB=24;
function lbl(x,y,t,c,anchor,size){if(!t)return'';anchor=anchor||'end';const a2=anchor==='start'?'end':anchor==='end'?'start':'middle';
  return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" direction="rtl" text-anchor="${a2}" font-size="${size||12}" fill="${c}" stroke="var(--paper)" stroke-width="3.5" paint-order="stroke" font-weight="700">${t}</text>`}
function draw(st){
  const {K,steps}=st.d,n=K.length,cw=(W-PL-PR)/n,X=i=>PL+cw*(i+.5);
  let lo=Infinity,hi=-Infinity;K.forEach(k=>{if(k){lo=Math.min(lo,k.l);hi=Math.max(hi,k.h)}});
  steps.forEach(s=>(s.add||[]).forEach(o=>['y','y1','y2'].forEach(k=>{if(o[k]!=null&&o.t!=='text'){lo=Math.min(lo,o[k]);hi=Math.max(hi,o[k])}})));
  const pad=(hi-lo)*0.07;lo-=pad;hi+=pad;const Y=p=>PT+(hi-p)/(hi-lo)*(H-PT-PB);
  const hidden=new Set();for(let s=0;s<=st.s;s++)if(st.reached(s)&&steps[s].del)steps[s].del.forEach(x=>hidden.add(x));
  let back='',lines='',gk=0;const right=[];
  for(let s=0;s<=st.s;s++){if(!st.reached(s))continue;const fr=s===st.s&&!st.thumb?' class="fresh"':'';
    (steps[s].add||[]).forEach(o=>{const gone=o.id&&hidden.has(o.id);const g=gone?' opacity=".22"':fr;const c=COL[o.c]||COL.accent;
      const x1=X(o.x1!=null?o.x1:-.5)-cw/2,x2=o.x2!=null?X(o.x2)+cw/2:W-PR;
      if(o.t==='zone')back+=`<g${g}><rect x="${x1}" y="${Y(o.y2)}" width="${Math.max(2,x2-x1)}" height="${Math.max(1,Y(o.y1)-Y(o.y2))}" fill="${c}" opacity=".15" stroke="${c}" stroke-opacity=".55"/>${o.lstart?lbl(x1+4,o.below?Y(o.y1)+15:Y(o.y1)-4,o.label,c,'start'):lbl(x2-4,Y(o.y2)-4,o.label,c)}</g>`;
      else if(o.t==='ghost'){let gs='';for(let a=o.from;a<=o.to;a+=o.n){const b=Math.min(o.to,a+o.n-1),op=K[a].o,cl=K[b].c,hh=maxH(K,a,b),ll=minL(K,a,b),up=cl>=op,cc=up?'var(--buy)':'var(--sell)';
          const xa=X(a)-cw/2+2,xb=X(b)+cw/2-2,xm=(xa+xb)/2;
          gs+=`<line x1="${xm}" x2="${xm}" y1="${Y(hh)}" y2="${Y(ll)}" stroke="${cc}" stroke-opacity=".45" stroke-width="2"/><rect x="${xa}" y="${Y(Math.max(op,cl))}" width="${xb-xa}" height="${Math.max(1,Math.abs(Y(op)-Y(cl)))}" fill="${cc}" opacity=".2" stroke="${cc}" stroke-opacity=".6"/>`}
        back+=`<g${g}>${gs}${lbl(X(o.from)-cw/2+4,PT+12+(gk++)*16,o.label,COL[o.c]||COL.muted,'start')}</g>`}
      else if(o.t==='hl'){const yy=Y(o.y);lines+=`<g${g}><line x1="${x1}" x2="${x2}" y1="${yy}" y2="${yy}" stroke="${c}" stroke-width="2" ${o.dash?'stroke-dasharray="6 4"':''}/>${o.x2!=null?lbl(x1+2,yy-5,o.label,c,'start'):''}</g>`;
        if(o.x2==null&&o.label)right.push({y:yy+4,t:o.label,c,g})}
      else if(o.t==='line')lines+=`<g${g}><line x1="${X(o.x1)}" x2="${X(o.x2)}" y1="${Y(o.y1)}" y2="${Y(o.y2)}" stroke="${c}" stroke-width="2.2" ${o.dash?'stroke-dasharray="6 4"':''}/>${o.lstart?lbl(X(o.x1),Y(o.y1)+(o.below?20:-10),o.label,c,'middle'):lbl(X(o.x2)+4,Y(o.y2)+(o.below?16:-6),o.label,c,'start')}</g>`;
      else if(o.t==='mark'){const yy=Y(o.y);lines+=`<g${g}><circle cx="${X(o.x)}" cy="${yy}" r="6.5" fill="none" stroke="${c}" stroke-width="2"/>${lbl(X(o.x),o.below?yy+22:yy-12,o.label||'',c,'middle')}</g>`}
      else if(o.t==='ruler'){const xx=X(o.x);lines+=`<g${g}><line x1="${xx}" x2="${xx}" y1="${Y(o.y1)}" y2="${Y(o.y2)}" stroke="${c}" stroke-width="2" marker-start="url(#ar)" marker-end="url(#ar)"/>${o.left?lbl(xx-6,(Y(o.y1)+Y(o.y2))/2+4,o.label,c,'end'):lbl(xx+6,(Y(o.y1)+Y(o.y2))/2+4,o.label,c,'start')}</g>`}
      else if(o.t==='vl')lines+=`<g${g}><line x1="${X(o.x)}" x2="${X(o.x)}" y1="${PT}" y2="${H-PB}" stroke="var(--muted)" stroke-dasharray="3 4"/>${lbl(X(o.x)-4,PT+12,o.label,'var(--muted)')}</g>`;
      else if(o.t==='text')lines+=`<g${g}>${lbl(X(o.x),Y(o.y),o.label,c,o.anchor||'middle',13)}</g>`})}
  const a=st.d.atr,ax=W-PR+16,ah=Y(lo)-Y(lo+a);
  const ruler=st.d.atr?`<line x1="${ax}" x2="${ax}" y1="${H-PB}" y2="${H-PB-ah}" stroke="var(--muted)" stroke-width="3"/>`:'';
  if(st.d.atr)right.push({y:H-PB-Math.min(ah,30)/2+4,t:st.d.atrLabel||'ATR',c:'var(--muted)',g:''});
  /* right-edge labels: push apart */
  right.sort((a,b)=>a.y-b.y);for(let i=1;i<right.length;i++)if(right[i].y-right[i-1].y<14)right[i].y=right[i-1].y+14;
  for(let i=right.length-2;i>=0;i--)if(right[i].y>H-6-(right.length-1-i)*14)right[i].y=Math.min(right[i].y,right[i+1].y-14);
  const rl=right.map(r=>`<g${r.g}>${lbl(W-4,r.y,r.t,r.c)}</g>`).join('');
  let cs='';const nok=steps[st.s].nok&&!st.thumb;for(let i=0;i<n&&!nok;i++){const k=K[i];const g=Math.min(1,st.b-i+1);if(g<=0)break;if(!k)continue;
    const up=k.c>=k.o,c=up?'var(--buy)':'var(--sell)',x=X(i),bw=Math.max(3,cw*.62),gr=Math.max(.15,g);
    const cc=k.o+(k.c-k.o)*gr,hh=Math.max(k.o,cc)+(k.h-Math.max(k.o,k.c))*gr,ll=Math.min(k.o,cc)-(Math.min(k.o,k.c)-k.l)*gr;
    cs+=`<line x1="${x}" x2="${x}" y1="${Y(hh)}" y2="${Y(ll)}" stroke="${c}" stroke-width="1.3"/><rect x="${x-bw/2}" y="${Y(Math.max(k.o,cc))}" width="${bw}" height="${Math.max(1.2,Math.abs(Y(k.o)-Y(cc)))}" fill="${c}"/>`}
  return `<svg viewBox="0 0 ${W} ${H}" class="animsvg" role="img"><defs><marker id="ar" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--muted)"/></marker></defs>
   <line x1="${W-PR}" x2="${W-PR}" y1="${PT}" y2="${H-PB}" stroke="var(--line)"/>${back}${cs}${lines}${ruler}${rl}</svg>`}

function state(d){return{d,s:0,b:0,play:false,spd:1,wait:0,reached(s){return this.b>=this.d.steps[s].bar-1e-6}}}
function thumb(id){const def=A[id];const d=def.variants?def.build(def.variants[0][0]):def.build();const st=state(d);st.s=d.steps.length-1;st.b=d.steps[st.s].bar;st.thumb=1;return draw(st)}

function mount(el){
  const def=A[el.dataset.anim];if(!def){el.innerHTML='<p class="cap">انیمیشن پیدا نشد: '+el.dataset.anim+'</p>';return}
  const vars=def.variants;let vk=vars?vars[0][0]:null;
  el.innerHTML=`<div class="ah"><b>${def.title}</b>${def.page?`<span class="pg">ص ${FA(String(def.page).replace(/(\d+)-(\d+)/g,'$1 تا $2').replace(/, /g,'، '))}</span>`:''}${vars?`<span class="tabs">${vars.map(v=>`<button data-v="${v[0]}">${v[1]}</button>`).join('')}</span>`:''}</div>
   <div class="stage"></div><p class="cap"></p>
   <div class="ctl"><button data-a="play">▶ پخش</button><button data-a="prev">قدم قبل</button><button data-a="next">قدم بعد</button><button data-a="reset">از اول</button>
   <select data-a="speed" aria-label="سرعت"><option value=".5">سرعت ۰٫۵</option><option value="1" selected>سرعت ۱</option><option value="2">سرعت ۲</option></select><span class="dots"></span></div>`;
  const stage=el.querySelector('.stage'),cap=el.querySelector('.cap'),dots=el.querySelector('.dots'),pb=el.querySelector('[data-a=play]'),ctl=el.querySelector('.ctl');
  let st;
  function load(){st=state(vars?def.build(vk):def.build());st.spd=+el.querySelector('[data-a=speed]').value;
    const one=st.d.steps.length===1;ctl.style.display=one?'none':'';if(one){st.b=st.d.steps[0].bar}
    dots.innerHTML=st.d.steps.map((_,i)=>`<i data-i="${i}" title="قدم ${FA(i+1)}"></i>`).join('');
    el.querySelectorAll('.tabs button').forEach(b=>b.classList.toggle('on',b.dataset.v===vk));paint()}
  function paint(){stage.innerHTML=draw(st);const s=st.d.steps[st.s];
    cap.innerHTML=(st.d.steps.length>1?`<span class="sn">${FA(st.s+1)}/${FA(st.d.steps.length)}</span>`:'')+(st.reached(st.s)?s.cap:'…');
    dots.querySelectorAll('i').forEach((d,i)=>d.classList.toggle('on',i<=st.s));pb.textContent=st.play?'❚❚ توقف':'▶ پخش'}
  let last=0;function tick(t){if(!st.play){last=0;return}const dt=last?Math.min(.1,(t-last)/1000):0;last=t;const tgt=st.d.steps[st.s].bar;let ch=false;
    if(st.b<tgt){st.b=Math.min(tgt,st.b+dt*5*st.spd);ch=true}
    else{st.wait+=dt*st.spd;if(st.wait>2.6){st.wait=0;ch=true;if(st.s<st.d.steps.length-1)st.s++;else st.play=false}}
    if(ch)paint();if(st.play)requestAnimationFrame(tick);else last=0}
  const go=()=>{if(st.d.steps.length>1&&!st.play){st.play=true;requestAnimationFrame(tick)}};
  el.addEventListener('click',e=>{const b=e.target.closest('button,i');if(!b||!el.contains(b))return;
    if(b.dataset.v){vk=b.dataset.v;load();go();return}
    if(b.dataset.i!=null){st.play=false;st.s=+b.dataset.i;st.b=st.d.steps[st.s].bar;st.wait=0;paint();return}
    const a=b.dataset.a;
    if(a==='play'){if(st.play)st.play=false;else{if(st.s===st.d.steps.length-1&&st.reached(st.s)){st.s=0;st.b=0}go()}paint()}
    if(a==='next'){st.play=false;st.s=Math.min(st.d.steps.length-1,st.s+(st.reached(st.s)?1:0));st.b=st.d.steps[st.s].bar;st.wait=0;paint()}
    if(a==='prev'){st.play=false;st.s=Math.max(0,st.s-1);st.b=st.d.steps[st.s].bar;st.wait=0;paint()}
    if(a==='reset'){st.play=false;load()}});
  el.querySelector('[data-a=speed]').onchange=e=>st.spd=+e.target.value;
  el._play=()=>{load();go()};
  load();
  if(typeof IntersectionObserver!=='undefined')new IntersectionObserver((es,o)=>es.forEach(en=>{if(en.isIntersecting){o.disconnect();go()}}),{threshold:.55}).observe(el);
}
return{A,ORDER,S,walk,mk,fix,cnd,tline,firstBreak,maxH,minL,Z,HL,LN,MK,RU,VL,GH,TX,ENT,STP,TP,TPS,FA,f2,draw,thumb,mount,state}
})();
if(typeof module!=='undefined')module.exports=TREX;
