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
function load(){try{return JSON.parse(localStorage.getItem(storeKey))||seed()}catch{return seed()}}
let selectedMetric='';
let db=load(),selected=now(),courseTab='overview',filter='active',toastTimer,formBusy=false;
function save(){try{localStorage.setItem(storeKey,JSON.stringify(db));return true}catch{say('Не удалось сохранить данные в браузере');return false}}
db.results??=[];
db.intakeDetails??={};
upgradeDemo(db.courses);
save();
const until=c=>shift(c.start,c.length-1),active=(c,d)=>c.start<=d&&d<=until(c);
const course=id=>db.courses.find(c=>c.id===id);
const plan=(d,cid)=>db.courses.filter(c=>active(c,d)&&(!cid||c.id===cid)).flatMap(c=>c.meds.map(m=>({c,m,done:!!db.marks[markKey(c.id,m.id,d)]}))).sort((a,b)=>a.m.time.localeCompare(b.m.time));
function streak(){const logged=new Set(Object.keys(db.marks).filter(k=>db.marks[k]).map(k=>k.split('|')[2]));let n=0,d=now();if(!logged.has(d))d=shift(d,-1);while(logged.has(d)){n++;d=shift(d,-1)}return n}
const currentDay=c=>Math.max(0,Math.min(c.length,days(c.start,now())+1));
const getRoute=()=>location.hash.slice(1).split('/');
const nav=[['day','Мой день'],['courses','Мои курсы'],['progress','Прогресс'],['lab','Контрольные точки'],['book','Полезное']];
const brand='<div class="brand"><img src="assets/brand.svg" alt=""><span>Bless you</span></div>';
const el=s=>document.querySelector(s);
function navButton(k,label,active){return '<button class="navitem '+(active===k?'active':'')+'" data-route="'+k+'">'+I(k)+esc(label)+'</button>'}
function layout(){
 let [view,cid]=getRoute();view=view||'day';const selectedNav=view==='course'?'courses':view;
 el('#sidebar').innerHTML=brand+'<nav class="navgroup" aria-label="Основная навигация">'+nav.slice(0,3).map(([k,l])=>navButton(k,l,selectedNav)).join('')+'</nav><div class="divider"></div><nav class="navgroup" aria-label="Дополнительно">'+nav.slice(3).map(([k,l])=>navButton(k,l,selectedNav)).join('')+'</nav><button class="profile-mini" data-route="profile"><span class="avatar">'+esc(db.name.slice(0,1))+'</span><span><strong>'+esc(db.name)+'</strong><small>Мой профиль</small></span>'+I('right')+'</button>';
 const bottomItems=[['courses','Курсы','courses'],['lab','Вехи','lab'],['day','Мой день','day'],['progress','Прогресс','progress'],['profile','Профиль','user']];
 el('#bottom').innerHTML=bottomItems.map(([route,label,icon])=>`<button data-route="${route}" ${selectedNav===route?'aria-current="page"':''}><span>${I(icon)}</span>${label}</button>`).join('');
 const notices=db.goals.some(g=>!g.done),bell='<button class="plain '+(notices?'notice':'')+'" data-action="notices" aria-label="Уведомления">'+I('bell')+'</button>';
 const c=course(cid);let title={day:'Мой день',courses:'Мои курсы',course:c?.name||'Курс',progress:'Мой прогресс',lab:'Контрольные точки',book:'Полезное',profile:'Мой профиль'}[view]||'Мой день';
 let desc={day:upper(fmt(now(),{weekday:'long',day:'numeric',month:'long'})),courses:'Схемы приёма и сроки',course:c?fmt(c.start)+' — '+fmt(until(c)):'',progress:'Отметки и регулярность приёма',lab:'Анализы, докупки и задачи по курсам',book:'Материалы для ведения курса',profile:'Настройки личного дневника'}[view]||'';
 const header='<div class="mobile-brand">'+brand+bell+'</div>'+(view==='course'?'<button class="back" data-route="courses">'+I('left')+'Мои курсы</button>':'')+'<header class="page-head"><div><h1>'+esc(title)+'</h1><p class="date-caption">'+(view==='day'?I('calendar'):'')+esc(desc)+'</p></div><div class="actions">'+bell+'</div></header>';
 const content=view==='courses'?coursesPage():view==='course'&&c?coursePage(c):view==='progress'?progressPage():view==='lab'?goalsPage():view==='profile'?profilePage():view==='book'?bookPage():home();
 el('#main').innerHTML='<div class="wrap">'+header+content+'</div>';document.title=title+' · Bless you';
}
function hero(){let n=streak();return '<section class="hero"><div class="hero-copy"><span class="tag">'+I('fire')+'Серия приёмов</span><h2>'+(n?n+' '+dec(n,'день','дня','дней')+' подряд!':'Начните свою серию')+'</h2><p>'+(n?'Вы отмечаете приёмы каждый день. Так держать!':'Отметьте первый приём в расписании.')+'</p><button class="btn" data-route="progress">'+I('progress')+'Мой прогресс</button></div><div class="hero-art" aria-hidden="true"><i class="orbit"></i><i class="orbit o2"></i><img src="assets/mascot.webp" alt=""><b class="spark s1">✦</b><b class="spark s2">✦</b><b class="spark s3">✧</b></div></section>'}
const pill=t=>'<span class="iconbox '+t+'"><i class="capsule"></i></span>';
const box=(tone,icon)=>'<span class="iconbox '+tone+'">'+I(icon)+'</span>';
function courseRow(c){const n=currentDay(c),pct=Math.round(n*100/c.length);return '<button class="course-row" data-course="'+c.id+'"><span class="course-top">'+box(c.tone==='mint'?'mint':'butter',c.tone==='mint'?'shield':'pill')+'<span><strong>'+esc(c.name)+'</strong><small>'+(n?'День '+n+' из '+c.length:'С '+fmt(c.start))+'</small></span>'+I('right','chev')+'</span><span class="barline '+(c.tone==='mint'?'lavbar':'')+'"><span class="bar"><i style="width:'+pct+'%"></i></span><small>'+pct+'%</small></span></button>'}
function home(){const activeCourses=db.courses.filter(c=>active(c,now()));return '<div class="day-home">'+hero()+'<div class="grid day-grid">'+schedule()+'<aside class="stack side"><section class="card"><div class="cardtitle"><h2>Мои курсы</h2><button class="link" data-route="courses">Все курсы</button></div>'+(activeCourses.slice(0,2).map(courseRow).join('')||'<p class="empty">Активных курсов пока нет</p>')+'</section>'+nextGoal()+'</aside></div></div>'}

function schedule(cid){const items=plan(selected,cid),monday=shift(selected,-((date(selected).getDay()+6)%7)),n=items.filter(x=>x.done).length;return '<section class="card"><div class="cardtitle"><h2>График приёма</h2><span class="count">'+n+' из '+items.length+'</span></div><div class="subrow schedule-top"><strong>'+upper(fmt(selected,{month:'long',year:'numeric'}).replace(' г.',''))+'</strong><div class="stepper"><button data-step="-7" aria-label="Предыдущая неделя">'+I('left')+'</button><button data-step="7" aria-label="Следующая неделя">'+I('right')+'</button></div></div><div class="week">'+Array.from({length:7},(_,i)=>{let d=shift(monday,i);return '<button data-date="'+d+'" aria-label="'+fmt(d)+'" aria-pressed="'+(d===selected)+'" class="'+(d===selected?'sel ':'')+(d===now()?'actual':'')+'">'+['Пн','Вт','Ср','Чт','Пт','Сб','Вс'][i]+'<b>'+date(d).getDate()+'</b></button>'}).join('')+'</div><div class="schedule-list"><div class="subrow"><span>'+(selected===now()?'Сегодня, ':'')+fmt(selected)+'</span>'+(selected!==now()?'<button class="link" data-date="'+now()+'">К сегодня</button>':'<span>Приём</span>')+'</div><div data-timeline="'+esc(cid||'')+'">'+timeline(items,selected)+'</div></div><button class="minor timeline-actions" '+(cid?'data-tab="care"':'data-action="daily-care"')+'>'+I('shield')+'Совместимость '+(cid?'курса':'на день')+'</button></section>'}
const next=(cid)=>db.goals.filter(x=>!x.done&&(!cid||x.course===cid)).sort((a,b)=>a.date.localeCompare(b.date))[0];
function nextGoal(cid) {
 const g=next(cid);
 if(!g)return '<button class="card milestone widebutton" data-action="goalnew"><h3>Добавить контрольную точку</h3><p>Запланируйте анализ или покупку</p></button>';
 const lab=g.kind==='lab';
 return `<section class="card milestone"><div class="flex gap">${box('lilac',g.kind)}<strong>Ближайшая веха</strong></div>
 <button class="goal-open" data-goal="${esc(g.id)}"><h3>${esc(lab?'Сдача анализов':g.name)}</h3><p>${esc(lab?g.name:course(g.course)?.name)}</p>
 <span class="deadline">${I('calendar')}До ${fmt(g.date)}</span></button>${visitLabel(g)}${bookingButton(g)}</section>`;
}
function coursesPage(){const list=db.courses.filter(c=>filter==='active'?active(c,now()):filter==='upcoming'?c.start>now():until(c)<now());return '<div class="course-tools"><button class="minor" data-action="new">'+I('plus')+'Добавить курс</button></div><div class="tabs">'+[['active','Текущие'],['upcoming','Предстоящие'],['done','Завершённые']].map(([k,l])=>'<button data-filter="'+k+'" class="'+(k===filter?'sel':'')+'">'+l+'</button>').join('')+'</div><div class="coursegrid">'+(list.map(c=>'<div class="card">'+courseRow(c)+'</div>').join('')||'<div class="card empty">Здесь пока нет курсов</div>')+'</div>'}
function medButton(c,m){return '<button class="trackrow" data-med="'+c.id+'|'+m.id+'">'+pill(m.tone)+'<span><strong>'+esc(m.name)+'</strong><small>'+esc(doseText(m))+' · '+esc(m.time)+'</small></span>'+I('right')+'</button>'}
function coursePage(c){return '<div class="tabs">'+[['overview','Обзор'],['schedule','График'],['care','Совместимость'],['progress','Прогресс']].map(([k,l])=>'<button data-tab="'+k+'" class="'+(courseTab===k?'sel':'')+'">'+l+'</button>').join('')+'</div>'+(courseTab==='care'?compatibility(c):courseTab==='progress'?progressPage(c.id):courseTab==='schedule'?schedule(c.id):'<div class="grid"><section class="card"><div class="cardtitle"><h2>Препараты в курсе</h2><span class="count">'+c.meds.length+'</span></div>'+c.meds.map(m=>medButton(c,m)).join('')+(c.demo?'<p class="note panel-pad">Пример курса для знакомства с дневником.</p>':'')+(c.doc?'<button class="minor panel-pad" data-doc="'+c.id+'">'+I('file')+'Открыть назначение</button>':'')+'<button class="minor panel-pad" data-tab="care">'+I('shield')+'Совместимость курса</button></section><div class="stack">'+nextGoal(c.id)+'<button class="minor" data-edit="'+c.id+'">'+I('settings')+'Изменить курс</button></div></div>')}
function progressPage(cid){let t=now(),c=course(cid),all=db.courses.filter(x=>!cid||cid===x.id);let total=all.reduce((a,x)=>a+currentDay(x)*x.meds.length,0);let checked=Object.keys(db.marks).filter(k=>{let [a,b,d]=k.split('|'),x=course(a);return db.marks[k]&&x&&(!cid||cid===a)&&active(x,d)&&d<=t&&x.meds.some(m=>m.id===b)}).length;const stat=(v,l)=>'<div class="card stat"><strong>'+v+'</strong><small>'+l+'</small></div>';return '<div class="stats">'+stat(checked,'Отмечено приёмов')+stat(total?Math.round(100*checked/total)+'%':'0%','По плану к сегодня')+stat(c?currentDay(c):streak(),c?'День курса':'Дней в серии')+'</div><div class="grid"><section class="card"><h2>Приёмы за неделю</h2><p class="muted">Отмечено из запланированных</p><div class="chart">'+Array.from({length:7},(_,i)=>{const d=shift(t,i-6),a=plan(d,cid),n=a.filter(x=>x.done).length;return '<div class="col"><b>'+n+'/'+a.length+'</b><i><em style="height:'+(a.length?100*n/a.length:0)+'%"></em></i><span>'+fmt(d,{day:'numeric',month:'numeric'})+'</span></div>'}).join('')+'</div></section>'+nextGoal(cid)+'</div>'+resultsCard(cid)}
function goalsPage(){return '<section class="card"><div class="cardtitle"><h2>План контроля</h2><button class="link" data-action="goalnew">Добавить</button></div>'+db.goals.slice().sort((a,b)=>a.done-b.done||a.date.localeCompare(b.date)).map(g=>'<button class="trackrow" data-goal="'+g.id+'">'+box(g.done?'mint':'lilac',g.done?'check':g.kind)+'<span><strong>'+esc(g.kind==='lab'?'Сдача анализов':g.name)+'</strong><small>'+esc(g.kind==='lab'?g.name:course(g.course)?.name)+' · '+fmt(g.date)+(g.done?' · Выполнено':'')+'</small></span>'+I('right')+'</button>').join('')+'</section>'}
const articles=[
 ['file','mint','Как перенести назначение','Название, дозировка и время','Откройте «Добавить курс». Перепишите из назначения точное название, дозировку и срок. Для утреннего и вечернего приёма одного препарата добавьте две строки с разным временем.','В поле «Условия» сохраните формулировку врача. К курсу можно прикрепить исходный документ и свериться с ним позже.'],
 ['day','butter','Как вести дневник','Отметки и история приёма','Коснитесь кружка справа от препарата после приёма. Зелёная галочка означает, что приём отмечен. Повторное нажатие снимает отметку.','Выберите дату в календаре, чтобы проверить прошлый день. В разделе «Прогресс» показаны ваши отметки за неделю.'],
 ['flag','lilac','Когда поставить контрольную точку','Анализы и плановые докупки','Если в назначении указана дата контрольного анализа, откройте «Контрольные точки», выберите курс и укажите дату. Для докупки выберите тип «Покупка».','Ближайшая открытая задача появится на главном экране. После выполнения откройте её и нажмите «Отметить выполненной».']
];
function bookPage(){return '<div class="articles">'+articles.map(([i,t,l,s],n)=>'<button class="card article" data-article="'+n+'">'+box(t,i)+'<h3>'+l+'</h3><p>'+s+'</p></button>').join('')+'</div>'}
function profilePage(){let actions=[['name','user','Имя профиля',db.name],['docs','file','Мои назначения','Прикреплённые документы'],['progress','lab','Анализы и результаты','История измерений'],['reminders','bell','Напоминания',db.reminders?'Включены в открытом дневнике':'Выключены'],['lab','flag','Контрольные точки','Анализы и докупки'],['book','book','Полезное','Гайды по дневнику']];return '<section class="card"><div class="bio"><span class="avatar">'+esc(db.name.slice(0,1))+'</span><div><h2>'+esc(db.name)+'</h2><p class="muted">Личный дневник</p></div></div>'+actions.map(([k,i,l,s])=>'<button class="trackrow" '+(['book','lab','progress'].includes(k)?'data-route':'data-action')+'="'+k+'">'+box('mint',i)+'<span><strong>'+l+'</strong><small>'+esc(s)+'</small></span>'+I('right')+'</button>').join('')+'<p class="note panel-pad">Записи и назначения хранятся в этом браузере на вашем устройстве.</p></section>'}
let objectURL;
function modal(title,body){let m=el('#modal');if(objectURL){URL.revokeObjectURL(objectURL);objectURL=null}m.innerHTML='<div class="modalwrap"><div class="cardtitle"><h2 id="dialog-title">'+esc(title)+'</h2><button class="plain" data-action="close" aria-label="Закрыть">'+I('x')+'</button></div>'+body+'</div>';if(!m.open)m.showModal();m.scrollTop=0}
function closeModal(){el('#modal').close()}
function say(t){clearTimeout(toastTimer);el('#toast').textContent=t;el('#toast').className='show';toastTimer=setTimeout(()=>el('#toast').className='',2600)}
function go(to){if(to==='day'){selected=now();window.scrollTo(0,0)}if(el('#modal').open)closeModal();if(location.hash==='#'+to)layout();else location.hash=to}
function details(cid,mid,day) {
 const c=course(cid),m=(day && db.intakeDetails[markKey(cid,mid,day)])||c?.meds.find(x=>x.id===mid);
 if(!c||!m)return;
 const info=[['Количество на приём',m.dose],['Содержание в единице',m.strength||'Не указано'],['Доза на приём',m.amount||'Не указана'],['Время',m.time],['Условия из назначения',m.note||'Не указаны'],['Срок курса',fmt(c.start)+' — '+fmt(until(c))]];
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
 ${visitLabel(g)}${bookingButton(g)}<button class="minor panel-pad" data-finish="${esc(g.id)}">${I('check')}${g.done?'Вернуть в план':lab?'Отметить сдачу анализов':'Отметить выполненной'}</button>`);
}
function newGoal(){const cid=getRoute()[1];modal('Добавить контрольную точку','<form id="goalform" class="fields"><label>Курс<select required name="course">'+db.courses.map(c=>'<option value="'+c.id+'" '+(c.id===cid?'selected':'')+'>'+esc(c.name)+'</option>').join('')+'</select></label><label>Тип<select name="kind"><option value="lab">Анализ</option><option value="cart">Покупка</option><option value="flag">Другая задача</option></select></label><label>Название<input name="name" required maxlength="100" placeholder="Например, сдать анализ"></label><label>Дата<input type="date" name="date" required value="'+now()+'"></label><button class="btn">Сохранить</button></form>')}
function medFields(m={},n=1){return '<fieldset data-mid="'+(m.id||id())+'" data-tone="'+(m.tone||['butter','peach','rose','mint'][(n-1)%4])+'"><legend>Приём '+n+'</legend><label>Препарат<input name="medname" maxlength="80" placeholder="Название из назначения" required value="'+esc(m.name)+'"></label><div class="pair"><label>Количество на приём<input name="dose" required maxlength="70" placeholder="1 капсула" value="'+esc(m.dose)+'"></label><label>Время<input name="time" type="time" required value="'+esc(m.time||'08:00')+'"></label></div><label>Содержание в единице или концентрация<input name="strength" maxlength="80" placeholder="Например, 500 МЕ в капле или 10 мг/мл" value="'+esc(m.strength)+'"></label><label>Доза на приём по назначению<input name="amount" maxlength="80" placeholder="Например, 2 000 МЕ" value="'+esc(m.amount)+'"></label><label>Условия из назначения<input name="note" maxlength="100" placeholder="Как указано в назначении" value="'+esc(m.note)+'"></label><button type="button" class="danger" data-action="remove-med">Удалить приём</button></fieldset>'}
function showCourseForm(cid,example=null,attachment=null){let c=cid?course(cid):example;modal(cid?'Изменить курс':example?'Проверить поля курса':'Добавить курс','<form id="courseform" class="fields" data-id="'+(c?.id||'')+'" data-example="'+(example?'true':'false')+'">'+(example?'<p class="note">Поля заполнены из учебного образца. Проверьте дозировки, время и длительность. Курс появится в расписании после сохранения.</p><details class="review-source"><summary>Сверить с образцом</summary>'+samplePaper()+'</details>':'')+'<label>Название курса<input name="name" maxlength="80" required placeholder="Например, витамины на месяц" value="'+esc(c?.name)+'"></label><div class="pair"><label>Начало<input required type="date" name="start" value="'+(c?.start||now())+'"></label><label>Длительность, дней<input required type="number" inputmode="numeric" name="length" min="1" max="3660" value="'+(c?.length||30)+'"></label></div><div class="fields" id="medfields">'+(c?.meds||[{}]).map((m,i)=>medFields(m,i+1)).join('')+'</div><button type="button" class="minor" data-action="add-med">'+I('plus')+'Добавить ещё приём</button><div id="form-care" aria-live="polite"></div><label>Назначение <span class="uploadnote">'+esc(attachment?.name||c?.doc?.name||'Можно приложить фото или PDF до 10 МБ.')+'</span><input name="file" type="file" accept="image/*,application/pdf"></label><button class="btn">'+(cid?'Сохранить изменения':example?'Подтвердить и создать курс':'Создать курс')+'</button></form>');el('#courseform').sourceFile=attachment;syncFields()}
function syncFields(){const fields=el('#medfields')?.querySelectorAll('fieldset')||[];fields.forEach((f,i)=>{f.querySelector('legend').textContent='Приём '+(i+1);f.querySelector('.danger').hidden=fields.length===1});updateFormCare()}
function updateFormCare(){
 const target=el('#form-care');if(!target)return;
 const meds=[...el('#medfields').querySelectorAll('fieldset')].map(f=>({name:f.elements.medname.value,dose:f.elements.dose.value,strength:f.elements.strength.value,note:f.elements.note.value}));
 const tips=matchedRules(meds);
 target.innerHTML=tips.length?'<h3>Подсказки к схеме</h3>'+careList(tips):'';
}
document.addEventListener('input',e=>{if(e.target.closest('#medfields'))updateFormCare()});
function openFilesDB(){return new Promise((ok,fail)=>{let r=indexedDB.open('bless-you-documents',1);r.onupgradeneeded=()=>r.result.createObjectStore('files');r.onsuccess=()=>ok(r.result);r.onerror=()=>fail(r.error)})}
async function fileOp(k,file){let dbi=await openFilesDB();return new Promise((ok,fail)=>{const tx=dbi.transaction('files',file?'readwrite':'readonly');const s=tx.objectStore('files');const r=file?s.put(file,k):s.get(k);tx.oncomplete=()=>{dbi.close();ok(r.result)};tx.onabort=tx.onerror=()=>{dbi.close();fail(tx.error)}})}
async function docView(cid){let c=course(cid);if(!c?.doc)return;try{const f=await fileOp(c.doc.id);if(!f)throw Error();modal('Назначение','<p class="muted">'+esc(f.name)+'</p><div id="docpreview"></div>');objectURL=URL.createObjectURL(f);const area=el('#docpreview');if(['image/png','image/jpeg','image/webp','image/gif','image/avif'].includes(f.type)){const im=new Image();im.src=objectURL;im.alt='Загруженное назначение';im.style='max-width:100%;margin:12px 0';area.append(im)}let a=document.createElement('a');a.href=objectURL;a.download=f.name;a.textContent='Скачать документ';a.className='doclink';area.append(a)}catch{say('Не удалось открыть документ на этом устройстве')}}
function notices(){const list=db.goals.filter(x=>!x.done).sort((a,b)=>a.date.localeCompare(b.date));modal('Уведомления',list.map(g=>'<button class="trackrow" data-goal="'+g.id+'">'+box('lilac',g.kind)+'<span><strong>'+esc(g.name)+'</strong><small>До '+fmt(g.date)+'</small></span>'+I('right')+'</button>').join('')||'<p class="empty">Новых уведомлений нет</p>')}
function action(k,b){
 switch(k){
 case 'close':closeModal();break;
 case 'new':chooseCourseEntry();break;
 case 'manual':showCourseForm();break;
 case 'scan':scanPage();break;
 case 'take-photo':el('#camera-input').click();break;
 case 'pick-file':el('#scan-input').click();break;
 case 'recognize':showCourseForm(null,examplePrescription());break;
 case 'from-file':showCourseForm(null,null,el('#scan-preview').sourceFile);break;
 case 'notices':notices();break;
 case 'daily-care':{const rules=matchedRules(plan(selected).map(x=>x.m));modal('Совместимость на день','<p class="muted">'+fmt(selected)+'</p>'+ (rules.length?careList(rules):'<p class="note">Для схемы на этот день подсказок в справочнике пока нет.</p>')+'<p class="care-foot">Показаны только известные справочнику сочетания. Следуйте назначению врача.</p>');break}
 case 'goalnew':newGoal();break;
 case 'resultnew':newResult();break;
 case 'add-med':{const f=el('#medfields');f.insertAdjacentHTML('beforeend',medFields({},f.children.length+1));syncFields();f.lastElementChild.querySelector('input').focus();break}
 case 'remove-med':b.closest('fieldset').remove();syncFields();break;
 case 'name':modal('Имя профиля','<form id="nameform" class="fields"><label>Ваше имя<input name="name" required maxlength="40" value="'+esc(db.name)+'"></label><button class="btn">Сохранить</button></form>');break;
 case 'reminders':modal('Напоминания','<form id="remindform" class="fields"><p class="muted">В назначенное время открытый дневник покажет напоминание о приёме.</p><label><span class="flex gap"><input type="checkbox" name="enabled" '+(db.reminders?'checked':'')+'>Напоминать о приёме</span></label><button class="btn">Сохранить</button></form>');break;
 case 'docs':{const cs=db.courses.filter(c=>c.doc);modal('Мои назначения',cs.map(c=>'<button class="trackrow" data-doc="'+c.id+'">'+box('mint','file')+'<span><strong>'+esc(c.doc.name)+'</strong><small>'+esc(c.name)+'</small></span></button>').join('')||'<p class="empty">Документов пока нет. Прикрепите назначение в форме курса.</p>');break}
 }}
document.addEventListener('click',e=>{let b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.action)action(d.action,b);
 else if(d.route)go(d.route);
 else if(d.course){courseTab='overview';go('course/'+d.course)}
 else if(d.tab){courseTab=d.tab;layout()}
 else if(d.date||d.step){selected=d.date||shift(selected,Number(d.step));layout()}
 else if(d.tick){if(db.marks[d.tick]){delete db.marks[d.tick];delete db.intakeDetails[d.tick]}else{const [cid,mid]=d.tick.split('|');const m=course(cid)?.meds.find(m=>m.id===mid);if(!m)return;db.marks[d.tick]=true;db.intakeDetails[d.tick]={...m}}save();layout();say(db.marks[d.tick]?'Приём отмечен':'Отметка снята')}
 else if(d.med)details(...d.med.split('|'));
 else if(d.filter){filter=d.filter;layout()}
 else if(d.labs)labChooser(d.labs);
 else if(d.goal)goalDetails(d.goal);
 else if(d.finish){let g=db.goals.find(x=>x.id===d.finish);g.done=!g.done;save();closeModal();layout();say(g.done?'Контрольная точка выполнена':'Задача возвращена в план')}
 else if(d.edit)showCourseForm(d.edit);
 else if(d.doc)docView(d.doc);
 else if(d.article!==undefined){const a=articles[Number(d.article)];modal(a[2],'<div class="info"><p>'+a[4]+'</p><p>'+a[5]+'</p></div>')}
});
document.addEventListener('submit',async e=>{e.preventDefault();const f=e.target,data=new FormData(f),v=k=>String(data.get(k)||'').trim();if(formBusy)return;
 if(f.id==='courseform'){const fields=[...f.querySelectorAll('fieldset')];if(!v('name')||fields.some(x=>!x.elements.medname.value.trim()||!x.elements.dose.value.trim())){say('Заполните название и дозировку');return}
 let orig=course(f.dataset.id),cid=orig?.id||id(),doc=orig?.doc;const picked=data.get('file');const file=picked?.size?picked:f.sourceFile;
 if(file?.size&&(file.size>10*1024*1024||!(file.type.startsWith('image/')||file.type==='application/pdf'))){say('Выберите изображение или PDF до 10 МБ');return}
 formBusy=true;const submit=f.querySelector('button.btn');submit.disabled=true;
 try{if(file?.size){const fid=id();await fileOp(fid,file);doc={id:fid,name:file.name}}
 let c={id:cid,name:v('name'),start:v('start'),length:Number(v('length')),tone:orig?.tone||'mint',demo:!!orig?.demo||f.dataset.example==='true',doc,meds:fields.map(s=>({id:s.dataset.mid,tone:s.dataset.tone,name:s.elements.medname.value.trim(),dose:s.elements.dose.value.trim(),strength:s.elements.strength.value.trim(),amount:s.elements.amount.value.trim(),time:s.elements.time.value,note:s.elements.note.value.trim()}))};
 db.courses=orig?db.courses.map(x=>x.id===cid?c:x):[...db.courses,c];if(!save())return;courseTab='overview';go('course/'+cid);say(orig?'Курс обновлён':'Курс создан')
 }catch{say('Не удалось сохранить назначение. Проверьте свободное место.')}finally{formBusy=false;submit.disabled=false}return}
 if(f.id==='visitform'){
  const g=db.goals.find(x=>x.id===f.dataset.id && x.kind==='lab');
  if(!g||!labs.some(l=>l.name===v('lab')))return;
  g.visit={lab:v('lab'),when:v('when')};if(!save())return;
  layout();goalDetails(g.id);say('Визит сохранён в дневнике');return
 }
 if(f.id==='resultform'){
  const name=v('metric'),unit=v('unit');if(!name||!unit)return;
  db.results.push({id:id(),course:v('course'),name,unit,date:v('date'),value:Number(v('value'))});
  selectedMetric=metricKey({name,unit})
 }
 else if(f.id==='goalform'){if(!v('name'))return;db.goals.push({id:id(),name:v('name'),course:v('course'),date:v('date'),kind:v('kind'),done:false})}
 else if(f.id==='nameform'){if(!v('name'))return;db.name=v('name')}
 else if(f.id==='remindform')db.reminders=data.has('enabled');
 save();closeModal();layout();say('Сохранено');
});
el('#modal').addEventListener('close',()=>{if(objectURL){URL.revokeObjectURL(objectURL);objectURL=null}});
el('#modal').addEventListener('click',e=>{if(e.target===el('#modal')){let r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeModal()}});
window.addEventListener('hashchange',()=>{if(el('#modal').open)closeModal();layout();window.scrollTo(0,0)});
let lastMinute='',lastDay=now();setInterval(()=>{let t=now();if(t!==lastDay){if(selected===lastDay)selected=t;lastDay=t;layout()}let s=nowLabel();if(t+s===lastMinute)return;lastMinute=t+s;updateClock();if(!db.reminders)return;const due=plan(t).filter(x=>!x.done&&x.m.time===s);if(due.length)say('Время приёма: '+due.map(x=>x.m.name).join(', '))},10000);
layout();

function metricKey(r){return JSON.stringify([r.name.trim().toLowerCase(),r.unit.trim().toLowerCase()])}
function resultsCard(cid){
 const available=db.results.filter(r=>!cid||r.course===cid);
 const groups=new Map(available.map(r=>[metricKey(r),r]));
 const current=groups.has(selectedMetric)?selectedMetric:groups.keys().next().value;
 const history=available.filter(r=>metricKey(r)===current).sort((a,b)=>a.date.localeCompare(b.date));
 const heading='<div class="cardtitle"><h2>Динамика анализов</h2><button class="link" data-action="resultnew">Добавить результат</button></div>';
 if(!history.length)return '<section class="card panel-pad">'+heading+'<p class="muted panel-pad">Запишите показатель из бланка анализа. Здесь появится история измерений по датам.</p></section>';
 const options=Array.from(groups,([k,r])=>'<option value="'+esc(k)+'" '+(current===k?'selected':'')+'>'+esc(r.name)+' · '+esc(r.unit)+'</option>').join('');
 const rows=history.slice().reverse().map(r=>'<tr><td>'+fmt(r.date,{day:'numeric',month:'short',year:'numeric'})+'</td><td>'+esc(r.value.toLocaleString('ru-RU',{maximumFractionDigits:8}))+' '+esc(r.unit)+'</td><td>'+esc(course(r.course)?.name)+'</td></tr>').join('');
 return '<section class="card panel-pad">'+heading+'<label class="metric-select">Показатель <select id="metric">'+options+'</select></label><div class="tablewrap"><table><thead><tr><th>Дата</th><th>Результат</th><th>Курс</th></tr></thead><tbody>'+rows+'</tbody></table></div></section>'
}
function newResult(){
 const cid=getRoute()[1];
 const options=db.courses.map(c=>'<option value="'+c.id+'" '+(c.id===cid?'selected':'')+'>'+esc(c.name)+'</option>').join('');
 modal('Записать результат','<form id="resultform" class="fields"><label>Курс<select name="course" required>'+options+'</select></label><label>Показатель<input name="metric" placeholder="Например, ферритин" required maxlength="70"></label><div class="pair"><label>Значение<input name="value" type="number" step="any" required inputmode="decimal"></label><label>Единицы<input name="unit" placeholder="Из бланка" required maxlength="24"></label></div><label>Дата анализа<input name="date" type="date" value="'+now()+'" max="'+now()+'" required></label><button class="btn">Сохранить результат</button></form>')
}
document.addEventListener('change',e=>{if(e.target.id==='metric'){selectedMetric=e.target.value;layout()}});
