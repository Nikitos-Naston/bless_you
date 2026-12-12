'use strict';
// Only exact single-ingredient names qualify. A strength may follow the name.
const drugNames = {
  d3: ['витамин d', 'витамин d3', 'витамин д3', 'д3', 'd3', 'холекальциферол', 'колекальциферол', 'vitamin d3'],
  sulfate: ['железа сульфат', 'сульфат железа', 'сульфат железа ii', 'ferrous sulfate'],
  iron: ['железо'],
  c: ['витамин с', 'витамин c', 'аскорбиновая кислота', 'vitamin c'],
  calcium: ['кальций', 'кальция карбонат', 'кальция цитрат'],
  thyroxine: ['левотироксин', 'левотироксин натрия', 'l-тироксин']
};
const nihD = 'https://ods.od.nih.gov/factsheets/VitaminD-Consumer/';
const nhsIron = 'https://www.nhs.uk/medicines/ferrous-sulfate/about-ferrous-sulfate/';
const nhsPairs = 'https://www.nhs.uk/medicines/ferrous-sulfate/taking-ferrous-sulfate-with-other-medicines-and-herbal-supplements/';
const guidance = [
  { drugs:['d3'], title:'Витамин D и еда', short:'Лучше усваивается с пищей, содержащей немного жира.', source:nihD, publisher:'NIH', type:'food' },
  { drugs:['sulfate'], title:'Сульфат железа и кофе или чай', short:'Кофе и чай могут снизить всасывание. NHS указывает интервал в 2 часа после приёма.', source:nhsIron, publisher:'NHS', type:'warn' },
  { drugs:['iron'], title:'Уточните форму железа', short:'Для сульфата железа внутрь есть ограничения по кофе и чаю. Проверьте действующее вещество на упаковке.', source:nhsIron, publisher:'NHS', type:'info' },
  { drugs:['sulfate','c'], title:'Сульфат железа и витамин C', short:'Витамин C может улучшать всасывание железа. Следуйте схеме из назначения.', source:nhsIron, publisher:'NHS', type:'food' },
  { drugs:['sulfate','calcium'], title:'Сульфат железа и кальций', short:'Кальций может влиять на всасывание железа. Уточните интервал между препаратами у врача или фармацевта.', source:nhsPairs, publisher:'NHS', type:'warn' },
  { drugs:['sulfate','thyroxine'], title:'Сульфат железа и левотироксин', short:'Эти препараты могут влиять друг на друга. Согласуйте интервал с врачом или фармацевтом.', source:nhsPairs, publisher:'NHS', type:'warn' }
];
function normalizeDrug(text) {
  return String(text || '').normalize('NFKC').toLowerCase().replace(/ё/g,'е')
    .replace(/[‐‑–—]/g,'-').replace(/\(ii\)/g,' ii').replace(/\s+/g,' ').trim();
}
function ingredient(m) {
  const route = [m.name,m.note,m.dose,m.strength].join(' ');
  if (/ампул|инъек|инъец|укол|внутримыш|внутривен|в\/м|в\/в|наружн/i.test(route)) return '';
  const name = normalizeDrug(m.name).replace(/[, ]+\d[\d .,]*\s*(ме|мг|мкг|iu|mg|mcg)$/u,'').trim();
  return Object.keys(drugNames).find(key=>drugNames[key].includes(name)) || '';
}
function matchedRules(meds, focus=meds) {
  const keys=new Set(meds.map(ingredient)), focal=new Set(focus.map(ingredient));
  return guidance.filter(rule=>rule.drugs.every(k=>keys.has(k)) && rule.drugs.some(k=>focal.has(k)));
}
function careList(rules) {
  return rules.map(r=>`<article class="care-rule ${r.type}"><div>${I(r.type==='warn'?'clock':'book')}<strong>${r.title}</strong></div><p>${r.short}</p><a href="${r.source}" target="_blank" rel="noopener noreferrer">Источник · ${r.publisher}</a></article>`).join('');
}
function routineSummary(meds) {
  return meds.flatMap(m=>routineHints(m).map(h=>
    `<p class="hint-box">${esc(m.name)} · ${esc(m.time)}. ${esc(h)}</p>`)).join('');
}
function compatibility(c) {
  const overlapping=db.courses.filter(other=>other===c || (!other.paused && other.start<=until(c) && until(other)>=c.start));
  const rules=matchedRules(overlapping.flatMap(other=>other.meds),c.meds);
  return `<section class="card care-panel"><div class="cardtitle"><h2>Совместимость курса</h2>${I('shield')}</div>
    <p class="muted">Учитываются препараты курса и курсов с пересекающимися датами.</p>
    ${routineSummary(c.meds.flatMap(m=>m.slots.map(slot=>({...m,time:slot.time}))))}
    ${rules.length?careList(rules):'<p class="note">Для этих названий в справочнике пока нет подсказок.</p>'}
    <p class="care-foot">Справочник охватывает отдельные вещества и сочетания для приёма внутрь. Отсутствие подсказки не подтверждает совместимость.</p></section>`;
}
function doseText(m) {return [m.dose,m.amount].filter(Boolean).join(' · ')}
function upgradeDemo(courses) {
  const demo=courses.find(c=>c.id==='vit' && c.demo && c.name==='Витамины и железо');
  if (!demo) return;
  demo.name='Основной курс';
  const d=demo.meds.find(m=>m.id==='d3' && m.name==='Витамин D₃' && m.dose==='1 капсула');
  if(d)Object.assign(d,{strength:'2 000 МЕ в капсуле',amount:'2 000 МЕ'});
  const fe=demo.meds.find(m=>m.id==='fe' && m.name==='Железо' && m.dose==='1 таблетка');
  if(fe)Object.assign(fe,{name:'Сульфат железа',strength:'65 мг железа в таблетке',amount:'65 мг железа'});
  const omega=demo.meds.find(m=>m.id==='o3' && m.name==='Омега-3' && m.dose==='2 капсулы');
  if(omega)Object.assign(omega,{strength:'500 мг омега-3 в капсуле',amount:'1 000 мг омега-3'});
  const c=courses.find(x=>x.id==='imm' && x.demo)?.meds.find(m=>m.id==='c' && m.name==='Витамин C' && m.dose==='1 таблетка');
  if(c)Object.assign(c,{strength:'100 мг в таблетке',amount:'100 мг'});
}
function nowLabel() {return new Date().toTimeString().slice(0,5)}
function timeline(items,d) {
  const today=d===now(),clock=nowLabel();
  const events=items.map(({c,m,done})=>{
    const snapshot=db.intakeDetails[markKey(c.id,m.id,d)];
    const med=done && snapshot?snapshot:m;
    const hint=matchedRules([med])[0];
    const hintText=routineHints(med).map(h=>'<p class="day-hint">'+esc(h)+'</p>').join('')+(hint?`<p class="day-hint ${hint.type}">${I(hint.type==='warn'?'clock':'book')}${hint.short}</p>`:'');
    const key=esc([c.id,m.id,d].join('|'));
    return {time:med.time,html:`<div class="tl-event ${done?'checked':''}"><time>${esc(med.time)}</time><div class="tl-body"><div class="dose"><button class="med-open" data-med="${key}">${pill(med.tone)}<span><strong>${esc(med.name)}</strong><small>${esc(doseText(med))}</small>${med.meal?'<small>'+esc(med.meal)+'</small>':''}${med.note?'<small>'+esc(med.note)+'</small>':''}</span></button><button class="tick ${done?'on':''}" data-tick="${key}" aria-label="${esc((done?'Снять отметку: ':'Отметить приём: ')+med.name)}" aria-pressed="${done}" ${d>now()?'disabled':''}><span>${done?I('check'):''}</span></button></div>${hintText}</div></div>`};
  });
  for (const [k,time] of dayRoutine()) {
    events.push({time,html:`<div class="tl-event routine-event"><time>${time}</time><div>${I('clock')}${routineFields[k]}</div></div>`});
  }
  events.sort((a,b)=>a.time.localeCompare(b.time));
  if(today) {
    const index=events.findIndex(e=>e.time>=clock);
    events.splice(index<0?events.length:index,0,{html:`<div class="tl-now"><time>${clock}</time><b>Сейчас</b></div>`});
  }
  return '<div class="timeline">'+events.map(e=>e.html).join('')+'</div>'+(!items.length?'<p class="empty">На эту дату приёмов нет</p>':'');
}
function updateClock(){
  const target=document.querySelector('[data-timeline]');
  if(target && selected===now())target.innerHTML=timeline(plan(selected,target.dataset.timeline||undefined),selected);
}
const labs=[
  {name:'ИНВИТРО',url:'https://www.invitro.ru/analizes/for-doctors/',label:'Открыть каталог анализов'},
  {name:'Хеликс',url:'https://helix.ru/catalog',label:'Оформить предварительный заказ'}
];
function labChooser(id){
  const g=db.goals.find(x=>x.id===id && x.kind==='lab');
  if(!g)return;
  modal(g.visit?'Моя запись':'Выбрать лабораторию',`<h3>${esc(g.name)}</h3><p class="muted panel-pad">Выберите город и назначенные исследования на сайте лаборатории. Условия записи зависят от отделения.</p>
    ${labs.map(l=>`<a class="lab-choice" href="${l.url}" target="_blank" rel="noopener noreferrer">${box('lilac','lab')}<span><strong>${l.name}</strong><small>${l.label}</small></span>${I('right')}</a>`).join('')}
    ${course(g.course)?.demo?'<button class="minor panel-pad" data-action="trial-visit">Демо · записаться в ИНВИТРО на сегодня, 09:00</button><small class="muted">Учебная запись только в дневнике.</small>':''}
    <form id="visitform"  data-id="${esc(id)}" class="fields visit-form"><h3>Моя запись</h3><p class="muted">Если лаборатория подтвердила визит, сохраните его в дневнике.</p>
    <label>Лаборатория<select name="lab">${labs.map(l=>'<option '+(g.visit?.lab===l.name?'selected':'')+'>'+l.name+'</option>').join('')}</select></label>
    <label>Дата и время визита<input type="datetime-local" name="when" required value="${esc(g.visit?.when||'')}"></label><button class="minor">${g.visit?'Сохранить изменения':'Сохранить визит'}</button>
    <p class="visit-warning" role="status"></p></form>
    <button class="link" data-goal="${esc(id)}">Вернуться к контрольной точке</button>`);
  const form=el('#visitform');
  if (g.visit?.demo) form.dataset.trial='true';
  const validate=()=>form.querySelector('.visit-warning').textContent=visitWarning(g,form.elements.when.value);
  form.elements.when.addEventListener('input',validate);
  validate();
}
function bookingButton(g) {
  return g?.kind==='lab'&&!g.done?`<button class="btn book-lab" data-labs="${esc(g.id)}">${I('lab')}${g.visit?'Посмотреть запись':'Выбрать лабораторию'}</button>`:'';
}

function visitWarning(g,when) {
  return when.slice(0,10)>g.date?'Визит позже срока '+fmt(g.date)+'. Проверьте дату записи.':'';
}
function visitLabel(g) {
  if(!g?.visit)return '';
  const [day,time]=g.visit.when.split('T');
  return `<p class="visit-label">${I('calendar')} ${g.visit.demo?'Демо · ':''}${esc(g.visit.lab)} · ${fmt(day)}, ${esc(time)}</p><p class="visit-warning">${g.done?'':visitWarning(g,g.visit.when)}</p>`;
}
