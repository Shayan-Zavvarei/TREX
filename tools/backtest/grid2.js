const run=require('./bt.js');
const B={levels:'SP'};
const V=[['پایه v0.2.1 (خروج T1)',{}],
['۱. پیوت روی سطح (۰.۵ ATR)',{onLevel:0.5}],
['۱. پیوت روی سطح (۱ ATR)',{onLevel:1}],
['۲. شکست گره',{nodeBreak:true}],
['۳. هم‌جهت با ساختار',{htf:true}],
['۴. بدون سیگنال مخالف',{noOpp:true}],
['۱+۲',{onLevel:0.5,nodeBreak:true}],
['۲+۳',{nodeBreak:true,htf:true}],
['۱+۲+۳+۴',{onLevel:0.5,nodeBreak:true,htf:true,noOpp:true}],
['خروج: همه در T2',{exit:'T2'}],
['خروج: T2 با استاپ سربه‌سر بعد از T1',{exit:'T2be'}],
['خروج: سه قسمت، سربه‌سر بعد از T1',{exit:'thirds'}],
['۲+۳ و خروج سه قسمت',{nodeBreak:true,htf:true,exit:'thirds'}],
['۲+۳ و خروج T2 سربه‌سر',{nodeBreak:true,htf:true,exit:'T2be'}],
];
console.log('variant | cand(skipLvl/Htf) | n  t1 t2 t3 sl0 | T1-win  avgR  sumR');
for(const [n,p] of V){const f=run(Object.assign({},B,p));console.log(`${n.padEnd(36)} | ${f.cand} (${f.skipLvl}/${f.skipHtf}) | ${f.n} ${f.t1} ${f.t2} ${f.t3} ${f.sl0} | ${f.win} ${f.avgR} ${f.R}`)}
