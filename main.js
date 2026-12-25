'use strict';

// Укажи свой ник в Telegram (без @) и/или почту — ссылки автоматически появятся в подвале и окне брифа.
const contacts = {
  telegram: 'ned_flanders_s',
  email: 'alexxanderwell@gmail.com'
};

const $ = selector => document.querySelector(selector);
const menu = $('.menu'), nav = $('#nav');
const tgHandle = contacts.telegram.replace(/^@/, '').trim();
const emailAddr = contacts.email.trim();

function toggleMenu(show) {
  nav.classList.toggle('open', show);
  menu.setAttribute('aria-expanded', String(show));
}

menu.onclick = () => toggleMenu(!nav.classList.contains('open'));
document.addEventListener('click', e => {
  if (!menu.contains(e.target) && !nav.contains(e.target)) toggleMenu(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') toggleMenu(false);
});

const footerLinks = $('#footer-links');
const tgDirect = $('#tg-direct');

if (footerLinks && (tgHandle || emailAddr)) {
  const parts = [];
  if (tgHandle) parts.push(`<a href="https://t.me/${tgHandle}" target="_blank" rel="noopener">Telegram @${tgHandle}</a>`);
  if (emailAddr) parts.push(`<a href="mailto:${emailAddr}">${emailAddr}</a>`);
  footerLinks.innerHTML = parts.join('');
  footerLinks.hidden = false;
}

if (tgDirect && tgHandle) {
  tgDirect.href = `https://t.me/${tgHandle}`;
  tgDirect.hidden = false;
  const hint = $('#brief-hint');
  if (hint) hint.textContent = 'Составьте короткий бриф, скопируйте его или сразу отправьте мне в Telegram.';
}

const brief = $('#brief'), form = $('#request'), statusLine = $('#status');

for (const button of document.querySelectorAll('.contact')) {
  button.onclick = () => {
    statusLine.textContent = '';
    $('#manual').hidden = true;
    brief.showModal();
  };
}

$('.close').onclick = () => brief.close();
brief.onclick = e => {
  if (e.target !== brief) return;
  const rect = brief.getBoundingClientRect();
  const outside = e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom;
  if (outside) brief.close();
};

function buildBriefText() {
  const data = new FormData(form);
  const task = data.get('task').trim();
  const when = data.get('when').trim();
  return [
    'Привет, Александр! Хочу обсудить проект.',
    data.get('kind'),
    task,
    when && 'Бюджет и сроки — ' + when
  ].filter(Boolean).join('\n');
}

form.oninput = () => {
  statusLine.textContent = '';
  $('#manual').hidden = true;
  if (tgDirect && tgHandle) {
    const task = form.elements.task.value.trim();
    tgDirect.href = task
      ? `https://t.me/${tgHandle}?text=${encodeURIComponent(buildBriefText())}`
      : `https://t.me/${tgHandle}`;
  }
};

form.onsubmit = async e => {
  e.preventDefault();
  if (!form.elements.task.value.trim()) {
    form.elements.task.focus();
    return;
  }
  const text = buildBriefText();
  if (tgDirect && tgHandle) {
    tgDirect.href = `https://t.me/${tgHandle}?text=${encodeURIComponent(text)}`;
  }
  try {
    await navigator.clipboard.writeText(text);
    statusLine.textContent = tgHandle
      ? 'Бриф скопирован. Нажмите «Написать в Telegram» или вставьте его в любой чат.'
      : 'Бриф скопирован. Вставьте его в чат со мной.';
  } catch {
    const manual = $('#manual');
    manual.value = text;
    manual.hidden = false;
    manual.select();
    statusLine.textContent = 'Скопируйте выделенный текст и отправьте мне в чат.';
  }
};

if ($('#items')) {
  const buttons = [...document.querySelectorAll('[data-view]')], filter = $('#filter');

  function setView(view) {
    $('#items').classList.toggle('list', view === 'list');
    buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.view === view)));
    try { localStorage.setItem('flanders-view', view); } catch {}
  }

  buttons.forEach(b => b.onclick = () => setView(b.dataset.view));
  try { if (localStorage.getItem('flanders-view') === 'list') setView('list'); } catch {}

  filter.onchange = () => {
    for (const item of document.querySelectorAll('[data-category]')) {
      item.hidden = filter.value !== 'all' && filter.value !== item.dataset.category;
    }
  };
  filter.onchange();
}
