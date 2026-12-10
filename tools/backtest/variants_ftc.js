const B={levels:'SP',minStop:0.3};
module.exports=[['مرجع: تریگرلاین، خروج T1',{}],
['ورود در FTC، استاپ پشت پیوت، بدون سقف، تارگت ATR، خروج T1',{entry:'ftc',slMax:99}],
['ورود در FTC، تارگت ۱R/۲R/۳R، خروج T1',{entry:'ftc',slMax:99,tpR:[1,2,3]}],
['ورود در FTC، تارگت R، خروج T2 (۲R)',{entry:'ftc',slMax:99,tpR:[1,2,3],exit:'T2'}],
['ورود در FTC، تارگت R، سه قسمت',{entry:'ftc',slMax:99,tpR:[1,2,3],exit:'thirds'}],
['ورود در FTC فقط پیوت ساختار، تارگت R، خروج T1',{entry:'ftc',slMax:99,tpR:[1,2,3],levels:'S'}],
['ورود در FTC فقط پیوت ساختار، تارگت R، خروج T2',{entry:'ftc',slMax:99,tpR:[1,2,3],levels:'S',exit:'T2'}],
['ورود در FTC + شکست گره + هم‌جهت، R، خروج T1',{entry:'ftc',slMax:99,tpR:[1,2,3],nodeBreak:true,htf:true}],
].map(([n,p])=>[n,Object.assign({},B,p)]);
