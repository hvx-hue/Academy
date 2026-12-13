# Упрощённая схема «какие области мозга задействованы»: нейроны внутри силуэта, подсветка зависит от навыка (CSS-класс s0..s5).
import math, random
BR = [(40,150),(48,110),(75,70),(120,42),(175,30),(235,32),(290,48),(335,80),(360,120),(366,160),(352,196),(318,214),(322,232),(300,250),(268,246),(246,226),(232,226),(222,262),(206,282),(194,282),(196,244),(190,226),(160,226),(120,224),(90,206),(62,190),(44,172)]
REG = {'pf':(95,112,62),'pa':(262,78,66),'te':(172,196,52),'br':(100,170,26),'hi':(190,160,24)}
REG_NAME = {'pf':'Префронтальная кора','pa':'Теменная кора','te':'Височная кора','br':'Зона Брока','hi':'Гиппокамп'}
REG_COL = {'pf':'#2A5BE8','pa':'#5B4BD8','te':'#0B7F70','br':'#8A6A12','hi':'#B8650A'}
REG_ROLE = {'pf':'планирование, рассуждение, выбор','pa':'числа, пространство, внимание','te':'язык и смысл услышанного','br':'построение речи','hi':'запоминание нового'}
# навык -> области (порядок: Логика, История, Геополитика, Экономика, Риторика, Практика)
SKILL_REG = [['pf','pa'],['hi','te','pf'],['pa','te','pf'],['pf','pa'],['br','te','pf'],['pf','pa','te','br','hi']]
def inside(p, poly):
    x,y=p; c=False; n=len(poly)
    for i in range(n):
        x1,y1=poly[i]; x2,y2=poly[(i+1)%n]
        if (y1>y)!=(y2>y) and x < (x2-x1)*(y-y1)/(y2-y1)+x1: c = not c
    return c
def region(p):
    best=None;bd=1e9
    for k,(cx,cy,r) in REG.items():
        d=math.hypot(p[0]-cx,p[1]-cy)
        if d<r and d/r<bd: best=k;bd=d/r
    return best or 'ot'
def smooth_path(pts):
    n=len(pts); d=f'M{pts[0][0]},{pts[0][1]}'
    for i in range(n):
        p0=pts[(i-1)%n];p1=pts[i];p2=pts[(i+1)%n];p3=pts[(i+2)%n];t=.18
        d+=f' C{p1[0]+(p2[0]-p0[0])*t:.1f},{p1[1]+(p2[1]-p0[1])*t:.1f} {p2[0]-(p3[0]-p1[0])*t:.1f},{p2[1]-(p3[1]-p1[1])*t:.1f} {p2[0]},{p2[1]}'
    return d+'Z'
def css():
    out=['.bn{fill:rgba(21,26,51,.20);transition:fill .5s,r .5s}','.be{stroke:rgba(21,26,51,.10);stroke-width:1;fill:none;transition:stroke .5s}']
    for s,regs in enumerate(SKILL_REG):
        for k in regs:
            out.append(f'.s{s} .bn.n-{k}{{fill:{REG_COL[k]};r:4.6}}')
            out.append(f'.s{s} .be.e-{k}{{stroke:{REG_COL[k]};stroke-opacity:.6;stroke-width:1.5}}')
            out.append(f'.s{s} .rg-{k}{{opacity:1}}')
    out.append('.rg{opacity:0;transition:opacity .5s}')
    out.append('.s5 .bn.p,.s0 .bn.p,.s1 .bn.p,.s2 .bn.p,.s3 .bn.p,.s4 .bn.p{animation:pulse 3.4s ease-in-out infinite;animation-delay:var(--d,0s)}')
    return '\n'.join(out)
def brain_svg(cls_expr='{{brainCls}}', width='100%', uid='b'):
    rnd=random.Random(11); pts=[]
    xs=[p[0] for p in BR]; ys=[p[1] for p in BR]
    tries=0
    while len(pts)<74 and tries<9000:
        tries+=1; p=(rnd.uniform(min(xs),max(xs)),rnd.uniform(min(ys),max(ys)))
        if not inside(p,BR): continue
        # отступ от края
        if min(math.hypot(p[0]-q[0],p[1]-q[1]) for q in BR)<9: continue
        if any(math.hypot(p[0]-q[0],p[1]-q[1])<19 for q in pts): continue
        pts.append((round(p[0],1),round(p[1],1)))
    regs=[region(p) for p in pts]
    edges=[];seen=set()
    for i,p in enumerate(pts):
        near=sorted(range(len(pts)),key=lambda j:math.hypot(p[0]-pts[j][0],p[1]-pts[j][1]))[1:4]
        for j in near:
            if math.hypot(p[0]-pts[j][0],p[1]-pts[j][1])>50: continue
            key=tuple(sorted((i,j)))
            if key in seen: continue
            seen.add(key); edges.append(key)
    g=''
    for k,(cx,cy,r) in REG.items():
        g+=f'<circle class="rg rg-{k}" cx="{cx}" cy="{cy}" r="{r*.92:.0f}" fill="url(#{uid}-{k})"/>'
    defs=''.join(f'<radialGradient id="{uid}-{k}"><stop offset="0" stop-color="{REG_COL[k]}" stop-opacity=".20"/><stop offset="1" stop-color="{REG_COL[k]}" stop-opacity="0"/></radialGradient>' for k in REG)
    e=''.join(f'<line class="be e-{regs[i] if regs[i]==regs[j] else "ot"}" x1="{pts[i][0]}" y1="{pts[i][1]}" x2="{pts[j][0]}" y2="{pts[j][1]}"/>' for i,j in edges)
    cnt={}
    n=''
    for (x,y),r in zip(pts,regs):
        cnt[r]=cnt.get(r,0)+1
        p=' p' if cnt[r]%4==1 else ''
        n+=f'<circle class="bn n-{r}{p}" cx="{x}" cy="{y}" r="3" style="--d:{(cnt[r]*.7)%3:.1f}s"/>'
    return (f'<svg class="{cls_expr}" viewBox="20 14 366 286" width="{width}" role="img" aria-label="Схема мозга: подсвечены области, которые обычно задействует выбранный навык" style="display:block;overflow:visible">'
            f'<defs>{defs}<linearGradient id="{uid}-f" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#EFE9F8" stop-opacity=".85"/></linearGradient></defs>'
            f'<path d="{smooth_path(BR)}" fill="url(#{uid}-f)" stroke="rgba(21,26,51,.28)" stroke-width="1.6" stroke-linejoin="round"/>'
            f'<path d="M150 226c10-30 10-56 40-70M252 52c-16 22-18 46-6 70M110 58c18 16 24 40 18 64" fill="none" stroke="rgba(21,26,51,.08)" stroke-width="2" stroke-linecap="round"/>'
            f'{g}{e}{n}</svg>')
