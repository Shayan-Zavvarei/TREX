// TM rebuilt per p.72–75 (trade against the shape after the retest of a broken level) vs the old TM.
const C=+(process.env.BT_COST||0);
const B={setup:'qm',minStop:0.3,costAtr:C};
module.exports=[
['فقط QM',{qCtx:'qm'}],
['TM جدید، ورود کندل ری‌تست',{qCtx:'tm'}],
['TM جدید، سطح تا ۲ ATR',{qCtx:'tm',tmNear:2}],
['TM جدید، خروج T2',{qCtx:'tm',exit:'T2'}],
['TM جدید، کلوز از TML، slMax 2',{qCtx:'tm',tmEntry:'tml',slMax:2,qExp:30}],
['TM قدیم (غلط)',{qCtx:'tm',qTmOld:true}],
['QM یا TM جدید',{qCtx:'any'}],
].map(([n,p])=>[n,Object.assign({},B,p)]);
