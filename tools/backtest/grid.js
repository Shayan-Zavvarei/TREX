const run=require('./bt.js');
const V=[['پایه (v0.2 نهایی)',{}],
['استاپ: محدود به ۱ ATR',{wide:'cap'}],
['استاپ: ۱ ATR از ورود',{stop:'atr'}],
['حداکثر استاپ ۱.۵ ATR',{slMax:1.5}],
['پیوت ساختار+پترن',{levels:'SP'}],
['ساختار+پترن، استاپ محدود',{levels:'SP',wide:'cap'}],
['شیب تریگرلاین ≤ ۰.۵ ATR/کندل',{slopeMax:0.5}],
['شیب ≤ ۰.۳',{slopeMax:0.3}],
['ابطال با لانگ‌بار از FTC (≥۱.۲ ATR)',{momCancel:1.2}],
['انقضا ۵ روز',{expire:5}],
['انقضا ۲۰ روز',{expire:20}],
['بدون شرط دور شدن از FTC',{away:false}],
['ضریب ۱-۳-۷',{tpMult:[1,3,7]}],
];
console.log('variant | cand arm trig rej filt | n  t1 t2 t3 sl0 | win  avgR  sumR');
for(const [n,p] of V){const f=run(p);console.log(`${n.padEnd(34)} | ${f.cand} ${f.arm} ${f.trig} ${f.rej} ${f.filt} | ${f.n} ${f.t1} ${f.t2} ${f.t3} ${f.sl0} | ${f.win} ${f.avgR} ${f.R}`)}
