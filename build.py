import json,glob,pathlib,re,shutil,sys,zipfile
sys.path.insert(0,str(pathlib.Path(__file__).parent/'tools'))
root=pathlib.Path(__file__).parent; src=root/'src'
import brain4, worldmap as WM

# ---- данные
d=json.loads((src/'data.json').read_text())
d['lessons']={}
for f in sorted(glob.glob(str(pathlib.Path(__file__).parent/'lessons'/'m1-d*.json'))):
    l=json.load(open(f))
    if l['day']>1: d['lessons'][l['day']]=l
def js(o): return json.dumps(o,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')

# ---- мозг: цвета → CSS-переменные темы
svg=brain4.brain_svg('',300,'bz')
for k,c in brain4.REG_COL.items():
    svg=svg.replace(f'stop-color="{c}"',f'style="stop-color:var(--r-{k})"')
svg=svg.replace('<stop offset="0" stop-color="#fff"','<stop offset="0" style="stop-color:var(--brain-f1)"').replace('stop-color="#EFE9F8"','style="stop-color:var(--brain-f2)"')
svg=svg.replace('stroke="rgba(21,26,51,.28)"','style="stroke:var(--brain-line)"').replace('stroke="rgba(21,26,51,.08)"','style="stroke:var(--brain-fold)"')
svg=svg.replace(' width="300"',' width="100%"')
left=re.findall(r'#[0-9A-Fa-f]{3,8}|rgba?\([^)]*\)',svg); assert not left,left
BREG={'name':brain4.REG_NAME,'role':brain4.REG_ROLE,'skill':brain4.SKILL_REG}

# ---- карты в карточках фактов (места — черновик)
CW,CH=270,112
V,O,G='#5B4BD8','#E0701F','#0B7F70'
PINS={
 '1:0':[('Париж',48.85,2.35,V,'здесь рассчитали, где искать планету'),('Берлин',52.5,13.4,O,'здесь её нашли в телескоп')],
 '1:1':[('Юго-восток Англии',51.2,0.9,V,'где изображали «армию вторжения»'),('Па-де-Кале',50.9,1.8,O,'где немцы ждали высадку'),('Нормандия',49.3,-0.6,G,'где высадка произошла на деле')],
 '1:2':[('Принсипи',1.6,7.4,V,'Гвинейский залив, Африка'),('Собрал',-3.7,-40.3,O,'Бразилия, Южная Америка')],
 '2:0':[('Милан',45.47,9.19,V,'здесь работал Скиапарелли'),('Флагстафф',35.2,-111.65,O,'обсерватория Ловелла, США')],
 '2:1':[('Прага',50.08,14.43,V,'здесь в 2006 году принято определение планеты')],
 '2:2':[('Пилтдаун',50.99,0.06,V,'место находки, Англия')],
 '3:0':[('Река Суон',-31.95,115.86,V,'Западная Австралия, где увидели чёрных лебедей')],
 '3:2':[('Санкт-Петербург',59.93,30.34,V,'здесь Менделеев составил таблицу'),('Париж',48.85,2.35,O,'здесь открыли галлий')],
 '5:0':[('Сохо, Лондон',51.513,-0.136,V,'район Брод-стрит и вспышки холеры')],
 '6:1':[('Берлин',52.52,13.4,V,'здесь жил и выступал конь Ганс')],
 '6:2':[('Нанси',48.69,6.18,V,'город, где работал Блондло')],
 '7:0':[('Перт',-31.95,115.86,V,'Западная Австралия, где работали Маршалл и Уоррен')],
 '7:2':[('Александрия',31.2,29.95,V,'здесь Эратосфен измерял тень'),('Асуан (Сиена)',24.09,32.9,O,'город, где в полдень не было тени')],
}
def region(pins):
    lats=[p[1] for p in pins]; lons=[p[2] for p in pins]
    cx=(min(lons)+max(lons))/2; cy=(min(lats)+max(lats))/2
    span=max(46,(max(lons)-min(lons))*1.5+16, (max(lats)-min(lats))*1.5*CW/CH+16)
    lon0,lon1=cx-span/2,cx+span/2; h=span*CH/CW
    lat0,lat1=cy+h/2,cy-h/2
    if lat0>82: lat0,lat1=82,82-h
    if lat1<-60: lat1,lat0=-60,-60+h
    step=span/92
    sx=CW/(lon1-lon0); sy=CH/(lat0-lat1); dots=[]
    lon=lon0+step/2
    while lon<lon1:
        lat=lat0-step/2
        while lat>lat1:
            p=(lon,lat)
            if any(WM.inside(p,poly) for poly in WM.LAND.values()) and not any(WM.inside(p,hh) for hh in WM.HOLES):
                dots.append(f'M{(lon-lon0)*sx:.1f} {(lat0-lat)*sy:.1f}h0')
            lat-=step
        lon+=step
    out=[{'x':round((p[2]-lon0)*sx,1),'y':round((lat0-p[1])*sy,1),'name':p[0],'col':p[3]} for p in pins]
    return {'dots':''.join(dots),'dot':round(step*sx*.55,1),'pins':out,'places':[{'col':p[3],'name':p[0],'t':p[4]} for p in pins]}
FACT_MAPS={k:region(v) for k,v in PINS.items()}
for k in PINS:
    dd,i=map(int,k.split(':'))
    lesson=d['lesson'] if dd==1 else d['lessons'][dd]
    assert i<len(lesson['fun_facts']),k

order=['core.js','viz.js','ui.js','lesson.js','progress.js','gl_engine.js','rest.js']
code='\n'.join((src/f).read_text() for f in order)
FONTS='<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500;600&family=Lora:ital,wght@1,500;1,600&display=swap">'
EARLY="<script>try{var p=localStorage.getItem('ia-theme')||'light',t=p==='system'?(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'):p;document.documentElement.setAttribute('data-theme',t)}catch(e){document.documentElement.setAttribute('data-theme','light')}</script>"
body=f'''<title>Интеллектуальная академия</title>
{FONTS}
<style>{(src/'style.css').read_text()}</style>
{EARLY}
<div id="app"></div>
<script>const DATA={js(d)};
const BRAIN_SVG={js(svg)};
const BREG={js(BREG)};
const FACT_MAPS={js(FACT_MAPS)};
{code}</script>
'''
(root/'artifact.html').write_text(body)
app=root/'app'; app.mkdir(exist_ok=True)
(app/'index.html').write_text('<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#F7F3EC"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><link rel="manifest" href="./manifest.webmanifest"><link rel="apple-touch-icon" href="./apple-touch-icon.png"><style>[hidden]{display:none!important}body{margin:0}</style></head><body>\n'+body+'</body></html>\n')
for f in ['icon-192.png','icon-512.png','apple-touch-icon.png']: shutil.copy(root/'icons'/f,app/f)
mf={"name":"Интеллектуальная академия","short_name":"Академия","start_url":"./index.html","display":"standalone","background_color":"#F7F3EC","theme_color":"#F7F3EC","lang":"ru","icons":[{"src":"./icon-192.png","sizes":"192x192","type":"image/png"},{"src":"./icon-512.png","sizes":"512x512","type":"image/png"}]}
(app/'manifest.webmanifest').write_text(json.dumps(mf,ensure_ascii=False,indent=2))
(app/'sw.js').write_text("""const CACHE='ia-academy-v10';const ASSETS=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('ia-academy')&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(fetch(e.request).then(r=>{if(r.ok){const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('./index.html'))))});
""")
with zipfile.ZipFile(root/'intellectual_academy_v10.zip','w',zipfile.ZIP_DEFLATED) as z:
    for f in sorted(app.iterdir()): z.write(f,f.name)
print('ok',len(body)//1024,'KB; lessons',sorted(d['lessons']),'maps',len(FACT_MAPS))
