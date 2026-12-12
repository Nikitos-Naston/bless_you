'use strict';

function ageText(birthday) {
  if (!birthday || birthday>now()) return '';
  const age=date(now()).getFullYear()-date(birthday).getFullYear()-Number(now().slice(5)<birthday.slice(5));
  return age+' '+dec(age,'год','года','лет');
}
function profilePage() {
  const age=ageText(db.about?.birthday);
  const links=[
    ['about','user','О себе',[db.name,age].filter(Boolean).join(' · ')],
    ['routine','clock','Распорядок дня','Сон, еда, кофе и чай'],
    ['plus','fire','Bless you Plus',db.plus?'Подписка активна · демо':'249 ₽ в месяц'],
    ['docs','file','Мои назначения','Прикреплённые документы'],
    ['progress','lab','Анализы и результаты','История измерений'],
    ['reminders','bell','Напоминания',db.reminders?'Включены в открытом дневнике':'Выключены'],
    ['help','book','Помощь','Как пользоваться дневником']
  ];
  return `<section class="card"><div class="bio"><span class="avatar">${esc(db.name.slice(0,1))}</span>
    <div><h2>${esc(db.name)}</h2><p class="muted">Личный дневник</p></div></div>
    ${links.map(([k,icon,label,desc])=>`<button class="trackrow" ${k==='progress'?'data-route':'data-action'}="${k}">
      ${box(k==='plus'?'butter':'mint',icon)}<span><strong>${label}</strong><small>${esc(desc)}</small></span>${I('right')}</button>`).join('')}
    <p class="note panel-pad">Записи и назначения хранятся в этом браузере на вашем устройстве.</p></section>`;
}
function aboutPage() {
  const a=db.about||{};
  modal('О себе',`<form id="aboutform" class="fields">
    <label>Имя<input name="name" required maxlength="40" value="${esc(db.name)}"></label>
    <label>Дата рождения<input type="date" name="birthday" min="1900-01-01" max="${now()}" value="${esc(a.birthday)}">
      <small id="age">${ageText(a.birthday)}</small></label>
    <label>Пол<select name="sex">${options({'':'Не указан',female:'Женский',male:'Мужской'},a.sex)}</select></label>
    <div class="pair"><label>Рост, см<input type="number" step="any" min="0.1" inputmode="decimal" name="height" value="${esc(a.height)}"></label>
      <label>Вес, кг<input type="number" step="any" min="0.1" inputmode="decimal" name="weight" value="${esc(a.weight)}"></label></div>
    <small>Кроме имени, все поля необязательны. Данные доступны только вам в этом браузере.</small>
    <button class="btn">Сохранить</button></form>`);
}
function routineInputs() {
  return `<div class="fields panel-pad">
    <small>Укажите привычное время. В расписании появятся ориентиры и подсказки для сверки с назначением.</small>
    <div class="pair">${Object.entries(routineFields).map(([k,label])=>`<label>${label}
      <input type="time" name="${k}" value="${esc(db.routine?.[k])}"></label>`).join('')}</div>
    <button class="link" data-action="clear-routine" type="button">Очистить время</button></div>`;
}
function readRoutine(form) {
  return Object.fromEntries(Object.keys(routineFields).map(k=>[k,form.elements[k].value]));
}
function showPlus() {
  if (!db.offerSeen && !commitData({...db,offerSeen:true,offerPending:false})) return;
  const benefits=['Расписание под ваш день','Подсказки о совместимости','Повторяющиеся курсы','Напоминания об анализах','Графики результатов'];
  modal('Bless you Plus',`<section class="subscription">
    <div class="plus-art"><img src="assets/mascot.webp" alt=""><span>✦</span><span>✦</span></div>
    <h2>${db.plus?'Подписка активна':'Весь курс под рукой'}</h2>
    <p class="price">249 ₽ <small>в месяц</small></p>
    <ul>${benefits.map(b=>'<li>'+I('check')+b+'</li>').join('')}</ul>
    <small>Демонстрация подписки. Оплата и списания отключены. Все функции доступны для знакомства.</small>
    ${db.plus?`<button class="btn" data-action="close">Вернуться в дневник</button>
    <button class="link" data-action="unsubscribe">Отключить демоподписку</button>`:
    `<button class="btn" data-action="subscribe">Оформить за 249 ₽ в месяц</button>
    <button class="link" data-action="close">Продолжить бесплатно</button>`}
    </section>`);
}
function offerCard() {
  if (!db.offerPending || db.plus || db.offerSeen) return '';
  return `<section class="card offer"><div><strong>Bless you Plus</strong><p>249 ₽ в месяц</p></div>
    <button class="link" data-action="plus">Подробнее</button>
    <button class="plain" data-action="dismiss" aria-label="Скрыть предложение">${I('x')}</button></section>`;
}
function showHelp() {
  const help=[
    ['Как добавить назначение','Откройте «Курсы» → «Добавить курс». Для собственного документа используйте ручной ввод. На учебном примере можно проверить автозаполнение.'],
    ['Как настроить повтор','Выберите схему отдельно для каждого препарата. Срок для интервала и дней недели включает перерывы. Для циклов укажите число дней приёма и длину паузы.'],
    ['Где отмечать приём','В разделе «Мой день» нажмите кружок рядом с препаратом. Повторное нажатие снимает отметку. На вкладке «График» в курсе можно посмотреть историю.'],
    ['Как добавить анализ','В «Прогрессе» откройте «Контрольные точки» и нажмите «Добавить». Выберите лабораторию и сохраните подтверждённое время. Результаты можно записать из бланка.'],
    ['Где хранятся записи','Дневник доступен в этом браузере по этому адресу. Очистка данных сайта удалит записи. Напоминания работают при открытом приложении.']
  ];
  modal('Помощь',help.map(([q,a])=>`<details class="faq"><summary>${q}</summary><p>${a}</p></details>`).join(''));
}
const articles=[
  {category:'Анализы',title:'Что показывает анализ на ферритин',art:'iron',label:'Fe',source:'https://medlineplus.gov/lab-tests/ferritin-blood-test/',publisher:'MedlinePlus',
   sections:[
    ['Где хранится железо','Ферритин — белок, который связывает железо и хранит его в организме. Анализ крови на ферритин помогает врачу оценить эти запасы.'],
    ['Почему важен контекст','Низкий ферритин может указывать на недостаток железа. Повышение бывает связано в том числе с воспалением. Чтобы понять причину, врач сопоставляет результат с самочувствием и другими исследованиями.'],
    ['Что записать в дневник','Перенесите дату, значение и единицу измерения из бланка. Для сравнения выберите тот же показатель и те же единицы. Сохраните оба бланка к следующему визиту.']]},
  {category:'Витамины',title:'Витамин D и анализ 25(OH)D',art:'sun',label:'D₃',source:'https://ods.od.nih.gov/factsheets/VitaminD-HealthProfessional/',publisher:'NIH',
   sections:[
    ['Что ищут в крови','Для оценки обеспеченности витамином D обычно измеряют 25-гидроксивитамин D. В результатах его часто обозначают как 25(OH)D.'],
    ['Как читать бланк','Лаборатория может выдать результат в нг/мл или нмоль/л. Одинаковые числа в этих единицах означают разную концентрацию. Проверьте обозначение рядом с результатом.'],
    ['Что обсудить на приёме','Покажите врачу даты исследований и записи о приёмах. Уточните, нужно ли повторное исследование и когда его провести. Эту дату можно сохранить как контрольную точку.']]},
  {category:'Минералы',title:'Какую роль играет цинк',art:'zinc',label:'Zn',source:'https://ods.od.nih.gov/factsheets/Zinc-Consumer/',publisher:'NIH',
   sections:[
    ['Зачем он организму','Цинк участвует в работе иммунной системы, заживлении ран и восприятии вкуса. Он также нужен клеткам для синтеза белков и ДНК.'],
    ['Где встречается','Источниками цинка служат мясо, морепродукты, бобовые и орехи. Количество усвоенного цинка зависит в том числе от состава пищи.'],
    ['Как подготовиться к консультации','Цинк может входить сразу в несколько добавок. Выпишите их названия и содержание цинка на упаковке. Покажите список врачу или фармацевту при обсуждении назначений.']]}
];
let category='Все';
function cover(a) {
  return `<div class="cover ${a.art}" aria-hidden="true"><b>${a.label}</b></div>`;
}
function bookPage() {
  const filters=['Все',...new Set(articles.map(a=>a.category))];
  return `<div class="tabs categories">${filters.map(k=>`<button class="${category===k?'sel':''}" data-category="${k}">${k}</button>`).join('')}</div>
    <div class="reading-grid">${articles.map((a,i)=>category==='Все'||a.category===category?
      `<button class="card story" data-route="article/${i}">${cover(a)}<small>${a.category}</small><h2>${a.title}</h2><span>Читать ${I('right')}</span></button>`:'').join('')}</div>`;
}
function articlePage(a) {
  return `<article class="card reading">${cover(a)}${a.sections.map(([t,p])=>`<h2>${t}</h2><p>${p}</p>`).join('')}
    <a target="_blank" rel="noopener noreferrer" href="${a.source}">Источник · ${a.publisher} ↗</a></article>`;
}
