/* ---------- вкладка «Прогресс»: только реальные данные ---------- */
let timePer='week',timeSel=-1;
function pickSkill(i){progSkill=i;render()}
function setPer(p){timePer=p;timeSel=-1;render()}
function pickBar(i){timeSel=timeSel===i?-1:i;render()}

function relHtml(sel){
  const W=358,H=270;
  const edges=REL.map(([a,b,t])=>{
    const on=a===sel||b===sel,[x1,y1]=POS[a],[x2,y2]=POS[b];
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="edge" style="stroke:${on?'var(--accent)':'rgba(var(--rgb),.14)'}" stroke-width="${on?2.2:1}"/>`;
  }).join('');
  const nodes=POS.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${i===sel?9:6}" style="fill:${i===sel?'var(--t1)':'var(--card2)'};stroke:${i===sel?'var(--card2)':'var(--accent)'}" stroke-width="2.5"/>`).join('');
  const OFF=[[0,-24],[0,-24],[0,24],[0,24],[0,-24],[0,26]];
  const lbs=POS.map(([x,y],i)=>`<button class="lb ${i===sel?'on':''}" onclick="pickSkill(${i})" style="left:${(x/W*100).toFixed(2)}%;top:${((y+OFF[i][1])/H*100).toFixed(2)}%;transform:translate(-50%,-50%);background:var(--card2);border-radius:10px;padding:6px 8px;text-shadow:none;box-shadow:0 0 0 1px var(--line)">${SK[i]}</button>`).join('');
  return `<div class="rwrap" style="aspect-ratio:${W}/${H}"><svg class="radar" viewBox="0 0 ${W} ${H}" role="img" aria-label="Схема связей между навыками"><g>${edges}</g>${nodes}</svg>${lbs}</div>`;
}

function progressView(){
  const n=doneCount(),cur=nextDay(),mo=monthOf(cur),inMo=doneInMonth(mo),lv=skillLv(),acc=accuracy();
  const sel=progSkill,regs=BREG.skill[sel]||[],pd=periodData(timePer),tot=pd.v.reduce((a,b)=>a+b,0),mx=Math.max(1,...pd.v);
  const totalAll=Object.values(state.activity).reduce((a,b)=>a+b,0)/60;
  const weak=Object.entries(state.review.weak_topics).sort((a,b)=>b[1]-a[1]);
  const saved=Object.keys(state.practice).filter(k=>/^fact:\d+:\d+$/.test(k)).map(k=>k.split(':').slice(1).map(Number)).filter(([d,i])=>LESSONS[d]?.fun_facts?.[i]);
  const rels=REL.filter(([a,b])=>a===sel||b===sel).slice(0,5);
  return `<div class="pagehead"><h1>Ваш <span class="mk">прогресс</span></h1><p class="lead">${n?'Всё считается из ваших уроков и ответов.':'Здесь появятся ваши цифры после первого урока.'}</p></div>
  <section class="card"><div class="rings">${ringHtml(n/180,'var(--accent)',String(n),'курс из 180')}${ringHtml(inMo/30,'var(--violet)',inMo+'/30','месяц '+(mo+1),.35)}${ringHtml(acc?acc.ok/acc.n:0,'var(--ok)',acc?Math.round(acc.ok/acc.n*100)+'%':'—','верных ответов',.5)}</div>${acc?`<p class="tiny" style="text-align:center;margin-top:10px">Верных ответов: ${acc.ok} из ${acc.n} (по заданиям с вариантами)</p>`:'<p class="tiny" style="text-align:center;margin-top:10px">Процент появится после первых заданий с вариантами.</p>'}</section>
  <section class="card"><div class="row"><h3>Карта навыков</h3><span class="mono">шесть месяцев курса</span></div>${radarHtml(lv,sel,'pickSkill')}<p class="tiny" style="text-align:center">Навык растёт с каждым пройденным уроком своего месяца: ${SK[sel]} — ${doneInMonth(sel)} из 30.</p></section>
  <section class="card"><div class="row"><h3>Что включается в мозге</h3><span class="mono">${SK[sel]}</span></div><div class="brainw" id="brain">${brainSvg()}</div><p class="tiny" style="margin-top:6px">Закрашено ${Math.round(lv[sel]*100)}% нейронов областей этого навыка — по числу пройденных уроков. Схема упрощённая, это не снимок вашего мозга.</p>
  ${regs.map(k=>`<div class="rg2"><i style="background:var(--r-${k})"></i><div><b>${esc(BREG.name[k])}</b><span>${esc(BREG.role[k])}</span></div></div>`).join('')}</section>
  <section class="card"><div class="row"><h3>Связи навыков</h3><span class="demo">черновик</span></div><p class="tiny" style="margin-top:4px">Какие темы курса подпитывают друг друга. Нажмите на навык.</p>${relHtml(sel)}${rels.map(([a,b,t])=>`<div class="rel"><i></i><div><b>${SK[a]} ↔ ${SK[b]}</b><span>${esc(t)}</span></div></div>`).join('')}<p class="tiny" style="margin-top:8px">Названия связей — мои черновые формулировки, их стоит проверить.</p></section>
  <section class="card"><div class="row"><h3>Время в приложении</h3><span class="mono">${pd.u}</span></div>
  <div class="seg" role="group" aria-label="Период">${[['week','Неделя'],['month','Месяц'],['all','Курс']].map(([k,t])=>`<button class="${timePer===k?'on':''}" aria-pressed="${timePer===k}" onclick="setPer('${k}')">${t}</button>`).join('')}</div>
  ${tot?`<div class="row" style="margin-top:14px;align-items:baseline"><span class="big num">${timeSel>=0?pd.v[timeSel]:tot}<span class="tiny" style="font-size:15px;font-weight:500"> мин</span></span><span class="tiny">${timeSel>=0?'за выбранный период':'всего за период'}</span></div>
  <div class="tb" role="group" aria-label="Минуты по периодам">${pd.v.map((v,i)=>`<button onclick="pickBar(${i})" aria-label="${pd.lab[i]}: ${v} мин" aria-pressed="${timeSel===i}"><i class="col ${v?(timeSel===i?'on':''):'z'}" style="height:${Math.max(5,Math.round(v/mx*100))}%;animation-delay:${i*.04}s"></i><span class="l">${pd.lab[i]}</span></button>`).join('')}</div>`
  :`<div class="empty">Пока нет данных за этот период. Приложение считает только время, когда вы действительно занимаетесь: открытая вкладка без касаний не учитывается.</div>`}
  <p class="tiny" style="margin-top:10px">За всё время: ${fmtMin(Math.round(totalAll))}</p></section>
  <section class="card"><div class="row"><h3>Что повторить</h3>${weak.length?`<span class="chip warn">${weak.length}</span>`:''}</div>${weak.length?weak.map(([k,c])=>`<div class="row" style="margin-top:10px"><span>${esc(topicName(k))}</span><b class="num">ошибок: ${c}</b></div>`).join(''):'<div class="empty">Ошибок в заданиях пока нет — повторять нечего.</div>'}</section>
  <section class="card"><div class="row"><h3>Сохранённые факты</h3><span class="mono num">${saved.length}</span></div>${saved.length?saved.map(([d,i])=>`<button class="rel" style="text-align:left" onclick="openFacts(${d})"><i style="background:var(--warn-fill)"></i><div><b>${esc(LESSONS[d].fun_facts[i].title)}</b><span>День ${d}</span></div></button>`).join(''):'<div class="empty">Нажмите звёздочку на карточке факта, и он появится здесь.</div>'}</section>`;
}
