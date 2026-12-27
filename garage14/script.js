(() => {
  'use strict';

  // Настройки студии. Укажите адрес обработчика POST JSON, если нужен реальный бэкенд.
  const studio = {
    phone: '+7 (495) 014-14-14',
    address: 'Москва, ул. Гаражная, 14',
    hours: 'Ежедневно с 10:00 до 20:00',
    endpoint: ''
  };

  const classes = ['Седан', 'Кроссовер', 'Внедорожник'];
  const servicePhotos = ['polishing', 'ceramic', 'protection', 'cleaning', 'soundproofing', 'dechrome'];

  const services = [
    {
      title: 'Полировка кузова',
      prices: [12000, 15000, 18000],
      time: [6, 10],
      text: 'Убираем мелкие царапины, паутинку и следы моек, возвращаем зеркальную глубину цвета и блеск лака.'
    },
    {
      title: 'Керамическое покрытие',
      prices: [18000, 22000, 26000],
      time: [10, 20],
      text: 'Наносим многослойный защитный состав с выраженным гидрофобным эффектом — вода и грязь меньше задерживаются на кузове.'
    },
    {
      title: 'Оклейка в плёнку',
      prices: [35000, 42000, 50000],
      time: [10, 20],
      text: 'Закрываем зоны риска или весь кузов прозрачным полиуретаном с самовосстановлением от сколов и пескоструя.'
    },
    {
      title: 'Химчистка салона',
      prices: [9000, 11500, 14000],
      time: [6, 10],
      text: 'Деликатно очищаем кожу, алькантару, ковролин и пластик безопасными составами. Консервируем кожу и просушиваем салон.'
    },
    {
      title: 'Шумоизоляция',
      prices: [40000, 48000, 56000],
      time: [20, 30],
      text: 'Снижаем гул от дороги и вибрации за счёт многослойной вибро- и звукоизоляции дверей, арок, пола и багажника.'
    },
    {
      title: 'Антихром',
      prices: [7000, 9000, 11000],
      time: [3, 5],
      text: 'Аккуратно оклеиваем хромированные молдинги, решётки и окантовки в чёрный глянец или сатин без повреждения деталей.'
    }
  ];

  const works = [
    { car: 'BMW M4', category: 'Плёнка', job: 'Оклейка передней части кузова в полиуретан', photo: 'protection.jpg' },
    { car: 'Porsche 911', category: 'Керамика', job: 'Восстановительная полировка и 2 слоя керамики', photo: 'ceramic.jpg' },
    { car: 'Audi RS', category: 'Химчистка', job: 'Деликатная химчистка кожи и алькантары', photo: 'cleaning.jpg' },
    { car: 'Mercedes-Benz S-Class', category: 'Антихром', job: 'Полный антихром оконных молдингов в чёрный глянец', photo: 'dechrome.jpg' },
    { car: 'Porsche 911 GT3', category: 'Керамика', job: 'Керамическая защита кузова и кованых дисков', photo: 'rim.jpg' },
    { car: 'Porsche 911 Carrera', category: 'Химчистка', job: 'Уход и консервация спортивного салона', photo: 'seat.jpg' }
  ];

  const $ = sel => document.querySelector(sel);
  const $$ = sel => [...document.querySelectorAll(sel)];
  const rubles = n => new Intl.NumberFormat('ru-RU').format(n) + '\u00a0₽';
  const esc = v => String(v)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
  const icon = id => `<svg class="icon" aria-hidden="true"><use href="#${id}"/></svg>`;

  const state = { type: 0, selected: new Set() };
  const dayHours = 10;

  function duration(low, high) {
    const hours = high <= dayHours && low < dayHours;
    const from = hours ? low : Math.ceil(low / dayHours);
    const to = hours ? high : Math.ceil(high / dayHours);
    const range = from === to ? String(to) : `${from}–${to}`;
    const word = (to % 100 >= 11 && to % 100 <= 14) ? 'дней'
      : to % 10 === 1 ? 'день'
      : [2, 3, 4].includes(to % 10) ? 'дня' : 'дней';
    return `${range}\u00a0${hours ? 'ч' : word}`;
  }

  function estimate() {
    const chosen = services.filter((_, i) => state.selected.has(i));
    const price = chosen.reduce((sum, s) => sum + s.prices[state.type], 0);
    const sumTime = idx => chosen.reduce((sum, s) => sum + s.time[idx], 0);
    return {
      car: classes[state.type],
      chosen,
      price,
      time: chosen.length ? duration(sumTime(0), sumTime(1)) : '—'
    };
  }

  function carArt(shape, id) {
    const profiles = [
      ['M15 68Q22 57 84 52L129 29Q142 22 188 23Q215 23 254 46L296 51Q306 52 306 69', 'M98 51L135 30Q156 24 179 27L178 48ZM185 27Q210 26 244 46L184 48Z', 48],
      ['M14 68Q21 55 84 49L124 21Q137 14 239 17L271 22L298 46L306 69', 'M98 48L130 24Q142 20 175 21L174 46ZM182 21H228L233 44L181 46ZM235 21L266 26L285 41L241 44Z', 45],
      ['M14 68L16 49L82 43L105 14Q118 10 273 11L292 16L297 43L309 48V69', 'M96 42L111 18H159V42ZM167 18H222V42H167ZM230 18H283L286 42H230Z', 43]
    ];
    const [roof, windows, belt] = profiles[shape] || profiles[0];
    const wheel = x => `<g transform="translate(${x} 79)">
      <circle r="23" fill="#0c0c0f" stroke="#5c5957"/>
      <circle r="15" stroke="#8f8b88" fill="#17171c" stroke-width="1.4"/>
      <circle r="4" fill="#c8293b"/></g>`;
    return `<svg class="car-art" aria-hidden="true" viewBox="0 0 320 116" fill="none">
      <defs><linearGradient id="paint-${id}" x2="0" y2="1">
        <stop stop-color="#8b8886"/><stop offset=".22" stop-color="#353439"/>
        <stop offset=".55" stop-color="#535258"/><stop offset="1" stop-color="#141418"/></linearGradient></defs>
      <ellipse cx="160" cy="100" rx="146" ry="4.5" fill="#000" opacity=".7"/>
      <path d="${roof}L304 83L284 88H36L12 83Z" stroke="#999592" stroke-width="1.2" fill="url(#paint-${id})"/>
      <path d="${windows}" fill="#0d0d11" stroke="#888481"/>
      <path d="M17 68L298 ${belt + 6}" stroke="#9b9794" opacity=".45"/>
      <path d="M20 62L55 59L40 66L16 67Z" fill="#f4f0e8"/>
      <path d="M276 ${belt + 9}h26v5Z" fill="#c8293b"/>
      ${wheel(68)}${wheel(255)}
    </svg>`;
  }

  // Рендер карточек услуг и навигационных точек
  $('#service-grid').innerHTML = services.map((s, i) => `
    <article class="service">
      <div class="service-visual">
        <img width="1248" height="832" decoding="async" src="${innerWidth<=900 ? "../lite/"+servicePhotos[i]+".webp" : servicePhotos[i]+".jpg"}" alt="${esc(s.title)}" loading="${i === 0 ? 'eager' : 'lazy'}">
      </div>
      <div class="service-info">
        <small>Услуга · 0${i + 1} / 0${services.length}</small>
        <h3>${esc(s.title)}</h3>
        <p>${esc(s.text)}</p>
        <div class="service-line">
          <strong>от ${rubles(Math.min(...s.prices))}</strong>
          <span>${icon('clock')}${duration(...s.time)}</span>
          <button class="toggle" type="button" aria-pressed="false" data-service="${i}" aria-label="Добавить в расчёт — ${esc(s.title)}">${icon('plus')}В расчёт</button>
        </div>
      </div>
    </article>`).join('');

  $('#service-dots').innerHTML = services.map((s, i) => `
    <button type="button" role="tab" aria-selected="${i === 0}" data-dot="${i}" title="${esc(s.title)}">0${i + 1}</button>
  `).join('');

  $('#classes').innerHTML = classes.map((car, i) => `
    <label>
      <input type="radio" name="class" value="${i}" ${i === 0 ? 'checked' : ''}>
      ${carArt(i, 'type' + i)}
      <span>${car}</span>
    </label>`).join('');

  $('#checks').innerHTML = services.map((s, i) => `
    <label>
      <input type="checkbox" value="${i}">
      <span class="box">${icon('tick')}</span>
      <span>${esc(s.title)}</span>
      <strong></strong>
    </label>`).join('');

  function update() {
    const { car, chosen, price, time } = estimate();
    $$('#checks label').forEach((label, i) => {
      label.querySelector('input').checked = state.selected.has(i);
      label.querySelector('strong').textContent = rubles(services[i].prices[state.type]);
    });
    $$('.toggle').forEach((button, i) => {
      const on = state.selected.has(i);
      button.setAttribute('aria-pressed', String(on));
      const lbl = (on ? 'Убрать из расчёта' : 'Добавить в расчёт') + ' — ' + services[i].title;
      button.setAttribute('aria-label', lbl);
      button.title = lbl;
      button.innerHTML = icon(on ? 'tick' : 'plus') + (on ? 'В расчёте' : 'В расчёт');
    });
    $('#selection').hidden = !chosen.length;
    $('#selection-text').textContent = `В расчёте: ${chosen.length} · ${car} · ${rubles(price)} →`;
    $('#clear').hidden = !chosen.length;
    $('#use-total').disabled = !chosen.length;
    $('#summary-body').innerHTML = `
      <p class="car-name">${car}</p>
      <div class="bill">${chosen.length
        ? chosen.map(s => `<div><span>${esc(s.title)}</span><span>${rubles(s.prices[state.type])}</span></div>`).join('')
        : 'Отметьте одну или несколько услуг для предварительного расчёта.'}</div>
      <div class="total"><span>Итого</span><strong>${rubles(price)}</strong></div>
      <div class="period">${icon('clock')}Примерный срок <b>${time}</b></div>`;
  }

  function toggleService(i) {
    if (state.selected.has(i)) state.selected.delete(i);
    else state.selected.add(i);
    update();
  }

  $('#service-grid').addEventListener('click', e => {
    const btn = e.target.closest('[data-service]');
    if (btn) toggleService(+btn.dataset.service);
  });
  $('#classes').addEventListener('change', e => {
    state.type = +e.target.value;
    update();
  });
  $('#checks').addEventListener('change', e => toggleService(+e.target.value));
  $('#clear').onclick = () => { state.selected.clear(); update(); };
  update();

  // Галерея работ с фильтрацией
  const filters = ['Все', ...new Set(works.map(w => w.category))];
  $('#filters').innerHTML = filters.map((name, i) =>
    `<button type="button" aria-pressed="${i === 0}">${esc(name)}</button>`
  ).join('');

  function renderWorks(category) {
    const items = category === 'Все' ? works : works.filter(w => w.category === category);
    $('#gallery').innerHTML = items.map(w => `
      <article class="work">
        <div class="model"><img decoding="async" src="${innerWidth<=900 ? "../lite/"+esc(w.photo).replace(".jpg",".webp") : esc(w.photo)}" alt="${esc(w.car + ' — ' + w.job)}" loading="lazy"></div>
        <div class="work-info">
          <span>${esc(w.category)}</span>
          <h3>${esc(w.car)}</h3>
          <p>${esc(w.job)}</p>
        </div>
      </article>`).join('');
  }

  $$('#filters button').forEach((btn, i) => {
    btn.onclick = () => {
      $$('#filters button').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
      renderWorks(filters[i]);
    };
  });
  renderWorks('Все');

  // Заполнение контактов
  $$('[data-address]').forEach(el => { el.textContent = studio.address; });
  $$('[data-hours]').forEach(el => { el.textContent = studio.hours; });
  $('#year').textContent = new Date().getFullYear();
  $$('[data-phone]').forEach(a => {
    a.href = 'tel:' + studio.phone.replace(/[^\d+]/g, '');
    a.textContent = studio.phone;
  });

  // Меню
  const burger = $('#burger');
  const menuEl = $('#menu');
  function setMenu(open) {
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    menuEl.classList.toggle('open', open);
    document.body.classList.toggle('navigating', open);
  }
  burger.onclick = () => setMenu(burger.getAttribute('aria-expanded') !== 'true');
  menuEl.addEventListener('click', e => {
    if (e.target.closest('a')) setMenu(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      burger.focus();
    }
  });

  // Форма записи и перенос расчёта
  const form = $('#request');
  const field = name => form.elements.namedItem(name);
  const calcStart = 'Расчёт для авто: ';
  const calcEnd = 'Срок работ: ';

  function transfer() {
    const { car, chosen, price, time } = estimate();
    if (!chosen.length) return;
    const comment = field('comment');
    const old = comment.value;
    let notes = old;
    if (old.startsWith(calcStart) && old.includes('\n' + calcEnd)) {
      const end = old.indexOf('\n', old.indexOf('\n' + calcEnd) + 1);
      notes = end === -1 ? '' : old.slice(end).trimStart();
    }
    const lines = [
      calcStart + car,
      'Услуги: ' + chosen.map(s => s.title).join(', '),
      'Стоимость: ' + rubles(price),
      calcEnd + time
    ];
    comment.value = lines.join('\n') + (notes ? '\n\n' + notes : '');
    comment.rows = 6;
    openSheet('booking');
    field('name').focus({ preventScroll: true });
  }
  $('#use-total').onclick = transfer;

  function today() {
    const d = new Date();
    return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
  }
  field('date').min = today();
  field('date').onfocus = () => { field('date').min = today(); };

  // Маска российского телефона
  const phone = field('phone');
  const digitsOnly = t => t.replace(/\D/g, '');
  function formatPhone(digits) {
    let res = '+7';
    if (digits.length) res += ' (' + digits.slice(0, 3);
    if (digits.length > 3) res += ') ' + digits.slice(3, 6);
    if (digits.length > 6) res += '-' + digits.slice(6, 8);
    if (digits.length > 8) res += '-' + digits.slice(8, 10);
    return res;
  }
  function maskPhone() {
    const raw = phone.value;
    const cursor = phone.selectionStart ?? raw.length;
    const digits = digitsOnly(raw);
    const prefix = /^[78]/.test(digits) ? 1 : 0;
    const local = digits.slice(prefix, prefix + 10);
    const formatted = digits ? formatPhone(local) : '';
    if (raw === formatted) return;
    const count = digitsOnly(raw.slice(0, cursor)).length - prefix;
    let pos = 2;
    for (let i = 0; i < count && pos < formatted.length; pos++) {
      if (/\d/.test(formatted[pos])) i++;
    }
    phone.value = formatted;
    phone.setSelectionRange(pos, pos);
  }
  phone.addEventListener('beforeinput', e => {
    const start = phone.selectionStart;
    const end = phone.selectionEnd;
    if (start !== end) return;
    if (e.inputType === 'deleteContentBackward') {
      let left = start;
      while (left > 2 && /\D/.test(phone.value[left - 1])) left--;
      if (left > 2) phone.setSelectionRange(left - 1, start);
      else if (phone.value === '+7') phone.select();
      else if (phone.value) e.preventDefault();
    } else if (e.inputType === 'deleteContentForward') {
      let right = Math.max(2, end);
      while (right < phone.value.length && /\D/.test(phone.value[right])) right++;
      phone.setSelectionRange(Math.max(2, start), right + 1);
    }
  });
  phone.addEventListener('paste', e => {
    const txt = e.clipboardData?.getData('text') || '';
    if (digitsOnly(txt).length >= 10) phone.select();
  });
  phone.addEventListener('input', maskPhone);
  phone.addEventListener('change', maskPhone);

  const rules = {
    name: v => /\p{L}/u.test(v) ? '' : 'Введите имя.',
    phone: v => /^\+7 \(\d{3}\) \d{3}-\d{2}-\d{2}$/.test(v) ? '' : 'Введите 10 цифр номера после +7.',
    date: v => !v ? 'Выберите дату.' : v < today() ? 'Выберите сегодняшнюю или будущую дату.' : ''
  };
  function validate(key) {
    const input = field(key);
    const msg = rules[key](input.value.trim());
    input.setAttribute('aria-invalid', String(Boolean(msg)));
    const err = input.nextElementSibling;
    err.id = key + '-error';
    input.setAttribute('aria-describedby', err.id);
    err.textContent = msg;
    return !msg;
  }
  Object.keys(rules).forEach(key => {
    field(key).addEventListener('input', () => {
      if (field(key).getAttribute('aria-invalid') === 'true') validate(key);
    });
  });

  form.addEventListener('submit', async e => {
    e.preventDefault();
    if ($('#send').disabled) return;
    maskPhone();
    const errors = Object.keys(rules).filter(k => !validate(k));
    if (errors.length) { field(errors[0]).focus(); return; }
    const data = Object.fromEntries(new FormData(form));
    Object.keys(data).forEach(k => { data[k] = data[k].trim(); });
    $('#problem').hidden = true;
    $('#send').disabled = true;
    $('#send').textContent = 'Отправляем…';
    let timer;
    try {
      if (studio.endpoint) {
        const controller = new AbortController();
        timer = setTimeout(() => controller.abort(), 15000);
        const res = await fetch(studio.endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
          signal: controller.signal
        });
        if (!res.ok) throw new Error('Request failed');
      } else {
        try { sessionStorage.setItem('garage14:last', JSON.stringify(data)); } catch {}
      }
      $('#success').showModal();
      form.reset();
      field('comment').rows = 4;
      field('date').min = today();
    } catch {
      $('#problem').hidden = false;
      $('#problem').textContent = 'Не удалось отправить заявку. Позвоните нам: ' + studio.phone;
    } finally {
      clearTimeout(timer);
      $('#send').disabled = false;
      $('#send').textContent = 'Отправить заявку';
    }
  });

  // Модальные окна
  function openSheet(id) {
    const sheet = $('#sheet-' + id);
    if (!sheet) return;
    const prevSheet = $('.sheet[open]');
    if (prevSheet && prevSheet !== sheet) prevSheet.close();
    if (!sheet.open) sheet.showModal();
    sheet.scrollTop = 0;
  }
  for (const sheet of $$('.sheet')) {
    sheet.querySelector('.dismiss').onclick = () => sheet.close();
    sheet.addEventListener('click', e => {
      if (e.target !== sheet) return;
      const r = sheet.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) {
        sheet.close();
      }
    });
  }

  const reduced = matchMedia('(prefers-reduced-motion: reduce), (max-height: 499px)');
  function navigate(id) {
    if ($('#sheet-' + id)) { openSheet(id); return; }
    const target = id === 'studio' && reduced.matches ? $('#process') : document.getElementById(id);
    if (target) target.scrollIntoView({ behavior: reduced.matches ? 'instant' : 'smooth', block: 'start' });
  }
  document.addEventListener('click', e => {
    const link = e.target.closest('a[href^="#"]');
    if (!link || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    const id = link.hash.slice(1);
    if (!$('#sheet-' + id) && location.hash !== link.hash) history.pushState(null, '', link.hash);
    navigate(id);
  });
  if (location.hash && ['#booking', '#works', '#calculator-section'].includes(location.hash)) {
    openSheet(location.hash.slice(1));
  }

  // =========================================================================
  // Скролл-хореография и анимации
  // =========================================================================
  const header = $('#site-header');
  const movie = $('.movie'), processScene = $('.chapter'), catalog = $('#services'), overhead = $('.passage');
  const front = $('.opening'), heroOverlay = $('.hero-overlay'), heroBottom = $('.hero-bottom');
  const vision = $('.vision'), slogan = $('.vision h2');
  const pictures = $$('.frames img'), iris = $('.iris'), seam = $('.iris img');
  const steps = $$('.stage'), panels = $$('.service'), dots = $$('#service-dots button');
  const progressBar = $('#progress');
  const manifestH2 = $('.manifest h2'), wheel = $('.wheel img');
  const bird = overhead.querySelector('img'), birdTitle = overhead.querySelector('h2');
  const endScenes = $$('.showcase, footer#contacts').map(el => [
    el,
    el.querySelector('img'),
    el.querySelector('.closing') || el.querySelector('.showcase-body')
  ]);

  const bound = v => Math.min(1, Math.max(0, v));
  const between = (a, b, t) => bound((t - a) / (b - a));
  const ease = t => t * t * (3 - 2 * t);
  const fade = (a, b, t) => ease(between(a, b, t));
  const alpha = (el, v) => { el.style.opacity = String(bound(v)); };
  const move = (el, x, y, k = 1) => { el.style.transform = `translate3d(${x}%, ${y}%, 0) scale(${k})`; };

  // Коллаж сбалансирован вокруг заголовка, не закрывая центр
  const specs = [
    [-38, -24, 0.94],
    [36, -26, 0.82],
    [-40, 22, 0.88],
    [38, 24, 0.92],
    [-16, -34, 0.70],
    [18, 32, 0.74],
    [42, -2, 0.76]
  ];
  const heroImg = front.querySelector('img');

  function opener(t) {
    const intro = fade(0, 0.34, t);
    front.inert = intro > 0.65;
    move(front, 0, -intro * 18, 1);
    move(heroImg, 0, intro * 6, 1 + intro * 0.05);
    alpha(front, 1 - fade(0.14, 0.36, t));
    alpha(heroBottom, 1 - fade(0.02, 0.16, t));
    alpha(heroOverlay, 1 - fade(0.08, 0.25, t));

    alpha(vision, fade(0.16, 0.36, t));
    const join = fade(0.28, 0.60, t);
    const clear = fade(0.58, 0.78, t);
    alpha(slogan, fade(0.22, 0.38, t) * (1 - fade(0.60, 0.75, t)));
    slogan.style.transform = `translate3d(0, ${(1 - intro) * 32 - clear * 18}%, 0)`;

    pictures.forEach((pic, i) => {
      const [x, y, size] = specs[i];
      const enter = fade(0.12 + i * 0.02, 0.34 + i * 0.024, t);
      const spread = 1 - 0.36 * join + 0.14 * clear;
      pic.style.transform = `translate3d(-50%, -50%, 0) translate3d(${x * spread}vw, ${y * spread + (1 - enter) * 36 - 4 * join}vh, 0) scale(${size * (0.72 + 0.28 * enter)})`;
      alpha(pic, enter * (1 - clear));
    });

    // Плавное кинематографическое раскрытие ириса через clip-path (без пикселизации scale)
    const grow = fade(0.56, 0.94, t);
    const inset = (1 - grow) * 49;
    const rad = Math.round((1 - grow) * 28);
    iris.style.clipPath = `inset(${inset.toFixed(2)}% round ${rad}px)`;
    alpha(iris, fade(0.55, 0.63, t));
    seam.style.transform = `scale(${(1.12 - 0.12 * grow).toFixed(4)})`;
  }

  function processAt(t) {
    const n = t * 2.7 - 0.35;
    steps.forEach((el, i) => {
      const d = n - i;
      const visible = Math.abs(d) < 0.78;
      el.style.visibility = visible ? 'visible' : 'hidden';
      el.inert = Math.abs(d) > 0.5;
      if (!visible) return;
      const enter = i === 0 ? 1 : fade(-0.72, -0.25, d);
      const exit = i === 2 ? 0 : fade(0.25, 0.72, d);
      alpha(el, i === 0 ? 1 : enter);
      // Живой Ken Burns zoom на фото этапа
      const zoom = 1.0 + 0.08 * bound((d + 0.6) / 1.2);
      el.style.setProperty('--zoom', zoom.toFixed(4));
      const pose = 1 - enter - exit;
      move(el.querySelector('.still'), 0, pose * 9, 1 - 0.04 * Math.abs(pose));
      const copy = el.querySelector('.copy');
      move(copy, 0, pose * 12);
      alpha(copy, (i === 0 ? 1 : fade(-0.55, -0.20, d)) * (i === 2 ? 1 : 1 - fade(0.20, 0.55, d)));
    });
  }

  let currentPanel = -1;
  const prevBtn = $('#prev-service');
  const nextBtn = $('#next-service');

  function catalogAt(t) {
    const offset = t * (services.length - 0.35) - 0.325;
    const active = Math.min(services.length - 1, Math.max(0, Math.round(offset)));
    if (active === currentPanel) return;
    const previous = currentPanel;
    currentPanel = active;

    prevBtn.disabled = active === 0;
    nextBtn.disabled = active === panels.length - 1;
    dots.forEach((dot, i) => dot.setAttribute('aria-selected', String(i === active)));

    panels.forEach((el, i) => {
      el.style.visibility = i === active ? 'visible' : 'hidden';
      el.inert = i !== active;
      for (const node of el.querySelectorAll('.service-visual, .service-info')) {
        node.getAnimations().forEach(a => a.cancel());
      }
    });

    if (previous < 0) return;
    const dir = active > previous ? 1 : -1;
    const timing = { duration: playing ? 300 : 460, easing: 'cubic-bezier(0.22, 0.78, 0.18, 1)' };
    const vis = i => panels[i].querySelector('.service-visual');

    vis(previous).animate([{ visibility: 'visible', zIndex: 0 }, { visibility: 'visible', zIndex: 0 }], timing);
    vis(active).animate([
      { clipPath: dir > 0 ? 'inset(100% 0 0 0)' : 'inset(0 0 100% 0)', zIndex: 1 },
      { clipPath: 'inset(0 0 0 0)', zIndex: 1 }
    ], timing);
    panels[active].querySelector('.service-info').animate([
      { opacity: 0.15, transform: `translateY(calc(-50% + ${dir * 20}px))` },
      { opacity: 1, transform: 'translateY(-50%)' }
    ], timing);
  }

  function jumpToService(index) {
    const targetIdx = Math.min(panels.length - 1, Math.max(0, index));
    if (reduced.matches) {
      panels[targetIdx].scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    const pinH = catalog.querySelector('.pin').offsetHeight;
    const targetY = catalog.offsetTop + (catalog.offsetHeight - pinH) * ((targetIdx + 0.325) / (services.length - 0.35));
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  }

  prevBtn.onclick = () => jumpToService(currentPanel - 1);
  nextBtn.onclick = () => jumpToService(currentPanel + 1);
  $('#service-dots').addEventListener('click', e => {
    const dot = e.target.closest('[data-dot]');
    if (dot) jumpToService(+dot.dataset.dot);
  });

  // Свайпы на мобильных
  let swipe = null;
  catalog.addEventListener('touchstart', e => { swipe = e.touches[0]; }, { passive: true });
  catalog.addEventListener('touchend', e => {
    if (!swipe || reduced.matches) return;
    const dx = e.changedTouches[0].clientX - swipe.clientX;
    const dy = e.changedTouches[0].clientY - swipe.clientY;
    swipe = null;
    if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      jumpToService(currentPanel - Math.sign(dx));
    }
  }, { passive: true });

  function overheadAt(t) {
    const fly = fade(0.02, 0.90, t);
    move(bird, 0, (0.5 - fly) * 5, 1.0 + 0.06 * fly);
    alpha(bird, Math.min(fade(0.02, 0.30, t), 1 - fade(0.68, 0.99, t)));
    const titleVis = 0.25 + 0.75 * Math.sin(fly * Math.PI);
    alpha(birdTitle, titleVis);
    birdTitle.style.transform = `translate3d(0, ${(0.5 - fly) * 18}%, 0)`;
  }

  const chapters = [
    [movie, opener],
    [processScene, processAt],
    [catalog, catalogAt],
    [overhead, overheadAt]
  ];
  const tour = $('#tour');
  let playing = false;
  let regions = [], height = 0, limit = 1, now = 0, frame = 0, last = 0;

  function layout() {
    height = innerHeight;
    limit = Math.max(1, document.documentElement.scrollHeight - height);
    regions = chapters.map(([el, renderFn]) => ({
      render: renderFn,
      start: el.offsetTop,
      travel: Math.max(1, el.offsetHeight - el.querySelector('.pin').offsetHeight),
      last: -1
    }));
    for (const [el] of endScenes) el._top = el.offsetTop;
    manifestH2._top = $('.manifest').offsetTop;
    now = scrollY;
    render(now);
  }

  function render(y) {
    header.classList.toggle('scrolled', y > 40);
    tour.hidden = !playing && y > height * 0.28;
    progressBar.style.transform = `scaleX(${bound(y / limit)})`;
    if (reduced.matches) return;

    for (const scene of regions) {
      const t = bound((y - scene.start) / scene.travel);
      if (t !== scene.last) {
        scene.render(t);
        scene.last = t;
      }
    }

    const m = between(manifestH2._top - height, manifestH2._top + height, y);
    move(wheel, 0, (0.5 - m) * 7, 1);
    manifestH2.style.backgroundPosition = `${(100 - 100 * fade(0.12, 0.62, m)).toFixed(2)}% 0`;

    // Исправлен баг невидимых заголовков при быстром скролле или переходе по якорю
    for (const [el, img, title] of endScenes) {
      const p = between(el._top - height, el._top + height, y);
      if(el._progress===p)continue;el._progress=p;
      if (img) move(img, 0, (p - 0.5) * 7, 1);
      if (title) {
        const appear = fade(0.05, 0.40, p);
        alpha(title, p >= 0.40 ? 1 : appear);
        title.style.transform = `translate3d(0, ${((1 - appear) * 28).toFixed(2)}px, 0)`;
      }
    }
  }

  function tick(clock) {
    const goal = scrollY;
    const dt = Math.min(45, clock - last || 16);
    last = clock;
    frame = 0;
    if(innerWidth<=900)now=goal;
    now += (goal - now) * (1 - Math.exp(-dt / 56));
    if (Math.abs(goal - now) < 0.25 || Math.abs(goal - now) > height * 0.85) now = goal;
    render(now);
    if (now !== goal) redraw();
  }
  function redraw() {
    if (!playing && !frame) frame = requestAnimationFrame(tick);
  }

  addEventListener('scroll', redraw, { passive: true });
  addEventListener('resize', layout);
  addEventListener('pageshow', layout);
  new ResizeObserver(layout).observe(document.querySelector('main'));
  reduced.addEventListener('change', () => {
    currentPanel = -1;
    for (const el of $$('main [style], footer [style]')) el.removeAttribute('style');
    for (const el of [front, ...steps, ...panels]) el.inert = false;
    layout();
  });
  layout();

  // Авто-тур за 19 секунд
  let tourFrame;
  function stopTour() {
    if (!playing) return;
    playing = false;
    cancelAnimationFrame(tourFrame);
    tour.classList.remove('running');
    tour.querySelector('span').textContent = 'Авто-тур';
    tour.setAttribute('aria-label', 'Авто-тур по сайту за 19 секунд');
    now = scrollY;
    render(now);
  }

  tour.onclick = () => {
    if (playing) { stopTour(); return; }
    if (reduced.matches) return;
    const [a, b, c, d] = regions;
    const cues = [
      [0, 0], [0.55, 0], [2.1, a.travel * 0.46], [3.6, a.travel],
      [4.4, b.start], [6.4, b.start + b.travel],
      [7.3, manifestH2._top], [8.2, c.start], [11.3, c.start + c.travel],
      [12.0, d.start], [13.3, d.start + d.travel],
      [14.5, endScenes[0][0]._top], [15.9, endScenes[1][0]._top],
      [17.6, limit], [19.0, limit]
    ];
    playing = true;
    cancelAnimationFrame(frame);
    frame = 0;
    tour.classList.add('running');
    tour.querySelector('span').textContent = 'Стоп';
    tour.setAttribute('aria-label', 'Остановить авто-тур');
    const startTime = performance.now();

    function advance(clock) {
      const sec = Math.max(0, (clock - startTime) / 1000);
      const idx = cues.findIndex(([s]) => s > sec);
      if (idx < 1) { stopTour(); return; }
      const [s, y] = cues[idx - 1];
      const [end, to] = cues[idx];
      const u = (sec - s) / (end - s);
      const weight = (idx >= 11 || idx === 2) ? 0.86 : 0.24;
      now = y + (to - y) * (u + (ease(u) - u) * weight);
      window.scrollTo({ top: now, behavior: 'instant' });
      render(now);
      tourFrame = requestAnimationFrame(advance);
    }
    tourFrame = requestAnimationFrame(advance);
  };

  ['wheel', 'touchmove', 'pagehide'].forEach(ev => addEventListener(ev, stopTour, { passive: true }));
  let tourWidth = innerWidth;
  addEventListener('resize', () => { if (innerWidth !== tourWidth) stopTour(); tourWidth = innerWidth; });
  document.addEventListener('visibilitychange', stopTour);
  document.addEventListener('pointerdown', e => { if (!tour.contains(e.target)) stopTour(); });
  document.addEventListener('keydown', e => {
    if (!tour.contains(e.target) || !['Enter', ' '].includes(e.key)) stopTour();
  });
  reduced.addEventListener('change', stopTour);
})();
