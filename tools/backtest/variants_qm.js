const C=+(process.env.BT_COST||0);
const B={setup:'qm',minStop:0.3,costAtr:C};
module.exports=[
['QM یا TM، پیش‌فرض',{}],
['فقط QM',{qCtx:'qm'}],
['فقط TM',{qCtx:'tm'}],
['QM یا TM، بدون یک‌سوم',{qThird:false}],
['QM یا TM، R خروج T2',{tpR:[1,2,3],exit:'T2'}],
['QM یا TM، tol 1',{qTol:1}],
['QM یا TM، بدنه',{qEntry:'body'}],
['QM یا TM، slMax 2',{slMax:2}],
['تایم پترن، QM یا TM',{qTf:'P'}],
['بدون شرط ناحیه',{qCtx:'none'}],
['بدون شرط ناحیه و یک‌سوم',{qCtx:'none',qThird:false}],
['بدون شرط، بدون LH',{qCtx:'none',qLH:false}],
].map(([n,p])=>[n,Object.assign({},B,p)]);
