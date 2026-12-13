/* ---------- общее ---------- */
function toast(t){const e=$('toast');e.textContent=t;e.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>e.hidden=true,3200)}
/* второй тап вместо confirm(): он не работает на странице claude.ai */
function twice(btn,label){if(btn.dataset.armed)return true;const was=btn.textContent;btn.dataset.armed=1;btn.textContent=label;setTimeout(()=>{delete btn.dataset.armed;btn.textContent=was},4000);return false}
let view='home',startedAt=0,quizKey=null,reviewAll=false,day=1,reportDay=1;
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const BACK={lesson:'program',report:'program',finale:'program',facts:'program',quiz:'tests',profile:'home'};

/* ---------- тема: светлая / тёмная / как в системе ---------- */
const THEME_KEY='ia-theme';
let themePref='light';try{themePref=localStorage.getItem(THEME_KEY)||'light'}catch(e){}
const themeNow=()=>themePref==='system'?(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'):themePref;
function applyTheme(){
  const t=themeNow();document.documentElement.dataset.theme=t;
  const m=document.querySelector('meta[name=theme-color]');if(m)m.content=t==='dark'?'#07101F':'#F7F3EC';
}
function setTheme(p){themePref=p;try{localStorage.setItem(THEME_KEY,p)}catch(e){}applyTheme();if(view==='home')startGlobe();render()}
const toggleTheme=()=>setTheme(themeNow()==='dark'?'light':'dark');
try{matchMedia('(prefers-color-scheme:dark)').addEventListener('change',()=>{if(themePref==='system'){applyTheme();if(view==='home')startGlobe()}})}catch(e){}

/* ---------- время в приложении: считаем только активные секунды ---------- */
const p2=n=>String(n).padStart(2,'0');
const dayKey=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());
let lastTouch=Date.now(),actTicks=0;
['pointerdown','keydown','scroll','touchstart'].forEach(ev=>addEventListener(ev,()=>{lastTouch=Date.now()},{passive:true,capture:true}));
setInterval(()=>{
  if(document.hidden||Date.now()-lastTouch>120000)return;
  const k=dayKey(new Date());state.activity[k]=(state.activity[k]||0)+5;
  if(++actTicks%6===0)save();
},5000);
addEventListener('pagehide',()=>{save()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)save()});
const minutesOn=d=>Math.round((state.activity[dayKey(d)]||0)/60);
function periodData(per){
  const now=new Date(),WD=['Вс','Пн','Вт','Ср','Чт','Пт','Сб'],out={lab:[],v:[],u:''};
  if(per==='week'){for(let i=6;i>=0;i--){const d=new Date(now);d.setDate(now.getDate()-i);out.lab.push(WD[d.getDay()]);out.v.push(minutesOn(d))}out.u='по дням'}
  else{const n=per==='month'?4:12;for(let w=n-1;w>=0;w--){let s=0;for(let i=0;i<7;i++){const d=new Date(now);d.setDate(now.getDate()-w*7-i);s+=(state.activity[dayKey(d)]||0)}out.v.push(Math.round(s/60));out.lab.push(w===0?'Эта':'−'+w)}out.u='по неделям'}
  return out;
}

/* ---------- расчёты прогресса: только реальные данные ---------- */
const doneInMonth=i=>{let n=0;for(let d=i*30+1;d<=i*30+30;d++)if(isDone(d))n++;return n};
const skillLv=()=>SK.map((_,i)=>doneInMonth(i)/30);
const doneCount=()=>{let n=0;for(let d=1;d<=180;d++)if(isDone(d))n++;return n};
const accuracy=()=>{const a=state.progress.attempts.filter(x=>x.correct!==null&&x.correct!==undefined);return a.length?{ok:a.filter(x=>x.correct).length,n:a.length}:null};
const fmtMin=m=>m>=60?Math.floor(m/60)+' ч '+(m%60?m%60+' мин':''):m+' мин';
const lastDone=()=>{for(let d=180;d>=1;d--)if(isDone(d)&&LESSONS[d])return d;return 0};
let progSkill=0;

/* ---------- каркас, меню, отрисовка ---------- */
const TABS=[['home','Главная'],['program','Курс'],['progress','Прогресс'],['tests','Тесты'],['diary','Дневник']];
function shell(){
  return `<div class="bgfx" aria-hidden="true"></div><div class="app"><header class="top"><span class="brand">${MARK('mg')}<span><span class="mono" id="eyebrow">Интеллектуальная академия</span><div class="save" style="text-align:left;margin:0" id="saveLabel"></div></span></span><button class="ib" id="themeBtn" onclick="toggleTheme()" aria-label="Переключить тему"></button><button class="ib" id="profBtn" onclick="show('profile')" aria-label="Профиль">${ic('profile')}</button></header><main id="main"><div class="boot">${MARK('mg2')}</div></main></div>
<div class="dock" id="dock" hidden><div id="dockIn"></div></div>
<nav class="nav" aria-label="Основное меню">${TABS.map(([k,t])=>`<button data-tab="${k}" onclick="show('${k}')">${ic(k)}<span>${t}</span></button>`).join('')}</nav><div id="toast" class="toast" role="status" hidden></div>`;
}
let globe=null;
function stopGlobe(){if(globe){try{globe.stop()}catch(e){}globe=null}}
function startGlobe(){
  stopGlobe();const c=$('gl'),h=$('hero');if(!c||!h)return;
  try{
    globe=liquidScene(c,h,{w:390,h:640,fs:themeNow()==='dark'?LQ_FS:LT_FS,orb:{x:195,y:351,r:112},cards:[],progress:doneCount()/180,reduce:calm()});
  }catch(e){globe=null}
  if(!globe)h.classList.add('nogl');
}
function render(enter){
  const act=({lesson:'program',report:'program',finale:'program',facts:'program',quiz:'tests',profile:''}[view]??view);
  document.querySelectorAll('.nav button').forEach(b=>{const on=b.dataset.tab===act;b.classList.toggle('on',on);if(on)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
  const tb=$('themeBtn');if(tb){const d=themeNow()==='dark';tb.innerHTML=ic(d?'sun':'moon');tb.setAttribute('aria-label',d?'Включить светлую тему':'Включить тёмную тему')}
  const pb=$('profBtn');if(pb)pb.classList.toggle('on',view==='profile');
  const m=$('main');stopGlobe();
  const dock=$('dock');dock.hidden=true;
  m.innerHTML=({home,program,progress:progressView,report:reportView,lesson:lessonView,finale:()=>factsPage(true),facts:()=>factsPage(false),tests,quiz:quizView,diary,profile})[view]();
  if(enter===true){m.classList.remove('enter');void m.offsetWidth;m.classList.add('enter');countUp(m)}else m.classList.remove('enter');
  if(view==='home')startGlobe();
  after();
}
function after(){
  if(view==='progress')brainPaint($('brain'),progSkill,skillLv()[progSkill]);
  if(view==='home'){const lv=skillLv(),k=lv.indexOf(Math.max(...lv));brainPaint($('brain'),Math.max(0,k),lv[Math.max(0,k)])}
  if(view==='lesson')lessonAfter();
  if(view==='finale'||view==='facts')factsAfter();
}
function show(v){view=v;render(true);window.scrollTo(0,0)}

/* ---------- движение ---------- */
function countUp(root){
  if(calm())return;
  root.querySelectorAll('[data-count]').forEach(el=>{
    const to=+el.dataset.count;if(!to)return;
    const t0=performance.now(),dur=900,suf=el.dataset.suf||'';
    (function step(t){const k=Math.min(1,(t-t0)/dur);el.textContent=Math.round(to*(1-Math.pow(1-k,3)))+suf;if(k<1)requestAnimationFrame(step)})(t0);
  });
}
function burst(x=innerWidth/2,y=innerHeight*.38,n=34){
  if(calm())return;
  const box=document.createElement('div');box.className='burst';box.style.transform=`translate(${x}px,${y}px)`;
  const cols=['#2A5BE8','#7A5CF0','#FFB938','#1FBFA6','#FFD9C2','#B6A9FF'];
  for(let i=0;i<n;i++){
    const a=Math.random()*Math.PI*2,d=(n>20?90:50)+Math.random()*(n>20?170:70),p=document.createElement('i');
    p.style.cssText=`--c:${cols[i%cols.length]};--dx:${Math.cos(a)*d}px;--dy:${Math.sin(a)*d-30}px;--r:${Math.random()*540-270}deg;animation-delay:${Math.random()*.08}s`;
    box.appendChild(p);
  }
  document.body.appendChild(box);setTimeout(()=>box.remove(),1500);
}
const ringHtml=(frac,col,text,label,delay=.2)=>{const C=2*Math.PI*36;return `<div><div class="ring" role="img" aria-label="${esc(label)}: ${esc(text)}"><svg viewBox="0 0 88 88" aria-hidden="true"><circle class="tr" cx="44" cy="44" r="36"/><circle class="fg" cx="44" cy="44" r="36" style="stroke:${col};--c:${C.toFixed(1)};--o:${(C*(1-Math.min(1,frac))).toFixed(1)};animation-delay:${delay}s"/></svg><div><b>${esc(text)}</b></div></div><span>${esc(label)}</span></div>`};
const isDone=d=>state.progress.completed_lessons.includes(idOf(d));
const nextDay=()=>{for(let d=1;d<=180;d++)if(!isDone(d))return d;return 180};
const monthOf=d=>Math.floor((d-1)/30);

/* ---------- главная ---------- */
function home(){
  const d=nextDay(),n=doneCount(),mo=monthOf(d),l=LESSONS[d];
  const lv=skillLv(),top=lv.indexOf(Math.max(...lv)),tk=Math.max(0,top),wk=periodData('week'),wkTot=wk.v.reduce((a,b)=>a+b,0),wmax=Math.max(1,...wk.v);
  const done1=lastDone(),repN=state.review.repetition_queue.length;
  const cont=l?`<a class="contcard" href="#" onclick="openLesson(${d});return false"><span class="mono">Урок ${d} · ${l.estimated_minutes} мин${l.status==='draft'?' · черновик':''}</span><h3>${esc(TOPICS[d-1])}</h3><span class="btn" style="margin-top:10px;min-height:46px">${n?'Продолжить':'Начать урок'} ${ic('arrow',20)}</span></a>`
    :`<div class="contcard"><span class="mono">День ${d}</span><h3>${esc(TOPICS[d-1])}</h3><span class="tiny">Урок этого дня ещё не написан. Можно повторить пройденное или пройти тест.</span><div class="btns"><button class="btn sm" onclick="openLesson(LAST)">Повторить урок ${LAST}</button><button class="btn sm sec" onclick="show('tests')">К тестам</button></div></div>`;
  return `<section class="hero rise" id="hero" aria-label="Прогресс курса">
    <canvas id="gl" aria-hidden="true"></canvas><div class="orbfb" aria-hidden="true"></div>
    <div class="ov"><div class="ovt"><span class="mono" style="color:var(--t2)">Месяц ${mo+1} · ${esc(months[mo].name)}</span><h1 class="heroh">День <span class="mk">${d}</span></h1><p class="lead" style="margin-top:6px">${state.profile.name?esc(state.profile.name)+', ':''}${n?'продолжаем думать яснее':'начнём думать яснее'}</p></div>
    <div class="orbn" aria-label="Пройдено уроков: ${n} из 180"><b class="num" data-count="${n}">${n}</b><span>из 180 уроков</span></div>
    <div class="ovb">${cont}</div></div></section>
  <div class="bento">
    <a class="card rise" href="#" onclick="progSkill=${tk};show('progress');return false" style="--d:.05s"><div class="row"><h3>Карта навыков</h3><span class="mono">${n?'курс':'старт'}</span></div>${radarHtml(lv,tk,null)}<p class="tiny" style="margin-top:2px">${SK[tk]}: пройдено ${doneInMonth(tk)} из 30</p></a>
    <a class="card rise" href="#" onclick="show('progress');return false" style="--d:.1s"><div class="row"><h3>Время</h3><span class="mono">7 дней</span></div><div class="big num" style="margin-top:12px">${wkTot}<span class="tiny" style="font-size:15px;font-weight:500"> мин</span></div><div class="minibars" aria-hidden="true">${wk.v.map((v,i)=>`<i class="${v?(i===6?'t':''):'z'}" style="height:${Math.max(6,Math.round(v/wmax*100))}%;animation-delay:${i*.05}s"></i>`).join('')}</div><p class="tiny" style="margin-top:8px">${wkTot?'Время, которое вы занимались':'Появится после первого занятия'}</p></a>
    <a class="card rise span2" href="#" onclick="progSkill=${tk};show('progress');return false" style="--d:.15s"><div class="row"><h3>Что включается в мозге</h3><span class="mono">${SK[tk]}</span></div><div class="brainw" id="brain">${brainSvg()}</div><p class="tiny">${lv[tk]>0?'Закрашено столько нейронов, сколько вы прошли по этому навыку.':'Нейроны загорятся, когда вы пройдёте первые уроки.'} Схема упрощённая.</p></a>
    <a class="card rise" href="#" onclick="${done1?`openFacts(${done1})`:`toast('Факты откроются после первого урока')`};return false" style="--d:.2s;background:var(--pastel1)">${BUDDY(40)}<h3 style="margin-top:8px">Интересные факты</h3><p class="tiny" style="margin-top:4px">${done1?`Из урока ${done1}: ${LESSONS[done1].fun_facts.length} факта`:'Откроются после первого урока'}</p></a>
    <a class="card rise" href="#" onclick="show('progress');return false" style="--d:.25s;background:var(--warn-soft)"><div style="color:var(--warn)">${ic('repeat',30)}</div><h3 style="margin-top:8px">Повторить</h3><p class="tiny" style="margin-top:4px">${repN?`Тем с ошибками: ${repN}`:'Ошибок пока нет'}</p></a>
  </div>
  <section class="card rise" style="--d:.3s"><span class="mono">Ваша цель</span><p class="serif" style="font-size:19px;line-height:1.45;margin-top:6px">${esc(state.profile.goal)}</p></section>`;
}

/* ---------- курс ---------- */
function program(){
  const cur=nextDay();
  return `<div class="pagehead"><h1>Курс на <span class="mk">180 дней</span></h1><p class="lead">Готовы уроки дней 1–${LAST}. Со второго по ${LAST}-й — черновики, дальше пока только темы.</p></div>`
  +months.map((m,i)=>`<details class="card" ${i===monthOf(cur)?'open':''}><summary><span>Месяц ${i+1}. ${esc(m.name)}</span><span class="mono num">${doneInMonth(i)}/30</span></summary><div class="in"><p class="tiny" style="margin-bottom:6px">${esc(m.desc)}</p>${m.topics.map((t,j)=>{const d=i*30+j+1,L=LESSONS[d],dn=isDone(d);
    return `<div class="day ${dn?'done':''}"><b class="num">${dn?ic('check',16):d}</b><div>${esc(t)}<span class="st">${dn?'Пройден':L?(L.status==='draft'?'Черновик · '+L.estimated_minutes+' мин':'Урок готов · '+L.estimated_minutes+' мин'):'Урок ещё не написан'}</span></div>${L?`<span class="acts"><button class="btn sm ${dn?'sec':''}" onclick="openLesson(${d})" aria-label="${dn?'Открыть':'Начать'} день ${d}">${dn?'Открыть':'Начать'}</button>${dn?`<button class="btn sm sec" onclick="openReport(${d})" aria-label="Итог дня ${d}">Итог</button><button class="btn sm sec" onclick="openFacts(${d})" aria-label="Факты дня ${d}">Факты</button>`:''}</span>`:''}</div>`}).join('')}</div></details>`).join('');
}
