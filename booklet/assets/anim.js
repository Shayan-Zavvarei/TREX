/* T-REX setup animations.
   Each animation is built from synthetic candles (ATR-scaled) and a list of steps.
   A step reveals candles up to `bar`, shows its caption and adds overlays.
   Overlay types: zone, hl (horizontal line), line, mark, ruler, vl (vertical line).
   Overlays may carry an `id`; a later step can hide them with del:[ids]. */
(function(){
const FA=d=>String(d).replace(/\d/g,c=>'۰۱۲۳۴۵۶۷۸۹'[c]).replace('.','٫').replace('-','−');
const f2=(x,d=2)=>FA((+x).toFixed(d));

/* ---------- candle helpers ---------- */
function mk(start,closes,over){over=over||{};let prev=start;
  return closes.map((c,i)=>{const o=prev;prev=c;const b=Math.abs(c-o),w=0.06+0.1*b+0.03*((i*7)%3);
    const k={o,c,h:Math.max(o,c)+w*0.8,l:Math.min(o,c)-w};if(over[i])Object.assign(k,over[i]);return k})}
function tline(K,i1,i2,key){const y1=K[i1][key],y2=K[i2][key],m=(y2-y1)/(i2-i1);return{i1,i2,y1,y2,m,at:i=>y1+m*(i-i1)}}
function firstBreak(K,from,test){for(let i=from;i<K.length;i++)if(test(K[i],i))return i;return K.length-1}
const maxH=(K,a,b)=>Math.max(...K.slice(a,b+1).map(k=>k.h));
const minL=(K,a,b)=>Math.min(...K.slice(a,b+1).map(k=>k.l));
function targets(e,a,dir,x){ // T1=a, T2=3a-a, T3=7a-a (panel model, fig 12-8)
  const s=dir; return [
   {t:'hl',x1:x,y:e+s*a,c:'buy',label:'T1 · '+f2(e+s*a)},
   {t:'hl',x1:x,y:e+s*2*a,c:'buy',label:'T2 · '+f2(e+s*2*a)},
   {t:'hl',x1:x,y:e+s*6*a,c:'buy',label:'T3 · '+f2(e+s*6*a)}]}

/* ---------- definitions ---------- */
const A={};

A.pivot={title:'تشکیل پیوت با قاعده‌ی ATR',build(){
  const K=mk(2.0,[2.1,2.0,2.3,2.2,2.5,3.4,4.3,5.1,3.8,3.5,3.7,3.4,3.1,2.9],{7:{h:5.6}});
  const leg=K[7].h-K[4].l,ret=K[7].h-K[8].l,zt=K[7].h,zb=Math.max(K[7].o,K[7].c);
  return{K,atr:1,steps:[
   {bar:4,cap:'بازار ساید است. درجا زدن سه کندل یا بیشتر «بیس» است، نه پیوت.',add:[{t:'zone',x1:-.4,x2:4.4,y1:minL(K,0,4),y2:maxH(K,0,4),c:'muted',label:'بیس'}]},
   {bar:7,cap:`سه کندل هم‌جهت با حرکت ${f2(leg,1)} ATR. بیشتر از ۲۴۰٪ است، پس شرط رفت برقرار است.`,add:[{t:'ruler',x:4.5,y1:K[4].l,y2:K[7].h,c:'accent',label:`رفت ${f2(leg,1)} ATR`,left:1}]},
   {bar:8,cap:`کندل بعد ${f2(ret,1)} ATR برگشت و مستر کندل قبل را پوشاند؛ برگشت دست‌کم یک ATR در حداکثر دو کندل. پیوت تأیید شد.`,add:[{t:'ruler',x:8.6,y1:K[8].l,y2:K[7].h,c:'sell',label:'برگشت'},{t:'mark',x:7,y:K[7].h,c:'sell',label:'پیوت'}]},
   {bar:9,cap:'ناحیه‌ی پیوت از انتهای شدو تا بدنه‌ی همان کندل است و پهنایش حدود نصف ATR.',add:[{t:'zone',x1:6.6,y1:zb,y2:zt,c:'sell',label:'ناحیه‌ی پیوت'}]},
   {bar:13,cap:'نیمه‌ی بیرونی ناحیه برای استاپ و نیمه‌ی داخلی برای ورود استفاده می‌شود.',add:[{t:'hl',x1:6.6,y:(zt+zb)/2,c:'warn',dash:1,label:'مرز ورود و استاپ'}]}]}}};

A.ftc={title:'به‌دست آوردن سطح FTC',build(){
  const K=mk(2.0,[2.3,2.9,3.6,4.3,5.0,3.7,3.3,2.9,3.2,3.7,4.2,3.8,3.2,2.7,2.3],{4:{h:5.25}});
  const ftc=(K[4].h+K[5].l)/2;K[10].h=Math.max(K[10].h,ftc+0.03);K[10].c=Math.min(K[10].c,ftc-0.12);K[11].o=K[10].c;
  return{K,atr:1,steps:[
   {bar:4,cap:'قیمت قله ساخته است.',add:[{t:'mark',x:4,y:K[4].h,c:'sell',label:'قله'}]},
   {bar:5,cap:'کندل پوشش‌دهنده کندل قبل را می‌پوشاند و پیوت را می‌سازد.',add:[{t:'mark',x:5,y:K[5].l,c:'accent',label:'کندل پوشش‌دهنده',below:1}]},
   {bar:5,cap:'از قله تا انتهای کندل پوشش‌دهنده یک باکس می‌کشیم.',add:[{t:'zone',x1:3.6,x2:5.4,y1:K[5].l,y2:K[4].h,c:'accent',label:'باکس'}]},
   {bar:5,cap:'میانه‌ی باکس، سطح FTC است.',add:[{t:'hl',x1:3.6,y:ftc,c:'buy',label:'FTC · '+f2(ftc)}]},
   {bar:10,cap:'قیمت برمی‌گردد. در سبک تریگر بالای قله دنبال فروش نیستیم؛ در گره پایین‌تر یعنی FTC منتظر فروش می‌مانیم.',add:[{t:'mark',x:10,y:K[10].h,c:'buy',label:'RTP'}]},
   {bar:14,cap:'واکنش به FTC. ورود دقیق با شکست تریگرلاین در تایم تریگر است (ستاپ ۵).',add:[]}]}}};

A.rtp={title:'ستاپ ۵: ریترن تو پیوت (FTC + تریگرلاین)',build(){
  const K=mk(1.8,[2.0,2.4,2.9,3.4,3.9,4.5,5.1,5.8,6.0,4.9,4.5,4.2,4.0,4.4,4.25,4.7,4.95,4.75,5.05,5.3,5.0,4.6,4.3,4.0,3.6,3.2,2.8,2.4,2.1],{8:{h:6.25}});
  const ftc=(K[8].h+K[9].l)/2;K[19].h=Math.max(K[19].h,ftc+0.03);
  const L=tline(K,14,17,'l'),brk=firstBreak(K,18,(k,i)=>k.c<L.at(i));
  const e=K[brk].c,sl=maxH(K,18,brk),a=0.45;
  return{K,atr:a,atrLabel:'ATR تریگر',steps:[
   {bar:7,cap:'قیمت به ناحیه‌ی مقاومت تایم ساختار نزدیک می‌شود.',add:[{t:'zone',x1:-.4,y1:5.95,y2:6.35,c:'muted',label:'مقاومت تایم ساختار'}]},
   {bar:9,cap:'در سطح، پیوت ریورسال ساخته شد: کندل بزرگ نزولی کندل قبل را پوشاند.',add:[{t:'mark',x:8,y:K[8].h,c:'sell',label:'پیوت'}]},
   {bar:9,cap:'سطح FTC را از میانه‌ی قله تا انتهای کندل پوشش‌دهنده به دست می‌آوریم.',add:[{t:'hl',x1:7.6,x2:18.6,y:ftc,c:'accent',label:'FTC · '+f2(ftc)}]},
   {bar:12,cap:'ورود زودهنگام ممنوع. منتظر برگشت قیمت به FTC می‌مانیم.',add:[]},
   {bar:17,cap:'در مسیر برگشت، تریگرلاین را از دو لوی آخر رسم می‌کنیم.',add:[{t:'line',x1:14,y1:L.y1,x2:21,y2:L.at(21),c:'accent',label:'تریگرلاین'},{t:'mark',x:14,y:K[14].l,c:'accent',below:1},{t:'mark',x:17,y:K[17].l,c:'accent',below:1}]},
   {bar:19,cap:'قیمت به FTC رسید (RTP).',add:[{t:'mark',x:19,y:K[19].h,c:'sell',label:'RTP'}]},
   {bar:brk,cap:'کندل زیر تریگرلاین بسته شد: ورود فروش.',add:[{t:'hl',x1:brk-.4,y:e,c:'ink',label:'ورود · '+f2(e)}]},
   {bar:brk,cap:`استاپ بالای پیوت مینور تایم تریگر (فاصله ${f2((sl-e)/a,1)} برابر ATR تریگر).`,add:[{t:'hl',x1:brk-.4,y:sl,c:'sell',label:'استاپ · '+f2(sl)}]},
   {bar:brk,cap:'تارگت‌ها طبق متن جزوه: T1 = ATR تریگر، T2 = ATR پترن منهای ATR تریگر، T3 = ATR ساختار منهای ATR تریگر. این‌جا مثل شکل ۸-۱۲ نسبت ATRها ۱ به ۳ به ۷ گرفته شده (۱۳، ۳۹ و ۹۱). مدل دقیق هنوز باید تأیید شود.',add:targets(e,a,-1,brk-.4)},
   {bar:K.length-1,cap:'بازار مطابق گام‌های حرکتی به تارگت‌ها رسید.',add:[]}]}}};

A.s1={title:'ستاپ ۱: ماهیت سطح',build(){
  const K=mk(1.8,[2.0,2.5,2.3,2.9,3.5,3.3,3.9,4.5,4.3,4.9,5.4,5.7,5.5,5.1,4.6,4.2,3.8,3.4,3.0,2.6,2.2,1.9]);
  const L=tline(K,5,8,'l'),brk=firstBreak(K,9,(k,i)=>k.c<L.at(i)),e=K[brk].c,sl=maxH(K,9,brk),a=0.5;
  return{K,atr:a,atrLabel:'ATR تریگر',steps:[
   {bar:3,cap:'یک پیوت قدیمی از تایم ساختار داریم. ماهیت مقاومت، برگشتی است.',add:[{t:'zone',x1:-.4,y1:5.3,y2:5.9,c:'sell',label:'پیوت قدیمی تایم ساختار'}]},
   {bar:10,cap:'قیمت به ناحیه رسید. منتظر پیوت در تایم ساختار نمی‌مانیم؛ مستقیم به تایم تریگر می‌رویم.',add:[]},
   {bar:Math.min(brk-1,12),cap:'تریگرلاین را از دو لوی آخر حرکت صعودی رسم می‌کنیم.',add:[{t:'line',x1:5,y1:L.y1,x2:brk+1,y2:L.at(brk+1),c:'accent',label:'تریگرلاین'}]},
   {bar:brk,cap:'بسته شدن زیر تریگرلاین: ورود فروش.',add:[{t:'hl',x1:brk-.4,y:e,c:'ink',label:'ورود · '+f2(e)}]},
   {bar:brk,cap:'استاپ پشت بالاترین نفوذ در ناحیه؛ حداکثر حدود ATR تایم تریگر (برداشت).',add:[{t:'hl',x1:brk-.4,y:sl,c:'sell',label:'استاپ · '+f2(sl)}]},
   {bar:brk,cap:'تارگت‌ها (برداشت): همان تارگت‌های ستاپ ۵. جزوه برای این ستاپ تارگت جداگانه نداده است.',add:targets(e,a,-1,brk-.4)},
   {bar:K.length-1,cap:'قیمت از سطح برگشت.',add:[]}]}}};

function dtBuild(kind){
  const v={classic:[5.85,6.0,5.5,5.1,4.8,4.5],div:[6.1,6.45,5.7,5.3,5.0,4.6],t123:[5.5,5.65,5.2,4.95,4.7,4.4]}[kind];
  const K=mk(2.6,[3.0,3.6,4.2,4.8,5.4,5.85,5.4,5.0,4.75,5.1,4.95,5.4,v[0],v[2],v[3],v[4],v[5],4.1,3.7,3.3,3.0,2.7,2.4,2.1],{5:{h:6.0},8:{l:4.6},12:{h:v[1]}});
  const neck=4.6,a=0.4;let brk,cap,extra=[];
  if(kind==='classic'){brk=firstBreak(K,13,k=>k.c<neck);cap='دابل تاپ کلاسیک: قله‌ی دوم هم‌سطح قله‌ی اول. تریگر ورود: شکست نک‌لاین.'}
  else if(kind==='div'){brk=firstBreak(K,13,k=>k.c<K[12].l);cap='دابل تاپ دایورجنسی: قله‌ی دوم بالاتر ولی در قلمرو ATR. تریگر: بسته شدن زیر لوی کندل نقض (خط‌چین زرد).';
    extra=[{t:'hl',x1:11.6,x2:brk+.6,y:K[12].l,c:'warn',dash:1,label:''}]}
  else{const L=tline(K,8,10,'l');brk=firstBreak(K,13,(k,i)=>k.c<L.at(i));cap='دابل تاپ ۱۲۳: قله‌ی دوم پایین‌تر. تنها تریگر: شکست تریگرلاین مورب.';
    extra=[{t:'line',x1:8,y1:L.y1,x2:brk+1,y2:L.at(brk+1),c:'accent',label:'تریگرلاین مورب'}]}
  const e=K[brk].c,sl=K[12].h;
  return{K,atr:a,atrLabel:'ATR تریگر',steps:[
   {bar:5,cap:'قله‌ی اول (پیوت) ساخته شد.',add:[{t:'mark',x:5,y:K[5].h,c:'sell',label:'قله‌ی ۱'}]},
   {bar:6,cap:'هر پیوت قلمرویی به اندازه‌ی ATR خودش دارد. تا قیمت بالای این قلمرو نرفته، هنوز دابل تاپ است.',add:[{t:'zone',x1:4.6,y1:6.0,y2:7.0,c:'warn',label:'قلمرو ATR قله‌ی اول'}]},
   {bar:8,cap:'دره‌ی میانی، نک‌لاین را می‌دهد.',add:[{t:'hl',x1:7.6,x2:16.4,y:neck,c:'muted',dash:1,label:'نک‌لاین'}]},
   {bar:12,cap,add:[{t:'mark',x:12,y:K[12].h,c:'sell',label:'قله‌ی ۲'},...extra]},
   {bar:brk,cap:'تریگر فعال شد: ورود فروش با استاپ بالای قله‌ی دوم.',add:[{t:'hl',x1:brk-.4,y:e,c:'ink',label:'ورود · '+f2(e)},{t:'hl',x1:brk-.4,y:sl,c:'sell',label:'استاپ · '+f2(sl)}]},
   {bar:brk,cap:'تارگت‌ها (برداشت): همان تارگت‌های ستاپ ۵.',add:targets(e,a,-1,brk-.4)},
   {bar:K.length-1,cap:'پایان الگو.',add:[]}]}}
A.dt={title:'ستاپ ۲: انواع دابل تاپ',variants:[['classic','کلاسیک'],['div','دایورجنسی'],['t123','۱۲۳']],build:dtBuild};

function brBuild(kind){
  const d={ftr:0.35,etr:0.85,ctr:1.85,otr:2.9}[kind],at=0.3,ap=0.9,as=2.0,top=6.05,NL=top-d;
  const pre=[3.5,4.2,4.75,4.4,4.0,4.5,4.85,4.5,4.55,4.7,4.65,4.8,4.75,4.9];
  let closes=[...pre,5.85,6.0,top-d*0.45,top-d*0.9,top-d*0.55,top-d*0.75];
  const e=NL+at;let touch=-1;
  if(kind!=='otr'){const r0=closes[closes.length-1];const up=[r0+0.6,r0+1.2,r0+1.8];closes.push(...up);
    const pk=up[2];for(let j=1;j<=4;j++)closes.push(pk-(pk-(e+0.08))*j/4);touch=closes.length-1;
    for(let j=1;j<=5;j++)closes.push(e+0.35*j+0.05)}
  else closes.push(3.1,2.9,3.2,2.8,2.5);
  const K=mk(3.0,closes,{2:{h:5.0},6:{h:5.0},14:{o:4.9,h:5.9,l:4.86,c:5.85},15:{h:6.05}});
  for(let i=16;i<=19;i++)K[i].l=Math.max(K[i].l,NL+0.02);K[17].l=NL;if(K[16].h>top)K[16].h=top-0.02;
  if(touch>0){K[touch].l=e-0.02}
  const name={ftr:'FTR',etr:'ETR',ctr:'CTR',otr:'OTR / CBO'}[kind];
  const rule={ftr:`عمق ${f2(d)} ≤ ATR تریگر (${f2(at)}) ← FTR: ورود در ابتدای ناحیه.`,etr:`عمق ${f2(d)} ≤ ATR پترن (${f2(ap)}) ← ETR: ورود در ۵۰٪ دوم ناحیه.`,
    ctr:`عمق ${f2(d)} ≤ ATR ساختار (${f2(as)}) ← CTR: ورود در یک‌چهارم انتهایی.`,otr:`عمق ${f2(d)} > ATR ساختار (${f2(as)}) ← OTR: ماموریت شکست تمام شده؛ ترید نداریم.`}[kind];
  const steps=[
   {bar:7,cap:'مقاومت تایم ساختار، با چند برخورد.',add:[{t:'hl',x1:-.4,x2:13.4,y:5.0,c:'muted',label:'مقاومت'}]},
   {bar:13,cap:'قبل از شکست، فشردگی (CP) داریم؛ آرایش مطلوب برای شکست.',add:[{t:'zone',x1:7.6,x2:13.4,y1:minL(K,8,13),y2:maxH(K,8,13),c:'muted',label:'CP'}]},
   {bar:14,cap:'کندل شکست: فول‌بادی، بزرگ‌تر از ATR، بالای سطح بسته شد و شدوی بالایش ناچیز است.',add:[{t:'mark',x:14,y:K[14].h,c:'buy',label:'کندل شکست'}]},
   {bar:15,cap:'های کندل شکست (خط‌چین سبز) شکسته شد: پکیج شکست کامل است.',add:[{t:'hl',x1:13.6,x2:16,y:K[14].h,c:'buy',dash:1,label:''}]},
   {bar:19,cap:rule,add:[{t:'zone',x1:15.6,x2:19.4,y1:NL,y2:top,c:kind==='otr'?'sell':'accent',label:name},{t:'ruler',x:19.8,y1:NL,y2:top,c:'warn',label:'عمق '+f2(d)}]}];
  if(kind==='otr')steps.push({bar:K.length-1,cap:'برگشت بیش از توان ساختار: به جای ادامه‌ی صعود، بازار برمی‌گردد.',add:[]});
  else{const sl=NL-0.1;steps.push(
   {bar:22,cap:'حرکت با مومنتوم بعد از گره: گره معتبر شد. در اولین برگشت (FTB) معامله می‌کنیم.',add:[]},
   {bar:touch,cap:'ورود: انتهای گره به‌علاوه‌ی ATR تریگر. این همان «ابتدا / نیمه‌ی دوم / یک‌چهارم انتهایی» ناحیه است.',add:[{t:'hl',x1:15.6,y:e,c:'ink',label:'ورود · '+f2(e)}]},
   {bar:touch,cap:'استاپ پشت انتهای گره و تارگت‌ها مثل ستاپ ۵؛ هر دو برداشت‌اند. جزوه تارگت اول را سطح هم‌تایم پیش رو می‌داند.',add:[{t:'hl',x1:15.6,y:sl,c:'sell',label:'استاپ · '+f2(sl)},...targets(e,at,1,touch-.4)]},
   {bar:K.length-1,cap:'واکنش به گره.',add:[]})}
  return{K,atr:at,atrLabel:'ATR تریگر',steps}}
A.breakout={title:'ستاپ ۳: پکیج شکست و گره‌های FTR / ETR / CTR',variants:[['ftr','FTR'],['etr','ETR'],['ctr','CTR'],['otr','OTR']],build:brBuild};

function gapBuild(kind){
  if(kind==='gap'){
    const base=mk(4.0,[3.8,3.6,3.7,3.4],{});const pre=[3.8,3.6,3.7,3.4];
    let K=mk(4.0,[...pre,5.0,4.85,5.2,5.6,6.0],{4:{o:3.4,h:5.08,l:3.36,c:5.0}});
    const zl=K[3].h,zh=K[5].l,mid=(zl+zh)/2;const pk=6.0,r=13;const cl=[...pre,5.0,4.85,5.2,5.6,6.0];
    for(let j=1;j<=4;j++)cl.push(pk-(pk-(mid+0.15))*j/5);cl.push(mid+0.12,mid+0.6,5.1,5.6,6.0);
    K=mk(4.0,cl,{4:{o:3.4,h:5.08,l:3.36,c:5.0}});K[r].l=mid-0.02;
    return{K,atr:1,steps:[
     {bar:3,cap:'روند نزولی کوتاه؛ آخرین کندل رنگ مخالف قبل از حرکت.',add:[{t:'mark',x:3,y:K[3].h,c:'sell',label:'رنگ مخالف قبل'}]},
     {bar:4,cap:'لانگ‌بار با بدنه‌ی بیش از ۸۰٪ و طول بیش از ATR: کاندید هیدن گپ.',add:[{t:'mark',x:4,y:K[4].h,c:'buy',label:'لانگ‌بار'}]},
     {bar:5,cap:'کندل رنگ مخالف بعدی. فاصله‌ی این دو کندل، ناحیه‌ی هیدن گپ است.',add:[{t:'zone',id:'z',x1:2.6,y1:zl,y2:zh,c:'accent',label:'هیدن گپ'}]},
     {bar:5,cap:'تریگر لول، سطح ۵۰٪ هیدن گپ است: محل جمع‌آوری سفارش‌ها.',add:[{t:'hl',id:'m',x1:2.6,y:mid,c:'buy',label:'۵۰٪ · '+f2(mid)}]},
     {bar:r,cap:'اولین برگشت به سطح ۵۰٪: محل ورود (تأیید در تایم تریگر).',add:[{t:'mark',x:r,y:K[r].l,c:'buy',label:'ورود',below:1}]},
     {bar:K.length-1,cap:'هیدن گپ یک‌بارمصرف است؛ بعد از این لمس دیگر اعتبار ندارد.',del:['z','m'],add:[]}]}}
  const K=mk(5.0,[4.7,4.4,4.1,4.25,4.6,5.0,5.4,5.1,4.7,4.3,3.9,4.0,4.5,5.0],{3:{o:4.1,c:4.25,h:4.32,l:2.9}});
  const mid=(K[3].l+Math.min(K[3].o,K[3].c))/2;K[10].l=mid-0.02;K[10].c=Math.max(K[10].c,mid+0.25);K[11].o=K[10].c;
  return{K,atr:1,steps:[
   {bar:3,cap:'کندل با لانگ‌شدوی پایینی (پین‌بار). لانگ‌شدوها پیوت تبصره‌ای‌اند.',add:[{t:'mark',x:3,y:K[3].l,c:'buy',label:'لانگ‌شدو',below:1}]},
   {bar:4,cap:'طول شدو با ATR کدام تایم جور است؟ همان تایم، تایم این سطح است.',add:[{t:'ruler',x:3.6,y1:K[3].l,y2:Math.min(K[3].o,K[3].c),c:'accent',label:'شدو'}]},
   {bar:4,cap:'سطح ۵۰٪ شدو (هیدن شدو) محل خوبی برای ترید در آینده است.',add:[{t:'hl',id:'m',x1:2.6,y:mid,c:'buy',label:'۵۰٪ شدو · '+f2(mid)}]},
   {bar:10,cap:'قیمت برگشت و سطح ۵۰٪ را لمس کرد.',add:[{t:'mark',x:10,y:K[10].l,c:'buy',label:'واکنش',below:1}]},
   {bar:K.length-1,cap:'واکنش به سطح؛ این سطح هم یک‌بارمصرف است.',del:['m'],add:[]}]}}
A.gap={title:'ستاپ ۶: هیدن گپ و ۵۰٪ لانگ‌شدو',variants:[['gap','هیدن گپ'],['shadow','۵۰٪ لانگ‌شدو']],build:gapBuild};

A.tb={title:'ستاپ ۱۰: کندل نقض سطح (2B) و اینساید بار',build(){
  const K=mk(3.2,[3.6,4.2,4.8,4.3,3.9,4.2,4.6,4.75,4.85,4.3,4.0,3.7,3.4,3.2,3.0],
    {2:{h:5.0},7:{o:4.6,h:5.35,l:4.55,c:4.75},8:{o:4.75,h:5.05,l:4.62,c:4.85}});
  const e=K[8].l,sl=K[7].h,il=K[8].h-K[8].l,ml=K[7].h-K[7].l;
  return{K,atr:0.4,atrLabel:'ATR تریگر',steps:[
   {bar:6,cap:'سطح مقاومت (های قبلی).',add:[{t:'hl',x1:1.6,y:5.0,c:'muted',label:'سطح'}]},
   {bar:7,cap:'کندل نقض: بالای سطح رفت (استاپ‌هانت) ولی دوباره زیر سطح بسته شد.',add:[{t:'mark',x:7,y:K[7].h,c:'sell',label:'کندل نقض (مادر)'}]},
   {bar:8,cap:'کندل بعدی اینساید است: کاملاً در دل کندل مادر.',add:[{t:'zone',x1:6.6,x2:8.4,y1:K[7].l,y2:K[7].h,c:'warn',label:''}]},
   {bar:9,cap:'فروش با شکست لوی اینساید (Sell below)، استاپ بالای شدوی کندل نقض.',add:[{t:'hl',x1:7.6,y:e,c:'ink',label:'ورود · '+f2(e)},{t:'hl',x1:6.6,y:sl,c:'sell',label:'استاپ · '+f2(sl)}]},
   {bar:9,cap:'تارگت ۱ = طول اینساید از ورود، تارگت ۲ = طول کندل مادر از ورود.',add:[{t:'hl',x1:7.6,y:e-il,c:'buy',label:'T1 · '+f2(e-il)},{t:'hl',x1:7.6,y:e-ml,c:'buy',label:'T2 · '+f2(e-ml)}]},
   {bar:K.length-1,cap:'رسیدن به تارگت‌ها.',add:[]}]}}};

A.daily={title:'ستاپ ۷: های و لوی کندل روزانه',build(){
  const d1=[5.3,5.7,6.0,5.8,5.4,5.0,4.6,4.2,4.0,4.3,4.6,4.9];
  let K=mk(5.0,d1);const H=maxH(K,0,11),Lw=minL(K,0,11);
  K=mk(5.0,[...d1,5.1,5.4,5.7,5.95,H-0.15,5.6,5.2,4.8,4.4,4.1,Lw+0.12,4.4]);K[16].h=H+0.25;K[22].l=Lw+0.03;
  const brk=firstBreak(K,17,k=>k.c<K[16].l),e=K[brk].c;
  return{K,atr:0.3,atrLabel:'ATR ۵ دقیقه',steps:[
   {bar:11,cap:'روز قبل تمام شد.',add:[{t:'vl',x:11.5,label:'شروع روز جدید'}]},
   {bar:11,cap:'های و لوی روز قبل، سطوح بکر یک‌ساعته‌اند. ترید روی آن‌ها در ۵ دقیقه انجام می‌شود.',add:[{t:'hl',x1:11.5,y:H,c:'sell',label:'های دیروز'},{t:'hl',x1:11.5,x2:23.4,y:Lw,c:'buy',label:'لوی دیروز'}]},
   {bar:16,cap:'استاپ‌هانت بالای های دیروز و بسته شدن دوباره زیر آن.',add:[{t:'mark',x:16,y:K[16].h,c:'sell',label:'نقض'}]},
   {bar:brk,cap:'ورود فروش با بسته شدن زیر کندل نقض؛ استاپ بالای شدو (برداشت برای تریگر ۵ دقیقه).',add:[{t:'hl',x1:brk-.4,y:e,c:'ink',label:'ورود · '+f2(e)},{t:'hl',x1:brk-.4,y:K[16].h,c:'sell',label:'استاپ'}]},
   {bar:K.length-1,cap:'تارگت منطقی: سطح مقابل، یعنی لوی روز قبل.',add:[]}]}}};

A.qm={title:'الگوی QM (کوازیمودو)',build(){
  const K=mk(2.5,[3.0,3.6,4.2,4.8,4.5,4.1,4.6,5.2,5.6,5.0,4.4,3.7,3.9,4.4,4.85,4.5,4.0,3.5,3.1,2.8,2.5],
    {3:{h:5.0},5:{l:3.9},8:{h:5.8},11:{l:3.55},14:{h:5.0}});
  const e=5.0,sl=K[8].h+0.05,a=0.4;
  return{K,atr:a,atrLabel:'ATR تریگر',steps:[
   {bar:3,cap:'H: سقف اول (شانه‌ی چپ).',add:[{t:'mark',x:3,y:K[3].h,c:'ink',label:'H'}]},
   {bar:5,cap:'L: کف بین دو سقف.',add:[{t:'mark',x:5,y:K[5].l,c:'ink',label:'L',below:1}]},
   {bar:8,cap:'HH: سقف بالاتر (سر).',add:[{t:'mark',x:8,y:K[8].h,c:'ink',label:'HH'}]},
   {bar:11,cap:'LL: قیمت L را شکست؛ یعنی رالی اول انگلف شد. لازمه‌ی QM همین انگلف است.',add:[{t:'mark',x:11,y:K[11].l,c:'sell',label:'LL',below:1},{t:'hl',x1:4.6,x2:11.6,y:K[5].l,c:'muted',dash:1,label:''}]},
   {bar:11,cap:'QML: سطح H (شانه‌ی چپ) محل ورود است.',add:[{t:'hl',x1:2.6,y:e,c:'accent',label:'QML'}]},
   {bar:14,cap:'برگشت به QML: ورود فروش، استاپ بالای HH.',add:[{t:'hl',x1:13.6,y:sl,c:'sell',label:'استاپ · '+f2(sl)},{t:'mark',x:14,y:K[14].h,c:'sell',label:'ورود'}]},
   {bar:K.length-1,cap:'حرکت نزولی بعد از QM.',add:[]}]}}};


function magBuild(kind){
  const base=[4.2,4.9,3.4,4.7,3.6,4.5,3.75,4.35,3.85,4.2,3.95];
  const tail=kind==='up'?[4.15,4.6,5.0,5.4,5.7,6.0,6.2]:[3.75,3.35,2.95,2.75,3.05,3.45,3.8];
  const K=mk(4.6,[...base,...tail]);
  const U=tline(K,1,5,'h'),D=tline(K,2,6,'l'),zt=3.0,zb=2.55,a=0.35;
  if(kind==='down'){K[14].l=2.62}
  const brk=kind==='up'?firstBreak(K,10,(k,i)=>k.c>U.at(i)):firstBreak(K,10,(k,i)=>k.c<D.at(i));
  const steps=[
   {bar:0,cap:'زیر قیمت، ناحیه‌ی مهمی از تایم بالاتر داریم.',add:[{t:'zone',x1:-.4,y1:zb,y2:zt,c:'buy',label:'سطح تایم بالاتر',lstart:1}]},
   {bar:8,cap:'نزدیک سطح، بازار حرکت‌های شارپ رفت و برگشتی می‌زند تا سفارش‌ها پر شوند و تریدرهای تایم پایین گول بخورند.',add:[]},
   {bar:10,cap:'دو تریگرلاین با دو دیدگاه: لاین بالا (فروش‌ها) و لاین مگنت پایین.',add:[{t:'line',x1:1,y1:U.y1,x2:brk+1,y2:U.at(brk+1),c:'sell',label:'لاین بالا',lstart:1},{t:'line',x1:2,y1:D.y1,x2:brk+1,y2:D.at(brk+1),c:'accent',label:'لاین مگنت',below:1,lstart:1}]}];
  if(kind==='up'){const e=K[brk].c,sl=minL(K,8,brk);steps.push(
   {bar:brk,cap:'لاین بالا شکست: قیمت صعود می‌کند. ورود خرید.',add:[{t:'hl',x1:brk-.4,y:e,c:'ink',label:'ورود · '+f2(e)},{t:'hl',x1:brk-.4,y:sl,c:'sell',label:'استاپ (برداشت)'}]},
   {bar:K.length-1,cap:'حرکت صعودی از روی سطح تایم بالاتر.',add:[]})}
  else steps.push(
   {bar:brk,cap:'لاین مگنت پایین شکست. چون زیرش سطح تایم بالاتر است، دنبال فروش نیستیم.',add:[{t:'mark',x:brk,y:K[brk].l,c:'accent',below:1,label:'شکست مگنت'}]},
   {bar:14,cap:'قیمت فقط در سطح نفوذ کرد.',add:[{t:'mark',x:14,y:K[14].l,c:'buy',below:1,label:'نفوذ'}]},
   {bar:K.length-1,cap:'و از سطح برگشت.',add:[]});
  return{K,atr:a,atrLabel:'ATR تریگر',steps}}
A.magnet={title:'ستاپ ۴: مگنت',variants:[['up','شکست لاین بالا'],['down','شکست لاین مگنت']],build:magBuild};

A.fractal={title:'ستاپ ۸: تیک فرکتال',build(){
  const K=mk(3.4,[3.8,4.3,4.75,4.4,4.1,4.35,4.6,4.7,4.65,4.2,3.9,3.6,3.3,3.0,2.8],
    {2:{h:5.0},7:{o:4.6,h:5.4,l:4.4,c:4.7},8:{o:4.7,h:5.2,l:4.5,c:4.65}});
  const e=K[8].l,sl=K[7].h+0.03,a=0.4;
  return{K,atr:a,atrLabel:'ATR تریگر',steps:[
   {bar:6,cap:'سطح مقاومت.',add:[{t:'hl',x1:1.6,y:5.0,c:'muted',label:'سطح'}]},
   {bar:7,cap:'کندل مستر: شدوی بالایش از سطح رد شد و استاپ‌ها را زد (استاپ‌هانت).',add:[{t:'mark',x:7,y:K[7].h,c:'sell',label:'مستر'}]},
   {bar:8,cap:'کندل اینساید: آن هم با شدو سطح را استاپ‌هانت کرد ولی در دل مستر ماند. شدوی هر دو کندل استاپ‌هانت شده؛ این تیک فرکتال است.',add:[{t:'mark',x:8,y:K[8].h,c:'sell',label:'اینساید'}]},
   {bar:8,cap:'خط سبز محل ورود و خط قرمز استاپ بالای شدو است. جای دقیق خط سبز در شکل جزوه زیر کندل‌هاست؛ این‌جا لوی اینساید گرفته شده (برداشت).',add:[{t:'hl',x1:6.6,y:e,c:'buy',label:'ورود · '+f2(e)},{t:'hl',x1:6.6,y:sl,c:'sell',label:'استاپ · '+f2(sl)}]},
   {bar:9,cap:'تارگت‌ها مطابق روش تارگت‌گذاری تریگر (همان مدل ستاپ ۵).',add:targets(e,a,-1,8.6)},
   {bar:K.length-1,cap:'حرکت نزولی بعد از تیک فرکتال.',add:[]}]}}};

A.flip={title:'ستاپ ۹: تریگر فلیپ لول',build(){
  const K=mk(5.0,[5.3,5.6,5.4,4.9,4.4,4.0,3.7,3.9,3.6,3.8,4.2,4.0,4.5,4.95,5.95,6.2,6.45,6.2,5.95,5.8,6.05,6.35,6.7,7.0],{1:{h:5.75}});
  const L=K[1].h;K[19].l=L+0.02;
  const e=K[20].c,sl=L-0.3,a=0.35;
  return{K,atr:a,atrLabel:'ATR تریگر',steps:[
   {bar:3,cap:'این سطح منشأ یک حرکت نزولی است. تا وقتی دیدگاه فروش در آن باقی است، شکسته نمی‌شود.',add:[{t:'hl',x1:.6,x2:13.4,y:L,c:'sell',label:'سطح منشأ حرکت'}]},
   {bar:13,cap:'قیمت دوباره به سطح برمی‌گردد.',add:[]},
   {bar:14,cap:'سطح با قدرت شکست. اگر چنین سطحی بشکند، دیدگاه قطعاً عوض شده است.',add:[{t:'mark',x:14,y:K[14].h,c:'buy',label:'شکست'}]},
   {bar:19,cap:'برگشت به همان سطح، این بار از بالا: سطح فلیپ شد (خط سبز).',add:[{t:'hl',x1:13.6,y:L,c:'buy',label:'فلیپ لول'}]},
   {bar:20,cap:'واکنش و ورود خرید در تایم تریگر؛ استاپ زیر سطح (برداشت).',add:[{t:'hl',x1:19.6,y:e,c:'ink',label:'ورود · '+f2(e)},{t:'hl',x1:19.6,y:sl,c:'sell',label:'استاپ (برداشت)'}]},
   {bar:K.length-1,cap:'ادامه‌ی حرکت در جهت شکست.',add:[]}]}}};

/* ---------- renderer ---------- */
const COL={accent:'var(--accent)',buy:'var(--buy)',sell:'var(--sell)',warn:'var(--warn)',muted:'var(--muted)',ink:'var(--ink)'};
const W=720,H=330,PL=10,PR=118,PT=16,PB=26;
function lbl(x,y,t,c,anchor='end'){if(!t)return'';const a2=anchor==='start'?'end':anchor==='end'?'start':'middle';return `<text x="${x}" y="${y}" direction="rtl" text-anchor="${a2}" font-size="12" fill="${c}" stroke="var(--paper)" stroke-width="3.5" paint-order="stroke" font-weight="700">${t}</text>`}
function draw(st){
  const {K,steps}=st.d,n=K.length,cw=(W-PL-PR)/n,X=i=>PL+cw*(i+.5);
  let lo=Math.min(...K.map(k=>k.l)),hi=Math.max(...K.map(k=>k.h));
  steps.forEach(s=>s.add.forEach(o=>['y','y1','y2'].forEach(k=>{if(o[k]!=null){lo=Math.min(lo,o[k]);hi=Math.max(hi,o[k])}})));
  const pad=(hi-lo)*0.06;lo-=pad;hi+=pad;const Y=p=>PT+(hi-p)/(hi-lo)*(H-PT-PB);
  let svg='';
  // overlays (below candles for zones)
  const hidden=new Set();for(let s=0;s<=st.s;s++)if(st.reached(s)&&steps[s].del)steps[s].del.forEach(x=>hidden.add(x));
  let zones='',lines='';
  for(let s=0;s<=st.s;s++){if(!st.reached(s))continue;const fr=s===st.s?' class="fresh"':'';
    steps[s].add.forEach(o=>{const gone=o.id&&hidden.has(o.id),fresh=gone?' opacity=".25"':fr;const c=COL[o.c]||COL.accent,x1=X(o.x1??-.5)-cw/2,x2=o.x2!=null?X(o.x2):W-PR;
      if(o.t==='zone')zones+=`<g${fresh}><rect x="${x1}" y="${Y(o.y2)}" width="${Math.max(2,x2-x1)}" height="${Math.max(1,Y(o.y1)-Y(o.y2))}" fill="${c}" opacity=".16" stroke="${c}" stroke-opacity=".5"/>${o.lstart?lbl(x1+4,Y(o.y1)-4,o.label,c,'start'):lbl(x2-4,Y(o.y2)-4,o.label,c)}</g>`;
      else if(o.t==='hl')lines+=`<g${fresh}><line x1="${x1}" x2="${x2}" y1="${Y(o.y)}" y2="${Y(o.y)}" stroke="${c}" stroke-width="2" ${o.dash?'stroke-dasharray="6 4"':''}/>${o.x2!=null?lbl(x1+2,Y(o.y)-5,o.label,c,'start'):lbl(W-4,Y(o.y)+4,o.label,c)}</g>`;
      else if(o.t==='line')lines+=`<g${fresh}><line x1="${X(o.x1)}" x2="${X(o.x2)}" y1="${Y(o.y1)}" y2="${Y(o.y2)}" stroke="${c}" stroke-width="2.2"/>${o.lstart?lbl(X(o.x1),Y(o.y1)+(o.below?20:-10),o.label,c,'middle'):lbl(X(o.x2)+4,Y(o.y2)+(o.below?16:-6),o.label,c,'start')}</g>`;
      else if(o.t==='mark'){const yy=Y(o.y)+(o.below?10:-10);lines+=`<g${fresh}><circle cx="${X(o.x)}" cy="${Y(o.y)}" r="6" fill="none" stroke="${c}" stroke-width="2"/>${lbl(X(o.x),yy+(o.below?10:-2),o.label||'',c,'middle')}</g>`}
      else if(o.t==='ruler'){const xx=X(o.x);lines+=`<g${fresh}><line x1="${xx}" x2="${xx}" y1="${Y(o.y1)}" y2="${Y(o.y2)}" stroke="${c}" stroke-width="2" marker-start="url(#ar)" marker-end="url(#ar)"/>${(o.left?lbl(xx-6,(Y(o.y1)+Y(o.y2))/2,o.label,c,'end'):lbl(xx+6,(Y(o.y1)+Y(o.y2))/2,o.label,c,'start'))}</g>`}
      else if(o.t==='vl')lines+=`<g${fresh}><line x1="${X(o.x)}" x2="${X(o.x)}" y1="${PT}" y2="${H-PB}" stroke="var(--muted)" stroke-dasharray="3 4"/>${lbl(X(o.x)-4,PT+12,o.label,'var(--muted)')}</g>`})}
  let cs='';for(let i=0;i<n;i++){const g=Math.min(1,st.b-i+1);if(g<=0)break;const k=K[i],up=k.c>=k.o,c=up?'var(--buy)':'var(--sell)',x=X(i),bw=Math.max(3,cw*.62);
    const grow=Math.max(.15,g),cc=k.o+(k.c-k.o)*grow,hh=Math.max(k.o,cc)+(k.h-Math.max(k.o,k.c))*grow,ll=Math.min(k.o,cc)-(Math.min(k.o,k.c)-k.l)*grow;
    cs+=`<line x1="${x}" x2="${x}" y1="${Y(hh)}" y2="${Y(ll)}" stroke="${c}"/><rect x="${x-bw/2}" y="${Y(Math.max(k.o,cc))}" width="${bw}" height="${Math.max(1,Math.abs(Y(k.o)-Y(cc)))}" fill="${c}"/>`}
  const a=st.d.atr,ax=W-PR+18;
  const ruler=`<line x1="${ax}" x2="${ax}" y1="${H-PB}" y2="${H-PB-(Y(lo)-Y(lo+a))}" stroke="var(--muted)" stroke-width="3"/>${lbl(ax+6,H-PB-4,st.d.atrLabel||'ATR','var(--muted)','start')}`;
  return `<svg viewBox="0 0 ${W} ${H}" class="animsvg"><defs><marker id="ar" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--muted)"/></marker></defs>
   <line x1="${W-PR}" x2="${W-PR}" y1="${PT}" y2="${H-PB}" stroke="var(--line)"/>${zones}${cs}${lines}${ruler}</svg>`}

function mount(el){
  const def=A[el.dataset.anim];if(!def){el.remove();return}
  const vars=def.variants;let vk=vars?vars[0][0]:null;
  el.innerHTML=`<div class="ah"><b>${def.title}</b>${vars?`<span class="tabs">${vars.map(v=>`<button data-v="${v[0]}">${v[1]}</button>`).join('')}</span>`:''}</div>
   <div class="stage"></div><p class="cap"></p>
   <div class="ctl"><button data-a="play">پخش</button><button data-a="prev">قدم قبل</button><button data-a="next">قدم بعد</button><button data-a="reset">از اول</button>
   <select data-a="speed"><option value=".5">سرعت ۰٫۵</option><option value="1" selected>سرعت ۱</option><option value="2">سرعت ۲</option></select><span class="dots"></span></div>`;
  const stage=el.querySelector('.stage'),cap=el.querySelector('.cap'),dots=el.querySelector('.dots'),pb=el.querySelector('[data-a=play]');
  const st={s:0,b:0,play:false,spd:1,wait:0,reached(s){return this.b>=this.d.steps[s].bar-1e-6}};
  function load(){st.d=vars?def.build(vk):def.build();st.s=0;st.b=0;st.wait=0;
    dots.innerHTML=st.d.steps.map((_,i)=>`<i data-i="${i}" title="قدم ${FA(i+1)}"></i>`).join('');
    el.querySelectorAll('.tabs button').forEach(b=>b.classList.toggle('on',b.dataset.v===vk));paint()}
  function paint(){stage.innerHTML=draw(st);const s=st.d.steps[st.s];cap.innerHTML=`<span class="sn">قدم ${FA(st.s+1)} از ${FA(st.d.steps.length)}</span>${st.reached(st.s)?s.cap:'…'}`;
    dots.querySelectorAll('i').forEach((d,i)=>d.classList.toggle('on',i<=st.s));pb.textContent=st.play?'توقف':'پخش'}
  let last=0;function tick(t){if(!st.play){last=0;return}const dt=last?(t-last)/1000:0;last=t;
    const tgt=st.d.steps[st.s].bar;
    let ch=false;
    if(st.b<tgt){st.b=Math.min(tgt,st.b+dt*5*st.spd);ch=true}
    else{st.wait+=dt*st.spd;if(st.wait>2.4){st.wait=0;ch=true;if(st.s<st.d.steps.length-1)st.s++;else{st.play=false}}}
    if(ch)paint();if(st.play)requestAnimationFrame(tick);else{last=0}}
  const go=()=>{if(!st.play){st.play=true;requestAnimationFrame(tick)}};
  el.addEventListener('click',e=>{const b=e.target.closest('button,i');if(!b)return;
    if(b.dataset.v){vk=b.dataset.v;st.play=false;load();go();return}
    if(b.dataset.i!=null){st.play=false;st.s=+b.dataset.i;st.b=st.d.steps[st.s].bar;paint();return}
    const a=b.dataset.a;
    if(a==='play'){if(st.play)st.play=false;else{if(st.s===st.d.steps.length-1&&st.reached(st.s)){st.s=0;st.b=0}go()}paint()}
    if(a==='next'){st.play=false;st.s=Math.min(st.d.steps.length-1,st.s+(st.reached(st.s)?1:0));st.b=st.d.steps[st.s].bar;st.wait=0;paint()}
    if(a==='prev'){st.play=false;st.s=Math.max(0,st.s-1);st.b=st.d.steps[st.s].bar;st.wait=0;paint()}
    if(a==='reset'){st.play=false;load()}});
  el.querySelector('[data-a=speed]').onchange=e=>st.spd=+e.target.value;
  load();
  new IntersectionObserver((es,o)=>es.forEach(en=>{if(en.isIntersecting){o.disconnect();go()}}),{threshold:.5}).observe(el);
}
document.querySelectorAll('.anim').forEach(mount);
window.TREX_ANIM=A;
})();
