/* ---------- иконки, талисман, графики (без данных: всё, что показывает цифры, берёт их из state) ---------- */
const ICO={
  home:'<path d="M3.5 11 12 4l8.5 7M6 9.8V20h4.2v-5.6h3.6V20H18V9.8"/>',
  program:'<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5zM5 19.5A1.5 1.5 0 0 0 6.5 21H19v-3M9.5 7.5h6"/>',
  progress:'<path d="M4 20V5M4 20h16M8 16v-4M12.5 16V8M17 16v-6"/>',
  tests:'<circle cx="12" cy="12" r="9"/><path d="M8 12.5l3 3 5-6"/>',
  diary:'<path d="M5 19.5 6 15 16.5 4.5a1.8 1.8 0 0 1 2.5 0l.5.5a1.8 1.8 0 0 1 0 2.5L9 18zM14.5 6.5l3 3"/>',
  profile:'<circle cx="12" cy="8.2" r="3.7"/><path d="M4.5 20c.6-3.6 3.6-5.6 7.5-5.6s6.9 2 7.5 5.6"/>',
  back:'<path d="M14.5 5 7.5 12l7 7"/>',
  next:'<path d="M9.5 5l7 7-7 7"/>',
  arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',
  check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6"/>',
  moon:'<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>',
  ext:'<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  star:'<path d="M12 3.2l2.5 5.3 5.7.8-4.2 4 1 5.7-5-2.8-5 2.8 1-5.7-4.2-4 5.7-.8z"/>',
  bulb:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2V16h5.2v-.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>',
  repeat:'<path d="M17 3l3 3-3 3M20 6H9a5 5 0 0 0-5 5M7 21l-3-3 3-3M4 18h11a5 5 0 0 0 5-5"/>'
};
const ic=(k,s=22)=>`<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO[k]}</svg>`;
const MARK=(id='mg')=>`<svg class="mark" viewBox="0 0 32 32" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2A5BE8"/><stop offset="1" stop-color="#7A5CF0"/></linearGradient></defs><rect x="1" y="1" width="30" height="30" rx="10" style="fill:var(--card2);stroke:var(--line2)"/><circle cx="16" cy="16" r="8.5" fill="none" stroke="url(#${id})" stroke-width="2.2" stroke-dasharray="26 8" stroke-linecap="round" transform="rotate(-40 16 16)"/><circle cx="16" cy="7.4" r="2" fill="#FFB938"/><circle cx="16" cy="16" r="3" fill="url(#${id})"/></svg>`;
const BUDDY=(s=40)=>`<svg class="buddy" viewBox="0 0 48 48" width="${s}" height="${s}" aria-hidden="true" style="color:var(--t1)"><g stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"><path d="M12 12 6 6M36 12l6-6M10 34 4 40M38 34l6 6M24 44v3"/></g><circle cx="24" cy="25" r="15" style="fill:var(--card2)" stroke="currentColor" stroke-width="2"/><circle cx="19" cy="23" r="1.9" fill="currentColor"/><circle cx="29" cy="23" r="1.9" fill="currentColor"/><path d="M19.5 29.5c2.6 2.6 6.4 2.6 9 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="6" cy="6" r="2.4" fill="#FFB938" stroke="currentColor" stroke-width="1.5"/><circle cx="42" cy="6" r="2.4" fill="#1FBFA6" stroke="currentColor" stroke-width="1.5"/><circle cx="4" cy="40" r="2.4" fill="#B6A9FF" stroke="currentColor" stroke-width="1.5"/><circle cx="44" cy="40" r="2.4" fill="#FFD9C2" stroke="currentColor" stroke-width="1.5"/></svg>`;

/* ---------- навыки = шесть месяцев курса ---------- */
const SK=['Логика','История','Геополитика','Экономика','Риторика','Практика'];
const SK_COL=['var(--accent)','var(--gold)','var(--ok)','var(--warn)','var(--violet)','var(--t1)'];
const REL=[[0,1,'Проверка источников и причинность событий'],[0,3,'Корреляция и причинность в данных'],[0,4,'Структура аргумента и контраргумента'],[1,2,'Контекст и повторяющиеся закономерности'],[2,3,'Торговля, санкции, ресурсы'],[1,3,'Экономические причины исторических событий'],[4,2,'Дискуссии о международных вопросах'],[5,0,'Применение на кейсах'],[5,1,'Применение на кейсах'],[5,2,'Применение на кейсах'],[5,3,'Применение на кейсах'],[5,4,'Применение на кейсах']];
const POS=[[179,48],[282,120],[242,232],[116,232],[76,120],[179,150]];

/* радар: значения 0..1, подписи в HTML (текст в SVG не масштабируется вместе с карточкой) */
function radarHtml(lv,sel,pick){
  const cx=179,cy=135,R=96,W=358,H=270;let g='',sp='',pts=[],dots='',lbs='';
  for(const k of [.33,.66,1]){const p=SK.map((_,i)=>{const a=-Math.PI/2+i*Math.PI/3;return(cx+Math.cos(a)*R*k).toFixed(1)+','+(cy+Math.sin(a)*R*k).toFixed(1)}).join(' ');g+=`<polygon points="${p}" fill="none" style="stroke:rgba(var(--rgb),${k===1?.22:.11})" stroke-width="1"/>`}
  SK.forEach((n,i)=>{
    const a=-Math.PI/2+i*Math.PI/3,c=Math.cos(a),s=Math.sin(a),k=lv[i],on=i===sel;
    sp+=`<line x1="${cx}" y1="${cy}" x2="${(cx+c*R).toFixed(1)}" y2="${(cy+s*R).toFixed(1)}" style="stroke:rgba(var(--rgb),.11)" stroke-width="1"/>`;
    pts.push((cx+c*R*k).toFixed(1)+','+(cy+s*R*k).toFixed(1));
    const vx=cx+c*R*Math.max(k,0),vy=cy+s*R*Math.max(k,0);
    if(k>0)dots+=`<circle cx="${vx.toFixed(1)}" cy="${vy.toFixed(1)}" r="${on?7:4.5}" style="fill:${on?'var(--t1)':'var(--accent)'};stroke:var(--card2)" stroke-width="2.5"/>`;
    else dots+=`<circle cx="${(cx+c*R).toFixed(1)}" cy="${(cy+s*R).toFixed(1)}" r="${on?5:3}" style="fill:none;stroke:rgba(var(--rgb),.4)" stroke-width="1.6"/>`;
    const lx=cx+c*(R+12),ly=cy+s*(R+16),tx=c>.3?'0':(c<-.3?'-100%':'-50%');
    lbs+=`<button class="lb ${on?'on':''}" ${pick?`onclick="${pick}(${i})"`:'tabindex="-1"'} style="left:${(lx/W*100).toFixed(2)}%;top:${(ly/H*100).toFixed(2)}%;transform:translate(${tx},-50%)">${SK[i]}</button>`;
  });
  const any=lv.some(x=>x>0);
  const poly=any?`<polygon points="${pts.join(' ')}" fill="url(#rfill)" style="stroke:var(--accent)" stroke-width="2.2" stroke-linejoin="round"/>`:'';
  return `<div class="rwrap" style="aspect-ratio:${W}/${H}"><svg class="radar" viewBox="0 0 ${W} ${H}" role="img" aria-label="Карта навыков: ${SK.map((n,i)=>n+' '+Math.round(lv[i]*100)+'%').join(', ')}"><defs><linearGradient id="rfill" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2A5BE8" stop-opacity=".38"/><stop offset="1" stop-color="#8F7DFF" stop-opacity=".22"/></linearGradient></defs>${g}${sp}${poly}${dots}</svg>${lbs}</div>`;
}

/* мозг: закрашиваются первые k нейронов областей выбранного навыка; k пропорционален реальному прогрессу */
function brainPaint(root,skill,frac){
  if(!root)return;
  const regs=BREG.skill[skill]||[];
  root.querySelectorAll('.bn,.be,.rg').forEach(e=>{e.classList.remove('on');e.style.removeProperty('fill');e.style.removeProperty('stroke')});
  if(!(frac>0))return;
  regs.forEach(k=>{
    const ns=[...root.querySelectorAll('.bn.n-'+k)],es=[...root.querySelectorAll('.be.e-'+k)],m=Math.max(1,Math.ceil(ns.length*Math.min(1,frac))),me=Math.ceil(es.length*Math.min(1,frac));
    ns.slice(0,m).forEach(e=>{e.classList.add('on');e.style.fill=`var(--r-${k})`});
    es.slice(0,me).forEach(e=>{e.classList.add('on');e.style.stroke=`var(--r-${k})`});
    const g=root.querySelector('.rg-'+k);if(g)g.classList.add('on');
  });
}
const brainSvg=()=>BRAIN_SVG;

/* карта мира в карточке факта: точки земли и отмеченные места (данные подготовлены при сборке) */
function factMap(m){
  if(!m)return '';
  return `<div class="mp" role="img" aria-label="Схематичная карта: ${esc(m.places.map(p=>p.name).join(', '))}"><svg viewBox="0 0 270 112" width="100%" aria-hidden="true" style="display:block"><path class="d" d="${m.dots}" fill="none" stroke-width="${m.dot}" stroke-linecap="round"/>${m.pins.map(p=>`<circle class="pr" cx="${p.x}" cy="${p.y}" r="9" fill="${p.col}" opacity=".25"/><circle cx="${p.x}" cy="${p.y}" r="4.5" fill="${p.col}" style="stroke:var(--card2)" stroke-width="2"/>`).join('')}</svg><div class="pl">${m.places.map(p=>`<span class="pi"><i style="background:${p.col}"></i><span><b>${esc(p.name)}</b> — ${esc(p.t)}</span></span>`).join('')}</div><p class="tiny" style="font-size:12px;margin-top:6px">Схематичная карта. Места подобраны как черновик.</p></div>`;
}
