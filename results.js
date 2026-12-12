'use strict';

const labUnits=['нг/мл','мкг/л','нмоль/л','мкмоль/л','ммоль/л','мг/л','мг/дл','г/л','г/дл','Ед/л','мМЕ/л','пг/мл','10⁹/л','10¹²/л','%'];
const stages={before:'До курса',during:'Во время курса',after:'После курса'};
function metricKey(r) {
  return JSON.stringify([r.course,r.name.trim().toLowerCase(),r.unit.trim().toLowerCase()]);
}
function validUnit(value) {
  return /[а-яa-z%µμ]/i.test(value) && !/[<>]/.test(value);
}
function stageOf(r) {
  if (r.stage) return r.stage;
  const c=course(r.course);
  if (!c) return '';
  if (r.date<c.start) return 'before';
  return r.date>until(c)?'after':'during';
}
function measurement(n) {
  return n.toLocaleString('ru-RU',{maximumSignificantDigits:10});
}
function trend(history) {
  if (history.length<2 || !validUnit(history[0].unit)) return '<p class="muted">Для графика нужны два измерения одного показателя в одинаковых единицах.</p>';
  const first=history[0],last=history.at(-1),values=history.map(r=>r.value);
  const low=Math.min(...values), high=Math.max(...values);
  const span=days(first.date,last.date);
  const points=history.map((r,i)=>{
    const x=12+276*(span?days(first.date,r.date)/span:i/(history.length-1));
    const y=high===low?56:96-76*(r.value-low)/(high-low);
    return {x,y};
  });
  const before=history.filter(r=>stageOf(r)==='before').at(-1);
  const after=history.filter(r=>stageOf(r)==='after').at(-1);
  const compare=before && after && before.date<=after.date;
  const start=compare?before:first, end=compare?after:last;
  const diff=end.value-start.value;
  return `<div class="trend">
    <small>${compare?'До и после курса':'Первое и последнее измерения'}</small>
    <h3>${measurement(start.value)} → ${measurement(end.value)} ${esc(end.unit)} <span>(${diff>0?'+':''}${measurement(diff)})</span></h3>
    <svg viewBox="0 0 300 113" role="img" aria-label="Изменение показателя по датам">
      <path d="M12 20H288 M12 58H288 M12 96H288" stroke="#d6e8e6"/>
      <polyline fill="none" stroke="#008b82" stroke-width="2.5" points="${points.map(p=>p.x+','+p.y).join(' ')}"/>
      ${points.map(p=>`<circle cx="${p.x}" cy="${p.y}" r="4" fill="#008b82"/>`).join('')}
    </svg>
    <div class="subrow"><small>${fmt(first.date)}</small><small>${fmt(last.date)}</small></div></div>`;
}
function resultsCard(cid) {
  const available=db.results.filter(r=>!cid||r.course===cid);
  const groups=new Map(available.map(r=>[metricKey(r),r]));
  const current=groups.has(selectedMetric)?selectedMetric:groups.keys().next().value;
  const history=available.filter(r=>metricKey(r)===current).sort((a,b)=>a.date.localeCompare(b.date));
  const select=Array.from(groups,([k,r])=>`<option value="${esc(k)}" ${current===k?'selected':''}>
    ${esc(r.name)} · ${validUnit(r.unit)?esc(r.unit):'уточните единицу'} · ${esc(course(r.course)?.name||r.courseName||'Архив')}</option>`).join('');
  return `<section class="card panel-pad"><div class="cardtitle"><h2>Динамика анализов</h2>
    ${db.courses.length?'<button class="link" data-action="resultnew">Добавить результат</button>':''}</div>
    ${!history.length?'<p class="muted">Здесь появятся результаты из ваших бланков по датам.</p>':
      `<label class="metric-select">Показатель и курс<select id="metric">${select}</select></label>
       ${trend(history)}
       ${history.reverse().map(r=>`<button class="trackrow" data-result="${esc(r.id)}">
          <span><strong>${measurement(r.value)} ${validUnit(r.unit)?esc(r.unit):'· уточните единицу'}</strong>
          <small>${fmt(r.date,{day:'numeric',month:'short',year:'numeric'})} · ${stages[stageOf(r)]||'Архив'}</small></span>${I('right')}</button>`).join('')}`}
    </section>`;
}
function newResult(resultId,cid=getRoute()[1]) {
  const r=db.results.find(x=>x.id===resultId);
  const activeMetric=db.results.find(x=>metricKey(x)===selectedMetric && (!cid || cid===x.course));
  const cId=r?.course||cid||activeMetric?.course;
  const unit=r?.unit||activeMetric?.unit||'';
  const courses=Object.fromEntries(db.courses.map(c=>[c.id,c.name]));
  if (r && !course(r.course)) courses[r.course]=r.courseName||'Архив';
  const units=Object.fromEntries(labUnits.map(u=>[u,u]));
  modal(r?'Изменить результат':'Записать результат',`<form id="resultform" class="fields" data-id="${r?.id||''}">
    <label>Курс<select name="course" required>${options(courses,cId)}</select></label>
    <label>Показатель<input name="metric" required maxlength="70" placeholder="Например, ферритин" value="${esc(r?.name||activeMetric?.name)}"></label>
    <div class="pair"><label>Значение<input name="value" type="number" step="any" inputmode="decimal" required value="${esc(r?.value)}"></label>
      <label>Единицы<select name="unit" required>${options({'':'Выберите',...units,other:'Другие'},unit&&!units[unit]?'other':unit)}</select></label></div>
    <label id="other-unit">Единицы из бланка<input name="other" maxlength="24" placeholder="Например, мкЕд/мл" value="${esc(!units[unit]?unit:'')}"></label>
    <label>Дата анализа<input name="date" type="date" value="${r?.date||now()}" max="${now()}" required></label>
    <label>Этап<select name="stage">${options({'':'По дате анализа',...stages},r?.stage)}</select></label>
    <p class="field-error" role="alert"></p><button class="btn">Сохранить результат</button></form>`);
  toggleUnit();
}
function toggleUnit() {
  const f=el('#resultform');
  el('#other-unit').hidden=f.elements.unit.value!=='other';
  f.elements.other.required=!el('#other-unit').hidden;
}
function recordResult(f,v) {
  const old=db.results.find(r=>r.id===f.dataset.id);
  const unit=v('unit')==='other'?v('other'):v('unit');
  if (!validUnit(unit) || !v('metric')) {
    f.querySelector('.field-error').textContent='Укажите показатель и единицы измерения из бланка, например нг/мл.';
    return false;
  }
  const r={...old,id:old?.id||id(),course:v('course'),name:v('metric'),unit,date:v('date'),stage:v('stage'),value:Number(v('value'))};
  selectedMetric=metricKey(r);
  db.results=old?db.results.map(x=>x===old?r:x):[...db.results,r];
  return true;
}
document.addEventListener('change',e=>{
  if (e.target.id==='metric') {selectedMetric=e.target.value; layout()}
  if (e.target.name==='unit') toggleUnit();
  if (e.target.name==='birthday') el('#age').textContent=ageText(e.target.value);
});

function demoResultButton(g) {
  if (!/ферритин/i.test(g.name)) return '';
  const alreadyAdded=db.results.some(r=>r.sampleGoal===g.id);
  return `<button class="minor panel-pad" data-action="trial-result" data-gid="${g.id}">
    ${alreadyAdded?'Смотреть учебные результаты':'Демо · получить результаты ИНВИТРО'}</button>
    <p class="muted">Учебные значения ферритина для демонстрации динамики.</p>`;
}
function demoResult(gid) {
  const g=db.goals.find(x=>x.id===gid);
  const c=course(g?.course);
  if (!c?.demo || !g?.done) return;
  let sample=db.results.find(r=>r.sampleGoal===gid);
  if (!sample) {
    const end=now(),begin=shift(end,-14);
    const results=[...db.results];
    for (const [stage,day,value] of [['before',begin,22],['after',end,38]]) {
      sample={id:id(),sampleGoal:gid,course:c.id,name:'Ферритин (демо)',unit:'нг/мл',value,date:day,stage};
      results.push(sample);
    }
    if (!commitData({...db,results})) return;
  }
  selectedMetric=metricKey(sample);
  go('progress');
  requestAnimationFrame(()=>el('#metric')?.closest('section').scrollIntoView({block:'start'}));
}
