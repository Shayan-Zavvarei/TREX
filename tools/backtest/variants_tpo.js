// Target origin: entry (code so far) vs the swing before entry (p.103). Full ATR targets, cost from BT_COST.
const C=+(process.env.BT_COST||0);
const S={qm:{setup:'qm',minStop:0.3},s2:{setup:2,lvA:'S',minStop:0.3},s5:{minStop:0.3}};
const rows=[];
for(const [k,b] of Object.entries(S))for(const ex of ['T1','T2','T3'])for(const [o,extra] of [['ورود',{}],['سوینگ',{tpO:'swing'}],['سوینگ، کف ۰٫۵R',{tpO:'swing',tpMin:0.5}]])
  rows.push([`${k} ${ex} مبدأ ${o}`,Object.assign({costAtr:C,exit:ex},b,extra)]);
module.exports=rows;
