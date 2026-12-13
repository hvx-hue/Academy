const {months,lesson,quizzes}=DATA;
const TOPICS=months.flatMap(m=>m.topics);
const LESSONS={1:lesson,...DATA.lessons};
const EXERCISES=Object.fromEntries(Object.values(LESSONS).flatMap(l=>l.exercises.map(e=>[e.id,e])));
const LAST=Math.max(...Object.keys(LESSONS).map(Number));
const idOf=d=>LESSONS[d]?LESSONS[d].id:'day-'+d;
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const val=id=>$(id).value;
const DEFAULT_GOAL='Научиться самостоятельно анализировать сложные общественные вопросы, проверять информацию и аргументировать свою позицию.';

/* ---------- состояние ---------- */
const blank=()=>({schema_version:2,app_version:'8.0',progress:{completed_lessons:[],answers:{},attempts:[],time_by_lesson:{},last_lesson_id:null,drafts:{},reviews:{},selfcheck:{},reports:{}},activity:{},review:{weak_topics:{},repetition_queue:[]},diary:[],debates:[],profile:{name:'',goal:DEFAULT_GOAL},reflections:{},practice:{},quizzes:{},achievements:[],goals:[],notes:[],history:[],last_saved_at:null});
const isObj=x=>x&&typeof x==='object'&&!Array.isArray(x);
const arr=x=>Array.isArray(x)?x:[];
/* принимает бэкап v6, бэкап ранней версии и текущий формат */
function normalize(raw){
  let s=raw&&(raw.data||raw.state||raw);
  if(!isObj(s))throw Error('это не файл прогресса');
  const old=Array.isArray(s.completed);
  if(!old&&!(isObj(s.progress)&&Array.isArray(s.progress.completed_lessons)))throw Error('это не файл прогресса');
  const n=blank(),p=s.progress||{};
  n.progress={...n.progress,...p,completed_lessons:old?s.completed.map(Number).filter(d=>d>=1&&d<=180).map(idOf):arr(p.completed_lessons),answers:{...(p.answers||{})},attempts:arr(p.attempts)};
  for(const a of Object.values(n.progress.answers))if(a)delete a.feedback;
  n.progress.completed_lessons=n.progress.completed_lessons.map(id=>/^day-\d+$/.test(id)?idOf(+id.slice(4)):id);
  n.review={weak_topics:{...(s.review?.weak_topics||{})},repetition_queue:arr(s.review?.repetition_queue)};
  for(const k of ['diary','debates','achievements','goals','notes'])n[k]=arr(s[k]).filter(x=>x!=null);
  n.history=arr(s.history||s.learningHistory);
  n.diary=n.diary.map(x=>({...x,id:x.id||[x.date,x.topic,x.claim,x.conclusion].join('|')}));
  n.debates=n.debates.map(x=>({...x,id:x.id||[x.date,x.topic,x.thesis].join('|')}));
  n.profile={name:s.profile?.name||'',goal:s.profile?.goal||DEFAULT_GOAL};
  n.activity=isObj(s.activity)?Object.fromEntries(Object.entries(s.activity).filter(([k,v])=>/^\d{4}-\d\d-\d\d$/.test(k)&&Number.isFinite(+v)&&+v>=0).map(([k,v])=>[k,+v])):{};
  n.reflections={...(s.reflections||{})};n.practice={...(s.practice||{})};
  for(const k of Object.keys(quizzes)){const q=s.quizzes?.[k];if(isObj(q))n.quizzes[k]=q}
  const r=n.progress.answers['reflection-m1-d01'];
  if(r){n.reflections[1]=n.reflections[1]||r.text;delete n.progress.answers['reflection-m1-d01']}
  n.last_saved_at=s.last_saved_at||s.savedAt||null;
  return n;
}
function merge(cur,inc){
  const uniq=a=>[...new Map(a.map(x=>[typeof x==='object'?JSON.stringify(x):x,x])).values()];
  const byId=(a,b)=>[...new Map([...b,...a].map(x=>[x.id,x])).values()];
  const m={...cur};
  m.progress={...cur.progress,completed_lessons:uniq([...cur.progress.completed_lessons,...inc.progress.completed_lessons]),answers:{...inc.progress.answers,...cur.progress.answers},attempts:uniq([...inc.progress.attempts,...cur.progress.attempts]).slice(-400),time_by_lesson:{...inc.progress.time_by_lesson,...cur.progress.time_by_lesson},drafts:{...inc.progress.drafts,...cur.progress.drafts},reviews:{...inc.progress.reviews,...cur.progress.reviews},selfcheck:{...inc.progress.selfcheck,...cur.progress.selfcheck},reports:{...inc.progress.reports,...cur.progress.reports}};
  m.review={weak_topics:{...inc.review.weak_topics,...cur.review.weak_topics},repetition_queue:uniq([...cur.review.repetition_queue,...inc.review.repetition_queue])};
  m.diary=byId(cur.diary,inc.diary);m.debates=byId(cur.debates,inc.debates);
  for(const k of ['achievements','goals','notes','history'])m[k]=uniq([...inc[k],...cur[k]]);
  m.profile={name:cur.profile.name||inc.profile.name,goal:cur.profile.goal!==DEFAULT_GOAL?cur.profile.goal:inc.profile.goal};
  for(const k of ['reflections','practice','quizzes'])m[k]={...inc[k],...cur[k]};
  m.activity={...inc.activity};for(const [k,v] of Object.entries(cur.activity||{}))m.activity[k]=Math.max(m.activity[k]||0,v);
  return m;
}
let sampleApi=null,state=blank(),db=null,cloud=false,cloudTimer=0;
const idb=(mode,fn)=>new Promise((ok,no)=>{const tx=db.transaction('state',mode),r=fn(tx.objectStore('state'));tx.oncomplete=()=>ok(r.result);tx.onerror=()=>no(tx.error)});
async function openStore(){
  try{
    db=await new Promise((ok,no)=>{const r=indexedDB.open('ia-academy-v6',1);r.onupgradeneeded=()=>r.result.createObjectStore('state',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
    const saved=(await idb('readonly',s=>s.get('main')))?.payload;
    if(saved)state=normalize(saved);
    else{const old=localStorage.getItem('ia-state');if(old)state=normalize(JSON.parse(old))}
  }catch(e){db=null;toast('Не удалось открыть сохранённый прогресс. Загрузите бэкап в профиле.')}
}
async function save(){
  state.last_saved_at=new Date().toISOString();
  state.progress.attempts=state.progress.attempts.slice(-400);
  let ok=false;
  if(db)try{await idb('readwrite',s=>s.put({id:'main',payload:state}));ok=true}catch(e){}
  $('saveLabel').textContent=ok?'Сохранено '+new Date().toLocaleTimeString('ru-RU'):'Не сохранено на устройстве';
  if(cloud){clearTimeout(cloudTimer);cloudTimer=setTimeout(pushCloud,1500)}
}
const PART=60000;
let cloudBase=null,pushing=false,again=false;
async function pushCloud(){
  if(pushing){again=true;return}
  pushing=true;
  try{
    const json=JSON.stringify(state),parts=Math.ceil(json.length/PART)||1,stamp=state.last_saved_at;
    for(let i=parts-1;i>=0;i--)await cloudBase(i).set({json:json.slice(i*PART,(i+1)*PART),parts,stamp});
  }catch(e){$('saveLabel').textContent='Сохранено только на этом устройстве'}
  pushing=false;
  if(again){again=false;pushCloud()}
}
async function pullCloud(){
  const head=await cloudBase(0).get();
  if(!head.exists)return null;
  const {json,parts=1,stamp}=head.data();
  let all=json;
  for(let i=1;i<parts;i++){const x=await cloudBase(i).get();if(!x.exists||x.data().stamp!==stamp)throw Error('неполная копия');all+=x.data().json}
  return normalize(JSON.parse(all));
}
/* синхронизация есть только на странице claude.ai */
async function connectCloud(){
  try{
    if(!window.claude?.use)return;
    claude.use('sample').then(x=>{sampleApi=x;if(view==='report')render()}).catch(()=>{});
    const [store,user]=await Promise.all([claude.use('db'),claude.use('user')]);
    if(!store||!user)return;
    const uid=await user.id();
    cloudBase=i=>store.doc('data/users/'+uid+'/state'+(i?'-'+i:''));
    const remote=await pullCloud();
    if(remote)state=String(remote.last_saved_at)>String(state.last_saved_at)?merge(remote,state):merge(state,remote);
    cloud=true;
    if(remote){await save();if(!['lesson','quiz'].includes(view))render()}
  }catch(e){}
}

