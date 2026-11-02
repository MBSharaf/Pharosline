# Builds the Pharosline organic posts + carousels (1080x1350 PNG) from the slide data below.
# Run:  python build.py   (needs Chrome or Edge; fonts load from Google Fonts, so stay online)
import os, random, subprocess, pathlib

HERE = pathlib.Path(__file__).resolve().parent
OUT = HERE.parent
LOGO = pathlib.Path(r'D:\pharosline\assets\img\icon-512.png').as_uri()
BROWSERS = [r'C:\Program Files\Google\Chrome\Application\chrome.exe',
            r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe']

FONTS = ('<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800;900'
         '&family=Big+Shoulders+Display:wght@800;900&family=Familjen+Grotesk:wght@500;600&display=block">'
         '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600'
         '&text=PHAROSLINE&display=block">')

CSS = r"""
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1080px;height:1350px;overflow:hidden}
body{font-family:'Cairo',sans-serif;-webkit-font-smoothing:antialiased}
.c{width:1080px;height:1350px;position:relative;overflow:hidden;padding:96px 84px 170px}
.night{background:radial-gradient(900px 700px at 80% 105%,rgba(221,153,51,.30),transparent 60%),
  radial-gradient(600px 500px at 0% 0%,rgba(221,153,51,.10),transparent 60%),#121110;color:#F2ECDF}
.paper{background:radial-gradient(900px 700px at 15% 110%,rgba(221,153,51,.22),transparent 60%),#F2ECDF;color:#141414}
.ht{position:absolute;inset:0;pointer-events:none;opacity:.10;
  background-image:radial-gradient(currentColor 1.6px,transparent 1.8px);background-size:14px 14px;
  -webkit-mask-image:linear-gradient(200deg,#000 0%,transparent 55%)}
.top{display:flex;justify-content:space-between;align-items:center;margin-bottom:56px;position:relative}
.kick{background:#DD9933;color:#141414;font-weight:800;font-size:30px;padding:8px 26px;border-radius:999px}
.idx{font-family:'Familjen Grotesk';font-weight:600;font-size:24px;letter-spacing:.18em;opacity:.65;direction:ltr}
h1{font-weight:900;font-size:104px;line-height:1.22;letter-spacing:-.5px;position:relative}
h1.m{font-size:84px} h1.s{font-size:70px}
h2{font-weight:900;font-size:66px;line-height:1.25;position:relative}
.a{color:#DD9933}
.mark{background:linear-gradient(transparent 58%,rgba(221,153,51,.55) 58%);padding:0 6px}
.sub{font-weight:600;font-size:40px;line-height:1.6;margin-top:30px;opacity:.88;position:relative}
.body{font-weight:600;font-size:38px;line-height:1.7;opacity:.9;position:relative}
.tape{position:absolute;width:170px;height:46px;background:rgba(221,153,51,.88);transform:rotate(-7deg);z-index:3}
.card{position:relative;border:3px solid #141414;background:#F2ECDF;color:#141414;border-radius:18px;
  padding:34px 38px;box-shadow:12px 12px 0 #141414}
.night .card{border-color:#F2ECDF;box-shadow:12px 12px 0 #DD9933}
.ink{background:#141414;color:#F2ECDF}
.chips{display:flex;flex-wrap:wrap;gap:16px;margin-top:44px;position:relative}
.chip{border:2px solid currentColor;border-radius:999px;padding:8px 26px;font-weight:700;font-size:32px}
.chip b{color:#DD9933}
.big{font-family:'Big Shoulders Display';font-weight:900;line-height:.82;direction:ltr}
.outline{color:transparent;-webkit-text-stroke:4px #DD9933}
.foot{position:absolute;left:84px;right:84px;bottom:56px;display:flex;align-items:center;justify-content:space-between;direction:ltr}
.brand{display:flex;align-items:center;gap:16px}
.brand img{width:62px;height:62px;border-radius:12px;background:#F2ECDF}
.paper .brand img{box-shadow:4px 4px 0 #141414}
.brand span{font-family:'Cormorant Garamond';font-weight:600;font-size:34px;letter-spacing:.16em}
.tl{flex:1;margin:0 36px;height:30px;position:relative;
  background:repeating-linear-gradient(90deg,currentColor 0 2px,transparent 2px 22px);opacity:.35;
  -webkit-mask-image:linear-gradient(transparent 55%,#000 55%)}
.tlbar{position:absolute;left:0;top:0;height:30px}
.tlbar i{position:absolute;top:-6px;bottom:0;width:4px;background:#DD9933;right:0}
.tlbar u{position:absolute;left:0;right:0;bottom:0;height:6px;background:#DD9933}
.swipe{font-weight:800;font-size:30px;direction:rtl;display:flex;align-items:center;gap:12px}
.swipe em{font-style:normal;font-family:'Familjen Grotesk';font-size:40px;color:#DD9933}
.torn{position:absolute;left:0;right:0;background:#F2ECDF;color:#141414}
.row{display:flex;gap:22px;align-items:stretch}
ul.ok{list-style:none;margin-top:26px}
ul.ok li{font-weight:700;font-size:35px;line-height:1.55;padding:10px 0 10px;display:flex;gap:18px;align-items:flex-start}
ul.ok li:before{content:'';flex:0 0 22px;height:22px;margin-top:18px;background:#DD9933;border-radius:5px;box-shadow:3px 3px 0 #141414}
.night ul.ok li:before{box-shadow:none}
"""

def torn_clip(seed, top=True):
    random.seed(seed)
    pts, x = [], 0
    while x < 100:
        pts.append(f'{x:.1f}% {random.uniform(0, 2.2):.2f}%')
        x += random.uniform(1.2, 3.2)
    pts.append('100% 1%')
    return 'polygon(' + ','.join(pts) + ',100% 100%,0% 100%)'

def foot(i, n, swipe):
    pct = 100 * i / n if n > 1 else 100
    right = '<div class="swipe">اسحب <em>&larr;</em></div>' if swipe else '<div style="width:10px"></div>'
    tl = (f'<div class="tl" style="opacity:1;-webkit-mask-image:none;background:none">'
          f'<div class="tl" style="position:absolute;inset:0;margin:0"></div>'
          f'<div class="tlbar" style="width:{pct:.0f}%"><u></u><i></i></div></div>')
    return (f'<div class="foot"><div class="brand"><img src="{LOGO}"><span>PHAROSLINE</span></div>'
            f'{tl}{right}</div>')

def page(theme, inner, i=1, n=1, swipe=False):
    return (f'<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">{FONTS}<style>{CSS}</style></head>'
            f'<body><div class="c {theme}"><div class="ht"></div>{inner}{foot(i, n, swipe)}</div></body></html>')

def top(kick, idx):
    return f'<div class="top"><div class="kick">{kick}</div><div class="idx">{idx}</div></div>'

# ---------------------------------------------------------------- POSTS
POSTS = {}

POSTS['Post_01_الموقع_مش_مصاريف'] = [page('night', top('رأي ممكن يزعل ناس', 'PHAROSLINE / 01') + """
<h1>الموقع<br><span class="a">مش مصاريف.</span></h1>
<p class="sub" style="font-size:46px;margin-top:40px">ده موظف مبيعات شغال <span class="mark">24 ساعة</span>…<br>ولا بياخد إجازة، ولا بيقفل الموبايل.</p>
<div class="card" style="margin-top:70px">
 <div class="tape" style="top:-24px;left:50px"></div>
 <div style="font-weight:800;font-size:34px;margin-bottom:6px;opacity:.7">بيعمل إيه وانت مش موجود؟</div>
 <ul class="ok">
  <li>بيعرّف الناس بيك وبشغلك</li>
  <li>بيرد على الأسئلة اللي بتتكرر كل يوم</li>
  <li>بيستقبل طلبات وحجوزات وانت نايم</li>
 </ul>
</div>""")]

POSTS['Post_02_صفحة_فيسبوك_ولا_موقع'] = [page('paper', top('مقارنة', 'SOCIAL VS WEBSITE') + """
<h1 class="s">صفحة السوشيال<br>ولا <span class="mark">موقع؟</span></h1>
<div style="margin-top:36px;border:3px solid #141414;border-radius:18px;overflow:hidden;box-shadow:12px 12px 0 #141414;background:#F2ECDF">
 <div class="row" style="gap:0;font-weight:900;font-size:34px">
  <div style="flex:0 0 190px;padding:16px 22px"></div>
  <div style="flex:1;padding:20px 24px;border-right:3px solid #141414;opacity:.6">صفحة السوشيال</div>
  <div style="flex:1;padding:20px 24px;border-right:3px solid #141414;background:#141414;color:#DD9933">موقعك</div>
 </div>
 """ + ''.join(f"""
 <div class="row" style="gap:0;border-top:3px solid #141414;font-size:28px;line-height:1.4">
  <div style="flex:0 0 190px;padding:14px 22px;font-weight:900">{k}</div>
  <div style="flex:1;padding:14px 22px;border-right:3px solid #141414;font-weight:600;opacity:.7">{a}</div>
  <div style="flex:1;padding:14px 22px;border-right:3px solid #141414;font-weight:800;background:rgba(221,153,51,.22)">{b}</div>
 </div>""" for k, a, b in [
    ('الملكية', 'المنصة صاحبة البيت', 'انت صاحب البيت'),
    ('الظهور', 'الخوارزمية تحدد مين يشوفك', 'اللي بيدوّر على جوجل يلاقيك'),
    ('الشكل', 'نفس القالب زي الكل', 'هوية براندك انت'),
    ('الثقة', 'أي حد يقدر يعمل صفحة', 'بيقول إنك بيزنس حقيقي'),
    ('الطلبات', 'رسايل متلخبطة في الإنبوكس', 'طلب واضح بكل التفاصيل'),
 ]) + """
</div>
<p class="sub" style="font-weight:800;font-size:38px;margin-top:34px">السوشيال بيجيبلك الناس…<br><span style="background:#141414;color:#DD9933;padding:2px 14px">والموقع بيقفل البيعة.</span></p>""")]

POSTS['Post_03_اكتب_اسمك_على_جوجل'] = [page('night', top('جرّب دلوقتي', 'PHAROSLINE / 03') + """
<h1 class="m">اكتب اسم شغلك<br>على جوجل <span class="a">دلوقتي.</span></h1>
<div class="card" style="margin-top:56px;border-radius:999px;padding:24px 40px;display:flex;align-items:center;gap:24px;box-shadow:10px 10px 0 #DD9933">
 <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#141414" stroke-width="2.6"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>
 <span style="font-weight:700;font-size:38px;opacity:.55">اسم نشاطك + منطقتك</span>
 <span style="margin-right:auto;width:4px;height:44px;background:#DD9933"></span>
</div>
<h2 style="margin-top:70px">لقيت إيه؟</h2>
<div style="display:flex;flex-direction:column;gap:22px;margin-top:30px">
 <div class="row" style="align-items:center;gap:22px;font-weight:800;font-size:38px"><span class="big" style="font-size:70px;color:#DD9933;width:60px">1</span> موقعك، وفيه كل حاجة عنك</div>
 <div class="row" style="align-items:center;gap:22px;font-weight:800;font-size:38px"><span class="big" style="font-size:70px;color:#DD9933;width:60px">2</span> صفحة فيسبوك وبس</div>
 <div class="row" style="align-items:center;gap:22px;font-weight:800;font-size:38px"><span class="big" style="font-size:70px;color:#DD9933;width:60px">3</span> مفيش حاجة… أو لقيت <span class="mark" style="color:#F2ECDF">منافسك</span></div>
</div>
<p class="sub" style="font-size:34px;margin-top:56px;opacity:.75">قولّنا في الكومنت لقيت إيه، واكتب نوع نشاطك<br>وإحنا نقولك موقعك المفروض يبقى شكله إيه.</p>""")]

# ---------------------------------------------------------------- CAROUSEL 1 · checklist
C1 = []
ITEMS = [
    ('يفتح بسرعة<br>على الموبايل', 'افتحه من تليفونك على نت الموبايل، مش الواي فاي. لو انت زهقت وانت مستني، عميلك هيقفل ويمشي.'),
    ('العميل يفهمك<br>في 5 ثواني', 'أول شاشة لازم تقول: انت مين، بتقدّم إيه، ولمين. من غير ما حد يحتاج يعمل سكرول.'),
    ('زرار تواصل<br>واضح', 'واتساب أو اتصال أو فورم… في مكان باين في كل صفحة. محدش هيقعد يدوّر على رقمك.'),
    ('صور حقيقية<br>لشغلك', 'صور منتجك أو مكانك أو فريقك بتبني ثقة أكتر من أي صورة جاهزة من على النت.'),
    ('جوجل يقدر<br>يقراه', 'عنوان ووصف مظبوط لكل صفحة، وروابط نضيفة. ده أقل SEO أساسي علشان تظهر في البحث.'),
    ('القفل الصغير<br>(HTTPS)', 'لو المتصفح كاتب «غير آمن» جنب اسم موقعك، ناس كتير هتقفل الصفحة من غير ما تفكر.'),
    ('مين معاك<br>بعد التسليم؟', 'اسأل قبل ما تدفع: لو حاجة وقفت، مين هيصلّحها؟ وفي خلال قد إيه؟'),
]
N1 = len(ITEMS) + 2
C1.append(page('night', top('Checklist', f'01 / {N1:02d}') + """
<div class="big outline" style="font-size:330px;position:absolute;left:60px;top:250px;opacity:.9">7</div>
<div class="tape" style="top:150px;left:330px;transform:rotate(5deg)"></div>
<h1 style="margin-top:40px">قبل ما موقعك<br>ينزل…<br><span class="a">اتأكد من<br>السبعة دول.</span></h1>
<p class="sub" style="margin-top:44px">احفظ البوست، هتحتاجه قبل التسليم.</p>""", 1, N1, True))
for k, (t, b) in enumerate(ITEMS, start=1):
    theme = 'paper' if k % 2 else 'night'
    extra = ''
    if k == 7:
        extra = ('<div class="card ink" style="margin-top:56px;border-color:#141414;box-shadow:12px 12px 0 #DD9933">'
                 '<div style="font-weight:800;font-size:34px;line-height:1.6">في فاروس لاين: <span class="a">دعم فني 6 شهور</span> مع كل موقع.</div></div>')
    C1.append(page(theme, top(f'رقم {k}', f'{k+1:02d} / {N1:02d}') + f"""
<div class="big {'outline' if theme=='night' else ''}" style="font-size:300px;{'color:#DD9933;' if theme=='paper' else ''}margin-bottom:10px">{k:02d}</div>
<h1 class="m">{t}</h1>
<div class="card" style="margin-top:50px"><div class="tape" style="top:-24px;left:40px"></div><p class="body" style="opacity:1;font-size:42px">{b}</p></div>
{extra}""", k + 1, N1, True))
C1.append(page('night', top('سؤال سريع', f'{N1:02d} / {N1:02d}') + """
<h1 class="m">موقعك فيه<br><span class="a">كام واحدة</span><br>من السبعة؟</h1>
<p class="sub">قولّنا الرقم في الكومنت.</p>
<div class="card" style="margin-top:64px">
 <div class="tape" style="top:-24px;right:50px;transform:rotate(6deg)"></div>
 <p class="body" style="opacity:1;font-weight:700">عايز تراجع موقعك الحالي، أو تبدأ موقع جديد صح من أول يوم؟<br><span style="background:#141414;color:#DD9933;padding:2px 14px;font-weight:900">احجز استشارة فنية.</span></p>
</div>
<div class="chips"><span class="chip">احفظ البوست</span><span class="chip">ابعته لحد محتاجه</span></div>""", N1, N1, False))

# ---------------------------------------------------------------- CAROUSEL 2 · which website type
C2 = []
N2 = 7
WF = {  # small CSS wireframes for each website type
 'landing': '<div style="display:flex;flex-direction:column;gap:12px"><i style="height:18px;width:60%"></i><i style="height:90px"></i><i style="height:18px;width:80%"></i><i style="height:46px;width:45%;background:#DD9933"></i></div>',
 'business': '<div style="display:flex;flex-direction:column;gap:12px"><div style="display:flex;gap:10px"><i style="height:16px;flex:1"></i><i style="height:16px;flex:1"></i><i style="height:16px;flex:1"></i><i style="height:16px;flex:1"></i><i style="height:16px;flex:1"></i></div><i style="height:70px"></i><div style="display:flex;gap:10px"><i style="height:60px;flex:1"></i><i style="height:60px;flex:1"></i><i style="height:60px;flex:1;background:#DD9933"></i></div></div>',
 'store': '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px"><i style="height:62px"></i><i style="height:62px"></i><i style="height:62px"></i><i style="height:62px"></i><i style="height:62px;background:#DD9933"></i><i style="height:62px"></i><i style="height:22px;grid-column:span 3"></i></div>',
}
WF_CSS = '<style>.wf i{display:block;background:#8C877C;opacity:.55;border-radius:6px}.wf i[style*="DD9933"]{opacity:1}</style>'

def type_slide(i, kick, name, en, desc, fits, wf, theme):
    return page(theme, WF_CSS + top(kick, f'{i:02d} / {N2:02d}') + f"""
<div class="row" style="align-items:flex-end;justify-content:space-between">
 <div><div class="idx" style="font-size:28px;opacity:.6;text-align:right">{en}</div><h1 class="m">{name}</h1></div>
 <div class="card wf" style="width:300px;padding:22px;flex:0 0 300px">{WF[wf]}</div>
</div>
<p class="body" style="margin-top:40px;font-size:40px;font-weight:700">{desc}</p>
<div class="card" style="margin-top:44px">
 <div style="font-weight:900;font-size:34px">مناسب ليك لو:</div>
 <ul class="ok">{''.join(f'<li>{f}</li>' for f in fits)}</ul>
</div>""", i, N2, True)

C2.append(page('night', top('دليل سريع', f'01 / {N2:02d}') + """
<h1 class="m">صفحة هبوط؟<br>موقع شركة؟<br><span class="a">ولا متجر؟</span></h1>
<p class="sub">تلات أنواع… والاختيار الغلط بيكلّفك فلوس ووقت.<br>اعرف انت محتاج إيه في دقيقة.</p>
<div class="row" style="margin-top:70px;gap:26px">
 <div class="card wf" style="flex:1;padding:22px;transform:rotate(-3deg)">""" + WF['landing'] + """</div>
 <div class="card wf" style="flex:1;padding:22px;transform:translateY(-24px)">""" + WF['business'] + """</div>
 <div class="card wf" style="flex:1;padding:22px;transform:rotate(3deg)">""" + WF['store'] + """</div>
</div>""" + WF_CSS, 1, N2, True))
C2.append(type_slide(2, 'النوع الأول', 'صفحة هبوط', 'LANDING PAGE',
    'صفحة واحدة، ليها هدف واحد: العميل يطلب أو يحجز.',
    ['عندك منتج أو خدمة واحدة', 'بتعمل إعلانات ومحتاج مكان يحوّل الزيارات لطلبات', 'بتجرّب فكرة جديدة وعايز تبدأ بسرعة'], 'landing', 'paper'))
C2.append(type_slide(3, 'النوع التاني', 'موقع شركة', 'BUSINESS WEBSITE',
    'كذا صفحة بتعرّف الناس بيك: انت مين، خدماتك، شغلك، وإزاي يوصلولك.',
    ['شركة، عيادة، مكتب، أو مركز تدريب', 'عندك أكتر من خدمة', 'عايز ثقة وظهور على جوجل'], 'business', 'night'))
C2.append(type_slide(4, 'النوع التالت', 'متجر إلكتروني', 'E-COMMERCE STORE',
    'كتالوج منتجات وسلة وإتمام طلب… العميل يشتري من غير ما يكلّمك.',
    ['بتبيع هدوم أو تجميل أو منتجات محلية', 'عندك منتجات كتير بمقاسات وألوان', 'الطلبات في الإنبوكس بقت كتير ومتلخبطة'], 'store', 'paper'))
Q = [('بتبيع منتجات كتير أونلاين؟', 'متجر إلكتروني'),
     ('عندك أكتر من خدمة ومحتاج تعرّف بنفسك؟', 'موقع شركة'),
     ('عندك عرض واحد أو بتعمل إعلانات؟', 'صفحة هبوط')]
C2.append(page('night', top('اختار في 3 أسئلة', f'05 / {N2:02d}') + """
<h1 class="s">لسه مش متأكد؟<br><span class="a">جاوب بأيوه أو لأ.</span></h1>
<div style="margin-top:50px;display:flex;flex-direction:column;gap:30px">""" + ''.join(f"""
 <div class="row" style="align-items:center;gap:20px">
  <div class="card" style="flex:1;padding:26px 30px"><div style="font-weight:800;font-size:34px;line-height:1.5">{q}</div></div>
  <div style="font-weight:900;font-size:28px;color:#DD9933;white-space:nowrap">أيوه &larr;</div>
  <div style="flex:0 0 280px;background:#DD9933;color:#141414;border-radius:14px;padding:22px 20px;font-weight:900;font-size:32px;text-align:center">{a}</div>
 </div>
 {'<div style="font-weight:700;font-size:28px;opacity:.6;padding-right:30px">لأ؟ كمّل للسؤال اللي بعده &darr;</div>' if n < 2 else ''}""" for n, (q, a) in enumerate(Q)) + """
</div>""", 5, N2, True))
PRICES = [('صفحة هبوط', '5,000', '4,000'), ('موقع شركة · 5 صفحات', '9,000', '7,000'), ('متجر إلكتروني', '20,000', '16,000')]
C2.append(page('paper', top('والأسعار؟', f'06 / {N2:02d}') + """
<h1 class="s">كل نوع وليه <span class="mark">باقته.</span></h1>
<div style="display:flex;flex-direction:column;gap:24px;margin-top:40px">""" + ''.join(f"""
 <div class="card row" style="justify-content:space-between;align-items:center;padding:18px 36px">
  <div style="font-weight:900;font-size:40px">{n}</div>
  <div style="text-align:left;direction:ltr"><div style="font-family:'Big Shoulders Display';font-weight:800;font-size:34px;opacity:.5;text-decoration:line-through">{b}</div>
   <div class="row" style="align-items:baseline;gap:10px;direction:rtl"><span class="big" style="font-size:76px">{a}</span><span style="font-weight:800;font-size:30px">جنيه</span></div></div>
 </div>""" for n, b, a in PRICES) + """
</div>
<div class="card ink" style="margin-top:36px;padding:22px 34px;border-color:#141414;box-shadow:12px 12px 0 #DD9933">
 <ul class="ok" style="margin-top:0">
  <li style="font-size:31px">كل الباقات معاها دعم فني 6 شهور</li>
  <li style="font-size:31px">الدومين والاستضافة على حسابك، وإحنا بنساعدك تجهزهم</li>
 </ul>
</div>""", 6, N2, True))
C2.append(page('night', top('لسه محتار؟', f'07 / {N2:02d}') + """
<h1 class="m">احكيلنا فكرتك…<br><span class="a">وإحنا نقولك<br>بصراحة.</span></h1>
<p class="sub">في الاستشارة الفنية بنسمعك، ونرشّحلك النوع اللي يناسبك، حتى لو طلع أصغر باقة.</p>
<div class="card" style="margin-top:60px;text-align:center">
 <div class="tape" style="top:-24px;left:60px"></div>
 <div style="font-weight:900;font-size:50px">احجز استشارة فنية</div>
 <div style="font-weight:700;font-size:30px;opacity:.7;margin-top:6px">من اللينك في البايو</div>
</div>
<div class="chips"><span class="chip">شيّره لحد ناوي يعمل موقع</span></div>""", 7, N2, False))

SETS = dict(POSTS)
SETS['Carousel_01_7_حاجات_قبل_ما_موقعك_ينزل'] = C1
SETS['Carousel_02_تعمل_أنهي_نوع_موقع'] = C2

def render():
    browser = next(b for b in BROWSERS if os.path.exists(b))
    for name, slides in SETS.items():
        d = OUT / name
        d.mkdir(exist_ok=True)
        for i, html in enumerate(slides, start=1):
            src = HERE / 'html' / f'{name}_{i:02d}.html'
            src.parent.mkdir(exist_ok=True)
            src.write_text(html, encoding='utf-8')
            png = d / (f'slide_{i:02d}.png' if len(slides) > 1 else 'post.png')
            subprocess.run([browser, '--headless=new', '--disable-gpu', '--hide-scrollbars',
                            '--force-device-scale-factor=1', '--window-size=1080,1350',
                            '--virtual-time-budget=10000', '--allow-file-access-from-files',
                            f'--screenshot={png}', src.as_uri()], check=True,
                           stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            print(png.relative_to(OUT))

if __name__ == '__main__':
    render()
