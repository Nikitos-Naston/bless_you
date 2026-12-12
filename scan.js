'use strict';

function chooseCourseEntry() {
  modal('Добавить курс', `<div class="entry-options">
    <button class="entry-option" data-action="scan">${box('mint','camera')}<span><strong>Сканировать назначение</strong><small>Снимок, проверка полей и создание курса</small></span>${I('right')}</button>
    <button class="entry-option" data-action="manual">${box('lilac','file')}<span><strong>Заполнить вручную</strong><small>Внести препараты и расписание</small></span>${I('right')}</button>
  </div>`);
}

function examplePrescription() {
  return {name:'Учебный курс',length:14,meds:[
    {name:'Витамин D₃',dose:'1 капсула',strength:'1 000 МЕ в капсуле',amount:'1 000 МЕ',time:'09:00',note:'После завтрака',tone:'butter'},
    {name:'Омега-3',dose:'1 капсула',strength:'500 мг в капсуле',amount:'500 мг',time:'13:00',note:'Во время обеда',tone:'peach'}
  ]};
}
function samplePaper() {
  const example=examplePrescription();
  return `<div class="scan-paper"><span class="paper-top">Учебный образец</span><h3>Лист назначений</h3>
    <p>Продолжительность курса — ${example.length} дней</p>
    ${example.meds.map(m=>`<div class="paper-line"><b>${esc(m.name)}</b><span>${esc(m.dose)} · ${esc(m.amount)}</span><small>${m.time} · ${esc(m.note)}</small></div>`).join('')}</div>`;
}
function scanPage(file) {
  const source=file?'Ваш документ':'Пример назначения';
  modal('Сканировать назначение', `<div class="scan-pane">
    <div class="cardtitle"><h3>${source}</h3><span class="scan-badge">Прототип</span></div>
    <div class="scan-frame" id="scan-preview">${file?'':samplePaper()}</div>
    <p class="muted">${file?'Распознавание назначения скоро появится. Пока вы можете заполнить данные вручную или попробовать автоматическое заполнение на примере.':'На учебном образце приложение заполнит поля курса. Перед сохранением их можно проверить и изменить.'}</p>
    <button class="btn" data-action="${file?'from-file':'recognize'}">${I(file?'file':'camera')}${file?'Заполнить вручную':'Распознать пример'}</button>
    ${file?'<button class="link" data-action="scan">Попробовать на примере</button>':''}
    <div class="scan-uploads"><button class="minor" data-action="take-photo">${I('camera')}Снять фото</button>
    <button class="minor" data-action="pick-file">${I('file')}Выбрать файл</button></div>
    <input id="camera-input" type="file" accept="image/*" capture="environment" hidden>
    <input id="scan-input" type="file" accept="image/*,application/pdf" hidden>
    <small class="muted">Фото или PDF до 10 МБ. Файл остаётся в этом браузере.</small></div>`);
  if(!file)return;
  const preview=el('#scan-preview');
  preview.sourceFile=file;
  if(['image/jpeg','image/png','image/webp','image/avif','image/gif'].includes(file.type)){
    objectURL=URL.createObjectURL(file);
    const img=new Image();img.src=objectURL;img.alt='Снимок вашего назначения';preview.append(img);
  }
  const caption=document.createElement('span');caption.className='scan-filename';caption.textContent=file.name;preview.append(caption);
}
document.addEventListener('change', e=>{
  if(!['camera-input','scan-input'].includes(e.target.id))return;
  const file=e.target.files[0];if(!file)return;
  if(!file.size || file.size>10*1024*1024 || !(file.type.startsWith('image/') || file.type==='application/pdf')){
    el('.scan-pane .muted').textContent='Выберите изображение или PDF размером до 10 МБ.';
    e.target.value='';return;
  }
  scanPage(file);
});
