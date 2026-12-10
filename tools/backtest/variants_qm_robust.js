const C=+(process.env.BT_COST||0);
const B={setup:'qm',minStop:0.3,costAtr:C};
module.exports=[
['پیش‌فرض، نیمه‌ی اول',{win:[0,0.5]}],
['پیش‌فرض، نیمه‌ی دوم',{win:[0.5,1]}],
['فقط QM، نیمه‌ی اول',{qCtx:'qm',win:[0,0.5]}],
['فقط QM، نیمه‌ی دوم',{qCtx:'qm',win:[0.5,1]}],
['پیش‌فرض، tol 0.3',{qTol:0.3}],
['پیش‌فرض، tol 0.7',{qTol:0.7}],
['پیش‌فرض، buf 0',{qBuf:0}],
['پیش‌فرض، buf 0.2',{qBuf:0.2}],
['پیش‌فرض، exp 5',{qExp:5}],
['پیش‌فرض، exp 20',{qExp:20}],
['پیش‌فرض، فقط سطح ساختار',{qLvS:true}],
].map(([n,p])=>[n,Object.assign({},B,p)]);
