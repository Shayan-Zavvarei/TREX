// Which part of the engine fix moves the results.
const C=+(process.env.BT_COST||0);
module.exports=[
['QM، جدید + سرعت با کندل بزرگ برگشت',{setup:'qm',qCtx:'qm',minStop:0.3,keepBigC:true}],
['ستاپ ۲، جدید + سرعت با کندل بزرگ برگشت',{setup:2,lvA:'S',minStop:0.3,keepBigC:true}],
].map(([n,p])=>[n,Object.assign({costAtr:C},p)]);
