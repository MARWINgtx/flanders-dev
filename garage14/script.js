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
    <div class="detail-image image-${i}" aria-hidden="true"></div>
    <div class="service-info">
      <h3>${esc(s.title)}</h3><p>${esc(s.text)}</p>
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
      <div class="model detail-image image-${[2,1,3,5,0,3][works.indexOf(w)]}"></div>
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
  $('#menu').classList.toggle('open',open);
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
  $('#booking').scrollIntoView({block:'start'});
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
    $('#send').textContent = 'Отправить заявку';
  }
});


const slides = Array.from($$('.service'));
let activeService = 0;
function selectService(index) {
 activeService=(index+slides.length)%slides.length;
 slides.forEach((s,i)=>s.hidden=activeService!==i);
 $('#page').textContent=String(activeService+1).padStart(2,'0')+' / 06';
}
selectService(0);
$('#prev-service').onclick=()=>selectService(activeService-1);
$('#next-service').onclick=()=>selectService(activeService+1);
const panel=$('#service-grid');
let startPoint;
panel.addEventListener('touchstart',e=>startPoint=e.touches[0],{passive:true});
panel.addEventListener('touchend',e=>{
 if(!startPoint)return;
 const x=e.changedTouches[0].clientX-startPoint.clientX;
 const y=e.changedTouches[0].clientY-startPoint.clientY;
 if(Math.abs(x)>55&&Math.abs(x)>Math.abs(y)*1.5)selectService(activeService-Math.sign(x));
 startPoint=null;
},{passive:true});
const seq=$('.sequence'), still=matchMedia('(prefers-reduced-motion: reduce)');
let pending=false;
function paint(){
 pending=false;
 const rect=seq.getBoundingClientRect();
 const progress=Math.max(0,Math.min(1,-rect.top/Math.max(1,rect.height-innerHeight)));
 $('.header').classList.toggle('dark',scrollY>45);
 if(still.matches)return;
 seq.style.setProperty('--p',progress);
 if(scrollY<=innerHeight*1.25) $('.cars').style.transform='scale('+(1+.09*scrollY/innerHeight)+')';
}
function scheduleFrame(){if(!pending){pending=true;requestAnimationFrame(paint)}}
addEventListener('scroll',scheduleFrame,{passive:true});
addEventListener('resize',scheduleFrame);
still.addEventListener('change',scheduleFrame);
paint();
const enters=new IntersectionObserver(entries=>{
 for(const item of entries)if(item.isIntersecting){
  item.target.classList.add('in');enters.unobserve(item.target);
 }
},{threshold:.12});
for(const el of $$('.intro h2,.wheel,.section h2,.steps li')){el.classList.add('reveal');enters.observe(el)}