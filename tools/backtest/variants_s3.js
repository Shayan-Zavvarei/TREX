const C=+(process.env.BT_COST||0);
const B={setup:3,minStop:0.3,costAtr:C};
module.exports=[
['ستاپ ۳ پیش‌فرض اندیکاتور',{}],
['فقط سطح ساختار',{lv3:'S'}],
['تارگت R، خروج T2',{tpR:[1,2,3],exit:'T2'}],
['استاپ بزرگ محدود شود',{wide:'cap'}],
['بدون شرط‌های کیفیت کندل شکست',{brkShadow:1,brkRange:0,brkDist:0,brkShOpp:false}],
].map(([n,p])=>[n,Object.assign({},B,p)]);
