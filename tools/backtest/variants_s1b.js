const C=+(process.env.BT_COST||0);
const B={minStop:0.3,costAtr:C,setup:1,inv1:'htf'};
module.exports=[
['۱: شکست سطح با کندل تایم خودش',{}],
['۱: همان، فقط سطح ساختار',{lvA:'S'}],
['۱: همان، فقط برخورد اول',{maxTouch:1}],
['۱: همان، ساختار، R خروج T2',{lvA:'S',tpR:[1,2,3],exit:'T2'}],
].map(([n,p])=>[n,Object.assign({},B,p)]);
