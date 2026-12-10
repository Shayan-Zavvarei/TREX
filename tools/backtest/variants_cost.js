const B={levels:'SP',minStop:0.3};
const C=+(process.env.BT_COST||0);
module.exports=[['مرجع: تریگرلاین، خروج T1',{}],
['FTC، تارگت ATR، خروج T1',{entry:'ftc',slMax:99}],
['FTC، تارگت R، خروج T1',{entry:'ftc',slMax:99,tpR:[1,2,3]}],
['FTC، تارگت R، خروج T2',{entry:'ftc',slMax:99,tpR:[1,2,3],exit:'T2'}],
['FTC، تارگت R، سه قسمت',{entry:'ftc',slMax:99,tpR:[1,2,3],exit:'thirds'}],
['FTC، تارگت R، خروج T2، حداقل استاپ ۰.۶',{entry:'ftc',slMax:99,tpR:[1,2,3],exit:'T2',minStop:0.6}],
['FTC، تارگت R، خروج T2، حداقل استاپ ۱',{entry:'ftc',slMax:99,tpR:[1,2,3],exit:'T2',minStop:1}],
].map(([n,p])=>[n,Object.assign({},B,{costAtr:C},p)]);
