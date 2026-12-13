
const LT_FS = `#version 300 es
precision highp float;
uniform vec2 uPx; uniform vec2 uRes; uniform float uT; uniform vec2 uM; uniform float uP; uniform vec2 uRot;
uniform vec4 uOrb; uniform vec4 uRip; uniform vec4 uC[4]; uniform vec4 uCA[4];
out vec4 outc;
float h21(vec2 p){ vec3 q = fract(vec3(p.xyx)*.1031); q += dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float h31(vec3 p){ vec3 q = fract(p*.1031); q += dot(q,q.zyx+31.32); return fract((q.x+q.y)*q.z); }
float vn3(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f);
  return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }
float vn2(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float a=.5, s=0.; for(int i=0;i<2;i++){ s+=a*vn2(p); p=p*2.03+vec2(1.7,9.2); a*=.5; } return s; }
const vec3 PAPER = vec3(.969,.953,.925);
vec3 bg(vec2 p){
  vec2 uv = p/uRes.y; float t = uT*.028; vec2 s = p/uRes;
  vec2 q = vec2(fbm(uv*1.15+vec2(0.,t)), fbm(uv*1.15+vec2(5.2,1.3)-t));
  float f = fbm(uv*.85+2.1*q+vec2(1.7,9.2)+t);
  vec3 peach = vec3(1.,.82,.70), lav = vec3(.80,.75,1.), mint = vec3(.70,.94,.87), sky = vec3(.74,.86,1.);
  vec3 c = PAPER;
  c = mix(c, peach, smoothstep(.30,.72,f)*smoothstep(1.2,.1,length((s-vec2(.05,.10))*vec2(1.,1.4)))*.95);
  c = mix(c, lav, smoothstep(.34,.78,q.x)*smoothstep(1.1,.1,length((s-vec2(1.,.42))*vec2(1.,1.1)))*.90);
  c = mix(c, mint, smoothstep(.36,.80,q.y)*smoothstep(1.0,.1,length((s-vec2(.0,.86))*vec2(1.,1.2)))*.80);
  c = mix(c, sky, smoothstep(.40,.82,f)*smoothstep(.9,.1,length((s-vec2(.92,.84))*vec2(1.,1.2)))*.70);
  c = mix(c, PAPER, smoothstep(.80,1.,s.y)); // низ растворяется в бумагу
  return c;
}
mat3 rotY(float a){ float c=cos(a), s=sin(a); return mat3(c,0,-s, 0,1,0, s,0,c); }
mat3 rotX(float a){ float c=cos(a), s=sin(a); return mat3(1,0,0, 0,c,s, 0,-s,c); }
float dsp(vec3 p){
  float d = (vn3(p*1.2+vec3(0.,0.,uT*.26))-.5)*.085 + (vn3(p*2.3-vec3(uT*.15,0.,0.))-.5)*.02;
  if (uRip.w > 0.){ float k = uT-uRip.z; float w = sin(length(p.xy-uRip.xy)*12.-k*8.)*exp(-k*1.7)*.06*smoothstep(1.1,0.,length(p.xy-uRip.xy)); d += w*uRip.w; }
  return d;
}
float sdf(vec3 p){ return length(p)-1.-dsp(p); }
vec3 orb(vec2 q, vec3 base){
  vec3 ro = vec3(q,-2.6), rd = vec3(0.,0.,1.);
  float t=0., d=1., dmin=9.; vec3 pos;
  for(int i=0;i<40;i++){ pos = ro+rd*t; d = sdf(pos); dmin=min(dmin,d); if(d<.002||t>5.) break; t += d*.85; }
  float hit = 1.-smoothstep(0.,.014,dmin);
  if (hit <= 0.) return base;
  vec2 e = vec2(.004,0.);
  vec3 n = normalize(vec3(sdf(pos+e.xyy)-sdf(pos-e.xyy), sdf(pos+e.yxy)-sdf(pos-e.yxy), sdf(pos+e.yyx)-sdf(pos-e.yyx)));
  float ndv = clamp(dot(n,-rd),0.,1.);
  float fres = pow(1.-ndv, 2.2);
  vec3 L = normalize(vec3(-.5+uM.x*.4,-.7+uM.y*.3,-.75)); vec3 rf = reflect(rd,n);
  float spec = pow(max(dot(rf,-L),0.),70.)*.9 + pow(max(dot(rf,-L),0.),12.)*.10;
  float spec2 = pow(max(dot(rf,-normalize(vec3(.75,.5,-.5))),0.),30.)*.35;
  vec3 refr = bg(uOrb.xy + n.xy*uOrb.z*.55);
  vec3 col = mix(refr, vec3(1.), .42);
  float ph = fres*1.4 + uT*.03 + n.y*.35 + n.x*.2;
  vec3 irid = .5+.5*cos(6.2832*(ph+vec3(0.,.33,.67)));
  col = mix(col, col*mix(vec3(1.), irid*1.15, .75), fres*1.1);
  col *= 1. - .16*pow(1.-ndv,3.);
  col *= 1. - .10*smoothstep(.0,1.,n.y)*(1.-fres);
  mat3 R = rotX(uRot.y)*rotY(uRot.x);
  vec3 sp = normalize(R*pos);
  float lat = asin(clamp(sp.y,-1.,1.)), lon = atan(sp.z,sp.x);
  float K = 50.;
  float row = floor((lat/3.14159+.5)*K), latC = ((row+.5)/K-.5)*3.14159;
  float nl = max(floor(K*2.*cos(latC)),1.), cell = floor((lon/6.28318+.5)*nl), lonC = ((cell+.5)/nl-.5)*6.28318;
  float dd = length(vec2((lon-lonC)*cos(latC), lat-latC))/(3.14159/K);
  float dot_ = smoothstep(.50,.28,dd);
  float nz = vn3(sp*2.4+2.)*.62 + vn3(sp*5.2+7.)*.28 + h21(vec2(row,cell))*.10;
  float rank = smoothstep(.30,.70,nz);
  float has = step(.0001,uP);
  float on = step(rank, uP*.96+.01*has)*has;
  float teal = step(rank, uP*.96*.2+.005*has)*has;
  float quiet = mix(.0,1.,smoothstep(.20,.60,length(q)));
  float fade = .35+.65*ndv;
  vec3 litc = mix(vec3(.10,.17,.55), vec3(.04,.55,.48), teal);
  col = mix(col, vec3(.58,.60,.76), dot_*fade*(1.-on)*.34*quiet);
  col = mix(col, litc, dot_*fade*on*.95*quiet);
  col = mix(col, vec3(1.), .60*(1.-smoothstep(.0,.52,length(q))));
  col += spec*vec3(1.) + spec2*vec3(1.,.96,.9);
  return mix(base, col, hit);
}
void main(){
  vec2 p = vec2(gl_FragCoord.x, uPx.y-gl_FragCoord.y)/uPx*uRes;
  vec3 col = bg(p + uM*vec2(10.,8.));
  vec2 q = (p-uOrb.xy)/uOrb.z; float rr = length(q);
  col *= 1. - .17*exp(-pow(length(vec2(q.x*.85,(q.y-1.34)*3.3)),2.));
  if (rr < 1.5) col = orb(q, col);
  col += (h21(gl_FragCoord.xy+fract(uT))-.5)*.02;
  outc = vec4(clamp(col,0.,1.),1.);
}`;

var LQ_VS = '#version 300 es\nvoid main(){ vec2 v = vec2((gl_VertexID<<1)&2, gl_VertexID&2); gl_Position = vec4(v*2.-1., 0., 1.); }';
var LQ_FS = `#version 300 es
precision highp float;
uniform vec2 uPx; uniform vec2 uRes; uniform float uT; uniform vec2 uM; uniform float uP; uniform vec2 uRot;
uniform vec4 uOrb; uniform vec4 uRip; uniform vec4 uC[4]; uniform vec4 uCA[4];
out vec4 outc;
float h21(vec2 p){ vec3 q = fract(vec3(p.xyx)*.1031); q += dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float h31(vec3 p){ vec3 q = fract(p*.1031); q += dot(q,q.zyx+31.32); return fract((q.x+q.y)*q.z); }
float vn3(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f);
  return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }
float vn2(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float a=.5, s=0.; for(int i=0;i<2;i++){ s+=a*vn2(p); p=p*2.03+vec2(1.7,9.2); a*=.5; } return s; }

vec3 bg(vec2 p){
  vec2 uv = p/uRes.y; float t = uT*.035;
  vec2 q = vec2(fbm(uv*1.4+vec2(0.,t)), fbm(uv*1.4+vec2(5.2,1.3)-t));
  float f = fbm(uv*1.1+2.4*q+vec2(1.7,9.2)+t*1.2);
  vec3 c0 = vec3(.011,.019,.046), c1 = vec3(.030,.090,.270), c2 = vec3(.180,.135,.420), c3 = vec3(.020,.300,.380);
  vec3 c = mix(c0, c1, smoothstep(.40,.78,f));
  c = mix(c, c2, smoothstep(.58,.88,q.x)*.45);
  c += c3*smoothstep(.62,.92,q.y)*.13;
  float v = smoothstep(1.25,.25,length((p/uRes-.5)*vec2(1.,1.15)));
  c *= .50+.60*v;
  float yy = p.y/uRes.y; c *= mix(1.05,.40,smoothstep(.42,1.,yy));
  return c;
}
mat3 rotY(float a){ float c=cos(a), s=sin(a); return mat3(c,0,-s, 0,1,0, s,0,c); }
mat3 rotX(float a){ float c=cos(a), s=sin(a); return mat3(1,0,0, 0,c,s, 0,-s,c); }
float dsp(vec3 p){
  float d = (vn3(p*1.25+vec3(0.,0.,uT*.30))-.5)*.105 + (vn3(p*2.4-vec3(uT*.18,0.,0.))-.5)*.026;
  if (uRip.w > 0.){ float k = uT-uRip.z; float w = sin(length(p.xy-uRip.xy)*12.-k*8.)*exp(-k*1.7)*.07*smoothstep(1.1,0.,length(p.xy-uRip.xy)); d += w*uRip.w; }
  return d;
}
float sdf(vec3 p){ return length(p)-1.-dsp(p); }
float sdBox(vec2 p, vec2 b, float r){ vec2 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }

vec3 orb(vec2 q, vec3 base, out float alpha){
  alpha = 0.;
  vec3 ro = vec3(q,-2.6), rd = vec3(0.,0.,1.);
  float t=0., d=1., dmin=9.; vec3 pos;
  for(int i=0;i<42;i++){ pos = ro+rd*t; d = sdf(pos); dmin=min(dmin,d); if(d<.002||t>5.) break; t += d*.85; }
  float hit = 1.-smoothstep(0.,.014,dmin);
  if (hit <= 0.) return base;
  vec2 e = vec2(.004,0.);
  vec3 n = normalize(vec3(sdf(pos+e.xyy)-sdf(pos-e.xyy), sdf(pos+e.yxy)-sdf(pos-e.yxy), sdf(pos+e.yyx)-sdf(pos-e.yyx)));
  float ndv = clamp(dot(n,-rd),0.,1.);
  float fres = pow(1.-ndv, 2.4);
  vec3 L = normalize(vec3(-.55+uM.x*.4,-.65+uM.y*.3,-.75));
  vec3 rf = reflect(rd,n);
  float spec = pow(max(dot(rf,-L),0.),90.)*.85 + pow(max(dot(rf,-L),0.),14.)*.07;
  vec3 L2 = normalize(vec3(.7,.55,-.5)); float spec2 = pow(max(dot(rf,-L2),0.),38.)*.5;
  vec3 refr = bg(vec2(0.)+(uOrb.xy+n.xy*uOrb.z*.5)) * .55;
  vec3 env = mix(vec3(.02,.04,.12), vec3(.13,.32,.78), smoothstep(-.5,.9,rf.y))*(.30+.55*fres);
  float ph = fres*1.3 + uT*.04 + n.y*.4;
  vec3 irid = mix(mix(vec3(.24,.55,1.), vec3(.18,.85,.78), .5+.5*sin(ph*6.283)), vec3(.56,.48,1.), .5+.5*sin(ph*6.283*1.7+1.3));
  vec3 col = refr*.6 + env*.6 + irid*fres*.62;
  // точки: пройденный материал
  mat3 R = rotX(uRot.y)*rotY(uRot.x);
  vec3 sp = normalize(R*pos);
  float lat = asin(clamp(sp.y,-1.,1.)), lon = atan(sp.z,sp.x);
  float K = 54.;
  float row = floor((lat/3.14159+.5)*K), latC = ((row+.5)/K-.5)*3.14159;
  float nl = max(floor(K*2.*cos(latC)),1.), cell = floor((lon/6.28318+.5)*nl), lonC = ((cell+.5)/nl-.5)*6.28318;
  float dd = length(vec2((lon-lonC)*cos(latC), lat-latC))/(3.14159/K);
  float dot_ = smoothstep(.48,.22,dd);
  float nz = vn3(sp*2.4+2.)*.62 + vn3(sp*5.2+7.)*.28 + h21(vec2(row,cell))*.10;
  float rank = smoothstep(.30,.70,nz);
  float has = step(.0001,uP);
  float on = step(rank, uP*.96+.01*has)*has;
  float teal = step(rank, uP*.96*.2+.005*has)*has;
  float quiet = mix(.05,1.,smoothstep(.16,.66,length(q)));
  vec3 lit = mix(vec3(.55,.80,1.), vec3(.55,1.,.92), teal);
  vec3 dimc = vec3(.28,.40,.80);
  float fade = .30+.70*ndv;
  col += quiet*(dot_*fade*(on*lit*2.1 + (1.-on)*dimc*.24) + on*smoothstep(1.1,.0,dd)*fade*.30*lit);
  col += vec3(.05,.20,.62)*pow(clamp(n.y*.5+.5,0.,1.),3.)*.30*(.4+.6*fres);
  col += (spec*vec3(1.,.97,.92) + spec2*vec3(.4,.9,1.));
  col *= mix(.40,1.,smoothstep(.0,.62,length(q)));  // тихая зона под числом
  alpha = hit;
  return mix(base, col, hit);
}

vec3 card(vec2 p, vec3 base, int i){
  vec4 c = uC[i]; vec4 A = uCA[i]; // A.x alpha, A.y radius
  if (A.x <= 0.) return base;
  vec2 ctr = c.xy + c.zw*.5, hs = c.zw*.5;
  float sd = sdBox(p-ctr, hs, A.y);
  float sh = sdBox(p-ctr-vec2(0.,12.), hs, A.y);
  base *= 1.-A.x*.38*exp(-max(sh,0.)/26.)*step(0.,sd);
  if (sd > 1.) return base;
  vec2 e = vec2(1.,0.);
  vec2 g = normalize(vec2(sdBox(p+e.xy-ctr,hs,A.y)-sdBox(p-e.xy-ctr,hs,A.y), sdBox(p+e.yx-ctr,hs,A.y)-sdBox(p-e.yx-ctr,hs,A.y))+1e-5);
  float edge = smoothstep(-26.,0.,sd);
  vec2 off = -g*edge*edge*20.;
  vec3 col;
  if (edge > .03){ col.r = bg(p+off+g*2.5).r; col.g = bg(p+off).g; col.b = bg(p+off-g*2.5).b; } else { col = bg(p+off); }
  col = col*1.12 + vec3(.022,.032,.062);
  float sheen = smoothstep(.0,.9,1.-(p.y-c.y)/c.w)*.045; col += vec3(sheen);
  float rim = smoothstep(-1.6,-.2,sd)-smoothstep(-.2,1.,sd);
  float lightf = .25+.75*max(dot(g,normalize(vec2(-.6,-.8))),0.);
  col += vec3(.75,.88,1.)*rim*lightf*.62;
  col += vec3(.35,.5,.9)*smoothstep(-5.,0.,sd)*(1.-smoothstep(0.,1.,sd))*.12;
  float m = (1.-smoothstep(-.6,.8,sd))*A.x;
  return mix(base, col, m);
}

void main(){
  vec2 p = vec2(gl_FragCoord.x, uPx.y-gl_FragCoord.y)/uPx*uRes;
  vec3 col = bg(p + uM*vec2(8.,6.));
  vec2 q = (p-uOrb.xy)/uOrb.z;
  float rr = length(q);
  col += (vec3(.06,.17,.52)*exp(-max(rr-1.,0.)*3.2)*.34 + vec3(.30,.18,.62)*exp(-max(rr-1.,0.)*1.8)*.07) * uOrb.w;
  float a;
  if (rr < 1.5) col = orb(q, col, a);
  for(int i=0;i<4;i++) col = card(p, col, i);
  col = 1.-exp(-col*1.35);
  col += (h21(gl_FragCoord.xy+fract(uT))-.5)*.022;
  outc = vec4(col,1.);
}`;

function liquidScene(canvas, stage, o){
  var gl = canvas.getContext('webgl2', {antialias:false, alpha:false, powerPreference:'high-performance'});
  if (!gl) return null;
  function sh(t, s){ var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)){ console.warn(gl.getShaderInfoLog(x)); return null; } return x; }
  var vs = sh(gl.VERTEX_SHADER, LQ_VS), fs = sh(gl.FRAGMENT_SHADER, o.fs || LQ_FS); if (!vs || !fs) return null;
  var pr = gl.createProgram(); gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)){ console.warn(gl.getProgramInfoLog(pr)); return null; }
  gl.useProgram(pr);
  var U = {}; ['uPx','uRes','uT','uM','uP','uRot','uOrb','uRip','uC','uCA'].forEach(function(n){ U[n] = gl.getUniformLocation(pr, n); });
  var W = o.w, H = o.h, dpr = Math.min(window.devicePixelRatio || 1, 1.5), q = 1, st = {p: o.progress == null ? .2 : o.progress};
  var reduce = !!o.reduce, alive = true, visible = true, raf = 0, last = 0, slow = 0, fr = 0;
  var rot = [0.6, 0.35], vel = [0.0006, 0], drag = null, mx = 0, my = 0, tmx = 0, tmy = 0, rip = [0,0,-9,0], T0 = performance.now();
  function size(){ var s = dpr * q; canvas.width = Math.round(W * s); canvas.height = Math.round(H * s); gl.viewport(0, 0, canvas.width, canvas.height); }
  size();
  var cards = o.cards.map(function(id){ return {el: document.getElementById(id.id), r: id.r}; });
  var cbuf = new Float32Array(16), abuf = new Float32Array(16);
  function sync(){
    var sr = stage.getBoundingClientRect(), k = sr.width / W;
    for (var i = 0; i < 4; i++){
      var c = cards[i];
      if (!c || !c.el){ abuf[i*4] = 0; continue; }
      var r = c.el.getBoundingClientRect(), cs = window.getComputedStyle(c.el);
      cbuf[i*4] = (r.left - sr.left) / k; cbuf[i*4+1] = (r.top - sr.top) / k; cbuf[i*4+2] = r.width / k; cbuf[i*4+3] = r.height / k;
      abuf[i*4] = parseFloat(cs.opacity); abuf[i*4+1] = c.r;
    }
  }
  function draw(now){
    var t = reduce ? 6 : (now - T0) / 1000;
    sync();
    gl.uniform2f(U.uPx, canvas.width, canvas.height); gl.uniform2f(U.uRes, W, H); gl.uniform1f(U.uT, t);
    gl.uniform2f(U.uM, mx, my); gl.uniform1f(U.uP, st.p); gl.uniform2f(U.uRot, rot[0], rot[1]);
    gl.uniform4f(U.uOrb, o.orb.x, o.orb.y, o.orb.r, 1);
    gl.uniform4f(U.uRip, rip[0], rip[1], rip[2], rip[3]);
    gl.uniform4fv(U.uC, cbuf); gl.uniform4fv(U.uCA, abuf);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function loop(now){
    if (!alive) return; raf = requestAnimationFrame(loop);
    if (document.hidden || !visible) { last = 0; return; }
    if (last && now - last < 30) return;
    var dt = last ? now - last : 33; last = now;
    mx += (tmx - mx) * .10; my += (tmy - my) * .06;
    if (!drag){ rot[0] += vel[0] * dt; rot[1] += vel[1] * dt; vel[0] += (0.0006 - vel[0]) * .02; vel[1] *= .94; rot[1] += (0.35 - rot[1]) * .004; }
    draw(now);
    fr++; if (dt > 44) slow++;
    if (fr === 60){ if (slow > 20 && q > .55){ q = Math.max(.55, q * .8); size(); } fr = 0; slow = 0; }
  }
  function loc(e){ var sr = stage.getBoundingClientRect(), k = sr.width / W; return [(e.clientX - sr.left) / k, (e.clientY - sr.top) / k]; }
  function onDown(e){ var l = loc(e), dx = l[0] - o.orb.x, dy = l[1] - o.orb.y; if (Math.hypot(dx, dy) > o.orb.r * 1.15) return;
    drag = {x: e.clientX, y: e.clientY}; rip = [dx / o.orb.r, dy / o.orb.r, (performance.now() - T0) / 1000, 1]; }
  function onMove(e){ var l = loc(e); tmx = Math.max(-1, Math.min(1, (l[0] / W - .5) * 2)); tmy = Math.max(-1, Math.min(1, (l[1] / H - .5) * 2));
    if (drag){ var ddx = e.clientX - drag.x, ddy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; rot[0] += ddx * .008; rot[1] = Math.max(-1, Math.min(1, rot[1] + ddy * .006)); vel[0] = ddx * .0004; } }
  function onUp(){ drag = null; }
  var io = null;
  if (reduce){ draw(performance.now()); }
  else {
    if ('IntersectionObserver' in window){ io = new IntersectionObserver(function(es){ visible = es[0].isIntersecting; }); io.observe(canvas); }
    stage.addEventListener('pointerdown', onDown); window.addEventListener('pointermove', onMove, {passive: true}); window.addEventListener('pointerup', onUp);
    raf = requestAnimationFrame(loop);
  }
  return {bench: function(n){ var px = new Uint8Array(4), rd = function(){ gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); }; rd(); var t0 = performance.now(); for (var i = 0; i < n; i++){ draw(T0 + i * 33); rd(); } return (performance.now() - t0) / n; }, px: function(){ return canvas.width + 'x' + canvas.height; }, set: function(v){ if (v.p != null) st.p = v.p; if (reduce) draw(performance.now()); },
    stop: function(){ alive = false; cancelAnimationFrame(raf); stage.removeEventListener('pointerdown', onDown); window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUp); if (io) io.disconnect(); var x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); }};
}
