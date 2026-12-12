'use strict';

const weekdays = ['Пн','Вт','Ср','Чт','Пт','Сб','Вс'];
const months = ['Янв','Фев','Мар','Апр','Май','Июн','Июл','Авг','Сен','Окт','Ноя','Дек'];
const repeatNames = {
  once: 'Однократно · каждый день курса',
  interval: 'Каждые несколько дней',
  cycle: 'Циклами с перерывами',
  annual: 'Ежегодно по месяцам',
  custom: 'Своя схема по дням недели'
};
const mealOptions = ['', 'До еды', 'Во время еды', 'После еды', 'Натощак'];
const routineFields = {
  wake:'Подъём', breakfast:'Завтрак', coffee:'Кофе', lunch:'Обед',
  tea:'Чай', dinner:'Ужин', sleep:'Сон'
};
const meals = ['breakfast','lunch','dinner'];
const finiteEnd = '9999-12-31';

function migrateCourse(c) {
  for (const m of c.meds) {
    m.start ??= c.start;
    m.length ??= c.length;
    m.slots ??= [{id:m.id,time:m.time}];
    m.repeat ??= 'once';
    m.meal ??= mealOptions.includes(m.note) ? m.note : '';
    if (m.meal && m.note === m.meal) m.note = '';
  }
  setBounds(c);
}

function medEnd(m) {
  if (['annual','cycle'].includes(m.repeat)) return m.stop || finiteEnd;
  return shift(m.start,m.length-1);
}

function setBounds(c) {
  c.start = c.meds.map(m=>m.start).sort()[0];
  c.end = c.meds.map(medEnd).sort().at(-1);
  c.length = c.end === finiteEnd ? null : days(c.start,c.end)+1;
}
function until(c) {
  return c.finished && c.finished < c.end ? c.finished : c.end;
}
function rangeText(start,end) {
  const full = {day:'numeric', month:'short', year:'numeric'};
  return end === finiteEnd ? 'С '+fmt(start,full)+' · с повтором' :
    fmt(start,full)+' — '+fmt(end,full);
}
function active(c,d) {
  return !c.finished && c.start<=d && d<=c.end;
}
function courseState(c) {
  if (c.finished || c.end<now()) return 'done';
  return c.start>now() ? 'upcoming' : 'active';
}
function patternText(m) {
  switch (m.repeat) {
    case 'interval': return 'Интервал в днях · '+m.interval;
    case 'cycle': return 'Дней приёма · '+m.length+', перерыв · '+m.rest+' дн.';
    case 'annual': return m.months.map(i=>months[i]).join(', ')+' · по '+m.length+' дн.';
    case 'custom': return m.weekdays.map(i=>weekdays[i]).join(', ');
    default: return 'Ежедневно';
  }
}
function annualStart(year,month,day) {
  const last = new Date(year,month+1,0).getDate();
  return key(new Date(year,month,Math.min(last,day),12));
}
function scheduled(m,d) {
  if (d<m.start || d>medEnd(m)) return false;
  switch(m.repeat) {
    case 'interval': return days(m.start,d)%m.interval===0;
    case 'cycle': return days(m.start,d)%(m.length+m.rest)<m.length;
    case 'custom': return m.weekdays.includes((date(d).getDay()+6)%7);
    case 'annual': {
      // Only the most recent start can affect whether this date is covered.
      const year = date(d).getFullYear(), day = date(m.start).getDate();
      for (let y=year;y>=year-1;y--) {
        for (let i=m.months.length-1;i>=0;i--) {
          const start=annualStart(y,m.months[i],day);
          if (start<=d) return start>=m.start && days(start,d)<m.length;
        }
      }
      return false;
    }
    default: return true;
  }
}
function medsOn(c,d) {
  const past = c.history?.find(period=>d<period.before);
  if (c.finished && d>=c.finished || c.paused && d>=c.paused) return [];
  if (c.breaks?.some(p=>d>=p.start && d<p.end)) return [];
  return (past?.meds || c.meds).filter(m=>scheduled(m,d));
}
function plan(d,cid) {
  const items=[];
  for (const c of db.courses) {
    if (cid && c.id!==cid) continue;
    for (const m of medsOn(c,d)) {
      for (const slot of m.slots) {
        const k=markKey(c.id,slot.id,d);
        const snapshot=db.intakeDetails[k];
        items.push({c,m:snapshot || {...m,id:slot.id,time:slot.time},done:!!db.marks[k]});
      }
    }
  }
  // An edit, pause or early finish must never hide an already logged dose.
  for (const k of Object.keys(db.marks)) {
    if (!db.marks[k] || !k.endsWith('|'+d)) continue;
    const [courseId,slotId]=k.split('|');
    const c=course(courseId);
    if (!c || (cid && cid!==courseId) || items.some(x=>x.c===c && x.m.id===slotId)) continue;
    if (db.intakeDetails[k]) items.push({c,m:db.intakeDetails[k],done:true});
  }
  return items.sort((a,b)=>a.m.time.localeCompare(b.m.time));
}
function progressTotals(cid) {
  let total=0, checked=0;
  const today=now();
  for (const c of db.courses) {
    if (cid && cid!==c.id) continue;
    const marks=new Set(Object.keys(db.marks).filter(k=>db.marks[k] && k.startsWith(c.id+'|') && k.split('|')[2]<=today));
    checked+=marks.size;
    const start=[c.start,...(c.history||[]).flatMap(h=>h.meds.map(m=>m.start))].sort()[0];
    const end=[today,until(c),c.paused].filter(Boolean).sort()[0];
    for (let d=start;d<=end;d=shift(d,1)) {
      for (const m of medsOn(c,d)) {
        total+=m.slots.length;
        for (const slot of m.slots) marks.delete(markKey(c.id,slot.id,d));
      }
    }
    total+=marks.size;
  }
  return {total,checked};
}
function dayRoutine() {
  return Object.entries(db.routine||{}).filter(([k,time])=>routineFields[k] && time);
}
function minutes(time) {
  const [h,m]=time.split(':').map(Number);
  return h*60+m;
}
function routineHints(m,routine=db.routine||{}) {
  const hints=[];
  const t=minutes(m.time);
  if (ingredient(m)==='sulfate') {
    for (const k of ['coffee','tea']) {
      if (!routine[k]) continue;
      const gap=(minutes(routine[k])-t+1440)%1440;
      if (gap<120) hints.push(routineFields[k]+' в '+routine[k]+' попадает в двухчасовой интервал после приёма. Проверьте расписание.');
    }
  }
  if (routine.wake && routine.sleep) {
    const awake=(minutes(routine.sleep)-minutes(routine.wake)+1440)%1440;
    if (awake && (t-minutes(routine.wake)+1440)%1440>=awake) hints.push('Время приёма совпадает со сном. Сверьте его с назначением.');
  }
  if (m.meal && m.meal!=='Натощак') {
    const available=meals.filter(k=>routine[k]).sort((a,b)=>Math.abs(minutes(routine[a])-t)-Math.abs(minutes(routine[b])-t));
    const k=available[0];
    if (k) {
      const mealTime=minutes(routine[k]);
      const conflict=m.meal==='До еды' ? t>=mealTime : m.meal==='После еды' ? t<=mealTime : t!==mealTime;
      hints.push(routineFields[k]+' в '+routine[k]+'. '+(conflict?'Сверьте время с условием «'+m.meal.toLowerCase()+'».':m.meal+'.'));
    }
  }
  return hints;
}
function currentDay(c) {
  return Math.max(0,days(c.start,[now(),until(c)].sort()[0])+1);
}
