# بک‌تست آفلاین ستاپ‌ها

پورت جاوااسکریپت منطق اندیکاتور (`pine/trex_v0.2_setup5.pine`) برای آزمودن تغییرات روی داده‌ی واقعی طلا، قبل از نوشتن آن‌ها در Pine.

- دریافت داده: `python3 tools/backtest/fetch.py` (فیوچرز طلا GC=F از یاهو؛ یک‌ساعته ۲ سال، ۵ و ۱۵ دقیقه ۶۰ روز)
- اجرای همه‌ی حالت‌ها: `node tools/backtest/grid.js` (یک‌ساعته)، یا `BT_FILE=gc_5m.csv BT_TF=5 node tools/backtest/grid.js`
- «سود متوسط» با فرض بستن کل معامله در T1 است، بدون اسپرد و کمیسیون.
- مرز کندل‌های ۴ ساعته و روزانه تقریبی است (شروع روز ساعت ۱۸ نیویورک) و ممکن است با TVC:GOLD در تریدینگ‌ویو کمی فرق کند.
- چند نماد با هم (طلا، نقره و پنج جفت‌ارز، یک‌ساعته): `node tools/backtest/multi2.js`. فایل حالت‌ها با `BT_V` انتخاب می‌شود، مثلاً `BT_V=./variants_cost.js`.
- هزینه‌ی هر معامله: `BT_COST=0.05` (بر حسب ATR تریگر) در `variants_cost.js`.
- گزینه‌های `bt.js` که در اندیکاتور ۰٫۳ هستند: `entry:'ftc'` (لیمیت روی FTC)، `minStop`، `tpR` (تارگت بر حسب R)، `exit` (`T1`، `T2`، `T3` یا `thirds`) و `costAtr`.
- ترتیب در کندلی که لیمیت پر می‌شود: پر شدن، بعد بررسی استاپ در همان کندل، بعد ابطال با کلوز. مثل یک سفارش لیمیت واقعی.
- ستاپ ۳ (شکست): `setup:3` در `bt.js`، با گزینه‌های `brkRange`، `brkShadow`، `brkDist`، `brkShOpp`، `lv3`، `stop3`، `types`، `miss` و `pkgClose`. حالت‌ها در `variants_s3.js` هستند: `BT_V=./variants_s3.js node tools/backtest/multi2.js`.
- ورود ستاپ ۳ از گره (FTB): `e3:'node'`، با `nodeMin`، `momClose`، `nodeBuf` و `expireNode`. حالت‌ها در `variants_s3b.js` هستند.
- الگوی QM و TM: `setup:'qm'`، با `qTf` ('T' یا 'P')، `qCtx` ('any'، 'qm'، 'tm'، 'none')، `qTol`، `qThird`، `qOk`، `qEntry`، `qBuf`، `qLH`، `qExp0`، `qExp`، `qLvS` و `qStrict` (پیش‌فرض true: سطح باید قبل از شانه‌ی چپ تأیید شده باشد). حالت‌ها در `variants_qm.js` هستند و بررسی پایداری (دو نیمه‌ی داده با `win`) در `variants_qm_robust.js`.
- ستاپ‌های ۱، ۲ و ۱۰: `setup:1`، `setup:2` و `setup:10`. گزینه‌های مشترک: `lvA` ('SP' یا 'S')، `buf` و `wide`. ستاپ ۱: `maxTouch`، `armBars` و `inv1` ('htf' یعنی شکست سطح با کندل تایم خودش). ستاپ ۲: `dip`، `terr`، `e2` ('tl' یا 'neck') و `types2`. ستاپ ۱۰: `v10` ('both'، 'wick' یا '2b')، `e10` ('below' یا 'close')، `n2b` و `nVio`. حالت‌ها در `variants_s1210.js`، `variants_s1b.js` و `variants_s2_robust.js` هستند. برای پنجره‌ی زمانی، `win:[از,تا]` به‌صورت کسری از داده.
- مبدأ تارگت: `tpO:'swing'` تارگت‌ها را از سوینگ قبل از ورود (اکستریمم `swN` کندل آخر، پیش‌فرض ۱۰) اندازه می‌گیرد، نه از ورود (ص ۱۰۳). تارگتی که پشت ورود بیفتد تا `tpMin` برابر ریسک جلو برده می‌شود. با `tpR` کاری ندارد. مقایسه در `variants_tpo.js`.
- موتور: `engOld:true` موتور قدیم (پوشش و شکست با کلوز چارت). `keepBigC` شرط قدیمی کندل بزرگ برگشت. ستاپ TM: `qTmOld` تعریف قدیمی، `tmNear` (فاصله‌ی سطح از گردن × ATR سطح، پیش‌فرض ۱)، `tmEntry` ('rt' کندل ری‌تست، 'tml' کلوز از TML). مقایسه‌ها در `variants_eng.js` و `variants_tm.js`.
