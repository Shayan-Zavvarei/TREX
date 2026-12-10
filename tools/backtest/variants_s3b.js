const C=+(process.env.BT_COST||0);
const B={setup:3,minStop:0.3,costAtr:C,e3:'node'};
module.exports=[
['تریگرلاین (نسخه‌ی ۰٫۴)',{e3:'tl'}],
['گره FTB، پیش‌فرض',{}],
['گره، فقط سطح ساختار',{lv3:'S'}],
['گره، فقط FTR و ETR',{types:'FE'}],
['گره، تارگت R، خروج T2',{tpR:[1,2,3],exit:'T2'}],
['گره، بدون کلوز مومنتوم',{momClose:false}],
['گره، بدون شرط کندل شکست',{brkShadow:1,brkRange:0,brkDist:0,brkShOpp:false}],
['گره، انقضای گره ۲۰',{expireNode:20}],
].map(([n,p])=>[n,Object.assign({},B,p)]);
