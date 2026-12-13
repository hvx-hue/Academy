# Общие куски для артбордов «Intellectual OS»: токены, материалы, движение, движок сферы.
import math, random

FONTS = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,300..800&family=JetBrains+Mono:wght@500;600&display=swap">'

CSS = r"""
:root{--void:#04070F;--deep:#07101F;--ink:#0A1630;--line:rgba(255,255,255,.10);--line2:rgba(255,255,255,.18);
--t1:#EEF3FF;--t2:#A9B6D3;--t3:#8591AF;
--blue:#3D8BFF;--blue-fill:#2A62F5;--blue-deep:#1E4FD6;--teal:#2DD4BF;--violet:#8F7DFF;--amber:#F5B544;
--ease:cubic-bezier(.16,1,.3,1);--spring:cubic-bezier(.34,1.56,.64,1)}
html,body{margin:0;background:#04070F}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
body{font-family:Inter,-apple-system,BlinkMacSystemFont,"SF Pro Text","Segoe UI",sans-serif;color:var(--t1);-webkit-font-smoothing:antialiased;font-feature-settings:"cv11","ss03"}
button{font:inherit;color:inherit;cursor:pointer;border:0;background:none;padding:0}
a{color:inherit;text-decoration:none}
h1,h2,h3,p{margin:0}
.mono{font-family:"JetBrains Mono",ui-monospace,Menlo,monospace;font-size:11px;line-height:1.3;letter-spacing:.12em;text-transform:uppercase;color:var(--t3);font-weight:500}
.num{font-variant-numeric:tabular-nums}
.glass{position:relative;background:linear-gradient(180deg,rgba(255,255,255,.075),rgba(255,255,255,.028));border:1px solid var(--line);border-radius:24px;-webkit-backdrop-filter:blur(22px) saturate(150%);backdrop-filter:blur(22px) saturate(150%);box-shadow:inset 0 1px 0 rgba(255,255,255,.09),0 28px 60px -34px rgba(30,79,214,.55)}
.flat{background:rgba(255,255,255,.035);border:1px solid var(--line);border-radius:20px}
.btn{display:flex;align-items:center;justify-content:center;gap:10px;min-height:52px;padding:0 22px;border-radius:16px;font-weight:600;font-size:16px;letter-spacing:-.01em;color:#fff;background:linear-gradient(180deg,#3A74FF,#1E4FD6);box-shadow:inset 0 1px 0 rgba(255,255,255,.28),0 14px 34px -12px rgba(42,98,245,.9);transition:transform .25s var(--spring),box-shadow .3s,filter .3s}
.btn:active{transform:scale(.97)}
.btn[disabled]{opacity:.38;box-shadow:none;cursor:default}
.btn.ghost{background:rgba(255,255,255,.06);box-shadow:inset 0 0 0 1px var(--line2);color:var(--t1)}
.dot{width:8px;height:8px;border-radius:50%;flex:none}
.rise{animation:rise .9s var(--ease) both;animation-delay:var(--d,0s)}
@keyframes rise{from{opacity:0;transform:translateY(18px)}}
@keyframes fade{from{opacity:0}}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.35}}
@keyframes breathe{0%,100%{transform:scale(1);opacity:.9}50%{transform:scale(1.18);opacity:.45}}
@keyframes drift{0%,100%{transform:translate3d(0,0,0)}50%{transform:translate3d(0,-8px,0)}}
@keyframes ringdraw{from{stroke-dashoffset:var(--c)}}
@keyframes linedraw{from{stroke-dashoffset:var(--len)}}
@keyframes flow{to{stroke-dashoffset:-24}}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes grow{from{transform:scaleY(0)}}
@keyframes growx{from{transform:scaleX(0)}}
@keyframes pop{from{opacity:0;transform:scale(.6)}}
.ring-fg{fill:none;stroke-linecap:round;stroke-dasharray:var(--c);stroke-dashoffset:var(--o);animation:ringdraw 1.4s var(--ease) both;animation-delay:var(--d,.2s)}
.draw{stroke-dasharray:var(--len);stroke-dashoffset:0;animation:linedraw 1.6s var(--ease) both;animation-delay:var(--d,.2s)}
.flowline{stroke-dasharray:3 9;animation:flow 1.4s linear infinite}
.pulse{animation:pulse 3.2s ease-in-out infinite;animation-delay:var(--d,0s)}
.breathe{transform-box:fill-box;transform-origin:center;animation:breathe 3.6s ease-in-out infinite;animation-delay:var(--d,0s)}
.calm *,.calm *::before,.calm *::after{animation:none!important;transition:none!important}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
"""

# Движок сферы: частицы на canvas 2D. Яркие частицы = пройденный материал (кластерами),
# тусклые = впереди. Адаптивное качество, пауза вне экрана, статичный кадр при reduced motion.
SPHERE_JS = r"""
function particleSphere(canvas, o){
  var reduce = !!o.reduce, size = o.size || 300, lit = Math.max(0, Math.min(1, o.lit || 0));
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = size * dpr; canvas.height = size * dpr;
  var ctx = canvas.getContext('2d'); if (!ctx) return function(){};
  function sprite(c1, c2){
    var s = document.createElement('canvas'); s.width = s.height = 48; var g = s.getContext('2d');
    var r = g.createRadialGradient(24,24,0,24,24,24);
    r.addColorStop(0, c1); r.addColorStop(.3, c2); r.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = r; g.fillRect(0,0,48,48); return s;
  }
  var spLit = sprite('rgba(214,236,255,1)', 'rgba(61,139,255,.62)');
  var spTeal = sprite('rgba(210,255,248,1)', 'rgba(45,212,191,.6)');
  var spDim = sprite('rgba(165,185,245,.9)', 'rgba(80,104,200,.34)');
  var N = o.count || 900, pts = [], ga = Math.PI * (3 - Math.sqrt(5)), seed = 7;
  function rnd(){ seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  function hash(a,b,c){ var h = Math.sin(a*127.1 + b*311.7 + c*74.7) * 43758.5453; return h - Math.floor(h); }
  function build(n){
    pts = [];
    for (var i = 0; i < n; i++){
      var y = 1 - (i / (n - 1)) * 2, r = Math.sqrt(1 - y*y), th = ga * i;
      var x = Math.cos(th) * r, z = Math.sin(th) * r;
      var wx = x + Math.sin(y*5.1+z*3.3)*0.22, wy = y + Math.sin(z*4.7+x*2.9)*0.22, wz = z + Math.sin(x*4.3+y*3.7)*0.22;
      var rank = hash(Math.floor(wx*4.4), Math.floor(wy*4.4), Math.floor(wz*4.4)) * 0.88 + rnd() * 0.12;
      var on = rank < lit;
      pts.push({x:x, y:y, z:z, on:on, teal: on && rank < lit * 0.22, ph: rnd() * 6.283, k: 0.7 + rnd() * 0.6});
    }
  }
  build(N);
  var R = size * 0.52, cx = size/2, cy = size/2, rotY = 0.6, rotX = 0.38, tx = 0, ty = 0, cxT = 0, cyT = 0;
  var raf = 0, last = 0, slow = 0, frames = 0, visible = true, alive = true;
  function draw(t){
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.clearRect(0,0,size,size);
    var Rp = R*0.79, bg = ctx.createRadialGradient(cx,cy,Rp*0.2,cx,cy,Rp*1.12);
    bg.addColorStop(0,'rgba(20,50,120,.10)'); bg.addColorStop(.62,'rgba(40,90,220,.14)'); bg.addColorStop(.86,'rgba(90,140,255,.34)'); bg.addColorStop(1,'rgba(90,140,255,0)');
    ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(cx,cy,Rp*1.12,0,6.2832); ctx.fill();
    ctx.globalCompositeOperation = 'lighter';
    var ca = Math.cos(rotY), sa = Math.sin(rotY), cb = Math.cos(rotX + cyT), sb = Math.sin(rotX + cyT);
    for (var i = 0; i < pts.length; i++){
      var p = pts[i];
      var breath = 1 + Math.sin(t * 0.0008 * p.k + p.ph) * 0.018;
      var x = p.x * breath, y = p.y * breath, z = p.z * breath;
      var x1 = x * ca + z * sa, z1 = -x * sa + z * ca;
      var y1 = y * cb - z1 * sb, z2 = y * sb + z1 * cb;
      var depth = (z2 + 1) / 2;
      var f = 1 / (1.5 - z2 * 0.35);
      var px = cx + (x1 + cxT * 0.12) * R * f * 1.18, py = cy + y1 * R * f * 1.18;
      var s, a, img;
      if (p.on){ s = (2.8 + depth * 3.6) * (p.teal ? 1.12 : 1); a = 0.35 + depth * 0.65; img = p.teal ? spTeal : spLit; }
      else { s = 2.4 + depth * 2.4; a = 0.24 + depth * 0.5; img = spDim; }
      ctx.globalAlpha = a;
      ctx.drawImage(img, px - s, py - s, s * 2, s * 2);
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  }
  function frame(t){
    if (!alive) return;
    raf = requestAnimationFrame(frame);
    if (document.hidden || !visible) return;
    var dt = last ? t - last : 16; last = t;
    rotY += dt * 0.00011;
    cxT += (tx - cxT) * 0.06; cyT += (ty - cyT) * 0.06;
    draw(t);
    frames++; if (dt > 26) slow++;
    if (frames === 90){
      if (slow > 30 && pts.length > 360){ N = Math.round(N * 0.7); build(N); }
      frames = 0; slow = 0;
    }
  }
  function onMove(e){
    var b = canvas.getBoundingClientRect();
    tx = Math.max(-1, Math.min(1, ((e.clientX - b.left) / b.width - 0.5) * 2));
    ty = Math.max(-1, Math.min(1, ((e.clientY - b.top) / b.height - 0.5) * 2)) * 0.25;
  }
  var io = null;
  if (reduce){ draw(0); }
  else {
    if ('IntersectionObserver' in window){ io = new IntersectionObserver(function(es){ visible = es[0].isIntersecting; }); io.observe(canvas); }
    window.addEventListener('pointermove', onMove, {passive:true});
    raf = requestAnimationFrame(frame);
  }
  return function(){ alive = false; cancelAnimationFrame(raf); window.removeEventListener('pointermove', onMove); if (io) io.disconnect(); };
}
"""

def mark(i='mg', cls=''):
    return (f'<svg class="{cls}" viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><defs><linearGradient id="{i}" x1="0" y1="0" x2="1" y2="1">'
            f'<stop offset="0" stop-color="#3D8BFF"/><stop offset="1" stop-color="#8F7DFF"/></linearGradient></defs>'
            f'<rect x="1" y="1" width="30" height="30" rx="9" fill="#07101F" stroke="url(#{i})" stroke-width="1.4"/>'
            f'<g style="transform-origin:16px 16px;animation:spin 18s linear infinite"><circle cx="16" cy="16" r="8.5" fill="none" stroke="url(#{i})" stroke-width="1.6" stroke-dasharray="26 8" stroke-linecap="round"/><circle cx="16" cy="7.5" r="1.9" fill="#F5B544"/></g>'
            f'<circle cx="16" cy="16" r="3" fill="url(#{i})"/></svg>')

ICON = {
 'home':'<path d="M3.5 11 12 4l8.5 7M6 9.8V20h4.2v-5.6h3.6V20H18V9.8"/>',
 'course':'<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5zM5 19.5A1.5 1.5 0 0 0 6.5 21H19v-3M9.5 7.5h6"/>',
 'chart':'<path d="M4 20V5M4 20h16M8 16v-4M12.5 16V8M17 16v-6"/>',
 'diary':'<path d="M5 19.5 6 15 16.5 4.5a1.8 1.8 0 0 1 2.5 0l.5.5a1.8 1.8 0 0 1 0 2.5L9 18zM14.5 6.5l3 3"/>',
 'user':'<circle cx="12" cy="8.2" r="3.7"/><path d="M4.5 20c.6-3.6 3.6-5.6 7.5-5.6s6.9 2 7.5 5.6"/>',
 'back':'<path d="M14.5 5 7.5 12l7 7"/>',
 'gear':'<circle cx="12" cy="12" r="3"/><path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M6 6l1.6 1.6M16.4 16.4 18 18M18 6l-1.6 1.6M7.6 16.4 6 18"/>',
 'check':'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
 'arrow':'<path d="M5 12h14M13 6l6 6-6 6"/>',
 'bulb':'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2V16h5.2v-.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>',
 'repeat':'<path d="M17 3l3 3-3 3M20 6H9a5 5 0 0 0-5 5M7 21l-3-3 3-3M4 18h11a5 5 0 0 0 5-5"/>',
}
def icon(n, size=22, sw=1.7):
    return f'<svg viewBox="0 0 24 24" width="{size}" height="{size}" fill="none" stroke="currentColor" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{ICON[n]}</svg>'

def nav(active):
    items=[('home','Главная','Home.dc.html'),('course','Курс',None),('chart','Аналитика','Analytics.dc.html'),('diary','Дневник',None),('user','Профиль',None)]
    out=['<div aria-hidden="true" style="position:absolute;left:0;right:0;bottom:0;height:120px;background:linear-gradient(180deg,rgba(4,7,15,0),rgba(4,7,15,.94) 70%);pointer-events:none;z-index:19"></div><nav aria-label="Основное меню" style="position:absolute;left:14px;right:14px;bottom:16px;height:68px;display:flex;align-items:stretch;padding:6px;border-radius:26px;background:rgba(8,16,34,.9);border:1px solid rgba(255,255,255,.12);-webkit-backdrop-filter:blur(24px) saturate(160%);backdrop-filter:blur(24px) saturate(160%);box-shadow:inset 0 1px 0 rgba(255,255,255,.08),0 20px 50px -18px rgba(0,0,0,.9);z-index:20">']
    for k,t,h in items:
        on = (k==active)
        col = 'var(--t1)' if on else 'var(--t3)'
        bg = 'background:linear-gradient(180deg,rgba(61,139,255,.28),rgba(61,139,255,.10));box-shadow:inset 0 0 0 1px rgba(61,139,255,.45),0 0 26px -6px rgba(61,139,255,.7);' if on else ''
        inner=f'<span style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;width:100%;height:100%;border-radius:20px;color:{col};{bg}">{icon(k,22)}<span style="font-size:11px;font-weight:{600 if on else 500}">{t}</span></span>'
        if h: out.append(f'<a href="{h}" aria-label="{t}" style="flex:1;min-width:0">{inner}</a>')
        else: out.append(f'<span style="flex:1;min-width:0;opacity:.8">{inner}</span>')
    out.append('</nav>')
    return ''.join(out)

def ring_svg(cx, cy, r, frac, color, w=9, d=.2, track='rgba(255,255,255,.08)'):
    c = 2*math.pi*r
    return (f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="{track}" stroke-width="{w}"/>'
            f'<circle class="ring-fg" cx="{cx}" cy="{cy}" r="{r}" stroke="{color}" stroke-width="{w}" style="--c:{c:.1f};--o:{c*(1-frac):.1f};--d:{d}s" transform="rotate(-90 {cx} {cy})"/>')

def page(title, w, h, css, body, script, props, extra_head=''):
    p = props.copy(); p['$preview'] = {'width': w, 'height': h}
    import json
    pj = json.dumps(p, ensure_ascii=False).replace("&","&amp;").replace("'","&#39;")
    return f'''<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<title>{title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
{FONTS}
<style>
{CSS}
{css}
</style>
</helmet>
{body}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{pj}'>
{script}
</script>
</body>
</html>
'''

MOTION_PROP = {"editor":"enum","options":["full","calm"],"default":"full","section":"Движение"}
