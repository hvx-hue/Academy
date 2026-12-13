/* ---------- тесты ---------- */
const run=()=>state.quizzes[quizKey]?.run;
const answered=a=>a!==null&&a!==undefined&&a!=='';
function points(Q,r,i){const q=Q[i];return q.open?(r.self[i]||0):(r.ans[i]===q.a?1:0)}
const score=(Q,r)=>Q.reduce((s,_,i)=>s+points(Q,r,i),0);
function tests(){
  return `<div class="pagehead"><h1>Тесты</h1><p class="lead">Варианты ответов перемешиваются при каждом новом прохождении. Прогресс сохраняется.</p></div>`+Object.entries(quizzes).map(([k,z],n)=>{const st=state.quizzes[k],r=st?.run;
    return `<section class="card" style="background:var(${n?'--pastel3':'--pastel1'})"><div class="row top2"><h2>${esc(z.title)}</h2><span class="chip">${z.q.length} вопр.</span></div><p class="muted" style="margin-top:4px">${esc(z.sub)}</p>${st?.best!=null?`<p style="margin-top:10px">Лучший результат: <b class="num">${st.best} из ${z.q.length}</b></p>`:''}
    ${r?`<button class="btn wide" onclick="resume('${k}')">${r.done?'Посмотреть разбор':`Продолжить с вопроса ${r.i+1}`}</button>`:''}
    <button class="btn ${r?'sec':''} wide" onclick="startQuiz('${k}','instant',this,${!!r&&!r.done})">${r?'Начать заново':'Начать'}: разбор сразу</button><button class="btn sec wide" onclick="startQuiz('${k}','end',this,${!!r&&!r.done})">${r?'Начать заново':'Начать'}: разбор в конце</button></section>`}).join('');
}
function startQuiz(k,mode,btn,unfinished){
  if(unfinished&&!twice(btn,'Нажмите ещё раз: ответы сотрутся'))return;
  const Q=quizzes[k].q;
  state.quizzes[k]={...state.quizzes[k],run:{mode,i:0,done:false,order:Q.map(q=>q.open?null:shuffle(q.o.length)),ans:Q.map(()=>null),self:{},locked:{}}};
  resume(k);save();
}
function resume(k){quizKey=k;reviewAll=false;show('quiz')}
const rateHtml=(r,i)=>`<p class="tiny" style="margin-top:12px">Оцените свой ответ по эталону:</p><div class="btns" style="margin-top:6px">${[[0,'Не раскрыл'],[.5,'Частично'],[1,'Раскрыл']].map(([v,t])=>`<button class="btn sm ${r.self[i]===v?'':'sec'}" style="margin:0;min-width:0" aria-pressed="${r.self[i]===v}" onclick="rate(${i},${v})">${t}</button>`).join('')}</div>`;
function quizView(){
  const z=quizzes[quizKey],Q=z.q,r=run();
  if(r.done)return results(z,r);
  const i=r.i,q=Q[i],shown=r.mode==='instant'&&r.locked[i];
  const body=q.open
    ?`<textarea id="open" aria-label="Развёрнутый ответ" oninput="typeOpen(this.value)">${esc(r.ans[i]||'')}</textarea>${shown?`<div class="ref"><span class="mono" style="color:var(--ok)">Эталон</span><p style="margin-top:4px">${esc(q.m)}</p></div>${rateHtml(r,i)}`:r.mode==='instant'?'<button class="btn sec" onclick="reveal()">Показать эталон</button>':''}`
    :'<div role="group" aria-label="Варианты ответа">'+r.order[i].map((j,n)=>{const on=r.ans[i]===j;let c='opt',tag='';
        if(shown){c+=' lock';if(j===q.a){c+=on?' ok':' miss';tag=on?'Верно':'Правильный'}else if(on){c+=' no';tag='Ваш выбор'}else c+=' dim'}else if(on)c+=' sel';
        return `<button class="${c}" aria-pressed="${on}" ${shown?'aria-disabled="true" tabindex="-1"':''} onclick="pick(${j})"><span class="k">${LETTERS[n]}</span><span>${esc(q.o[j])}</span>${tag?`<span class="tg">${tag}</span>`:''}</button>`}).join('')+'</div>'
      +(shown?`<div class="fb ${r.ans[i]===q.a?'good':'bad'}" role="status">${BUDDY(40)}<h4>${r.ans[i]===q.a?'Верно':'Неверно'}</h4><p>${esc(q.e)}</p></div>`:'');
  return `<button class="pill" onclick="show('tests')">${ic('back',16)} Тесты</button>
  <div class="progress" style="margin-top:14px"><i style="width:${(i+1)/Q.length*100}%"></i></div><div class="row tiny"><span class="num">Вопрос ${i+1} из ${Q.length}</span><span id="count" class="num">Отвечено: ${r.ans.filter(answered).length}</span></div>
  <section class="card"><span class="mono">${esc(q.c)}</span><h2 style="margin-top:8px;font-size:21px">${esc(q.q)}</h2>${body}</section>
  <div class="btns"><button class="btn sec" onclick="go(-1)" ${i?'':'disabled'}>${ic('back',18)} Назад</button>${i<Q.length-1?`<button class="btn" onclick="go(1)">Дальше ${ic('arrow',18)}</button>`:''}</div>
  <button class="btn ${i<Q.length-1?'sec':''} wide" onclick="finish(this)">Завершить тест</button>`;
}
function pick(j){const r=run();if(r.mode==='instant'&&r.locked[r.i])return;r.ans[r.i]=j;if(r.mode==='instant')r.locked[r.i]=true;const y=scrollY;render();window.scrollTo(0,y);save()}
function typeOpen(v){const r=run();r.ans[r.i]=v.trim()?v:null;$('count').textContent='Отвечено: '+r.ans.filter(answered).length;clearTimeout(draftTimer);draftTimer=setTimeout(save,600)}
function reveal(){const r=run();if(!answered(r.ans[r.i]))return toast('Сначала напишите ответ');r.locked[r.i]=true;render();save()}
function go(d){run().i+=d;render();window.scrollTo(0,0);save()}
function best(){const st=state.quizzes[quizKey],s=score(quizzes[quizKey].q,st.run);st.best=Math.max(st.best??0,s)}
function finish(btn){
  const r=run(),left=r.ans.filter(a=>!answered(a)).length;
  if(left&&!twice(btn,`Без ответа: ${left}. Нажмите ещё раз`))return;
  r.done=true;best();render(true);window.scrollTo(0,0);save();
  const Q=quizzes[quizKey].q;if(score(Q,r)===Q.length)setTimeout(burst,420);
}
function rate(i,v){const r=run();r.self[i]=v;if(r.done)best();const y=scrollY;render();window.scrollTo(0,y);save()}
function results(z,r){
  const Q=z.q,cats={};
  Q.forEach((q,i)=>{const c=q.c.split(' · ')[0];cats[c]||={ok:0,n:0};cats[c].n++;cats[c].ok+=points(Q,r,i)});
  const open=Q.some((q,i)=>q.open&&answered(r.ans[i])&&r.self[i]==null),sc=score(Q,r);
  return `<button class="pill" onclick="show('tests')">${ic('back',16)} Тесты</button><div class="pagehead" style="margin-top:14px"><h1><span class="mk num">${sc}</span> из ${Q.length}</h1>${open?'<p class="lead">Развёрнутые ответы ещё не оценены. Оцените их в разборе ниже, и балл обновится.</p>':''}</div>
  <section class="card"><h3>По сферам, от слабых к сильным</h3>${Object.entries(cats).sort((a,b)=>a[1].ok/a[1].n-b[1].ok/b[1].n).map(([c,x])=>`<div class="row" style="margin-top:10px"><span>${esc(c)}</span><b class="num">${x.ok}/${x.n}</b></div><div class="progress ${x.ok===x.n?'ok':x.ok===0?'warn':''}"><i style="width:${x.ok/x.n*100}%"></i></div>`).join('')}</section>
  <button class="btn sec wide" onclick="reviewAll=!reviewAll;render()">${reviewAll?'Показать только ошибки':'Показать все вопросы'}</button>`
  +Q.map((q,i)=>{const p=points(Q,r,i);if(!reviewAll&&p===1)return '';const a=r.ans[i];
    return `<section class="card"><span class="mono">№ ${i+1} · ${esc(q.c)}</span><h3 style="margin-top:6px">${esc(q.q)}</h3><p style="margin-top:8px"><span class="tiny">Ваш ответ</span><br>${answered(a)?esc(q.open?a:q.o[a]):'пропущен'}</p><p style="margin-top:8px"><span class="tiny">${q.open?'Эталон':'Правильный ответ'}</span><br>${esc(q.open?q.m:q.o[q.a])}</p><p class="tiny" style="margin-top:8px">${esc(q.e)}</p>${q.open&&answered(a)?rateHtml(r,i):''}</section>`}).join('')
  +(!reviewAll&&Q.every((q,i)=>points(Q,r,i)===1)?'<section class="card"><p>Ошибок нет — все вопросы засчитаны.</p></section>':'');
}

/* ---------- дневник и дебаты ---------- */
let diaryTab='notes';
const NOTE=[['topic','Тема'],['claim','Тезис источника'],['evidence','Аргументы и доказательства'],['check','Что можно проверить независимо?'],['weak','Слабые места и альтернативы'],['conclusion','Мой вывод']];
const DEBATE=[['topic','Тема'],['stance','Ваша позиция: за, против или иная'],['thesis','Главный тезис'],['args','Аргументы'],['counter','Сильное возражение'],['reply','Ответ на возражение']];
const fmtDate=d=>isNaN(Date.parse(d))||String(d).includes('.')?String(d):new Date(d).toLocaleDateString('ru-RU');
function diary(){
  const notes=diaryTab==='notes',F=notes?NOTE:DEBATE,list=notes?state.diary:state.debates;
  return `<div class="pagehead"><h1>${notes?'Дневник':'Дебаты'}</h1><p class="lead">${notes?'Разбирайте источники письменно: так мысль становится видна.':'Сформулируйте позицию и сильнейшее возражение к ней.'}</p></div>
  <div class="seg" role="group" aria-label="Раздел" style="margin-top:0"><button class="${notes?'on':''}" aria-pressed="${notes}" onclick="diaryTab='notes';render()">Дневник</button><button class="${notes?'':'on'}" aria-pressed="${!notes}" onclick="diaryTab='debates';render()">Дебаты</button></div>
  <section class="card">${F.map(([k,t],i)=>`<label class="f" for="f-${k}" ${i?'':'style="margin-top:0"'}>${t}</label>${i<(notes?1:2)?`<input type="text" id="f-${k}" autocomplete="off">`:`<textarea id="f-${k}"></textarea>`}`).join('')}<button class="btn wide" onclick="addEntry()">Сохранить запись</button></section>`
  +(list.length?list.map((e,i)=>`<details class="card"><summary><span>${esc(e.topic||e.thesis||'Без названия')}</span></summary><div class="in"><div class="tiny">${esc(fmtDate(e.date))}</div>${F.slice(1).filter(([k])=>e[k]).map(([k,t])=>`<p style="margin-top:10px"><span class="tiny">${t}</span><br>${esc(e[k])}</p>`).join('')}<button class="btn sec sm" onclick="removeEntry(${i},this)">Удалить</button></div></details>`).join(''):'<div class="empty">Записей пока нет.</div>');
}
async function addEntry(){
  const notes=diaryTab==='notes',F=notes?NOTE:DEBATE,e={id:Date.now().toString(36)+Math.random().toString(36).slice(2,7),date:new Date().toISOString()};
  F.forEach(([k])=>e[k]=val('f-'+k).trim());
  if(notes?!(e.topic||e.claim||e.conclusion):!e.thesis)return toast(notes?'Добавьте тему или вывод':'Сформулируйте главный тезис');
  (notes?state.diary:state.debates).unshift(e);render();toast('Запись сохранена');await save();
}
function removeEntry(i,btn){if(!twice(btn,'Нажмите ещё раз, чтобы удалить'))return;(diaryTab==='notes'?state.diary:state.debates).splice(i,1);render();save()}

/* ---------- профиль и данные ---------- */
function profile(){
  const weak=state.review.repetition_queue,t=themePref;
  return `<div class="pagehead"><h1>Профиль</h1></div>
  <section class="card"><h3>Оформление</h3><p class="tiny" style="margin-top:2px">Светлая и тёмная темы — на ваш вкус. Выбор запоминается на этом устройстве.</p><div class="themes" role="group" aria-label="Тема оформления">${[['light','Светлая','#F7F3EC'],['dark','Тёмная','#07101F'],['system','Как в системе','linear-gradient(90deg,#F7F3EC 50%,#07101F 50%)']].map(([k,n,c])=>`<button class="${t===k?'on':''}" aria-pressed="${t===k}" onclick="setTheme('${k}')"><i style="background:${c}"></i>${n}</button>`).join('')}</div></section>
  <section class="card"><label class="f" for="name" style="margin-top:0">Имя</label><input type="text" id="name" value="${esc(state.profile.name)}" autocomplete="off"><label class="f" for="goal">Цель</label><textarea id="goal">${esc(state.profile.goal)}</textarea><button class="btn wide" onclick="saveProfile()">Сохранить</button></section>
  <section class="card"><h3>Темы с ошибками</h3>${weak.length?weak.map(k=>`<div class="row" style="margin-top:10px"><span>${esc(topicName(k))}</span><b class="num">ошибок: ${state.review.weak_topics[k]||0}</b></div>`).join(''):'<p class="muted" style="margin-top:4px">Ошибок в уроках пока нет.</p>'}</section>
  <section class="card"><h3>Резервная копия</h3><p class="muted" style="margin-top:4px">Иногда сохраняйте копию в файл: данные в браузере могут стереться.</p><button class="btn wide" onclick="exportData()">Сохранить в файл</button><label class="f" for="file" style="margin-top:16px">Загрузить из файла. Данные объединятся, подойдут и старые копии.</label><input type="file" id="file" accept=".json,application/json" onchange="importData(this)"><button class="btn sec wide" onclick="resetData(this)">Стереть весь прогресс</button></section>
  <p class="tiny" style="text-align:center;margin-top:16px">Интеллектуальная академия · версия ${esc(state.app_version||'8.0')}</p>`;
}
async function saveProfile(){state.profile={name:val('name').trim(),goal:val('goal').trim()||DEFAULT_GOAL};await save();toast('Профиль сохранён')}
async function exportData(){
  const json=JSON.stringify({app:'intellectual-academy',schema_version:2,exported_at:new Date().toISOString(),data:state},null,2),filename='intellectual-academy-backup.json';
  try{
    if(window.claude?.use){const d=await claude.use('downloads');if(!d)return toast('Здесь сохранить файл нельзя');await d.save({filename,data:json});return}
    const a=document.createElement('a'),u=URL.createObjectURL(new Blob([json],{type:'application/json'}));a.href=u;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1500);
  }catch(e){if(e.code!=='declined')toast('Файл сохранить не удалось')}
}
async function importData(input){
  const f=input.files[0];if(!f)return;
  try{state=merge(state,normalize(JSON.parse(await f.text())));await save();render();toast('Данные загружены')}
  catch(e){toast('Не получилось: файл повреждён или это не копия приложения')}
}
async function resetData(btn){if(!twice(btn,'Нажмите ещё раз: всё сотрётся'))return;state=blank();try{localStorage.removeItem('ia-state')}catch(e){}await save();render();toast('Прогресс стёрт')}

/* ---------- запуск ---------- */
(async()=>{
  applyTheme();
  document.getElementById('app').innerHTML=shell();
  try{await openStore()}catch(e){}
  render(true);connectCloud();
  if(!window.claude&&'serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').catch(()=>{});
})();
