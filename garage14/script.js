'use strict';

// Настройки студии. Укажите адрес обработчика, принимающего POST с JSON.
// Пока endpoint пуст, отправка работает в режиме локальной проверки.
const studio = {
  phone: '+7 (495) 014-14-14',
  address: 'Москва, ул. Гаражная, 14',
  hours: 'Ежедневно с 10:00 до 20:00',
  endpoint: ''
};

const classes = ['Седан', 'Кроссовер', 'Внедорожник'];
// В каждой строке три цены в рублях в порядке классов выше.
// Время — от и до в рабочих часах. Один рабочий день равен 10 часам.
const servicePhotos = ['polishing','ceramic','protection','cleaning','soundproofing','dechrome'];
const services = [
  { title: 'Полировка кузова', prices: [12000, 15000, 18000], time: [6, 10],
    text: 'Убираем мелкие царапины и следы моек, возвращаем глубину цвета и блеск лака.' },
  { title: 'Керамическое покрытие', prices: [18000, 22000, 26000], time: [10, 20],
    text: 'Наносим защитный состав, чтобы вода и грязь меньше задерживались на кузове.' },
  { title: 'Оклейка в плёнку', prices: [35000, 42000, 50000], time: [10, 20],
    text: 'Закрываем зоны риска прозрачной полиуретановой плёнкой от сколов и царапин.' },
  { title: 'Химчистка салона', prices: [9000, 11500, 14000], time: [6, 10],
    text: 'Глубоко очищаем сиденья, ковролин и обивку дверей. Просушиваем салон.' },
  { title: 'Шумоизоляция', prices: [40000, 48000, 56000], time: [20, 30],
    text: 'Снижаем шум от дороги и вибрации с помощью многослойной изоляции пола, арок и дверей.' },
  { title: 'Антихром', prices: [7000, 9000, 11000], time: [3, 5],
    text: 'Меняем цвет хромированных деталей с помощью глянцевой или матовой плёнки.' }
];

// Примеры для макета. Чтобы заменить силуэт фотографией, заполните поле photo, например 'cars/bmw.jpg'.
const works = [
  { car: 'Porsche 911', category: 'Плёнка', job: 'Защита передней части кузова', shape: 3, photo: '' },
  { car: 'BMW X5', category: 'Керамика', job: 'Полировка и два слоя керамики', shape: 1, photo: '' },
  { car: 'Mercedes-Benz E-Class', category: 'Химчистка', job: 'Чистка и уход за кожей салона', shape: 0, photo: '' },
  { car: 'Land Rover Defender', category: 'Плёнка', job: 'Оклейка кузова матовой плёнкой', shape: 2, photo: '' },
  { car: 'Audi RS 6', category: 'Керамика', job: 'Керамическая защита кузова и дисков', shape: 4, photo: '' },
  { car: 'Lexus RX', category: 'Химчистка', job: 'Химчистка салона и багажника', shape: 5, photo: '' }
];

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const rubles = n => new Intl.NumberFormat('ru-RU').format(n) + '\u00a0₽';
const esc = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const icon = id => `<svg class="icon" aria-hidden="true"><use href="#${id}"/></svg>`;
const state = { type: 0, selected: new Set() };
const dayHours = 10;

function duration(low, high) {
  const hours = high <= dayHours && low < dayHours;
  const from = hours ? low : Math.ceil(low / dayHours);
  const to = hours ? high : Math.ceil(high / dayHours);
  const range = from === to ? String(to) : from + '–' + to;
  const word = to % 100 >= 11 && to % 100 <= 14 ? 'дней' :
    to % 10 === 1 ? 'день' : [2,3,4].includes(to % 10) ? 'дня' : 'дней';
  return range + '\u00a0' + (hours ? 'ч' : word);
}

function estimate() {
  const chosen = services.filter((s, i) => state.selected.has(i));
  const price = chosen.reduce((sum, s) => sum + s.prices[state.type], 0);
  const sumTime = index => chosen.reduce((sum, s) => sum + s.time[index], 0);
  return {
    car: classes[state.type], chosen, price,
    time: chosen.length ? duration(sumTime(0), sumTime(1)) : '—'
  };
}

// Векторные силуэты кузовов. Отдельных файлов изображений для галереи не требуется.
function carArt(shape, id) {
  const profiles = [
    ['M15 68Q22 57 84 52L129 29Q142 22 188 23Q215 23 254 46L296 51Q306 52 306 69','M98 51L135 30Q156 24 179 27L178 48ZM185 27Q210 26 244 46L184 48Z',26,48],
    ['M14 68Q21 55 84 49L124 21Q137 14 239 17L271 22L298 46L306 69','M98 48L130 24Q142 20 175 21L174 46ZM182 21H228L233 44L181 46ZM235 21L266 26L285 41L241 44Z',20,45],
    ['M14 68L16 49L82 43L105 14Q118 10 273 11L292 16L297 43L309 48V69','M96 42L111 18H159V42ZM167 18H222V42H167ZM230 18H283L286 42H230Z',15,43],
    ['M14 68Q32 48 89 47L136 29Q165 18 201 29Q222 35 260 48L290 44L304 55L306 69','M103 47L140 32Q158 26 179 28L169 45ZM186 29Q202 32 235 44L176 45Z',26,46],
    ['M14 68Q19 54 88 49L126 27Q141 19 245 24L269 27L300 49L306 69','M102 49L132 30Q148 25 176 26V46ZM182 26H231L235 44L182 46ZM237 27L265 31L283 42L241 44Z',24,46],
    ['M14 68Q26 48 86 47L129 22Q146 12 211 17L274 31L302 51L306 69','M99 46L136 25Q153 19 178 20L175 43ZM185 20L222 23L248 41L182 43ZM234 25L270 33L282 39H257Z',19,43]
  ];
  const [roof, windows, top, belt] = profiles[shape] || profiles[0];
  const wheel = x => `<g transform="translate(${x} 79)">
    <circle r="23" fill="#0c0e11" stroke="#52565d"/>
    <circle r="16" stroke="#8f949b" fill="#181a1d" stroke-width="1.5"/>
    ${Array.from({length: 10}, (_,i) => `<path d="M1 0 5-14 3-14-1 0" fill="#777d82" transform="rotate(${i*36})"/>`).join('')}
    <circle r="4" fill="#191a1c" stroke="#888e92"/></g>`;
  return `<svg class="car-art" aria-hidden="true" viewBox="0 0 320 116" fill="none">
    <defs><linearGradient id="paint-${id}" x2="0" y2="1">
      <stop stop-color="#909399"/><stop offset=".18" stop-color="#34373b"/>
      <stop offset=".5" stop-color="#5a5e65"/><stop offset=".64" stop-color="#25282d"/>
      <stop offset="1" stop-color="#111317"/></linearGradient></defs>
    <ellipse cx="160" cy="99" rx="151" ry="5" fill="#060709" opacity=".8"/>
    <path d="${roof}L304 83L284 88H36L12 83Z" stroke="#858a92" stroke-width="1.3" fill="url(#paint-${id})"/>
    <path d="${windows}" fill="#101216" stroke="#888c91"/>
    <path d="M17 68L298 ${belt+6}M99 83H226M111 ${belt+3}L109 60L112 78M178 ${belt}L175 78M233 ${belt}L229 58" stroke="#92979c" opacity=".55"/>
    <path d="M144 ${belt+9}h13M204 ${belt+6}h12" stroke="#b6b9bc" stroke-width="2"/>
    <path d="M20 62L55 59L40 66L16 67Z" fill="#fff"/><path d="M274 ${belt+9}h28v6Z" fill="var(--accent)"/>
    <path d="M91 ${belt}l11 -7h10v6Z" fill="#777a7b"/>
    ${wheel(68)}${wheel(255)}
  </svg>`;
}

$('#service-grid').innerHTML = services.map((s, i) => `
  <article class="service">
    <div class="service-visual"><img width="1086" height="714" src="${servicePhotos[i]}.jpg" alt="${esc(s.title)}"></div>
    <div class="service-info">
      <small>УСЛУГИ　 /　 0${i+1} — 06</small><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p>
      <div class="service-line">
        <strong>от ${rubles(Math.min(...s.prices))}</strong>
        <span>${icon('clock')}${duration(...s.time)}</span>
        <button class="toggle" type="button" aria-pressed="false" data-service="${i}" aria-label="Добавить в расчёт — ${esc(s.title)}">${icon('plus')}</button>
      </div>
    </div>
  </article>`).join('');

$('#classes').innerHTML = classes.map((car, i) => `
  <label><input type="radio" name="class" value="${i}" ${i === 0 ? 'checked' : ''}>
  ${carArt(i,'type'+i)}<span>${car}</span></label>`).join('');
$('#checks').innerHTML = services.map((s, i) => `
  <label><input type="checkbox" value="${i}"><span class="box">${icon('tick')}</span>
    <span>${esc(s.title)}</span><strong></strong></label>`).join('');

function update() {
  const {car,chosen,price,time} = estimate();
  $$('#checks label').forEach((label,i) => {
    label.querySelector('input').checked = state.selected.has(i);
    label.querySelector('strong').textContent = rubles(services[i].prices[state.type]);
  });
  $$('.toggle').forEach((button,i) => {
    const on = state.selected.has(i);
    button.setAttribute('aria-pressed', String(on));
    button.setAttribute('aria-label', (on?'Убрать из расчёта':'Добавить в расчёт')+' — '+services[i].title);
    button.title = button.getAttribute('aria-label');
    button.innerHTML = icon(on?'tick':'plus') + (on?'В расчёте':'В расчёт');
  });
  $('#selection').hidden = !chosen.length;
  $('#selection-text').textContent = `Выбрано услуг: ${chosen.length} · ${car} · ${rubles(price)}`;
  $('#clear').hidden = !chosen.length;
  $('#use-total').disabled = !chosen.length;
  $('#summary-body').innerHTML = `<p class="car-name">${car}</p>
    <div class="bill">${chosen.length?chosen.map(s=>`<div><span>${esc(s.title)}</span><span>${rubles(s.prices[state.type])}</span></div>`).join(''):'Отметьте одну или несколько услуг для расчёта.'}</div>
    <div class="total"><span>Итого</span><strong>${rubles(price)}</strong></div>
    <div class="period">${icon('clock')}Примерный срок <b>${time}</b></div>`;
}
function toggle(i) {
  if (state.selected.has(i)) state.selected.delete(i);
  else state.selected.add(i);
  update();
}
$('#service-grid').addEventListener('click', event => {
  const button = event.target.closest('[data-service]');
  if (button) toggle(+button.dataset.service);
});
$('#classes').addEventListener('change', event => {
  state.type = +event.target.value;
  update();
});
$('#checks').addEventListener('change', event => toggle(+event.target.value));
$('#clear').onclick = () => { state.selected.clear(); update(); };
update();

const filters = ['Все', ...new Set(works.map(w => w.category))];
$('#filters').innerHTML = filters.map((name,i) => `<button type="button" aria-pressed="${i===0}">${esc(name)}</button>`).join('');
function renderWorks(category) {
  const items = category==='Все' ? works : works.filter(w=>w.category===category);
  $('#gallery').innerHTML = items.map((w,i) => `
    <article class="work">
      <div class="model"><img src="${['protection','ceramic','cleaning','dechrome','rim','seat'][works.indexOf(w)]}.jpg?v=4" alt="${esc(w.job)}"></div>
      <div class="work-info"><span>${esc(w.category)}</span><h3>${esc(w.car)}</h3><p>${esc(w.job)}</p></div>
    </article>`).join('');
  $$('#gallery .model').forEach((holder,i) => {
    if (!items[i].photo) return;
    const image = new Image();
    image.alt = items[i].car;
    image.onload = () => holder.replaceChildren(image);
    image.src = items[i].photo;
  });
}
$$('#filters button').forEach((button,i) => {
  button.onclick = () => {
    $$('#filters button').forEach(other=>other.setAttribute('aria-pressed',String(other===button)));
    renderWorks(filters[i]);
  };
});
renderWorks('Все');

const burger = $('#burger');
function menu(open) {
  burger.setAttribute('aria-expanded', String(open));
  burger.setAttribute('aria-label', open?'Закрыть меню':'Открыть меню');
  $('#menu').classList.toggle('open',open);document.body.classList.toggle('navigating',open);
}
burger.onclick = () => menu(burger.getAttribute('aria-expanded')!=='true');
document.addEventListener('click', e => {
  if (!burger.contains(e.target)) menu(false);
});
document.addEventListener('keydown', e => {
  if (e.key==='Escape' && burger.getAttribute('aria-expanded')==='true') {
    menu(false);
    burger.focus();
  }
});
window.matchMedia('(max-width: 970px)').addEventListener('change',()=>menu(false));
$('#address').textContent = studio.address;
$('#hours').textContent = studio.hours;
$('#year').textContent = new Date().getFullYear();
$$('[data-phone]').forEach(a => {
  a.href = 'tel:'+studio.phone.replace(/[^\d+]/g,'');
  a.append(studio.phone);
});

const form = $('#request');
const field = name => form.elements.namedItem(name);
const calcStart = 'Расчёт для авто: ';
const calcEnd = 'Срок работ: ';
function transfer() {
  const {car,chosen,price,time} = estimate();
  if (!chosen.length) return;
  const comment = field('comment');
  const old = comment.value;
  let notes = old;
  if (old.startsWith(calcStart) && old.includes('\n'+calcEnd)) {
    const end = old.indexOf('\n',old.indexOf('\n'+calcEnd)+1);
    notes = end===-1?'':old.slice(end).trimStart();
  }
  const lines = [
    calcStart + car,
    'Услуги: '+chosen.map(s=>s.title).join(', '),
    'Стоимость: '+rubles(price),
    calcEnd+time
  ];
  comment.value = lines.join('\n') + '\n\n' + notes;
  comment.rows = 7;
  comment.scrollTop = 0;
  openSheet('booking');
  field('name').focus({preventScroll:true});
}
$('#use-total').onclick = transfer;
function today() {
  const d = new Date();
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
}
field('date').min = today();
field('date').onfocus = () => {field('date').min = today();};

// Российский номер можно набрать с +7, с 8 или сразу с кода города/оператора.
const phone = field('phone');
const digitsOnly = text => text.replace(/\D/g, '');
function formatPhone(digits) {
  let result = '+7';
  if (digits.length) result += ' (' + digits.slice(0, 3);
  if (digits.length > 3) result += ') ' + digits.slice(3, 6);
  if (digits.length > 6) result += '-' + digits.slice(6, 8);
  if (digits.length > 8) result += '-' + digits.slice(8, 10);
  return result;
}

function maskPhone() {
  const raw = phone.value;
  const cursor = phone.selectionStart ?? raw.length;
  const digits = digitsOnly(raw);
  const prefix = /^[78]/.test(digits) ? 1 : 0;
  const local = digits.slice(prefix, prefix + 10);
  const formatted = digits ? formatPhone(local) : '';
  if (raw === formatted) return;

  // Считаем цифры слева, чтобы при правке в середине курсор не прыгал в конец.
  const count = digitsOnly(raw.slice(0, cursor)).length - prefix;
  let position = 2;
  for (let i = 0; i < count && position < formatted.length; position++) {
    if (/\d/.test(formatted[position])) i++;
  }
  phone.value = formatted;
  phone.setSelectionRange(position, position);
}

// Backspace и Delete пропускают разделители и удаляют соседнюю цифру.
phone.addEventListener('beforeinput', event => {
  const start = phone.selectionStart;
  const end = phone.selectionEnd;
  if (start !== end) return;
  if (event.inputType === 'deleteContentBackward') {
    let left = start;
    while (left > 2 && /\D/.test(phone.value[left - 1])) left--;
    if (left > 2) phone.setSelectionRange(left - 1, start);
    else if (phone.value === '+7') phone.select();
    else if (phone.value) event.preventDefault();
  } else if (event.inputType === 'deleteContentForward') {
    let right = Math.max(2, end);
    while (right < phone.value.length && /\D/.test(phone.value[right])) right++;
    phone.setSelectionRange(Math.max(2, start), right + 1);
  }
});
phone.addEventListener('paste', event => {
  const text = event.clipboardData?.getData('text') || '';
  // Вставка целого номера заменяет и уже набранный префикс.
  if (digitsOnly(text).length >= 10) phone.select();
});
phone.addEventListener('input', maskPhone);
phone.addEventListener('change', maskPhone);
maskPhone();

const rules = {
  name: value => /\p{L}/u.test(value) ? '' : 'Введите имя.',
  phone: value => /^\+7 \(\d{3}\) \d{3}-\d{2}-\d{2}$/.test(value) ? '' : 'Введите 10 цифр номера после +7.',
  date: value => !value?'Выберите дату.':value<today()?'Выберите сегодняшнюю или будущую дату.':''
};
function validate(key) {
  const input = field(key);
  const message = rules[key](input.value.trim());
  input.setAttribute('aria-invalid', String(Boolean(message)));
  const label = input.nextElementSibling;
  label.id = key+'-error';
  input.setAttribute('aria-describedby',label.id);
  label.textContent = message;
  return !message;
}
Object.keys(rules).forEach(key=>{
  field(key).addEventListener('input',()=>{
    if (field(key).getAttribute('aria-invalid')==='true') validate(key);
  });
});

form.addEventListener('submit',async e=>{
  e.preventDefault();
  if ($('#send').disabled) return;
  maskPhone();
  const errors = Object.keys(rules).filter(key=>!validate(key));
  if (errors.length) {field(errors[0]).focus(); return;}
  const data = Object.fromEntries(new FormData(form));
  for (const key of Object.keys(data)) data[key] = data[key].trim();
  $('#problem').hidden = true;
  $('#send').disabled = true;
  $('#send').textContent = 'Отправляем…';
  let timer;
  try {
    if (studio.endpoint) {
      const controller = new AbortController();
      timer = setTimeout(()=>controller.abort(),15000);
      const response = await fetch(studio.endpoint,{
        method:'POST', headers:{'Content-Type':'application/json'},
        body: JSON.stringify(data), signal:controller.signal
      });
      if (!response.ok) throw new Error('Request failed');
    } else {
      // Некоторые браузеры блокируют хранилище для локальных файлов.
      try {
        sessionStorage.setItem('garage14:last',JSON.stringify(data));
      } catch { /* Форма остаётся доступной без хранилища. */ }
    }
    $('#success').showModal();
    form.reset();
    field('comment').rows = 4;
    field('date').min = today();
  } catch {
    $('#problem').hidden = false;
    $('#problem').textContent = 'Не удалось отправить заявку. Попробуйте ещё раз или позвоните нам по номеру '+studio.phone+'.';
  } finally {
    clearTimeout(timer);
    $('#send').disabled = false;
    $('#send').textContent = 'Проверить заявку';
  }
});



// Native scroll is the timeline. Only visible scenes are painted.
function openSheet(id){
 const sheet=$('#sheet-'+id);
 const previous=$('.sheet[open]');
 if(previous && previous!==sheet)previous.close();
 if(!sheet.open)sheet.showModal();
 sheet.scrollTop=0;
}
for(const sheet of $$('.sheet')){
 sheet.querySelector('.dismiss').onclick=()=>sheet.close();
 sheet.addEventListener('click',event=>{
  if(event.target!==sheet)return;
  const r=sheet.getBoundingClientRect();
  if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)sheet.close();
 });
}
const reduced=matchMedia('(prefers-reduced-motion: reduce), (max-height:499px)');
function navigate(id){
 if($('#sheet-'+id)){openSheet(id);return}
 const target=id==='studio'&&reduced.matches?$('#process'):document.getElementById(id);
 if(target)target.scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'start'});
}
document.addEventListener('click',e=>{
 const link=e.target.closest('a[href^="#"]');
 if(!link||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
 e.preventDefault();
 const id=link.hash.slice(1);
 if(!$('#sheet-'+id)&&location.hash!==link.hash)history.pushState(null,'',link.hash);
 navigate(id);
});
if(location.hash && ['#booking','#works','#calculator-section'].includes(location.hash))openSheet(location.hash.slice(1));
const movie=$('.movie'),processScene=$('.chapter'),catalog=$('#services'),overhead=$('.passage');
const front=$('.opening'),introTitle=$('#headline'),footnote=$('.footnote'),vision=$('.vision'),slogan=$('.vision h2');
const pictures=$$('.frames img'),iris=$('.iris'),seam=$('.iris img');
const steps=$$('.stage'),panels=$$('.service'),progressBar=$('#progress');
const lines=$('.manifest h2'),wheel=$('.wheel img'),bird=overhead.querySelector('img'),birdTitle=overhead.querySelector('h2');
const endScenes=$$('.showcase,.tableau#contacts').map(el=>[el,el.querySelector('img'),el.querySelector('.closing')||el.querySelector('div')]);
const bound=v=>Math.min(1,Math.max(0,v));
const between=(a,b,t)=>bound((t-a)/(b-a));
const ease=t=>t*t*(3-2*t);
const fade=(a,b,t)=>ease(between(a,b,t));
const alpha=(el,v)=>el.style.opacity=String(bound(v));
const move=(el,x,y,k=1)=>{el.style.transform='translate3d('+x+'%,'+y+'%,0) scale('+k+')'};
const specs=[[-42,20,1.08],[35,-24,.72],[-30,-33,.93],[38,27,.89],[-6,25,.73],[22,-16,.86],[-26,-6,.62]];
const heroImg=front.querySelector('img');
function opener(t){
 const intro=fade(0,.35,t);
 front.inert=intro>.7;
 move(front,0,-intro*73);
 move(heroImg,0,5*intro);
 alpha(front,1-fade(.13,.35,t));
 alpha(footnote,1-fade(.02,.16,t));
 alpha(introTitle,1-fade(.09,.24,t));
 alpha(vision,fade(.15,.35,t));
 const join=fade(.27,.59,t),clear=fade(.57,.8,t);
 alpha(slogan,fade(.22,.37,t)*(1-fade(.62,.77,t)));
 slogan.style.transform='translateY('+((1-intro)*55-clear*28)+'%) scaleX(.81)';
 pictures.forEach((pic,i)=>{
  const [x,y,size]=specs[i],enter=fade(.115+i*.021,.34+i*.026,t);
  const a=1-.59*join+.11*clear;
  pic.style.transform='translate3d(-50%,-50%,0) translate3d('+x*a+'vw,'+(y*a+(1-enter)*52-5*join)+'vh,0) scale('+size*(.6+.4*enter)+')';
  alpha(pic,enter*(1-clear));
 });
 const grow=fade(.56,.94,t);
 iris.style.transform='scale('+(.018+.982*grow)+')';
 alpha(iris,fade(.56,.62,t));
 seam.style.transform='scale('+(1.03-.03*grow)+')';
}
function processAt(t){
 const n=t*2.85-.40;
 steps.forEach((el,i)=>{
  const d=n-i, visible=Math.abs(d)<.74;
  el.style.visibility=visible?'visible':'hidden';
  el.inert=Math.abs(d)>.5;
  if(!visible)return;
  const enter=i===0?1:fade(-.7,-.29,d),exit=i===2?0:fade(.29,.7,d);
  alpha(el,i===0?1:enter);
  el.style.setProperty('--zoom',1);
  const pose=1-enter-exit;
  move(el.querySelector('.still'),0,pose*17,1-.08*Math.abs(pose));
  const copy=el.querySelector('.copy');
  move(copy,0,pose*19);
  alpha(copy,(i===0?1:fade(-.52,-.22,d))*(i===2?1:1-fade(.23,.52,d)));
 });
}
let currentPanel=-1;
function catalogAt(t){
 const offset=t*5.65-.325;
 const active=Math.min(5,Math.max(0,Math.round(offset)));
 if(active===currentPanel)return;
 const previous=currentPanel;
 currentPanel=active;
 prev.disabled=active===0;
 next.disabled=active===panels.length-1;
 panels.forEach((el,i)=>{
  el.style.visibility=i===active?'visible':'hidden';
  el.inert=i!==active;
  for(const node of el.querySelectorAll('.service-visual,.service-info')){
   node.getAnimations().forEach(animation=>animation.cancel());
  }
 });
 if(previous<0)return;
 // Finish a wipe even if the user stops between two scroll positions.
 const dir=active>previous?1:-1;
 const timing={duration:playing?300:420,easing:'cubic-bezier(.22,.74,.18,1)'};
 const coverAt=i=>panels[i].querySelector('.service-visual');
 coverAt(previous).animate([{visibility:'visible',zIndex:0},{visibility:'visible',zIndex:0}],timing);
 coverAt(active).animate([
  {clipPath:dir>0?'inset(100% 0 0)':'inset(0 0 100%)',zIndex:1},
  {clipPath:'inset(0)',zIndex:1}
 ],timing);
 panels[active].querySelector('.service-info').animate([
  {opacity:.25,translate:'0 '+dir*18+'px'},{opacity:1,translate:'0 0'}
 ],timing);
}
const prev=$('#prev-service'),next=$('#next-service');
function seekService(direction){
 const n=currentPanel+direction;
 if(n<0||n>=panels.length)return;
 const target=catalog.offsetTop+(catalog.offsetHeight-catalog.querySelector('.pin').offsetHeight)*((n+.325)/5.65);
 window.scrollTo({top:target,behavior:'smooth'});
}
prev.onclick=()=>seekService(-1);
next.onclick=()=>seekService(1);
let swipe;
catalog.addEventListener('touchstart',e=>{swipe=e.touches[0]},{passive:true});
catalog.addEventListener('touchend',e=>{
 if(!swipe||reduced.matches)return;
 const x=e.changedTouches[0].clientX-swipe.clientX,y=e.changedTouches[0].clientY-swipe.clientY;
 swipe=null;
 if(Math.abs(x)>62&&Math.abs(x)>Math.abs(y)*1.6)seekService(-Math.sign(x));
},{passive:true});
function overheadAt(t){
 const fly=fade(.02,.87,t);
 move(bird,0,(.5-fly)*5,.96+.04*fly);
 alpha(bird,Math.min(fade(.03,.38,t),1-fade(.58,.98,t)));
 alpha(birdTitle,1-.98*fade(.01,.3,t)+.98*fade(.65,.97,t));
}
const chapters=[[movie,opener],[processScene,processAt],[catalog,catalogAt],[overhead,overheadAt]];
const tour=$('#tour');
let playing=false;
let regions=[],height=0,limit=1,now=0,frame=0,last=0;
function layout(){
 height=innerHeight;limit=Math.max(1,document.documentElement.scrollHeight-height);
 regions=chapters.map(([el,render])=>({render,start:el.offsetTop,travel:Math.max(1,el.offsetHeight-el.querySelector('.pin').offsetHeight)}));
 for(const [el] of endScenes)el._top=el.offsetTop;
 lines._top=$('.manifest').offsetTop;
 now=scrollY;redraw();
}
function render(y){
 tour.hidden=!playing && y>height*.26;
 progressBar.style.transform='scaleX('+bound(y/limit)+')';
 if(reduced.matches)return;
 for(const scene of regions){
  const t=bound((y-scene.start)/scene.travel);
  if(t!==scene.last){scene.render(t);scene.last=t}
 }
 const m=between(lines._top-height,lines._top+height,y);
 if(m>0&&m<1){
  move(wheel,0,(.5-m)*6);
  lines.style.backgroundPosition=(100-100*fade(.1,.6,m))+'% 0';
 }
 for(const [el,img,title] of endScenes){
  const p=between(el._top-height,el._top+height,y);
  if(p===0||p===1)continue;
  move(img,0,(p-.5)*8);
  alpha(title,fade(.06,.43,p));
  title.style.translate='0 '+((1-fade(.03,.55,p))*34)+'%';
 }
}
function tick(clock){
 const goal=scrollY,dt=Math.min(45,clock-last||16);
 last=clock;frame=0;
 now+= (goal-now)*(1-Math.exp(-dt/69));
 if(Math.abs(goal-now)<.25||Math.abs(goal-now)>height*.85)now=goal;
 render(now);
 if(now!==goal)redraw();
}
function redraw(){if(!playing&&!frame)frame=requestAnimationFrame(tick)}
addEventListener('scroll',redraw,{passive:true});
addEventListener('resize',layout);
addEventListener('pageshow',layout);
new ResizeObserver(layout).observe(document.querySelector('main'));
reduced.addEventListener('change',()=>{
 currentPanel=-1;
 for(const el of $$('main [style],footer [style]'))el.removeAttribute('style');
 for(const el of [front,...steps,...panels])el.inert=false;
 layout();
});
layout();render(scrollY);

// Optional guided run. The same timeline stays under manual control on any input.
let tourFrame;
function stopTour(){
 if(!playing)return;
 playing=false;
 cancelAnimationFrame(tourFrame);
 tour.classList.remove('running');
 tour.querySelector('span').textContent='Смотреть';
 tour.setAttribute('aria-label','Смотреть за 19 секунд');
 now=scrollY;render(now);
}
tour.onclick=()=>{
 if(playing){stopTour();return}
 if(reduced.matches)return;
 const [a,b,c,d]=regions;
 const cues=[[0,0],[.55,0],[2.12,a.travel*.46],[3.62,a.travel],[4.42,b.start],[6.38,b.start+b.travel],
  [7.28,lines._top],[8.2,c.start],[11.28,c.start+c.travel],[12,d.start],[13.28,d.start+d.travel],
  [14.44,endScenes[0][0]._top],[15.88,endScenes[1][0]._top],[17.6,limit],[19,limit]];
 playing=true;
 cancelAnimationFrame(frame);frame=0;
 tour.classList.add('running');
 tour.querySelector('span').textContent='Стоп';
 tour.setAttribute('aria-label','Остановить показ');
 const start=performance.now();
 function advance(clock){
  const sec=Math.max(0,(clock-start)/1000);
  const idx=cues.findIndex(([s])=>s>sec);
  if(idx<1){stopTour();return}
  const [s,y]=cues[idx-1],[end,to]=cues[idx];
  const u=(sec-s)/(end-s);
  const weight=(idx>=11||idx===2) ? .86 : .22;
  now=y+(to-y)*(u+(ease(u)-u)*weight);
  window.scrollTo({top:now,behavior:'instant'});
  render(now);
  tourFrame=requestAnimationFrame(advance);
 }
 tourFrame=requestAnimationFrame(advance);
};
for(const name of ['wheel','touchmove','pagehide'])addEventListener(name,stopTour,{passive:true});
let tourWidth=innerWidth;
addEventListener('resize',()=>{if(innerWidth!==tourWidth)stopTour();tourWidth=innerWidth});
document.addEventListener('visibilitychange',stopTour);
document.addEventListener('pointerdown',e=>{if(!tour.contains(e.target))stopTour()});
document.addEventListener('keydown',e=>{if(!tour.contains(e.target)||!['Enter',' '].includes(e.key))stopTour()});
reduced.addEventListener('change',stopTour);
