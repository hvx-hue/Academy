import math, random
from common import *

def inside(pt, poly):
    x, y = pt; c = False; n = len(poly)
    for i in range(n):
        x1, y1 = poly[i]; x2, y2 = poly[(i+1) % n]
        if (y1 > y) != (y2 > y) and x < (x2-x1)*(y-y1)/(y2-y1)+x1: c = not c
    return c

BRAIN = [(40,150),(48,110),(75,70),(120,42),(175,30),(235,32),(290,48),(335,80),(360,120),(366,160),(352,196),(318,214),(322,232),(300,250),(268,246),(246,226),(232,226),(222,262),(206,282),(194,282),(196,244),(190,226),(160,226),(120,224),(90,206),(62,190),(44,172)]

def brain_svg():
    rnd = random.Random(11)
    nodes = []; tries = 0
    xs = [p[0] for p in BRAIN]; ys = [p[1] for p in BRAIN]
    while len(nodes) < 54 and tries < 8000:
        tries += 1
        p = (rnd.uniform(min(xs), max(xs)), rnd.uniform(min(ys), max(ys)))
        if not inside(p, BRAIN): continue
        # keep off the edge a little
        if any(math.hypot(p[0]-q[0], p[1]-q[1]) < 30 for q in nodes): continue
        nodes.append(p)
    edges = set()
    for i, p in enumerate(nodes):
        ds = sorted(range(len(nodes)), key=lambda j: math.hypot(p[0]-nodes[j][0], p[1]-nodes[j][1]))
        for j in ds[1:4]:
            if math.hypot(p[0]-nodes[j][0], p[1]-nodes[j][1]) < 62: edges.add((min(i, j), max(i, j)))
    edges = sorted(edges)
    lit = set(rnd.sample(range(len(nodes)), 30))
    pulse = [e for e in edges if e[0] in lit and e[1] in lit]
    rnd.shuffle(pulse); pulse = pulse[:7]
    out = []
    path = 'M' + ' L'.join(f'{x},{y}' for x, y in BRAIN) + ' Z'
    out.append(f'<path d="{path}" fill="rgba(61,139,255,.05)" stroke="rgba(143,187,255,.45)" stroke-width="1.6" stroke-linejoin="round" pathLength="1" class="draw" style="--len:1;--d:.1s"/>')
    for (a, b) in edges:
        both = a in lit and b in lit
        out.append(f'<line x1="{nodes[a][0]:.1f}" y1="{nodes[a][1]:.1f}" x2="{nodes[b][0]:.1f}" y2="{nodes[b][1]:.1f}" stroke="rgba(120,170,255,{.5 if both else .16})" stroke-width="{1.1 if both else .8}"/>')
    for k, (a, b) in enumerate(pulse):
        out.append(f'<line x1="{nodes[a][0]:.1f}" y1="{nodes[a][1]:.1f}" x2="{nodes[b][0]:.1f}" y2="{nodes[b][1]:.1f}" stroke="#2DD4BF" stroke-width="2" stroke-linecap="round" class="flowline" style="animation-duration:{1.2+k*.17:.2f}s"/>')
    for i, (x, y) in enumerate(nodes):
        if i in lit:
            out.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="9" fill="rgba(61,139,255,.22)" class="breathe" style="--d:{(i%7)*.4:.1f}s"/><circle cx="{x:.1f}" cy="{y:.1f}" r="3.6" fill="#BFD8FF"/>')
        else:
            out.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="2.4" fill="#4A5E9A"/>')
    return f'<svg viewBox="0 0 400 300" width="100%" role="img" aria-label="Мозг как сеть понятий: яркие точки усвоены, бирюзовые связи только что возникли" style="display:block;max-width:420px;margin:0 auto">{"".join(out)}</svg>'

def gauge_set():
    def card(inner, lab):
        return f'<div style="display:flex;flex-direction:column;align-items:center;gap:10px;min-width:0"><svg viewBox="0 0 120 120" width="112" height="112" aria-hidden="true">{inner}</svg><span style="font-size:13px;color:var(--t2);text-align:center">{lab}</span></div>'
    # a: simple
    a = ring_svg(60,60,48,.62,'#3D8BFF',10,.2) + '<text x="60" y="68" text-anchor="middle" font-size="24" font-weight="600" fill="#EEF3FF" style="letter-spacing:-.03em">62%</text>'
    # b: dual
    b = ring_svg(60,60,50,.78,'#2DD4BF',9,.3) + ring_svg(60,60,36,.42,'#3D8BFF',9,.45) + '<text x="60" y="66" text-anchor="middle" font-size="16" font-weight="600" fill="#EEF3FF">78 · 42</text>'
    # c: segmented 16
    segs = []
    for i in range(16):
        a0 = -math.pi/2 + i*2*math.pi/16 + .05; a1 = -math.pi/2 + (i+1)*2*math.pi/16 - .05
        r = 48
        x0, y0, x1, y1 = 60+math.cos(a0)*r, 60+math.sin(a0)*r, 60+math.cos(a1)*r, 60+math.sin(a1)*r
        on = i < 9
        segs.append(f'<path d="M{x0:.1f} {y0:.1f} A{r} {r} 0 0 1 {x1:.1f} {y1:.1f}" fill="none" stroke="{"#3D8BFF" if on else "rgba(255,255,255,.14)"}" stroke-width="9" stroke-linecap="round" class="{"pulse" if i==9 else ""}" style="animation:pop .5s var(--ease) both;animation-delay:{i*.05+.2:.2f}s;transform-box:fill-box;transform-origin:center"/>')
    c = ''.join(segs) + '<text x="60" y="66" text-anchor="middle" font-size="22" font-weight="600" fill="#EEF3FF">9/16</text>'
    # d: gauge 270 + ticks
    r = 46; C = 2*math.pi*r
    ticks = ''.join(f'<line x1="{60+math.cos(math.radians(135+i*270/20))*55:.1f}" y1="{60+math.sin(math.radians(135+i*270/20))*55:.1f}" x2="{60+math.cos(math.radians(135+i*270/20))*(59 if i%5 else 62):.1f}" y2="{60+math.sin(math.radians(135+i*270/20))*(59 if i%5 else 62):.1f}" stroke="rgba(255,255,255,{.35 if i%5==0 else .16})" stroke-width="1.2"/>' for i in range(21))
    d = ticks + f'<circle cx="60" cy="60" r="{r}" fill="none" stroke="rgba(255,255,255,.09)" stroke-width="8" stroke-linecap="round" stroke-dasharray="{.75*C:.1f} {C:.1f}" transform="rotate(135 60 60)"/><circle class="arcg" cx="60" cy="60" r="{r}" fill="none" stroke="url(#gg)" stroke-width="8" stroke-linecap="round" style="--c:{C:.1f};--v:{.75*C*.58:.1f}" transform="rotate(135 60 60)"/><defs><linearGradient id="gg" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#2A62F5"/><stop offset="1" stop-color="#8FBBFF"/></linearGradient></defs><text x="60" y="66" text-anchor="middle" font-size="22" font-weight="600" fill="#EEF3FF">35<tspan font-size="11" fill="#A9B6D3" dx="2">/60 мин</tspan></text>'
    return ('<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:22px 12px;margin-top:6px">'
            + card(a,'Простой: прогресс курса') + card(b,'Двойной: точность и охват') + card(c,'Сегменты: разделы урока') + card(d,'Шкала: цель дня') + '</div>')

def gfx_a():
    css = """
.tile{padding:20px 20px 18px;border-radius:28px;display:flex;flex-direction:column;min-width:0}
.tile .cap{font-size:14px;line-height:1.5;color:var(--t2);margin-top:auto;padding-top:14px}
.tile .cap b{color:var(--t1);font-weight:600}
.hd{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin-bottom:12px}
.hd h2{font-size:22px;font-weight:650;letter-spacing:-.025em}
.pill3{display:inline-grid;grid-auto-flow:column;gap:4px;padding:4px;border-radius:14px;background:rgba(255,255,255,.05);border:1px solid var(--line)}
.pill3 button{min-height:40px;padding:0 14px;border-radius:10px;font-size:14px;font-weight:550;color:var(--t2);transition:background .3s,color .3s}
.pill3 button.on{background:rgba(61,139,255,.9);color:#fff}
@keyframes arcgrow{from{stroke-dasharray:0 var(--c)}}
.arc{fill:none;stroke-linecap:round;animation:arcgrow 1.5s var(--ease) both;animation-delay:var(--d,.2s);transition:stroke-width .3s,opacity .3s}
.lbl{position:absolute;font-size:13px;line-height:1;white-space:nowrap;cursor:pointer;padding:5px 3px;transition:color .3s}
.arcg{animation:arcgrow 1.5s var(--ease) both;stroke-dasharray:var(--v) var(--c)}
.ring-fg{}
"""
    # orbital map svg parts
    radii = [150,128,106,84,62,40]
    track = ''.join(f'<circle cx="170" cy="170" r="{r}" fill="none" stroke="rgba(255,255,255,.07)" stroke-width="14" stroke-linecap="round" stroke-dasharray="{.75*2*math.pi*r:.1f} {2*math.pi*r:.1f}" transform="rotate(-90 170 170)"/>' for r in radii)
    body = r'''<div class="{{root}}" style="position:relative;width:1200px;height:1390px;overflow:hidden;background:radial-gradient(90% 40% at 30% 0%,#0B1F4D 0%,#07101F 55%,#04070F 95%)">
<div style="padding:40px 40px 0">
  <p class="mono">Intellectual OS · Графика · 1 из 2</p>
  <h1 style="font-size:44px;line-height:1.05;letter-spacing:-.035em;font-weight:650;margin-top:10px">Фирменная графика</h1>
  <p style="font-size:17px;color:var(--t2);margin-top:8px;max-width:760px;line-height:1.5">Каждый элемент несёт данные: яркость, длина дуги и вспышка связи значат что-то конкретное. Цвет работает по ролям: синий — прогресс, бирюзовый — освоено или верно, фиолетовый — логика, янтарный — внимание.</p>
</div>
<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:24px;padding:28px 40px 40px">

<section class="glass tile" aria-labelledby="g1" style="height:500px">
  <div class="hd"><h2 id="g1">01 · Цифровая сфера</h2><div class="pill3" role="group" aria-label="Состояние"><sc-for list="{{litOpts}}" as="o"><button class="{{o.cls}}" onClick="{{o.pick}}" aria-pressed="{{o.on}}">{{o.label}}</button></sc-for></div></div>
  <div style="display:flex;justify-content:center;position:relative"><canvas id="sphereA" role="img" aria-label="Цифровая сфера: доля светящихся точек равна доле пройденного курса" style="width:300px;height:300px;display:block"></canvas></div>
  <p class="cap"><b>Данные:</b> яркие точки — пройденный материал, тусклые — впереди; бирюзовые — недавно освоенное. Свет мягко дышит, сфера следует за пальцем (параллакс).</p>
</section>

<section class="glass tile" aria-labelledby="g2" style="height:500px">
  <div class="hd"><h2 id="g2">02 · Мозг и связи</h2><span class="mono">сеть понятий</span></div>
  %%BRAIN%%
  <p class="cap"><b>Данные:</b> точка — понятие. Светится, если усвоено. Бирюзовая бегущая линия — новая связь между темами (например, «причинность» и «статистика»).</p>
</section>

<section class="glass tile" aria-labelledby="g3" style="height:560px">
  <div class="hd"><h2 id="g3">03 · Карта навыков</h2><span class="mono">нажми на дугу</span></div>
  <div style="position:relative;width:340px;height:340px;margin:0 auto">
    <svg viewBox="0 0 340 340" width="340" height="340" role="img" aria-label="Орбитальная карта навыков" style="display:block;overflow:visible">
      %%TRACK%%
      <sc-for list="{{arcs}}" as="a">
        <circle class="arc" cx="170" cy="170" r="{{a.r}}" stroke="{{a.col}}" stroke-width="{{a.w}}" opacity="{{a.op}}" stroke-dasharray="{{a.dash}}" style="--c:{{a.c}};--d:{{a.d}}s;{{a.glow}}" transform="rotate(-90 170 170)"/>
        <circle cx="170" cy="170" r="{{a.r}}" fill="none" stroke="transparent" stroke-width="22" style="cursor:pointer;pointer-events:stroke" onClick="{{a.pick}}" transform="rotate(-90 170 170)"/>
      </sc-for>
    </svg>
    <sc-for list="{{arcs}}" as="a"><span class="lbl" style="{{a.st}}" onClick="{{a.pick}}">{{a.name}}</span></sc-for>
    <div style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);text-align:center;pointer-events:none;margin-top:-1px"><span class="num" style="font-size:30px;font-weight:600;letter-spacing:-.03em">{{orbPct}}<span style="font-size:15px;color:var(--t2)">%</span></span></div>
  </div>
  <p class="cap"><b>Данные:</b> длина дуги — освоение направления. Бирюзовая дуга — освоено (от 80%), синяя — в процессе. Выбранная дуга толще, значение — в центре.</p>
</section>

<section class="glass tile" aria-labelledby="g4" style="height:560px">
  <div class="hd"><h2 id="g4">04 · Круговые индикаторы</h2><span class="mono">4 формы</span></div>
  %%GAUGES%%
  <p class="cap"><b>Правило:</b> простой — один показатель; двойной — два связанных; сегменты — дискретные шаги (разделы урока); шкала — цель с отметками. Все рисуются при появлении за 1,4 с.</p>
</section>

</div>
</div>'''
    body = body.replace('%%BRAIN%%', brain_svg()).replace('%%TRACK%%', track).replace('%%GAUGES%%', gauge_set())
    script = SPHERE_JS + """
var SKN = [['Логика', .86], ['История', .52], ['Геополитика', .14], ['Экономика', .10], ['Риторика', .07], ['Практика', .04]];
var RAD = [150,128,106,84,62,40];
class Component extends DCLogic {
  constructor(props){ super(props); this.state = {lit: .4, sk: 0}; }
  componentDidMount(){ this._boot(); }
  componentWillUnmount(){ if (this._stop) this._stop(); }
  _calm(){ return this.props.motion === 'calm' || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
  _boot(){
    if (this._stop) this._stop();
    var c = document.getElementById('sphereA'); if (!c) return;
    this._stop = particleSphere(c, {size: 300, count: 1500, lit: this.state.lit, reduce: this._calm()});
  }
  renderVals(){
    var self = this, s = this.state;
    var litOpts = [['Старт', .05], ['Середина', .4], ['Освоено', .92]].map(function(o){ return {label: o[0], cls: o[1] === s.lit ? 'on' : '', on: String(o[1] === s.lit), pick: function(){ self.setState({lit: o[1]}); setTimeout(function(){ self._boot(); }, 30); }}; });
    var arcs = SKN.map(function(k, i){
      var r = RAD[i], C = 2 * Math.PI * r, on = i === s.sk, done = k[1] >= .8, col = done ? '#2DD4BF' : '#3D8BFF', len = .75 * C * k[1];
      return {r: r, c: C.toFixed(1), d: (0.15 + i * 0.12).toFixed(2), col: on ? (done ? '#5FE6D2' : '#8FBBFF') : col, w: on ? 16 : 12, op: on ? 1 : .55,
        dash: len.toFixed(1) + ' ' + C.toFixed(1), glow: on ? 'filter:drop-shadow(0 0 8px ' + (done ? 'rgba(45,212,191,.8)' : 'rgba(61,139,255,.8)') + ')' : '',
        name: k[0], st: 'left:' + ((170 - 8) / 340 * 100).toFixed(2) + '%;top:' + ((170 - r) / 340 * 100).toFixed(2) + '%;transform:translate(-100%,-50%);color:' + (on ? '#EEF3FF' : '#A9B6D3') + ';font-weight:' + (on ? 700 : 500), pick: function(){ self.setState({sk: i}); }};
    });
    return {root: this._calm() ? 'calm' : '', litOpts: litOpts, arcs: arcs, orbPct: Math.round(SKN[s.sk][1] * 100)};
  }
}
"""
    return page('Графика 1', 1200, 1390, css, body, script, {"motion": MOTION_PROP})

def OUT(): return ('GraphicsA.dc.html', gfx_a())
