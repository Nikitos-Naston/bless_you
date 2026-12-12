'use strict';
const paths={
 camera:'<path d="M3 7h4l2-3h6l2 3h4v13H3z"/><circle cx="12" cy="13" r="3.5"/>',
 day:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-14 5 2 2 4-4"/>',
 courses:'<path d="M5 8h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2Zm1-3h12M8 2h8m-7 12h6"/>',
 progress:'<path d="M3 3v18h18M7 16l4-5 4 2 6-8"/>',
 lab:'<path d="M9 3h6m-5 0v7l-6.2 9a1.3 1.3 0 0 0 1 2h14.4a1.3 1.3 0 0 0 1-2L14 10V3M7 15h10"/>',
 book:'<path d="M12 6c-3-2-6-2-10-1v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1Zm0 0v14"/>',
 bell:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 8-3 9h18c0-1-3-2-3-9ZM10 20a2 2 0 0 0 4 0"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a7 5 0 0 1 7-5h2a7 5 0 0 1 7 5v2"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',right:'<path d="m9 6 6 6-6 6"/>',left:'<path d="m15 6-6 6 6 6"/>',x:'<path d="m6 6 12 12M18 6 6 18"/>',check:'<path d="m5 12 4 4L19 6"/>',
 fire:'<path d="M13 2c1 6-1 7-2 8-1-1-2-2-2-4-4 4-6 7-4 11 2 5 11 7 14 0 2-5-1-9-3-11 0 3-1 4-2 5 1-4 0-7-1-9Z"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',pill:'<path d="m5 11 6-6a5.7 5.7 0 0 1 8 8l-6 6a5.7 5.7 0 1 1-8-8Zm3-3 8 8"/>',
 shield:'<path d="M12 2c-2.5 2-5.5 3.2-9 4v5c0 5 3.8 8.5 9 11 5.2-2.5 9-6 9-11V6c-3.5-.8-6.5-2-9-4Z"/><path d="m8 12 3 3 5-6"/>',
 flag:'<path d="M5 22V3m0 1c5-4 9 3 15-1v10c-6 4-10-3-15 1"/>',
 file:'<path d="M14 2H5v20h14V7l-5-5Zm0 0v6h5M8 13h8m-8 4h6"/>',
 settings:'<path d="M3 6h18M3 12h18M3 18h18"/><circle cx="8" cy="6" r="2" fill="white"/><circle cx="16" cy="12" r="2" fill="white"/><circle cx="9" cy="18" r="2" fill="white"/>',
 cart:'<path d="M2 3h3l3 12h11l3-9H6"/><circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/>'
};
const I=(k,c='')=>'<svg aria-hidden="true" class="ico '+c+'" viewBox="0 0 24 24">'+(paths[k]||'')+'</svg>';
const esc=v=>String(v??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
// getRandomValues is also available on local-network HTTP origins.
function id() {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, value => value.toString(16).padStart(2, '0')).join('');
  return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16),
          hex.slice(16, 20), hex.slice(20)].join('-');
}
const key=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const now=()=>key(new Date()),date=s=>new Date(s+'T12:00:00'),shift=(s,k)=>{let d=date(s);d.setDate(d.getDate()+k);return key(d)},days=(a,b)=>Math.round((date(b)-date(a))/86400000);
const fmt=(s,opts={day:'numeric',month:'long'})=>date(s).toLocaleDateString('ru-RU',opts);
const upper=s=>s[0].toUpperCase()+s.slice(1);
const dec=(n,a,b,c)=>n%10===1&&n%100!==11?a:n%10>=2&&n%10<=4&&!(n%100>=12&&n%100<=14)?b:c;
const markKey=(c,m,d)=>[c,m,d].join('|');
const storeKey='bless-you.mobile.v1';
function seed(){
 const t=now(), drug=(mid,name,dose,time,note,tone)=>({id:mid,name,dose,time,note,tone});
 const courses=[{id:'vit',name:'Витамины и железо',start:shift(t,-2),length:30,tone:'butter',demo:true,meds:[drug('d3','Витамин D₃','1 капсула','08:00','После еды','butter'),drug('o3','Омега-3','2 капсулы','13:00','Во время еды','peach'),drug('fe','Железо','1 таблетка','20:00','По назначению','rose')]},{id:'imm',name:'Поддержка иммунитета',start:shift(t,-11),length:14,tone:'mint',demo:true,meds:[drug('c','Витамин C','1 таблетка','18:00','По назначению','mint')]}];
 upgradeDemo(courses);
 Object.assign(courses[0].meds[0],{dose:'4 капли',strength:'500 МЕ в капле',amount:'2 000 МЕ'});
 const marks={};for(const k of [-2,-1])for(const c of courses)for(const m of c.meds)marks[markKey(c.id,m.id,shift(t,k))]=true;
 marks[markKey('vit','d3',t)]=true;
 return {name:'Екатерина',courses,marks,goals:[{id:'lab',name:'Ферритин и ОАК',date:shift(t,5),course:'vit',kind:'lab',done:false}],reminders:false};
}
function load() {
  const saved=localStorage.getItem(storeKey);
  return saved?JSON.parse(saved):{name:'Гость',courses:[],marks:{},goals:[],reminders:false};
}
let selectedMetric='';
let db=load(),selected=now(),courseTab='overview',filter='active',toastTimer,formBusy=false;
const course=id=>db.courses.find(c=>c.id===id);
function commitData(data) {
  try {
    localStorage.setItem(storeKey,JSON.stringify(data));
    db=data;
    return true;
  } catch {
    say('Не удалось сохранить данные в браузере');
    return false;
  }
}
function save() {
  if (commitData(db)) return true;
  db=load();
  prepareDiary();
  return false;
}
function addSnapshots(data) {
  for (const k of Object.keys(data.marks)) {
    if (!data.marks[k] || data.intakeDetails[k]) continue;
    const [cid,mid]=k.split('|');
    const m=data.courses.find(c=>c.id===cid)?.meds.find(m=>m.id===mid);
    if (m) data.intakeDetails[k]={...m};
  }
}
function prepareDiary() {
  db.results??=[];
  db.intakeDetails??={};
  upgradeDemo(db.courses);
  db.courses.forEach(migrateCourse);
  addSnapshots(db);
  if (db.courses.length && !db.offerSeen && !db.plus) db.offerPending=true;
}
prepareDiary();

function streak(){const logged=new Set(Object.keys(db.marks).filter(k=>db.marks[k]).map(k=>k.split('|')[2]));let n=0,d=now();if(!logged.has(d))d=shift(d,-1);while(logged.has(d)){n++;d=shift(d,-1)}return n}

const getRoute=()=>location.hash.slice(1).split('/');
const nav=[['day','Мой день'],['courses','Мои курсы'],['progress','Прогресс'],['book','Полезное']];
const brand='<div class="brand"><img src="assets/brand.svg" alt=""><span>Bless you</span></div>';
const el=s=>document.querySelector(s);
function navButton(k,label,active){return '<button class="navitem '+(active===k?'active':'')+'" data-route="'+k+'">'+I(k)+esc(label)+'</button>'}
function layout(){
 let [view,cid]=getRoute();view=view||'day';const selectedNav=({course:'courses',article:'book',lab:'progress'})[view]||view;
 const article=view==='article'?articles[Number(cid)]:null;
 el('#sidebar').innerHTML=brand+'<nav class="navgroup" aria-label="Основная навигация">'+nav.slice(0,3).map(([k,l])=>navButton(k,l,selectedNav)).join('')+'</nav><div class="divider"></div><nav class="navgroup" aria-label="Дополнительно">'+nav.slice(3).map(([k,l])=>navButton(k,l,selectedNav)).join('')+'</nav><button class="profile-mini" data-route="profile"><span class="avatar">'+esc(db.name.slice(0,1))+'</span><span><strong>'+esc(db.name)+'</strong><small>Мой профиль</small></span>'+I('right')+'</button>';
 const bottomItems=[['day','Мой день','day'],['courses','Курсы','pill'],['progress','Прогресс','progress'],['book','Полезное','book'],['profile','Профиль','user']];
 el('#bottom').innerHTML=bottomItems.map(([route,label,icon])=>`<button data-route="${route}" ${selectedNav===route?'aria-current="page"':''}><span>${I(icon)}</span>${label}</button>`).join('');
 const notices=db.goals.some(g=>!g.done),bell='<button class="plain '+(notices?'notice':'')+'" data-action="notices" aria-label="Уведомления">'+I('bell')+'</button>';
 const c=course(cid);let title={article:article?.title,day:'Мой день',courses:'Мои курсы',course:c?.name||'Курс',progress:'Мой прогресс',lab:'Контрольные точки',book:'Полезное',profile:'Мой профиль'}[view]||'Мой день';
 let desc={article:article?.category,day:upper(fmt(now(),{weekday:'long',day:'numeric',month:'long'})),courses:'Схемы приёма и сроки',course:c?(c.finished?'Завершён · '+fmt(c.finished):(c.paused?'На паузе · ':'')+rangeText(c.start,until(c))):'',progress:'Отметки и регулярность приёма',lab:'Анализы, докупки и задачи по курсам',book:'О витаминах и лабораторных исследованиях',profile:'Настройки личного дневника'}[view]||'';
 const header='<div class="mobile-brand">'+brand+bell+'</div>'+(article?'<button class="back" data-route="book">'+I('left')+'Полезное</button>':view==='course'?'<button class="back"  data-route="courses">'+I('left')+'Мои курсы</button>':'')+'<header class="page-head"><div><h1>'+esc(title)+'</h1><p class="date-caption">'+(view==='day'?I('calendar'):'')+esc(desc)+'</p></div>'+(view==='course'&&c?'<button class="plain more" data-action="menu" aria-label="Управление курсом">⋯</button>':'')+'<div class="actions">'+bell+'</div></header>';
 const content=article?articlePage(article):view==='courses'?coursesPage():view==='course'&&c?coursePage(c):view==='progress'?progressPage():view==='lab'&&db.courses.length?goalsPage():view==='profile'?profilePage():view==='book'?bookPage():home();
 el('#main').innerHTML='<div class="wrap">'+header+content+'</div>';document.title=title+' · Bless you';
}
function hero(){let n=streak();return '<section class="hero"><div class="hero-copy"><span class="tag">'+I('fire')+'Серия приёмов</span><h2>'+(n?n+' '+dec(n,'день','дня','дней')+' подряд!':'Начните свою серию')+'</h2><p>'+(n?'Вы отмечаете приёмы каждый день. Так держать!':'Отметьте первый приём в расписании.')+'</p><button class="btn" data-route="progress">'+I('progress')+'Мой прогресс</button></div><div class="hero-art" aria-hidden="true"><i class="orbit"></i><i class="orbit o2"></i><img src="assets/mascot.webp" alt=""><b class="spark s1">✦</b><b class="spark s2">✦</b><b class="spark s3">✧</b></div></section>'}
const pill=t=>'<span class="iconbox '+t+'"><i class="capsule"></i></span>';
const box=(tone,icon)=>'<span class="iconbox '+tone+'">'+I(icon)+'</span>';
function emptyCourses() {
  return `<section class="card welcome">
    <img src="assets/mascot.webp" alt="">
    <h2>Начнём первый курс?</h2>
    <p>Добавьте назначение врача, и мы поможем составить расписание приёма.</p>
    <button class="btn" data-action="new">${I('plus')}Добавить курс</button>
    <button class="link" data-action="demo">Посмотреть демонстрационный пример</button>
  </section>`;
}
function courseRow(c) {
  const phase=courseState(c);
  const title=phase==='done'?'Завершён':c.paused?'На паузе':phase==='upcoming'?'С '+fmt(c.start):
    'День '+currentDay(c)+(c.length?' из '+c.length:' · с повтором');
  const pct=c.length?Math.min(100,Math.round(currentDay(c)*100/c.length)):0;
  return `<button class="course-row" data-course="${c.id}"><span class="course-top">
    ${box(c.tone==='mint'?'mint':'butter','pill')}<span><strong>${esc(c.name)}</strong>
    <small>${title}</small></span>${I('right','chev')}</span>
    ${c.length && !c.finished?'<span class="barline"><span class="bar"><i style="width:'+pct+'%"></i></span><small>'+pct+'%</small></span>':''}</button>`;
}
function home() {
  if (!db.courses.length) return emptyCourses();
  const current=db.courses.filter(c=>active(c,now()));
  return `<div class="day-home">${hero()}<div class="grid day-grid">${schedule()}
    <aside class="stack side">${offerCard()}${nextGoal()}
    <section class="card"><div class="cardtitle"><h2>Мои курсы</h2><button class="link" data-route="courses">Все курсы</button></div>
    ${current.slice(0,2).map(courseRow).join('')||'<button class="minor" data-action="new">Добавить курс</button>'}</section></aside>
    </div></div>`;
}
function courseSchedule(c) {
  const monday=shift(selected,-((date(selected).getDay()+6)%7));
  const rows=Array.from({length:7},(_,i)=>{
    const d=shift(monday,i),items=plan(d,c.id);
    return `<div class="agenda-row ${d===now()?'today':''}"><strong>${weekdays[i]}<small>${fmt(d,{day:'numeric',month:'short'})}</small></strong>
      <div>${items.map(({m,done})=>{
        const missed=!done && d<now();
        return `<button data-med="${c.id}|${m.id}|${d}"><b>${m.time} · ${esc(m.name)}</b>
          <small class="${done?'taken':missed?'missed':''}">${done?'Принято':missed?'Пропущено':'По плану'} · ${esc(doseText(m))}</small></button>`;
      }).join('')||'<small>Нет приёмов</small>'}</div></div>`;
  }).join('');
  return `<section class="card"><div class="cardtitle"><h2>График курса</h2>
    <div class="stepper"><button data-step="-7" aria-label="Предыдущая неделя">${I('left')}</button>
      <button data-step="7" aria-label="Следующая неделя">${I('right')}</button></div></div>
    <p class="muted">${fmt(monday)} — ${fmt(shift(monday,6),{day:'numeric',month:'long',year:'numeric'})}</p>
    <div class="agenda">${rows}</div>
    <button class="minor timeline-actions" data-route="day">${I('day')}Отметить в «Мой день»</button></section>`;
}
function medButton(c,m) {
  return `<button class="trackrow" data-med="${c.id}|${m.id}">${pill(m.tone)}
    <span><strong>${esc(m.name)}</strong><small>${esc(doseText(m))} · ${m.slots.map(s=>s.time).join(', ')}</small>
    <small>${rangeText(m.start,medEnd(m))}</small><small>${patternText(m)}</small></span>${I('right')}</button>`;
}
function coursePage(c) {
  const tabs={overview:'Обзор',schedule:'График',care:'Совместимость',progress:'Прогресс'};
  const header=`<div class="tabs course-tabs">${Object.entries(tabs).map(([k,l])=>
    `<button data-tab="${k}" class="${courseTab===k?'sel':''}">${l}</button>`).join('')}</div>`;
  if (courseTab==='schedule') return header+courseSchedule(c);
  if (courseTab==='care') return header+compatibility(c);
  if (courseTab==='progress') return header+progressPage(c.id);
  return header+`<div class="grid"><section class="card">
    <div class="cardtitle"><h2>Препараты в курсе</h2><span class="count">${c.meds.length}</span></div>
    ${c.meds.map(m=>medButton(c,m)).join('')}
    ${c.demo?'<p class="note panel-pad">Учебный пример для знакомства с дневником.</p>':''}
    ${c.doc?'<button class="minor panel-pad" data-doc="'+c.id+'">'+I('file')+'Открыть назначение</button>':''}
    <button class="minor panel-pad" data-tab="care">${I('shield')}Совместимость курса</button></section>
    <div class="stack">${goalsPage(c.id)}</div></div>`;
}
function courseMenu(c) {
  modal('Управление курсом',`<div class="fields"><h3>${esc(c.name)}</h3>
    <button class="minor" data-edit="${c.id}">Редактировать</button>
    ${courseState(c)==='done'?'':`<button class="minor" data-action="pause">${c.paused?'Возобновить':'Приостановить'}</button>
      <small>Пауза исключает приёмы из плана. Сроки из назначения сохраняются.</small>
      <button class="minor" data-action="finish-course">Завершить курс</button>`}
    <button class="danger" data-action="delete-course">Удалить курс</button></div>`);
}
function confirmCourseAction(c,remove) {
  modal(remove?'Удалить курс?':'Завершить курс?',`<div class="fields">
    <strong>${esc(c.name)}</strong><p>${remove?'Будут удалены отметки, документ и контрольные точки курса. Результаты анализов останутся в истории.':'Будущие приёмы исчезнут из расписания. История сохранится.'}</p>
    <button class="btn ${remove?'red':''}" data-action="${remove?'delete-confirm':'finish-confirm'}">${remove?'Удалить':'Завершить'}</button>
    <button class="minor" data-action="close">Отмена</button></div>`);
}
function changeCourse(c,mode) {
  if (mode==='delete-confirm') {
    const clean=map=>Object.fromEntries(Object.entries(map).filter(([k])=>!k.startsWith(c.id+'|')));
    const courses=db.courses.filter(x=>x!==c);
    const results=db.results.map(r=>r.course===c.id?{...r,courseName:c.name+' · архив',stage:stageOf(r)}:r);
    const goals=db.goals.filter(g=>g.course!==c.id);
    if (!commitData({...db,courses,goals,results,marks:clean(db.marks),intakeDetails:clean(db.intakeDetails)})) return;
    if (c.doc) removeDocument(c.doc.id);
    filter='active';
    go('courses');
    return;
  }
  if (mode==='finish-confirm') c.finished=now();
  if (c.paused) {
    (c.breaks??=[]).push({start:c.paused,end:now()});
    delete c.paused;
  } else if (!c.finished) c.paused=now();
  filter=courseState(c);
  if (save()) {closeModal();layout()}
}
function goalsPage(cid) {
  const goals=db.goals.filter(g=>!cid||g.course===cid).sort((a,b)=>a.done-b.done||a.date.localeCompare(b.date));
  return `<section class="card"><div class="cardtitle"><h2>Контрольные точки</h2>
    <button class="link" data-action="goalnew">Добавить</button></div>
    ${goals.map(g=>`<div class="goal-item"><button class="trackrow" data-goal="${g.id}">
      ${box(g.done?'mint':'lilac',g.done?'check':g.kind)}<span><strong>${esc(g.kind==='lab'?'Сдача анализов':g.name)}</strong>
      <small>${esc(g.kind==='lab'?g.name:course(g.course)?.name)} · ${fmt(g.date)}${g.done?' · Выполнено':''}</small></span>${I('right')}</button>
      ${visitLabel(g)}${bookingButton(g)}</div>`).join('')||'<p class="muted">Запланируйте анализ или покупку.</p>'}
  </section>`;
}

function schedule(cid){const items=plan(selected,cid),monday=shift(selected,-((date(selected).getDay()+6)%7)),n=items.filter(x=>x.done).length;return '<section class="card"><div class="cardtitle"><h2>График приёма</h2><span class="count">'+n+' из '+items.length+'</span></div><div class="subrow schedule-top"><strong>'+upper(fmt(selected,{month:'long',year:'numeric'}).replace(' г.',''))+'</strong><div class="stepper"><button data-step="-7" aria-label="Предыдущая неделя">'+I('left')+'</button><button data-step="7" aria-label="Следующая неделя">'+I('right')+'</button></div></div><div class="week">'+Array.from({length:7},(_,i)=>{let d=shift(monday,i);return '<button data-date="'+d+'" aria-label="'+fmt(d)+'" aria-pressed="'+(d===selected)+'" class="'+(d===selected?'sel ':'')+(d===now()?'actual':'')+'">'+['Пн','Вт','Ср','Чт','Пт','Сб','Вс'][i]+'<b>'+date(d).getDate()+'</b></button>'}).join('')+'</div><div class="schedule-list"><div class="subrow"><span>'+(selected===now()?'Сегодня, ':'')+fmt(selected)+'</span>'+(selected!==now()?'<button class="link" data-date="'+now()+'">К сегодня</button>':'<span>Приём</span>')+'</div><div data-timeline="'+esc(cid||'')+'">'+timeline(items,selected)+'</div></div><button class="minor timeline-actions" '+(cid?'data-tab="care"':'data-action="daily-care"')+'>'+I('shield')+'Совместимость '+(cid?'курса':'на день')+'</button></section>'}
const next=(cid)=>db.goals.filter(x=>!x.done&&(!cid||x.course===cid)).sort((a,b)=>a.date.localeCompare(b.date))[0];
function nextGoal(cid) {
 const g=next(cid);
 if(!g)return '<button class="card milestone widebutton" data-action="goalnew"><h3>Добавить контрольную точку</h3><p>Запланируйте анализ или покупку</p></button>';
 const lab=g.kind==='lab';
 return `<section class="card milestone"><div class="flex gap">${box('lilac',g.kind)}<strong>Ближайшая контрольная точка</strong></div>
 <button class="goal-open" data-goal="${esc(g.id)}"><h3>${esc(lab?'Сдача анализов':g.name)}</h3><p>${esc(lab?g.name:course(g.course)?.name)}</p>
 <span class="deadline">${I('calendar')}До ${fmt(g.date)}</span></button>${visitLabel(g)}${bookingButton(g)}</section>`;
}
function coursesPage(){
 if (!db.courses.length) return emptyCourses();
 const list=db.courses.filter(c=>courseState(c)===filter);
 
return '<div class="course-tools"><button class="minor" data-action="new">'+I('plus')+'Добавить курс</button></div><div class="tabs">'+[['active','Текущие'],['upcoming','Предстоящие'],['done','Завершённые']].map(([k,l])=>'<button data-filter="'+k+'" class="'+(k===filter?'sel':'')+'">'+l+'</button>').join('')+'</div><div class="coursegrid">'+(list.map(c=>'<div class="card">'+courseRow(c)+'</div>').join('')||'<div class="card empty">Здесь пока нет курсов</div>')+'</div>'}
function progressPage(cid) {
 if (!db.courses.length && !db.results.length) return emptyCourses();
 if (!db.courses.length) return resultsCard();
 const t=now(),c=course(cid),{total,checked}=progressTotals(cid);
 
const stat=(v,l)=>'<div class="card stat"><strong>'+v+'</strong><small>'+l+'</small></div>';return '<div class="stats">'+stat(checked,'Отмечено приёмов')+stat(total?Math.round(100*checked/total)+'%':'0%','По плану к сегодня')+stat(c?currentDay(c):streak(),c?'День курса':'Дней в серии')+'</div><div class="grid"><section class="card"><h2>Приёмы за неделю</h2><p class="muted">Отмечено из запланированных</p><div class="chart">'+Array.from({length:7},(_,i)=>{const d=shift(t,i-6),a=plan(d,cid),n=a.filter(x=>x.done).length;return '<div class="col"><b>'+(a.length?n+'/'+a.length:'—')+'</b><i><em style="height:'+(a.length?100*n/a.length:0)+'%"></em></i><span>'+fmt(d,{day:'numeric',month:'numeric'})+'</span></div>'}).join('')+'</div></section>'+goalsPage(cid)+'</div>'+resultsCard(cid)}

let objectURL;
function modal(title,body){let m=el('#modal');if(objectURL){URL.revokeObjectURL(objectURL);objectURL=null}m.innerHTML='<div class="modalwrap"><div class="cardtitle"><h2 id="dialog-title">'+esc(title)+'</h2><button class="plain" data-action="close" aria-label="Закрыть">'+I('x')+'</button></div>'+body+'</div>';if(!m.open)m.showModal();m.scrollTop=0}
function closeModal(){el('#modal').close()}
function say(t){clearTimeout(toastTimer);el('#toast').textContent=t;el('#toast').className='show';toastTimer=setTimeout(()=>el('#toast').className='',2600)}
function go(to,keepDate=false) {
  if (to==='day' && !keepDate) selected=now();
  if (el('#modal').open) closeModal();
  if (location.hash==='#'+to) {
    layout();
    window.scrollTo(0,0);
  } else location.hash=to;
}
function details(cid,mid,day) {
 const c=course(cid),m=day?plan(day,cid).find(x=>x.m.id===mid)?.m:c?.meds.find(x=>x.id===mid);
 if(!c||!m)return;
 const info=[['Количество на приём',m.dose],['Содержание в единице',m.strength||'Не указано'],['Доза на приём',m.amount||'Не указана'],['Время',day?m.time:m.slots.map(s=>s.time).join(', ')],['Приём пищи',m.meal||'Не указано'],['Из назначения врача',m.note||'Нет примечаний'],['Период',rangeText(m.start||c.start,m.start?medEnd(m):until(c))],['Схема',patternText(m)]];
 const tips=matchedRules([m]);
 modal('Карточка препарата',`<div class="detailbig">${pill(m.tone)}<div><h3>${esc(m.name)}</h3><p class="muted">${esc(doseText(m))}</p></div></div>
 <dl class="detail-list">${info.map(([l,v])=>'<div><dt>'+l+'</dt><dd>'+esc(v)+'</dd></div>').join('')}</dl>
 ${tips.length?careList(tips):''}
 ${c.demo?'<p class="note">Демонстрационная схема. Переносите дозировку своего препарата из назначения и с упаковки.</p>':''}
 <button class="minor" data-course="${esc(cid)}">${I('courses')}Открыть курс</button>`);
}
function goalDetails(id) {
 const g=db.goals.find(x=>x.id===id);if(!g)return;
 const lab=g.kind==='lab';
 modal(lab?'Сдача анализов':g.name,`<div class="detailbig">${box('lilac',g.kind)}<div><strong>${esc(lab?g.name:course(g.course)?.name)}</strong><p class="muted">До ${fmt(g.date)}</p></div></div>
 ${visitLabel(g)}${bookingButton(g)}
 ${g.done&&lab&&course(g.course)?.demo?demoResultButton(g):''}
 ${g.done&&lab?'<button class="btn book-lab" data-action="resultnew" data-cid="'+g.course+'">Добавить результат</button>':''}<button class="minor panel-pad" data-finish="${esc(g.id)}">${I('check')}${g.done?'Вернуть в план':lab?'Отметить сдачу анализов':'Отметить выполненной'}</button>`);
}
function newGoal(){const cid=getRoute()[1];modal('Добавить контрольную точку','<form id="goalform" class="fields"><label>Курс<select required name="course">'+db.courses.map(c=>'<option value="'+c.id+'" '+(c.id===cid?'selected':'')+'>'+esc(c.name)+'</option>').join('')+'</select></label><label>Тип<select name="kind"><option value="lab">Анализ</option><option value="cart">Покупка</option><option value="flag">Другая задача</option></select></label><label>Название<input name="name" required maxlength="100" placeholder="Например, сдать анализ"></label><label>Дата<input type="date" name="date" required value="'+now()+'"></label><button class="btn">Сохранить</button></form>')}

function openFilesDB(){return new Promise((ok,fail)=>{let r=indexedDB.open('bless-you-documents',1);r.onupgradeneeded=()=>r.result.createObjectStore('files');r.onsuccess=()=>ok(r.result);r.onerror=()=>fail(r.error)})}
async function fileOp(k,file){let dbi=await openFilesDB();return new Promise((ok,fail)=>{const tx=dbi.transaction('files',file!==undefined?'readwrite':'readonly');const s=tx.objectStore('files');const r=file===null?s.delete(k):file?s.put(file,k):s.get(k);tx.oncomplete=()=>{dbi.close();ok(r.result)};tx.onabort=tx.onerror=()=>{dbi.close();fail(tx.error)}})}
function removeDocument(key) {
 fileOp(key,null).catch(()=>say('Не удалось удалить локальный файл назначения'));
}
async function docView(cid){let c=course(cid);if(!c?.doc)return;try{const f=await fileOp(c.doc.id);if(!f)throw Error();modal('Назначение','<p class="muted">'+esc(f.name)+'</p><div id="docpreview"></div>');objectURL=URL.createObjectURL(f);const area=el('#docpreview');if(['image/png','image/jpeg','image/webp','image/gif','image/avif'].includes(f.type)){const im=new Image();im.src=objectURL;im.alt='Загруженное назначение';im.style='max-width:100%;margin:12px 0';area.append(im)}let a=document.createElement('a');a.href=objectURL;a.download=f.name;a.textContent='Скачать документ';a.className='doclink';area.append(a)}catch{say('Не удалось открыть документ на этом устройстве')}}
function notices(){const list=db.goals.filter(x=>!x.done).sort((a,b)=>a.date.localeCompare(b.date));modal('Уведомления',list.map(g=>'<button class="trackrow" data-goal="'+g.id+'">'+box('lilac',g.kind)+'<span><strong>'+esc(g.name)+'</strong><small>До '+fmt(g.date)+'</small></span>'+I('right')+'</button>').join('')||'<p class="empty">Новых уведомлений нет</p>')}
function action(k,b) {
  const c=course(getRoute()[1]);
  const field=b.closest('fieldset');
  switch(k) {
    case 'close': closeModal(); break;
    case 'demo': {
      if (db.courses.length) return;
      const example=seed();
      example.courses.forEach(migrateCourse);
      const results=[[-3,24],[0,32]].map(([delta,value])=>({
        id:id(),name:'Ферритин',date:shift(now(),delta),course:'vit',unit:'нг/мл',value
      }));
      for (const demo of example.courses) {
        const oldId=demo.id;
        demo.id=id();
        for (const r of results) if (r.course===oldId) r.course=demo.id;
        for (const g of example.goals) if (g.course===oldId) g.course=demo.id;
        for (const key of Object.keys(example.marks)) {
          if (!key.startsWith(oldId+'|')) continue;
          example.marks[key.replace(oldId+'|',demo.id+'|')]=true;
          delete example.marks[key];
        }
      }
      const updated={...db,courses:example.courses,marks:example.marks,goals:example.goals,
        results:[...results,...db.results],offerPending:!db.offerSeen};
      addSnapshots(updated);
      if (commitData(updated)) go('day');
      break;
    }
    case 'new': chooseCourseEntry(); break;
    case 'manual': showCourseForm(); break;
    case 'scan': scanPage(); break;
    case 'take-photo': el('#camera-input').click(); break;
    case 'pick-file': el('#scan-input').click(); break;
    case 'recognize': showCourseForm(null,examplePrescription()); break;
    case 'from-file': showCourseForm(null,null,el('#scan-preview').sourceFile); break;
    case 'notices': notices(); break;
    case 'trial-visit': {
      const f=el('#visitform');
      f.elements.lab.value='ИНВИТРО';
      f.elements.when.value=now()+'T09:00';
      f.dataset.trial='true';
      f.requestSubmit();
      break;
    }
    case 'trial-result': demoResult(b.dataset.gid);break;
    case 'daily-care': {
      const meds=plan(selected).map(x=>x.m);
      const rules=matchedRules(meds);
      modal('Совместимость на день','<p class="muted">'+fmt(selected)+'</p>'+routineSummary(meds)+
        (rules.length?careList(rules):'<p class="note">Для схемы на этот день подсказок в справочнике пока нет.</p>')+
        '<p class="care-foot">Показаны только известные справочнику сочетания. Следуйте назначению врача.</p>');
      break;
    }
    case 'menu': courseMenu(c); break;
    case 'finish-course': confirmCourseAction(c,false); break;
    case 'delete-course': confirmCourseAction(c,true); break;
    case 'pause': case 'delete-confirm': case 'finish-confirm': changeCourse(c,k); break;
    case 'goalnew': newGoal(); break;
    case 'resultnew': newResult(undefined,b.dataset.cid||getRoute()[1]); break;
    case 'add-med': {
      const f=el('#medfields');
      f.insertAdjacentHTML('beforeend',medFields({},f.children.length+1));
      syncFields();
      f.lastElementChild.querySelector('input').focus(); break;
    }
    case 'remove-med': field.remove();syncFields();break;
    case 'add-time':
      field.querySelector('.times').insertAdjacentHTML('beforeend',timeRow({id:id(),time:''}));
      syncFields();field.querySelector('.time-row:last-child input').focus();break;
    case 'remove-time': b.closest('.time-row').remove();syncFields();break;
    case 'use-count': {
      const count=calculateQuantity(readMed(field));
      if (count) {
        field.elements.dose.value=count;
        field.dataset.calculated=count;
      }
      syncFields();break;
    }
    case 'meal-time': {
      const input=field.querySelector('.time-row:last-child input');
      if (!input.value || input.value===b.dataset.clock || confirm('Изменить время с '+input.value+' на '+b.dataset.clock+'?')) {
        input.value=b.dataset.clock;syncFields();
      }
      break;
    }
    case 'about': aboutPage(); break;
    case 'help': showHelp(); break;
    case 'routine': modal('Распорядок дня','<form class="fields" id="routineform">'+routineInputs()+'<button class="btn">Сохранить</button></form>');break;
    case 'clear-routine':
      for (const key of Object.keys(routineFields)) b.form.elements[key].value='';
      syncFields();break;
    case 'plus': showPlus();layout();break;
    case 'dismiss': if (commitData({...db,offerSeen:true,offerPending:false})) layout();break;
    case 'subscribe': case 'unsubscribe':
      if (commitData({...db,plus:k==='subscribe'})) {layout();showPlus()}
      break;
    case 'reminders':
      modal('Напоминания',`<form id="remindform" class="fields"><p class="muted">В назначенное время открытый дневник покажет напоминание о приёме.</p>
        <label><span class="flex gap"><input type="checkbox" name="enabled" ${db.reminders?'checked':''}>Напоминать о приёме</span></label>
        <button class="btn">Сохранить</button></form>`);break;
    case 'docs': {
      const courses=db.courses.filter(c=>c.doc);
      modal('Мои назначения',courses.map(c=>`<button class="trackrow" data-doc="${c.id}">${box('mint','file')}
        <span><strong>${esc(c.doc.name)}</strong><small>${esc(c.name)}</small></span>${I('right')}</button>`).join('')||
        '<p class="empty">Документов пока нет. Прикрепите назначение в форме курса.</p>');
      break;
    }
  }
}
function toggleMark(k) {
  const [cid,mid,d]=k.split('|');
  if (d>now() || getRoute()[0] && getRoute()[0]!=='day') return;
  if (db.marks[k]) {
    delete db.marks[k];
    delete db.intakeDetails[k];
  } else {
    const item=plan(d,cid).find(x=>x.m.id===mid);
    if (!item) return;
    db.marks[k]=true;
    db.intakeDetails[k]={...item.m};
  }
  if (!save()) return;
  if (db.marks[k] && db.offerPending && !db.offerSeen && d===now()) showPlus();
  else say(db.marks[k]?'Приём отмечен':'Отметка снята');
  layout();
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if (!b || formBusy) return;
  const d=b.dataset;
  if (d.action) action(d.action,b);
  else if (d.route) go(d.route);
  else if (d.course) {
    const c=course(d.course);
    selected=courseState(c)==='upcoming'?c.start:courseState(c)==='done'?until(c):now();
    courseTab='overview';go('course/'+d.course);
  }
  else if (d.tab) {courseTab=d.tab;layout()}
  else if (d.date || d.step) {selected=d.date||shift(selected,Number(d.step));layout()}
  else if (d.tick) toggleMark(d.tick);
  else if (d.med) details(...d.med.split('|'));
  else if (d.filter) {filter=d.filter;layout()}
  else if (d.labs) labChooser(d.labs);
  else if (d.goal) goalDetails(d.goal);
  else if (d.finish) {
    const g=db.goals.find(x=>x.id===d.finish);
    g.done=!g.done;
    if (!save()) return;
    layout();
    if (g.done && g.kind==='lab') goalDetails(g.id);
    else {closeModal();say(g.done?'Контрольная точка выполнена':'Задача возвращена в план')}
  }
  else if (d.edit) showCourseForm(d.edit);
  else if (d.doc) docView(d.doc);
  else if (d.category) {category=d.category;layout()}
  else if (d.result) newResult(d.result);
});
document.addEventListener('submit',async e=>{
  e.preventDefault();
  const f=e.target,data=new FormData(f),v=k=>String(data.get(k)||'').trim();
  if (formBusy) return;
  switch (f.id) {
    case 'courseform': await submitCourse(f);return;
    case 'visitform': {
      const g=db.goals.find(x=>x.id===f.dataset.id && x.kind==='lab');
      if (!g || !labs.some(l=>l.name===v('lab'))) return;
      g.visit={lab:v('lab'),when:v('when'),demo:f.dataset.trial==='true'};
      if (save()) {layout();goalDetails(g.id)}
      return;
    }
    case 'resultform':
      if (!recordResult(f,v)) return;
      if (getRoute()[0]==='course') courseTab='progress';
      break;
    case 'goalform':
      if (!v('name')) return;
      db.goals.push({id:id(),name:v('name'),course:v('course'),date:v('date'),kind:v('kind'),done:false});break;
    case 'aboutform':
      if (!v('name')) return;
      db.name=v('name');db.about={birthday:v('birthday'),sex:v('sex'),height:v('height'),weight:v('weight')};break;
    case 'routineform': db.routine=readRoutine(f);break;
    case 'remindform': db.reminders=data.has('enabled');break;
    default: return;
  }
  if (!save()) return;
  closeModal();
  if (f.id==='resultform' && getRoute()[0]!=='course') go('progress');
  else layout();
  say('Сохранено');
});

el('#modal').addEventListener('close',()=>{if(objectURL){URL.revokeObjectURL(objectURL);objectURL=null}});
el('#modal').addEventListener('click',e=>{if(e.target===el('#modal')){let r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeModal()}});
window.addEventListener('hashchange',()=>{if(getRoute()[0]==='course')courseTab='overview';if(el('#modal').open)closeModal();layout();window.scrollTo(0,0)});
let lastMinute='',lastDay=now();setInterval(()=>{let t=now();if(t!==lastDay){if(selected===lastDay)selected=t;lastDay=t;layout()}let s=nowLabel();if(t+s===lastMinute)return;lastMinute=t+s;updateClock();if(!db.reminders)return;const due=plan(t).filter(x=>!x.done&&x.m.time===s);if(due.length)say('Время приёма: '+due.map(x=>x.m.name).join(', '))},10000);
layout();

