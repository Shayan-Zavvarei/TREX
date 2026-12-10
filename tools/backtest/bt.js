// Offline port of TREX v0.2 (engine + setup 5) for gold 1H. Logic mirrors trex_v0.2_setup5.pine.
const fs=require('fs');
const FILE=process.env.BT_FILE||'gc_1h.csv';const TF=+(process.env.BT_TF||60);const rows=fs.readFileSync(__dirname+'/data/'+FILE,'utf8').trim().split('\n').slice(3).map(l=>l.split(','));
// columns: Datetime, Adj Close, Close, High, Low, Open, Volume
const K=rows.map(r=>({t:Date.parse(r[0].replace(' ','T')),c:+r[2],h:+r[3],l:+r[4],o:+r[5]})).filter(k=>k.h>0&&isFinite(k.c));
const H=3600e3;
const M=60e3;const up=m=>m<5?5:m<15?15:m<60?60:m<240?240:1440;const pM=up(TF),sM=up(pM);const keyP=k=>Math.floor((k.t+6*H)/(pM*M)), keyS=k=>Math.floor((k.t+6*H)/(sM*M));
function atrOf(B,len=14){let a=null;return B.map((b,i)=>{const pc=i?B[i-1].c:b.o;const tr=Math.max(b.h-b.l,Math.abs(b.h-pc),Math.abs(b.l-pc));a=a==null?tr:(a*(len-1)+tr)/len;return a})}
function agg(keyF){const out=[],map=[];let cur=null,ck=null;K.forEach((k,i)=>{const kk=keyF(k);if(kk!==ck){cur={o:k.o,h:k.h,l:k.l,c:k.c};out.push(cur);ck=kk}else{cur.h=Math.max(cur.h,k.h);cur.l=Math.min(cur.l,k.l);cur.c=k.c}map.push(out.length-1)});return{out,map}}
const AP=agg(keyP),AS=agg(keyS),aTs=atrOf(K),aPs=atrOf(AP.out),aSs=atrOf(AS.out);
module.exports=function run(P){
  P=Object.assign({lvA:'SP',maxTouch:3,armBars:10,v10:'both',e10:'below',n2b:5,nVio:5,dip:1,terr:0.15,e2:'tl',types2:null,qStrict:true,qTf:'T',qOk:false,qCtx:'any',qTol:0.5,qThird:true,qEntry:'shadow',qBuf:0.1,qExp:10,qExp0:20,qLH:true,setup:5,e3:'tl',expireNode:10,nodeMin:0.5,nodeBuf:0,momClose:true,brkRange:0.8,brkShadow:0.4,brkDist:1,brkShOpp:true,stop3:'node',maxLv:40,types:'all',lv3:'SP',miss:true,pkgClose:true,legAtr:2.4,legBars:3,retAtr:1,retBars:2,bigAtr:1.2,cover:true,slMax:1,expire:10,levels:'S',stop:'swing',buf:0,wide:'skip',inval:false,
    slopeMax:null,momCancel:null,tp:[1,0,0],away:true,onLevel:null,lvlLook:2000,nodeBreak:false,htf:false,noOpp:false,exit:'T1',minStop:0,entry:'tl',tpR:null,ftcBuf:0.1},P);
  const step=(z,b,i,idx,o,h,l,c,thr,lowAtr)=>{
    if(!thr)return null;
    if(z.dir===0){z.dir=c>=o?1:-1;z.ext=z.dir==1?b.h:b.l;z.extBar=i;z.extIdx=idx;z.extOpp=z.dir==1?l:h;z.extBody=z.dir==1?Math.max(o,c):Math.min(o,c);z.startPrice=z.dir==1?b.l:b.h;z.startIdx=idx;return null}
    const s=z.dir,far=s==1?b.h:b.l,back=s==1?b.l:b.h;
    if((far-z.ext)*s>=0){z.ext=far;z.extBar=i;z.extIdx=idx;z.coverIdx=null}
    if(idx===z.extIdx){z.extOpp=s==1?l:h;z.extBody=s==1?Math.max(o,c):Math.min(o,c)}
    if(z.coverIdx!=null&&idx===z.coverIdx){z.coverEnd=s==1?l:h}
    if(P.engOld){if(z.coverIdx==null&&idx>z.extIdx&&(z.extOpp-b.c)*s>0){z.coverIdx=idx;z.coverEnd=s==1?l:h}}
    else{ // cover on this timeframe's close; long-bar pivot candle → its middle is enough (p.5, p.80); withdrawn if the candle pulls back
      const cv=(z.ext-z.extOpp)*s>=P.bigAtr*thr?(z.ext+z.extOpp)/2:z.extOpp;
      if(idx>z.extIdx&&(z.coverIdx==null||idx===z.coverIdx)){const by=(cv-c)*s>0;if(by&&z.coverIdx==null){z.coverIdx=idx;z.coverEnd=s==1?l:h}else if(!by&&idx===z.coverIdx)z.coverIdx=null}}
    if(i>z.extBar&&(z.ext-back)*s>=P.retAtr*thr){
      const nRet=idx-z.extIdx,bigC=h-l>=P.bigAtr*thr&&(o-c)*s>0,leg=(z.ext-z.startPrice)*s,
        ok=(leg>=P.legAtr*thr||z.extIdx-z.startIdx>=P.legBars)&&(nRet<=P.retBars||((P.engOld||P.keepBigC)&&bigC))&&(z.coverIdx!=null||!P.cover);
      const cEnd=z.coverIdx!=null?z.coverEnd:(s==1?l:h);
      const pv={price:z.ext,bar:z.extBar,dir:s,ok,body:z.extBody,ftc:(z.ext+cEnd)/2};
      z.startPrice=z.ext;z.startIdx=z.extIdx;z.dir=-s;z.ext=back;z.extBar=i;z.extIdx=idx;z.extOpp=s==1?h:l;z.extBody=s==1?Math.min(o,c):Math.max(o,c);z.coverIdx=null;return pv}
    return null};
  const zT={dir:0},zP={dir:0},zS={dir:0};const run={},closed={};const lv=[],c3=[];
  let lastLow=null,lastHigh=null,tlUp=null,tlDn=null;const cands=[],trades=[];let curI=0;
  // tpO:'swing' — targets measured from the swing before entry (p.103) instead of the entry; swing = extreme of the last swN bars.
  // a target that lands at or behind the entry is pushed out to tpMin × risk.
  {const _push=trades.push.bind(trades);trades.push=tr=>{if(P.tpO==='swing'&&!P.tpR){const N=P.swN||10;let sw=tr.dir==1?Infinity:-Infinity;for(let k=Math.max(0,curI-N);k<=curI;k++)sw=tr.dir==1?Math.min(sw,K[k].l):Math.max(sw,K[k].h);
    ['t1','t2','t3'].forEach(k=>{const d=Math.abs(tr[k]-tr.entry);let t=sw+tr.dir*d;if((t-tr.entry)*tr.dir<(P.tpMin||0)*tr.risk)t=tr.entry+tr.dir*(P.tpMin||0)*tr.risk;tr[k]=t})}return _push(tr)}}const qP=[],qLv=[],qc=[],lvA=[];let lastL=-1,lastS=-1;const hist=[],tPiv=[];
  const F={brk:0,brkBad:0,pkg:0,miss:0,cbo:0,ty:{FTR:0,ETR:0,CTR:0},skipLvl:0,skipHtf:0,skipOpp:0,cand:0,arm:0,trig:0,rej:0,filt:0,n:0,t1:0,t2:0,t3:0,sl0:0,R:0,openEnd:0};
  K.forEach((b,i)=>{curI=i;
    const iP=AP.map[i],iS=AS.map[i];
    for(const [key,idx,first] of [['P',iP,i===0||AP.map[i-1]!==iP],['S',iS,i===0||AS.map[i-1]!==iS]]){if(first){if(run[key])closed[key]={o:run[key].o,h:run[key].h,l:run[key].l,c:K[i-1].c,first:true};run[key]={o:b.o,h:b.h,l:b.l}}else{if(closed[key])closed[key].first=false;run[key].h=Math.max(run[key].h,b.h);run[key].l=Math.min(run[key].l,b.l)}}
    const aT=i?aTs[i-1]:null,aP=iP?aPs[iP-1]:null,aS=iS?aSs[iS-1]:null;
    const pS=step(zS,b,i,iS,run.S.o,run.S.h,run.S.l,b.c,aS),pP=step(zP,b,i,iP,run.P.o,run.P.h,run.P.l,b.c,aP),pT=step(zT,b,i,i,b.o,b.h,b.l,b.c,aT);
    const brk=t=>{if(!t||!t.active)return false;const y=t.y1+t.sl*(i-t.x1);if((t.dir==1&&b.c<y)||(t.dir==-1&&b.c>y)){t.active=false;return true}return false};
    const bDn=brk(tlUp),bUp=brk(tlDn);const U=tlUp,D=tlDn;
    if(pT)tPiv.push(pT);
    if(pT){if(pT.dir==-1){if(lastLow&&pT.bar>lastLow.bar){const sl=(pT.body-lastLow.price)/(pT.bar-lastLow.bar);if(sl>0)tlUp={x1:lastLow.bar,y1:lastLow.price,sl,dir:1,active:true,xb:pT.bar}}lastLow=pT}
      else{if(lastHigh&&pT.bar>lastHigh.bar){const sl=(pT.body-lastHigh.price)/(pT.bar-lastHigh.bar);if(sl<0)tlDn={x1:lastHigh.bar,y1:lastHigh.price,sl,dir:-1,active:true,xb:pT.bar}}lastHigh=pT}}
    const tp=[aT,aP,aS].map((a,j)=>P.tpMult?P.tpMult[j]*aT:a);
    // trades
    for(const t of trades){if(!t.open||i<=t.bar)continue;
      const hit=t.dir==-1?b.h>=t.sl:b.l<=t.sl;
      if(hit){t.open=false;if(t.reached==0)F.sl0++;F.R+=t.pnl+t.rem*((t.sl-t.entry)*t.dir/t.risk);continue}
      const best=t.dir==1?b.h:b.l;const r=(best-t.t3)*t.dir>=0?3:(best-t.t2)*t.dir>=0?2:(best-t.t1)*t.dir>=0?1:0;
      if(r>t.reached){
        for(let q=t.reached+1;q<=r;q++){if(q==1)F.t1++;if(q==2)F.t2++;if(q==3)F.t3++;
          const tq=[0,t.t1,t.t2,t.t3][q],rq=(tq-t.entry)*t.dir/t.risk;
          if(P.exit==='T1'&&q==1){t.pnl+=t.rem*rq;t.rem=0}
          if(P.exit==='T2'&&q==2){t.pnl+=t.rem*rq;t.rem=0}
          if(P.exit==='T3'&&q==3){t.pnl+=t.rem*rq;t.rem=0}
          if(P.exit==='thirds'){t.pnl+=rq/3;t.rem-=1/3;if(q==1)t.sl=t.entry}
          if(P.exit==='T2be'&&q==1)t.sl=t.entry;
          if(P.exit==='T2be'&&q==2){t.pnl+=t.rem*rq;t.rem=0}}
        t.reached=r;if(t.rem<=1e-9){t.open=false;F.R+=t.pnl}}}
    // ── setup 3: breakout package → pullback → trigger-line break (p.32–46, 100) ──
    if(P.setup==3){
      if(pS&&pS.ok)lv.push({price:pS.price,dir:pS.dir,lvl:2,born:i,active:true});
      if(P.lv3==='SP'&&pP&&pP.ok)lv.push({price:pP.price,dir:pP.dir,lvl:1,born:i,active:true});
      while(lv.length>P.maxLv)lv.shift();
      for(const [lvl,key,aL,idx] of [[2,'S',aS,iS],[1,'P',aP,iP]]){const k=closed[key];if(!k||!k.first||!aL||!aT)continue;
        for(const L of lv){if(!L.active||L.lvl!=lvl||L.born>=i)continue;const s=L.dir;if((k.c-L.price)*s<=0)continue;L.active=false;F.brk++;
          const rng=k.h-k.l,body=Math.abs(k.c-k.o),sh=rng>0?1-body/rng:1;
          const shFwd=s==1?k.h-Math.max(k.o,k.c):Math.min(k.o,k.c)-k.l,shBack=s==1?Math.min(k.o,k.c)-k.l:k.h-Math.max(k.o,k.c);
          const ok=(k.c-k.o)*s>0&&rng>=P.brkRange*aL&&sh<=P.brkShadow&&(k.c-L.price)*s>=P.brkDist*aT&&(!P.brkShOpp||shFwd<=shBack);
          if(!ok){F.brkBad++;continue}
          let nxt=null;for(const M of lv)if(M.active&&M.lvl==lvl&&M.dir==s&&(M.price-k.c)*s>0&&(nxt==null||(M.price-nxt)*s<0))nxt=M.price;
          const bnd=lvl==2?[aT,aP,aS]:[aT,aT,aP];
          c3.push({dir:s,lvl,level:L.price,bX:s==1?k.h:k.l,start:idx,born:i,state:0,nxt,ext:null,pb:null,done:null,bnd})}}
      for(const c of c3){if(c.state>1&&c.state!=5)continue;const s=c.dir,cur=c.lvl==2?iS:iP,far=s==1?b.h:b.l,back=s==1?b.l:b.h;
        if(c.state==5?cur-c.nStart>P.expireNode:cur-c.start>P.expire){const k='exp'+c.state;F[k]=(F[k]||0)+1;c.state=4;continue}
        if(P.miss&&c.state<2&&c.nxt!=null&&(far-c.nxt)*s>=0){c.state=3;F.miss++;continue}
        if(c.state==0){
          if(P.pkgClose&&(b.c-c.level)*s<0){c.state=3;F.back=(F.back||0)+1;continue}
          if(i>c.born&&(far-c.bX)*s>0){c.state=1;c.done=i;c.ext=far;c.pb=back;F.pkg++}
          continue}
        if(c.state==5){ // node confirmed: resting limit, first time back
          if((s==1?b.l<=c.entry:b.h>=c.entry)){c.state=2;const entry=(s==1?b.o<c.entry:b.o>c.entry)?b.o:c.entry;const stop=c.stop,risk=(entry-stop)*s;
            if(risk<=0||risk<P.minStop*aT){c.state=3;F.small=(F.small||0)+1;continue}
            if(P.noOpp&&trades.some(t=>t.open&&t.dir==-s)){c.state=3;continue}
            const tq=P.tpR?P.tpR.map(m=>m*risk):c.tq;
            const tr={dir:s,bar:i,entry,sl:stop,t1:entry+s*tq[0],t2:entry+s*tq[1],t3:entry+s*tq[2],reached:0,open:true,risk,pnl:0,rem:1};trades.push(tr);F.n++;F.ty[c.type]++;if(P.costAtr)F.R-=P.costAtr*aT/risk;
            if(s==1?b.l<=stop:b.h>=stop){tr.open=false;F.sl0++;F.R-=1}}
          continue}
        if(P.e3==='node'&&(far-c.ext)*s>0&&((c.ext-(((back-c.pb)*s<0)?back:c.pb))*s)>=P.nodeMin*aT){if((back-c.pb)*s<0)c.pb=back;const d=(c.ext-c.pb)*s;
          if(d>c.bnd[2]){c.state=3;F.cbo++;continue}
          if(P.momClose&&(b.c-c.ext)*s<=0)continue; // wick through the pre-pullback extreme: keep the base
          { // base done, momentum resumed beyond the pre-pullback extreme
            c.type=d<=c.bnd[0]?'FTR':d<=c.bnd[1]?'ETR':'CTR';
            if(P.types==='FE'&&c.type==='CTR'){c.state=3;continue}
            let e=c.pb+s*aT;if((e-c.ext)*s>0)e=c.ext;c.entry=e;c.stop=c.pb-s*P.nodeBuf*aT;c.tq=P.tpR?null:tp.slice();c.state=5;c.nStart=cur;F.node=(F.node||0)+1;continue}}
        if((far-c.ext)*s>0){c.ext=far;c.pb=back}else if((back-c.pb)*s<0)c.pb=back;
        const depth=(c.ext-c.pb)*s;
        if(depth>c.bnd[2]){c.state=3;F.cbo++;continue}
        if(P.e3==='node')continue;
        const L=s==1?D:U,trig=(s==1?bUp:bDn)&&L&&L.x1>=c.done&&(s==1?lastL:lastS)!==i;
        if((s==1?bUp:bDn)&&L&&L.x1<c.done)F.oldTl=(F.oldTl||0)+1;
        if(!trig)continue;F.depthAtTrig=(F.depthAtTrig||[]);F.depthAtTrig.push(+(depth/aT).toFixed(2));
        const type=depth<=c.bnd[0]?'FTR':depth<=c.bnd[1]?'ETR':'CTR';
        if(P.types==='FE'&&type==='CTR')continue;
        const entry=b.c;let raw;
        if(P.stop3==='node')raw=c.pb-s*P.buf*aT;
        else if(P.stop3==='swing'){let sw=back;for(let q=Math.max(L.xb,i-400);q<=i;q++)sw=s==1?Math.min(sw,K[q].l):Math.max(sw,K[q].h);raw=sw-s*P.buf*aT}
        else raw=entry-s*aT;
        const dist=(entry-raw)*s;if(dist<=0)continue;F.trig++;
        const wide=dist>P.slMax*aT;if(wide&&P.wide==='skip'){F.rej++;continue}
        if(dist<P.minStop*aT){F.small=(F.small||0)+1;continue}
        const stop=wide?entry-s*P.slMax*aT:raw,risk=Math.abs(entry-stop);const tq=P.tpR?P.tpR.map(m=>m*risk):tp;
        if(P.noOpp&&trades.some(t=>t.open&&t.dir==-s)){F.skipOpp++;continue}
        trades.push({dir:s,bar:i,entry,sl:stop,t1:entry+s*tq[0],t2:entry+s*tq[1],t3:entry+s*tq[2],reached:0,open:true,risk,pnl:0,rem:1});
        if(s==1)lastL=i;else lastS=i;c.state=2;F.n++;F.ty[type]++;if(P.costAtr)F.R-=P.costAtr*aT/risk}
      while(c3.length>40)c3.shift();
    }
    // ── QM / TM (p.67–75): H → L → HH → close beyond L; limit at QML (H), stop beyond HH ──
    if(P.setup==='qm'){
      const onP=P.qTf==='P',pq=onP?pP:pT,aQ=onP?aP:aT,qIdx=onP?iP:i;
      const addLv=(pv,lvl,a)=>{if(pv&&pv.ok&&a)qLv.push({price:pv.price,dir:pv.dir,born:i,lvl,a,brk:null})};
      if(!onP&&!P.qLvS)addLv(pP,1,aP);addLv(pS,2,aS);while(qLv.length>P.maxLv)qLv.shift();
      for(const L of qLv){if(L.brk!=null||L.born>=i)continue;if(P.engOld){if((b.c-L.price)*L.dir>0)L.brk=i}else{const kk=L.lvl==2?closed.S:closed.P;if(kk&&kk.first&&(kk.c-L.price)*L.dir>0)L.brk=i}}
      const k=onP?(closed.P&&closed.P.first?closed.P:null):b;
      for(const c of qc){if(c.state>1&&c.state!==5)continue;const s=c.dir,far=s==1?b.l:b.h;
        if(c.state==5){ // TM (p.72–75): wait for the retest of the broken level, then a close back through TML; trade = −s
          const v=s==1?b.h:b.l;if((v-c.ll)*s>0)c.ll=v;
          if(!c.rt&&(v-(c.mT-s*P.qTol*c.mTa))*s>=0)c.rt=true;
          if(k&&(k.c-(c.mT+s*P.qTol*c.mTa))*s>0){c.state=3;F.tmFail=(F.tmFail||0)+1;continue}
          const tmTrig=P.tmEntry==='tml'?(k&&(k.c-c.qml)*-s>0):(k&&c.rt&&(k.c-k.o)*-s>0&&(k.c-c.mT)*-s>0);
          if(P.tmEntry!=='tml'&&k&&!c.rt&&(k.c-c.qml)*-s>0){c.state=3;F.tmNoRt=(F.tmNoRt||0)+1;continue}
          if(tmTrig){
            if(!c.rt){c.state=3;F.tmNoRt=(F.tmNoRt||0)+1;continue}
            c.state=3;if(P.win&&(i<P.win[0]*K.length||i>=P.win[1]*K.length))continue;
            const d=-s,entry=onP?b.o:b.c,stop=c.ll+s*P.qBuf*aT,risk=(entry-stop)*d;
            if(risk<=0||risk<P.minStop*aT){F.small=(F.small||0)+1;continue}
            if(risk>P.slMax*aQ){F.rej++;continue}
            if(P.noOpp&&trades.some(t=>t.open&&t.dir==-d)){F.skipOpp++;continue}
            const tq=P.tpR?P.tpR.map(m=>m*risk):tp;
            const tr={dir:d,bar:i,entry,sl:stop,t1:entry+d*tq[0],t2:entry+d*tq[1],t3:entry+d*tq[2],reached:0,open:true,risk,pnl:0,rem:1,tag:'TM'};trades.push(tr);F.n++;c.state=2;
            F.tag=F.tag||{};F.tag.TM=(F.tag.TM||0)+1;if(P.costAtr)F.R-=P.costAtr*aT/risk;continue}
          if(qIdx-c.bStart>P.qExp){c.state=4;F.tmExp=(F.tmExp||0)+1}
          continue}
        if(c.state==0){
          if((far-c.hh)*-s>0){c.state=3;F.qOver=(F.qOver||0)+1;continue}
          if(qIdx-c.start>P.qExp0){c.state=4;F.qExp0=(F.qExp0||0)+1;continue}
          if(!k||c.born>=i||(k.c-c.l)*s<=0)continue;
          // the candle that closed beyond L
          const rng=k.h-k.l,pos=rng>0?(s==1?(k.h-k.c)/rng:(k.c-k.l)/rng):1;
          F.qBrk=(F.qBrk||0)+1;
          if(P.qThird&&pos>1/3){c.state=3;F.qThird=(F.qThird||0)+1;continue}
          let qm=false,tm=false;
          let qmSelf=false,qmInd=false;
          for(const L of qLv){if(L.born>=(P.qStrict?c.hBar:c.hhBar))continue;
            if(L.dir==-s&&Math.abs(c.hh-L.price)<=P.qTol*L.a&&(L.brk==null||L.brk>=c.hBar)){qm=true;if(L.price===c.hPx)qmSelf=true;else qmInd=true}
            if(P.qTmOld){if(L.dir==s&&Math.abs(c.l-L.price)<=P.qTol*L.a&&L.brk!=null&&L.brk>=c.lBar&&L.brk<=i)tm=true}
            // TM: an older level broken before H, the whole shape beyond it (nearest under the neck)
            else if(L.dir==-s&&L.brk!=null&&L.brk<c.hBar&&(L.price-c.l)*s>0&&(L.price-c.l)*s<=(P.tmNear??1)*L.a&&(!tm||(L.price-c.mT)*s<0)){tm=true;c.mT=L.price;c.mTa=L.a}}
          c.qmSelfOnly=qm&&qmSelf&&!qmInd;
          let useQM=qm&&(P.qCtx==='qm'||P.qCtx==='any'),useTM=!useQM&&tm&&(P.qCtx==='tm'||P.qCtx==='any');
          if(P.qTmOld){useQM=qm&&P.qCtx!=='tm';useTM=tm&&P.qCtx!=='qm'}
          c.qm=useQM;c.tm=useTM;
          const ctxOk=P.qCtx==='none'||useQM||useTM;
          if(!ctxOk){c.state=3;F.qCtx=(F.qCtx||0)+1;continue}
          if(useTM&&!P.qTmOld){c.state=5;c.bStart=qIdx;F.tmShape=(F.tmShape||0)+1;let ll=s==1?-Infinity:Infinity;for(let q=c.hhBar;q<=i;q++)ll=s==1?Math.max(ll,K[q].h):Math.min(ll,K[q].l);c.ll=ll;continue}
          c.stop=c.hh-s*P.qBuf*aT;const risk=(c.qml-c.stop)*s;
          if(risk>P.slMax*aQ){c.state=3;F.rej++;continue}
          if(risk<P.minStop*aT){c.state=3;F.small=(F.small||0)+1;continue}
          c.tq=P.tpR?null:tp.slice();c.state=1;c.bStart=qIdx;F.cand++;continue}
        // state 1: resting limit at QML
        if((far-c.qml)*-s>=0){if(P.win&&(i<P.win[0]*K.length||i>=P.win[1]*K.length)){c.state=3;continue}c.state=2;const entry=(b.o-c.qml)*-s>0?b.o:c.qml,risk=(entry-c.stop)*s;
          if(risk<=0){c.state=3;continue}
          if(P.noOpp&&trades.some(t=>t.open&&t.dir==-s)){c.state=3;F.skipOpp++;continue}
          const tq=P.tpR?P.tpR.map(m=>m*risk):c.tq;
          const tr={dir:s,bar:i,entry,sl:c.stop,t1:entry+s*tq[0],t2:entry+s*tq[1],t3:entry+s*tq[2],reached:0,open:true,risk,pnl:0,rem:1};trades.push(tr);F.n++;
          const tag=(c.qm&&c.tm?'QT':c.qm?'QM':c.tm?'TM':'--')+(c.qmSelfOnly?'self':'');F.Rs=F.Rs||[];tr.tag=tag;F.tag=F.tag||{};F.tag[tag]=(F.tag[tag]||0)+1;
          if(P.costAtr)F.R-=P.costAtr*aT/risk;
          if(s==1?b.l<=c.stop:b.h>=c.stop){tr.open=false;F.sl0++;F.R-=1}
          continue}
        if(qIdx-c.bStart>P.qExp){c.state=4;F.qExp=(F.qExp||0)+1;continue}
        // structure changed: a new swing of the QM timeframe turned before reaching QML
        if(P.qLH&&pq&&pq.dir==-s&&(pq.price-c.qml)*-s<0){c.state=3;F.qLH=(F.qLH||0)+1;continue}}
      if(pq){qP.push(pq);if(qP.length>3)qP.shift();
        if(qP.length==3){const [a1,a2,a3]=qP;
          if((a3.price-a1.price)*a3.dir>0&&(!P.qOk||(a1.ok&&a2.ok&&a3.ok))){F.qShape=(F.qShape||0)+1;
            qc.push({dir:-a3.dir,qml:P.qEntry==='body'?a1.body:a1.price,hPx:a1.price,l:a2.price,hh:a3.price,hBar:a1.bar,lBar:a2.bar,hhBar:a3.bar,born:i,start:qIdx,state:0})}}}
      while(qc.length>40)qc.shift();
    }
    // ── shared entry for setups 1, 2, 10: market entry at this close ──
    const enter=(sd,entry,stop,cap,tag)=>{let risk=(entry-stop)*sd;if(risk<=0)return false;if(P.win&&(i<P.win[0]*K.length||i>=P.win[1]*K.length))return false;
      if(risk>P.slMax*cap){if(P.wide!=='cap'){F.rej++;return false}stop=entry-sd*P.slMax*cap;risk=P.slMax*cap}
      if(risk<P.minStop*aT){F.small=(F.small||0)+1;return false}
      if(P.noOpp&&trades.some(t=>t.open&&t.dir==-sd)){F.skipOpp++;return false}
      if((sd==1?lastL:lastS)===i)return false;
      const tq=P.tpR?P.tpR.map(m=>m*risk):tp;
      trades.push({dir:sd,bar:i,entry,sl:stop,t1:entry+sd*tq[0],t2:entry+sd*tq[1],t3:entry+sd*tq[2],reached:0,open:true,risk,pnl:0,rem:1,tag});
      if(sd==1)lastL=i;else lastS=i;F.n++;F.tag=F.tag||{};F.tag[tag]=(F.tag[tag]||0)+1;if(P.costAtr)F.R-=P.costAtr*aT/risk;return true};
    if(P.setup===1||P.setup===2||P.setup===10){
      // levels: qualified pivots of the structure (and pattern) timeframe; zone = shadow to body, 0.1–0.5 ATR of its timeframe
      const addL=(pv,lvl,a)=>{if(pv&&pv.ok&&a){const w=Math.min(Math.max(Math.abs(pv.price-pv.body),0.1*a),0.5*a);
        lvA.push({price:pv.price,dir:pv.dir,lvl,a,w,born:i,active:true,inside:false,touch:0,arm:null,tr:pv.dir==1?b.l:b.h,brk:null,vio:null})}};
      addL(pS,2,aS);if(P.lvA==='SP')addL(pP,1,aP);while(lvA.length>P.maxLv)lvA.shift();
      for(const L of lvA){if(!L.active||L.born>=i)continue;const d=L.dir,sd=-d,far=d==1?b.h:b.l,back=d==1?b.l:b.h;
        if(P.setup===1){
          // 1. level nature: first touches of an old level → trigger-line break, no waiting for a pivot
          if(P.inv1==='htf'){const k=closed[L.lvl==2?'S':'P'];if(k&&k.first&&(k.c-L.price)*d>0){L.active=false;continue}}
          else if((b.c-L.price)*d>0){L.active=false;continue}
          const inNow=(far-(L.price-d*L.w))*d>=0;
          if(inNow&&!L.inside){L.touch++;if(L.touch<=P.maxTouch){L.arm=i;L.sw=far;F.arm++}}
          L.inside=inNow;
          if(L.arm==null)continue;
          if(i-L.arm>P.armBars){L.arm=null;continue}
          if((far-L.sw)*d>0)L.sw=far;
          const T=d==1?U:D,brk=d==1?bDn:bUp;
          if(brk&&T){F.trig++;if(enter(sd,b.c,L.sw+d*P.buf*aT,aT,L.lvl==2?'S':'P'))L.arm=null}
        }else if(P.setup===10){
          // 10. level violation candle / 2B
          if(L.brk==null&&(b.c-L.price)*d>0){ // closed through: breakout; a close back inside within n bars is the 2B
            if(P.v10==='wick'){L.active=false;continue}
            L.brk=i;L.sw=far;continue}
          if(L.brk!=null){
            if((far-L.sw)*d>0)L.sw=far;
            if(i-L.brk>P.n2b){L.active=false;continue}
            if((b.c-L.price)*d<0){L.active=false;F.trig++;enter(sd,b.c,L.sw+d*P.buf*aT,aT,'2B')}
            continue}
          if(L.vio){ // waiting for a close beyond the violation candle
            if((far-L.sw)*d>0)L.sw=far;
            if(i-L.vio.bar>P.nVio){L.active=false;continue}
            if((b.c-L.vio.x)*sd>0){L.active=false;F.trig++;enter(sd,b.c,L.sw+d*P.buf*aT,aT,'VIO')}
            continue}
          if(P.v10!=='2b'&&(far-L.price)*d>0&&(b.c-L.price)*d<=0){ // wick through, close back inside
            F.arm++;if(P.e10==='close'){L.active=false;F.trig++;enter(sd,b.c,far+d*P.buf*aT,aT,'VIO')}
            else{L.vio={bar:i,x:back};L.sw=far}}
        }else{
          // 2. double top / bottom: second visit to the territory (± 1 ATR of the level's timeframe) after a dip
          if((back-L.tr)*d<0&&L.arm==null)L.tr=back;
          if((b.c-(L.price+d*L.a))*d>0){L.active=false;continue}   // closed beyond the territory
          const dip=(L.price-L.tr)*d;
          if(L.arm==null){if(dip>=P.dip*L.a&&(far-(L.price-d*P.terr*L.a))*d>=0){L.arm=i;L.sw=far;L.neck=L.tr;F.arm++}continue}
          if(i-L.arm>P.armBars){L.arm=null;L.tr=back;continue}
          if((far-L.sw)*d>0)L.sw=far;
          const h2=(L.sw-L.price)*d,ty=Math.abs(h2)<=0.15*L.a?'classic':h2>0?'div':'123';
          if(P.types2&&!P.types2.includes(ty))continue;
          let go=false,cap=aT;
          if(P.e2==='tl'){go=d==1?bDn:bUp}
          else{go=(b.c-L.neck)*sd>0;cap=L.a}
          if(go){F.trig++;if(enter(sd,b.c,L.sw+d*P.buf*aT,cap,ty)){L.active=false;trades[trades.length-1].depth=h2/L.a}else{L.arm=null;L.tr=back}}
        }}
    }
    const addC=(pv,lvl,start,aL)=>{
      // 1. pivot on a level: an older pivot (any level, either side) within onLevel × ATR of this level, not closed through since
      if(P.onLevel!=null){let found=false;for(let q=hist.length-1;q>=0;q--){const o=hist[q];if(i-o.bar>P.lvlLook)break;if(o.bar>=pv.bar)continue;
          if(Math.abs(o.price-pv.price)<=P.onLevel*aL){let clean=true;for(let k=o.bar+1;k<pv.bar;k++){if((K[k].c-o.price)*pv.dir>P.onLevel*aL){clean=false;break}}if(clean){found=true;break}}}
        if(!found){F.skipLvl++;return}}
      // 3. pattern pivots only in the direction of the structure leg
      if(P.htf&&lvl==1&&zS.dir!==-pv.dir){F.skipHtf++;return}
      // 2. node = last trigger pivot of the opposite kind before the pivot bar
      let node=null;for(let q=tPiv.length-1;q>=0;q--){const tp_=tPiv[q];if(tp_.bar<pv.bar&&tp_.dir==-pv.dir){node=tp_.price;break}}
      cands.push({dir:-pv.dir,lvl,piv:pv.price,pivBar:pv.bar,ftc:pv.ftc,start,born:i,state:0,away:!P.away,node,nodeOk:!P.nodeBreak||node==null});F.cand++;while(cands.length>12)cands.shift()};
    if(P.setup==5&&pS&&pS.ok)addC(pS,2,iS,aS);
    if(P.setup==5&&P.levels==='SP'&&pP&&pP.ok)addC(pP,1,iP,aP);
    if(pS&&pS.ok)hist.push({bar:pS.bar,price:pS.price,dir:pS.dir});
    if(pP&&pP.ok)hist.push({bar:pP.bar,price:pP.price,dir:pP.dir});
    for(const c of cands){if(c.state>1)continue;const sd=-c.dir,cur=c.lvl==2?iS:iP;
      if(i>c.born&&(c.dir==-1?b.h<c.ftc:b.l>c.ftc))c.away=true;
      if(cur-c.start>P.expire){c.state=4;continue}
      const cx=(b.c-c.piv)*sd>0;if(cx&&P.entry!=='ftc'){c.state=3;continue}
      if(P.momCancel&&c.state==1&&(b.c-c.ftc)*sd>0&&(b.o-c.ftc)*sd<=0&&(b.h-b.l)>=P.momCancel*aT){c.state=3;continue}
      if(!c.nodeOk&&(b.c-c.node)*c.dir>0)c.nodeOk=true;
      if(c.state==0&&c.nodeOk&&c.away&&i>c.born&&(c.dir==-1?b.h>=c.ftc:b.l<=c.ftc)){c.state=1;F.arm++}
      if(P.entry==='ftc'&&c.state!=1&&cx){c.state=3;continue}
      if(P.entry==='ftc'&&c.state==1){const entry=(c.dir==-1?b.o>c.ftc:b.o<c.ftc)?b.o:c.ftc;const stop=c.piv+sd*P.ftcBuf*aT;const risk=(stop-entry)*sd;
        if(risk<=0||risk<P.minStop*aT){c.state=3;continue}
        if(risk>P.slMax*aT&&P.wide==='skip'){F.rej++;c.state=3;continue}
        const tq=P.tpR?P.tpR.map(m=>m*risk):tp;
        if(P.noOpp&&trades.some(t=>t.open&&t.dir==-c.dir)){F.skipOpp++;c.state=3;continue}
        const tr={dir:c.dir,bar:i,entry,sl:stop,t1:entry+c.dir*tq[0],t2:entry+c.dir*tq[1],t3:entry+c.dir*tq[2],reached:0,open:true,risk,pnl:0,rem:1};trades.push(tr);c.state=2;F.n++;F.trig++;if(P.costAtr)F.R-=P.costAtr*aT/risk;
        if(c.dir==-1?b.h>=stop:b.l<=stop){tr.open=false;F.sl0++;F.R-=1}
        continue}
      if(c.state==1){const L=c.dir==-1?U:D;const trig=(c.dir==-1?bDn:bUp)&&L&&L.x1>=c.pivBar;
        if(trig&&(c.dir==1?lastL:lastS)!==i){F.trig++;
          if(P.slopeMax!=null&&Math.abs(L.sl)>P.slopeMax*aT){F.filt++;continue}
          const entry=b.c;let sw=c.dir==-1?b.h:b.l;for(let k=Math.max(L.xb,i-400);k<=i;k++)sw=c.dir==-1?Math.max(sw,K[k].h):Math.min(sw,K[k].l);
          const raw=P.stop==='swing'?sw+sd*P.buf*aT:entry+sd*aT;const dist=(raw-entry)*sd;const wide=dist>P.slMax*aT;
          if(dist>0&&wide&&P.wide==='skip'){F.rej++;continue}
          if(dist>0&&dist<P.minStop*aT){F.small=(F.small||0)+1;continue}
          if(dist>0){const stop=wide?entry+sd*P.slMax*aT:raw;const risk=Math.abs(entry-stop);
            if(P.noOpp&&trades.some(t=>t.open&&t.dir==-c.dir)){F.skipOpp++;continue}
            if(c.dir==1)lastL=i;else lastS=i;trades.push({dir:c.dir,bar:i,entry,sl:stop,t1:entry+c.dir*tp[0],t2:entry+c.dir*tp[1],t3:entry+c.dir*tp[2],reached:0,open:true,risk,pnl:0,rem:1});c.state=2;F.n++;if(P.costAtr)F.R-=P.costAtr*aT/risk}}}}
  });
  F.openEnd=trades.filter(t=>t.open).length;F.tr=trades.filter(t=>!t.open).map(t=>({tag:t.tag,depth:t.depth,R:(t.pnl+(t.rem>1e-9?t.rem*((t.sl-t.entry)*t.dir/t.risk):0))-(P.costAtr?0:0),risk:t.risk}));
  const nClosed=trades.filter(t=>!t.open).length;F.win=(F.t1+F.sl0)?(100*F.t1/(F.t1+F.sl0)).toFixed(0)+'%':'-';F.avgR=nClosed?(F.R/nClosed).toFixed(2):'-';F.R=F.R.toFixed(1);
  return F};
if(require.main===module){console.log(K.length,'bars',new Date(K[0].t).toISOString().slice(0,10),'→',new Date(K[K.length-1].t).toISOString().slice(0,10));console.log(module.exports({}))}
