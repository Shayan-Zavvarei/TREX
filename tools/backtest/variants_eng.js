// Engine fix (cover / level break on the own timeframe, long-bar hypothetical line) vs the old engine.
const C=+(process.env.BT_COST||0);
module.exports=[
['QM، موتور قدیم',{setup:'qm',qCtx:'qm',minStop:0.3,engOld:true}],
['QM، موتور جدید',{setup:'qm',qCtx:'qm',minStop:0.3}],
['ستاپ ۲ ساختار، موتور قدیم',{setup:2,lvA:'S',minStop:0.3,engOld:true}],
['ستاپ ۲ ساختار، موتور جدید',{setup:2,lvA:'S',minStop:0.3}],
['ستاپ ۵، موتور قدیم',{minStop:0.3,engOld:true}],
['ستاپ ۵، موتور جدید',{minStop:0.3}],
['ستاپ ۳ خط، موتور قدیم',{setup:3,minStop:0.3,engOld:true}],
['ستاپ ۳ خط، موتور جدید',{setup:3,minStop:0.3}],
].map(([n,p])=>[n,Object.assign({costAtr:C},p)]);
