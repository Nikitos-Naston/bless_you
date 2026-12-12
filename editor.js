'use strict';

function options(entries,current) {
  return Object.entries(entries).map(([v,label])=>
    `<option value="${esc(v)}" ${String(current)===v?'selected':''}>${esc(label)}</option>`).join('');
}
function choices(name,labels,values) {
  return labels.map((label,i)=>`<label class="choice">
    <input type="checkbox" name="${name}" value="${i}" ${values.includes(i)?'checked':''}><span>${label}</span>
  </label>`).join('');
}
function timeRow(slot) {
  return `<div class="time-row" data-slot="${esc(slot.id)}">
    <input type="time" aria-label="Время приёма" name="time" required value="${esc(slot.time)}">
    <button type="button" class="plain" data-action="remove-time" aria-label="Убрать время">${I('x')}</button>
  </div>`;
}
function medFields(m={},n=1) {
  const mid=m.id||id(), start=m.start||now();
  const slots=m.slots||[{id:mid,time:m.time||'08:00'}];
  return `<fieldset data-mid="${mid}" data-tone="${m.tone||['butter','peach','rose','mint'][(n-1)%4]}">
    <legend>Препарат ${n}</legend>
    <label>Название препарата<input name="medname" maxlength="80" placeholder="Из назначения врача" required value="${esc(m.name)}"></label>
    <div class="pair">
      <label>Начало<input required type="date" name="start" min="1900-01-01" max="2100-12-31" value="${esc(start)}"></label>
      <label><span class="length-label">Дней приёма</span><input required type="number" inputmode="numeric" name="length" min="1" max="3660" value="${m.length||30}"></label>
    </div>
    <label>Повторяемость<select name="repeat">${options(repeatNames,m.repeat||'once')}</select></label>
    <div data-pattern="interval"><label>Интервал в днях<input type="number" required name="interval" min="2" max="3660" value="${m.interval||2}"></label><small>Например, 2 — через день, начиная с первого дня.</small></div>
    <div data-pattern="cycle"><label>Перерыв между циклами, дней<input type="number" required name="rest" min="1" max="3660" value="${m.rest||30}"></label></div>
    <div data-pattern="annual"><small>Месяцы начала каждого периода. Число берём из даты начала. В коротком месяце — последний день.</small><div class="choices">${choices('months',months,m.months||[date(start).getMonth()])}</div></div>
    <div data-pattern="custom"><small>В какие дни недели принимать</small><div class="choices">${choices('weekdays',weekdays,m.weekdays||[(date(start).getDay()+6)%7])}</div></div>
    <label data-pattern="annual cycle">Повторять до включительно<input type="date" name="stop" max="2100-12-31" value="${esc(m.stop)}"><small>Для бессрочного повтора оставьте пустым.</small></label>
    <label>Доза на один приём по назначению<input name="amount" maxlength="80" placeholder="Например, 2 000 МЕ" value="${esc(m.amount)}"></label>
    <label>Содержание в одной единице<input name="strength" maxlength="80" placeholder="Например, 500 МЕ в капле" value="${esc(m.strength)}"><small>Перепишите с упаковки вместе с единицей измерения.</small></label>
    <div class="calculation" aria-live="polite"></div>
    <label>Количество на один приём<input name="dose" required maxlength="70" placeholder="Например, 4 капли" value="${esc(m.dose)}"></label>
    <label>Как принимать<select name="meal">${options(Object.fromEntries(mealOptions.map(v=>[v,v||'Без привязки к еде'])),m.meal)}</select></label>
    <strong>Время приёма</strong>
    <div class="times">${slots.map(timeRow).join('')}</div>
    <button type="button" class="link add-time" data-action="add-time">＋ Добавить время</button>
    <div class="meal-times"></div>
    <div class="routine-notes"></div>
    <label>Дополнительная информация из назначения врача<textarea name="note" rows="2" maxlength="300" placeholder="Например, запивать водой">${esc(m.note)}</textarea>
      <small>Покажем вместе с препаратом в расписании.</small></label>
    <button type="button" class="danger" data-action="remove-med">Удалить препарат</button>
  </fieldset>`;
}

function profileRoutine(){
  return Object.fromEntries(Object.keys(routineFields).map(k=>[k,db.routine?.[k]||'']));
}
function routinePanel(){
  const saved=profileRoutine();
  if(!Object.values(saved).some(Boolean)){
    return `<p class="note">В профиле пока нет распорядка. Укажите удобное время здесь или пропустите этот шаг. При сохранении курса заполненные поля появятся в профиле.</p>`;
  }
  return `<div class="hint-box">
    <strong>Распорядок из профиля · ${esc(db.name)}</strong>
    <small data-routine-status role="status">Время подставлено автоматически.</small>
    <button class="link" type="button" data-load-routine>${I('clock')} Подставить из профиля</button>
    </div><small>Изменения распорядка при сохранении обновят профиль и подсказки для всех его курсов. Время приёма препаратов останется прежним.</small>`;
}
function syncRoutinePanel(form,routine){
  const saved=profileRoutine();
  const status=form.querySelector('[data-routine-status]');
  if(status){
    const changed=Object.keys(saved).some(k=>routine[k]!==saved[k]);
    const message=changed?'Вы изменили распорядок. Можно вернуть время из профиля.':'Время подставлено из профиля.';
    if(status.textContent!==message)status.textContent=message;
  }
  const summary=form.querySelector('[data-routine-summary]');
  if(summary){
    const entries=Object.entries(routine).filter(([,time])=>time).sort((a,b)=>a[1].localeCompare(b[1]));
    summary.hidden=!entries.length;
    summary.textContent=entries.map(([key,time])=>routineFields[key]+' '+time).join(' · ');
  }
}
function restoreRoutine(form){
  for(const [key,value] of Object.entries(profileRoutine()))form.elements[key].value=value;
  syncFields();
  form.querySelector('[data-routine-status]').textContent='Готово. Распорядок загружен из профиля.';
}

function showCourseForm(cid,example=null,attachment=null) {
  const c=cid?course(cid):example;
  const title=cid?'Изменить курс':example?'Проверить поля курса':'Добавить курс';
  modal(title,`<form id="courseform" class="fields" data-id="${c?.id||''}" data-example="${Boolean(example)}">
    ${example?`<p class="note">Учебный пример. Проверьте препарат, дозу и время перед сохранением.</p>
      <details class="review-source"><summary>Сверить с образцом</summary>${samplePaper()}</details>`:''}
    <label>Название курса<input name="name" maxlength="80" required placeholder="Например, курс на месяц" value="${esc(c?.name)}"></label>
    <div>${routinePanel()}<details class="review-source"><summary>Мой распорядок дня</summary><p class="note" data-routine-summary></p>${routineInputs()}</details></div>
    <div class="fields" id="medfields">${(c?.meds||[{}]).map((m,i)=>medFields({...m,length:m.length||c?.length},i+1)).join('')}</div>
    <button type="button" class="minor" data-action="add-med">${I('plus')}Добавить препарат</button>
    ${example?'<label><span class="flex gap"><input name="sampleGoal" type="checkbox" checked>Добавить учебную контрольную точку через 14 дней · ферритин и ОАК</span></label>':''}
    <div id="form-care"  aria-live="polite"></div>
    <label>Назначение <span class="uploadnote">${esc(attachment?.name||c?.doc?.name||'Можно приложить фото или PDF до 10 МБ.')}</span>
      <input name="file" type="file" accept="image/*,application/pdf"></label>
    <p class="field-error" role="alert"></p>
    <button class="btn">${cid?'Сохранить изменения':example?'Подтвердить и создать курс':'Создать курс'}</button>
  </form>`);
  const courseForm=el('#courseform');
  courseForm.sourceFile=attachment;
  courseForm.querySelector('[data-load-routine]')?.addEventListener('click',()=>restoreRoutine(courseForm));
  syncFields();
}

function calculateQuantity(m) {
  // Accept only explicit, matching units and a single solid unit or drop.
  const clean=text=>text.trim().toLowerCase().replace(/(\d)[ \u00a0\u202f](?=\d{3}\b)/g,'$1').replace(',','.');
  const dose=clean(m.amount).match(/^(\d+(?:\.\d+)?)\s*(ме|мг|мкг|г|iu|mg|mcg)$/);
  const strength=clean(m.strength).match(/^(\d+(?:\.\d+)?)\s*(ме|мг|мкг|г|iu|mg|mcg)\s*(?:в\s+|на\s+|\/\s*)(?:1\s*)?(капл[еяу]|таблетк[еау]|капсул[еау])$/);
  if (!dose || !strength || dose[2]!==strength[2] || /инъек|ампул|внутривен|внутримыш|укол|в\/[мв]/i.test(m.name+' '+m.note)) return '';
  const count=Number(dose[1])/Number(strength[1]);
  if (!Number.isSafeInteger(count) || count<=0) return '';
  const unit=strength[3];
  const word=unit.startsWith('капл')?dec(count,'капля','капли','капель'):
    unit.startsWith('таб')?dec(count,'таблетка','таблетки','таблеток'):dec(count,'капсула','капсулы','капсул');
  return count+' '+word;
}
function readMed(f) {
  const val=k=>f.querySelector('[name="'+k+'"]').value.trim();
  const checked=k=>[...f.querySelectorAll('[name="'+k+'"]:checked')].map(e=>Number(e.value));
  const slots=[...f.querySelectorAll('.time-row')].map(row=>({id:row.dataset.slot,time:row.querySelector('input').value}));
  return {id:f.dataset.mid,tone:f.dataset.tone,name:val('medname'),dose:val('dose'),
    strength:val('strength'),amount:val('amount'),note:val('note'),meal:val('meal'),
    start:val('start'),length:Number(val('length')),repeat:val('repeat'),
    rest:Number(val('rest')),interval:Number(val('interval')),months:checked('months'),
    weekdays:checked('weekdays'),stop:['cycle','annual'].includes(val('repeat'))?val('stop'):'',
    slots,time:slots[0].time};
}
function syncFields() {
  const form=el('#courseform');
  if (!form) return;
  const meds=[], routine=readRoutine(form);
  syncRoutinePanel(form,routine);
  const fields=form.querySelectorAll('fieldset');
  fields.forEach((f,i)=>{
    const m=readMed(f);
    meds.push(m);
    f.querySelector('legend').textContent='Препарат '+(i+1);
    f.querySelector('.danger').hidden=fields.length===1;
    f.querySelectorAll('.time-row button').forEach(b=>b.hidden=m.slots.length===1);
    for (const section of f.querySelectorAll('[data-pattern]')) {
      section.hidden=!section.dataset.pattern.split(' ').includes(m.repeat);
      section.querySelectorAll('input').forEach(input=>input.disabled=section.hidden);
    }
    f.querySelector('.length-label').textContent=['annual','cycle'].includes(m.repeat)?'Дней за период':'Срок, дней';
    f.elements.stop.min=m.start;
    const calculation=f.querySelector('.calculation');
    const count=calculateQuantity(m);
    calculation.innerHTML=count?`<div class="hint-box">По введённым данным · <b>${count}</b>
      <small>Сверьте с назначением врача.</small>
      <button type="button" class="link" data-action="use-count">Подтвердить и подставить</button></div>`:
      (m.amount && m.strength?'<small>Укажите количество вручную. Расчёт доступен для целых капель, таблеток и капсул с совпадающими единицами.</small>':'');
    const suggestions=meals.filter(k=>routine[k]);
    f.querySelector('.meal-times').innerHTML=m.meal==='Во время еды' && suggestions.length?
      '<small>Выберите время из распорядка для последнего приёма</small>'+suggestions.map(k=>
      `<button type="button" class="link" data-action="meal-time" data-clock="${routine[k]}">${routineFields[k]} ${routine[k]}</button>`).join(''):'';
    f.querySelector('.routine-notes').innerHTML=m.slots.filter(s=>s.time).flatMap(s=>
      routineHints({...m,time:s.time},routine).map(h=>`<small>${s.time} · ${esc(h)}</small>`)).join('');
  });
  const tips=matchedRules(meds);
  el('#form-care').innerHTML=tips.length?'<h3>Подсказки к схеме</h3>'+careList(tips):'';
}
document.addEventListener('input',e=>{
  if (!e.target.closest('#courseform')) return;
  const f=e.target.closest('fieldset');
  if (f && ['amount','strength','medname'].includes(e.target.name) && f.dataset.calculated) {
    if (f.elements.dose.value===f.dataset.calculated) f.elements.dose.value='';
    delete f.dataset.calculated;
  }
  if (f && e.target.name==='dose') delete f.dataset.calculated;
  syncFields();
});
function medError(m) {
  if (!m.name || !m.dose) return 'Укажите название и количество на приём.';
  if (new Set(m.slots.map(s=>s.time)).size!==m.slots.length) return 'Время приёма повторяется.';
  if (m.repeat==='custom' && !Array.from({length:Math.min(7,m.length)},(_,i)=>shift(m.start,i)).some(d=>scheduled(m,d)))
    return 'Выберите хотя бы один день недели в пределах курса.';
  if (m.repeat==='annual' && !m.months.includes(date(m.start).getMonth()))
    return 'Включите месяц начала в список месяцев или измените дату начала.';
  return '';
}
async function submitCourse(form) {
  const data=new FormData(form), meds=[...form.querySelectorAll('fieldset')].map(readMed);
  const name=data.get('name').trim();
  const error=form.querySelector('.field-error');
  if (!name) {error.textContent='Укажите название курса.';return}
  for (const [i,m] of meds.entries()) {
    const message=medError(m);
    if (message) {error.textContent='Препарат '+(i+1)+'. '+message;return}
  }
  const orig=course(form.dataset.id);
  const picked=data.get('file'), file=picked?.size?picked:form.sourceFile;
  if (file && (file.size>10*1024*1024 || !(file.type.startsWith('image/') || file.type==='application/pdf'))) {
    error.textContent='Выберите изображение или PDF до 10 МБ.';return;
  }
  const c={id:id(),tone:'mint',demo:form.dataset.example==='true',...orig,meds,name};
  if (orig && orig.start<now() && !orig.history?.some(h=>h.before===now())) {
    c.history=[...(orig.history||[]),{before:now(),meds:orig.meds}];
  }
  setBounds(c);
  const routine=readRoutine(form);
  formBusy=true;
  const submit=form.querySelector('button.btn');
  submit.disabled=true;
  try {
    if (file) {
      c.doc={id:id(),name:file.name};
      await fileOp(c.doc.id,file);
    }
    const updated=orig?db.courses.map(x=>x.id===c.id?c:x):[...db.courses,c];
    const goals=[...db.goals];
    if (c.demo && !orig && data.has('sampleGoal')) {
      goals.push({id:id(),course:c.id,kind:'lab',name:'Ферритин и ОАК',date:shift(c.start,14),done:false});
    }
    if (!commitData({...db,routine,courses:updated,goals,offerPending:!db.offerSeen && !db.plus && (!orig || db.offerPending)})) {
      if (file) await fileOp(c.doc.id,null);
      error.textContent='Не удалось сохранить данные в браузере.';return;
    }
    if (file && orig?.doc) removeDocument(orig.doc.id);
    filter=courseState(c);
    courseTab='overview';
    selected=c.start>now()?c.start:now();
    if (orig) go('course/'+c.id);
    else go('day',true);
    say(orig?'Курс обновлён':'Курс создан');
  } catch {
    error.textContent='Не удалось сохранить назначение. Проверьте свободное место.';
  } finally {formBusy=false;submit.disabled=false}
}
