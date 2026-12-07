import {bindWords} from './typography.mjs';

// Sliders, form steps and status messages also introduce new visible text.
function bindNewText(node) {
  if (node.nodeType === Node.TEXT_NODE) {
    if (node.parentElement?.closest('script,style,textarea,.heading-word')) return;
    const text = bindWords(node.data);
    if (text !== node.data) node.data = text;
  } else if (node.nodeType === Node.ELEMENT_NODE) {
    node.childNodes.forEach(bindNewText);
  }
}
new MutationObserver(records => {
  for (const record of records) {
    if (record.type === 'characterData') bindNewText(record.target);
    else record.addedNodes.forEach(bindNewText);
  }
}).observe(document.body,{subtree:true,childList:true,characterData:true});


const header = document.querySelector('header');
const pagesBase = document.querySelector('meta[name=pages-base]')?.content;
const mobileMenu = document.querySelector('#mobile-menu');
document.querySelector('.menu-toggle').onclick = () => mobileMenu.showModal();
mobileMenu.addEventListener('click', event => {
  if (event.target.closest('button,a') || event.target === mobileMenu) mobileMenu.close();
});
matchMedia('(max-width: 800px)').addEventListener('change', () => mobileMenu.close());
function markCurrentSection() {
  const links = [...document.querySelectorAll('header a[href^="/"], #mobile-menu nav a')];
  const current = links.find(link => link.hash && link.pathname === location.pathname && link.hash === location.hash)
    || links.find(link => !link.hash && (link.pathname === location.pathname || (link.pathname !== (pagesBase || '') + '/' && location.pathname.startsWith(link.pathname))));
  for (const link of links) {
    if (link.href === current?.href) link.setAttribute('aria-current', link.hash || link.pathname !== location.pathname ? 'location' : 'page');
    else link.removeAttribute('aria-current');
  }
}
markCurrentSection();
window.addEventListener('hashchange', markCurrentSection);
const updateHeader = () => header.classList.toggle('scrolled', window.scrollY > 16);
updateHeader();
window.addEventListener('scroll', updateHeader, {passive:true});
new ResizeObserver(() => {
  document.documentElement.style.setProperty('--header-height', header.offsetHeight + 'px');
}).observe(header);

for (const preview of document.querySelectorAll('[data-preview]')) {
  const img = preview.querySelector('img');
  const initialSources = img.srcset;
  const controls = preview.querySelector('.switch-controls');
  const caption = preview.querySelector('[aria-live]');
  const arrows = preview.querySelector('.preview-arrows');
  controls.hidden = arrows.hidden = false;
  arrows.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    const items = [...controls.children];
    const current = items.findIndex(item => item.getAttribute('aria-pressed') === 'true');
    const direction = button === arrows.firstElementChild ? -1 : 1;
    items[(current + direction + items.length) % items.length].click();
  });
  enableSwipe(preview.querySelector('.preview-stage'), direction => arrows.children[direction > 0 ? 1 : 0].click());
  controls.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || button.getAttribute('aria-pressed') === 'true') return;
    for (const item of controls.children) item.setAttribute('aria-pressed', String(item === button));
    img.classList.toggle('drawing-view', new URL(button.dataset.src, location.href).pathname.endsWith('.svg') || (!preview.classList.contains('bath-gallery') && button !== controls.firstElementChild));
    img.alt = button.getAttribute('aria-label');
    if (initialSources) img.srcset = button === controls.firstElementChild ? initialSources : '';
    img.src = button.dataset.src;
    caption.textContent = button.dataset.caption;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      img.animate([{opacity:.55},{opacity:1}], {duration:240});
    }
  });
}

function enableSwipe(surface, move) {
  let start;
  surface.addEventListener('touchstart',event=>{
    start=event.touches.length===1 ? event.touches[0] : null;
  },{passive:true});
  surface.addEventListener('touchend',event=>{
    if (!start) return;
    const dx=event.changedTouches[0].clientX-start.clientX;
    const dy=event.changedTouches[0].clientY-start.clientY;
    if (Math.abs(dx)>40 && Math.abs(dx)>Math.abs(dy)*1.3) move(dx<0?1:-1);
    start=null;
  },{passive:true});
  surface.addEventListener('touchcancel',()=>{start=null;});
}

function mobileArrow(label, symbol, onClick) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'mobile-arrow';
  button.setAttribute('aria-label', label);
  button.textContent = symbol;
  button.onclick = onClick;
  return button;
}

for (const gallery of document.querySelectorAll('.project .gallery')) {
  const cards = [...gallery.children];
  if (cards.length < 2) continue;
  function move(direction) {
    const left = gallery.getBoundingClientRect().left;
    const positions = cards.map(card => Math.min(card.getBoundingClientRect().left - left + gallery.scrollLeft, gallery.scrollWidth - gallery.clientWidth));
    const current = positions.reduce((best,x,i) => Math.abs(x-gallery.scrollLeft) < Math.abs(positions[best]-gallery.scrollLeft) ? i : best, 0);
    gallery.scrollTo({left:positions[(current + direction + cards.length) % cards.length],behavior:'instant'});
  }
  const controls = document.createElement('div');
  controls.className = 'strip-arrows';
  controls.append(mobileArrow('Предыдущее изображение','←',()=>move(-1)),mobileArrow('Следующее изображение','→',()=>move(1)));
  gallery.after(controls);
}

const zoom = document.querySelector('#zoom');
if (zoom) {
  const projects = JSON.parse(zoom.dataset.projects);
  const image = zoom.querySelector('.viewer-stage img');
  const status = zoom.querySelector('[role=status]');
  const more = zoom.querySelector('.viewer-project');
  let project, slides, index;
  function showSlide(next) {
    index = (next + slides.length) % slides.length;
    const slide = slides[index];
    image.classList.toggle('house-rendering', Boolean(slide.rendering));
    image.src = slide.src;
    image.alt = project.title + ' — ' + slide.label;
    status.textContent = (slide.rendering ? 'Визуализация' : slide.label) + ' · ' + (index + 1) + ' / ' + slides.length;
  }
  document.querySelectorAll('[data-gallery]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      project = projects.find(item => item.id === Number(link.dataset.gallery));
      if (!project) return;
      event.preventDefault();
      zoom.querySelector('h2').textContent = project.title;
      more.href = project.url;
      more.hidden = location.pathname === project.url;
      const group = link.dataset.group;
      const selection = Number(link.dataset.slide || 0);
      const indices = group ? [...document.querySelectorAll('a[data-group]')].filter(a => a.dataset.group === group && a.dataset.gallery === link.dataset.gallery).map(a => Number(a.dataset.slide)) : null;
      slides = indices ? indices.map(i => project.slides[i]) : project.slides;
      zoom.querySelectorAll('[data-step]').forEach(button => button.hidden = slides.length < 2);
      showSlide(indices ? indices.indexOf(selection) : selection);
      zoom.showModal();
    });
  });
  zoom.querySelector('.dismiss').onclick = () => zoom.close();
  zoom.querySelectorAll('[data-step]').forEach(button => {
    button.onclick = () => showSlide(index + Number(button.dataset.step));
  });
  zoom.addEventListener('keydown', event => {
    if (['ArrowLeft','ArrowRight'].includes(event.key)) {
      event.preventDefault();
      showSlide(index + (event.key === 'ArrowLeft' ? -1 : 1));
    }
  });
  enableSwipe(zoom.querySelector('.viewer-stage'), direction=>showSlide(index+direction));
}
const form = document.querySelector('.request');
if (form) form.onsubmit = async event => {
  event.preventDefault();
  const button = form.querySelector('button');
  const status = form.querySelector('[role=status]');
  button.disabled = true;
  status.textContent = 'Отправляем…';
  try {
    const response = await fetch(form.action,{method:'POST',body:new URLSearchParams(new FormData(form)),headers:{Accept:'application/json'}});
    if (response.ok) {
      form.reset();
      status.textContent = 'Заявка отправлена. Мы свяжемся с вами по указанному номеру.';
      return;
    }
    status.textContent = response.status === 422 ? 'Проверьте номер телефона и согласие на обработку данных.' : 'Не удалось сохранить заявку. Повторите отправку или позвоните.';
  } catch {
    status.textContent = 'Нет связи с сервером. Проверьте соединение и повторите отправку.';
  }
  button.disabled = false;
};

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
for (const film of document.querySelectorAll('.film video')) {
  let visible = false;
  function sync() {
    if (!visible || reducedMotion.matches || document.hidden || film.ended) {
      film.pause();
      return;
    }
    if (!film.hasAttribute('src')) film.src = film.dataset.src;
    film.play().catch(() => {});
  }
  reducedMotion.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(film);
}

const cover = document.querySelector('.panorama-photo');
if (cover) {
  const sources = JSON.parse(cover.dataset.views);
  const firstView = cover.currentSrc || cover.src;
  const coverSources = [...cover.parentElement.querySelectorAll('source')];
  const initialMedia = coverSources.map(source => source.media);
  const pager = document.querySelector('.cover-pager');
  const buttons = [...pager.children];
  pager.hidden = false;
  let index = 0, request = 0, timer, visible = false, manual = false;
  function schedule() {
    clearTimeout(timer);
    if (!manual && !document.hidden && visible && !reducedMotion.matches && index < sources.length-1)
      timer = setTimeout(() => change(index+1), 3800);
  }
  async function change(next) {
    const version = ++request;
    const image = new Image();
    image.src = next === 0 ? firstView : sources[next];
    try { await image.decode(); } catch { return; }
    if (version !== request) return;
    index = next;
    coverSources.forEach((source,i) => { source.media = next === 0 ? initialMedia[i] : 'not all'; });
    cover.src = sources[next];
    if (!reducedMotion.matches) cover.animate([{opacity:.65},{opacity:1}], {duration:420});
    buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
    schedule();
  }
  buttons.forEach((button,i)=>button.onclick=()=>{ manual=true;clearTimeout(timer);change(i); });
  const move = direction => buttons[(index + direction + buttons.length) % buttons.length].click();
  pager.prepend(mobileArrow('Предыдущий ракурс','←',()=>move(-1)));
  pager.append(mobileArrow('Следующий ракурс','→',()=>move(1)));
  enableSwipe(cover.closest('.panorama'),move);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule();}).observe(cover);
  document.addEventListener('visibilitychange',schedule);
  reducedMotion.addEventListener('change',schedule);
}

const quiz = document.querySelector('#quiz');
const quizForm = quiz.querySelector('form');
const allSteps = [...quizForm.querySelectorAll('fieldset')];
let quizSteps = [];
const next = quiz.querySelector('[data-next]');
const back = quiz.querySelector('[data-back]');
const feedback = quiz.querySelector('[role=status]');
const channelMenu = quizForm.querySelector('.channel-picker details');
const countryMenu = quizForm.querySelector('.country-picker');
const phone = quizForm.elements.phone;
const formats = {
  RU: {prefix:'+7', flag:'🇷🇺', groups:[3,3,2,2]},
  KZ: {prefix:'+7', flag:'🇰🇿', groups:[3,3,2,2]},
  BY: {prefix:'+375', flag:'🇧🇾', groups:[2,3,2,2]},
  other: {prefix:'', flag:'+', groups:[]}
};
function formatPhone() {
  const format = formats[quizForm.elements.country.value];
  const groups = format.groups;
  if (!groups.length) {
    phone.setCustomValidity(/^\+[1-9]\d{6,14}$/.test(phone.value.replace(/[()\s-]/g,'')) ? '' : 'Введите номер с кодом страны.');
    return;
  }
  const length = groups.reduce((sum,n)=>sum+n,0);
  let digits = phone.value.replace(/\D/g,'');
  const caret = phone.selectionStart ?? phone.value.length;
  let before = phone.value.slice(0,caret).replace(/\D/g,'').length;
  if (digits.length>length && digits.startsWith(format.prefix.slice(1))) {
    digits=digits.slice(format.prefix.length-1);
    before-=format.prefix.length-1;
  } else if (format.prefix==='+7' && digits.length===11 && digits.startsWith('8')) {
    digits=digits.slice(1);
    before--;
  }
  digits=digits.slice(0,length);
  let value='', offset=0;
  groups.forEach((size,i)=>{
    const part=digits.slice(offset,offset+size);
    if (part) value += ['(',') ','-','-'][i]+part;
    offset+=size;
  });
  if (phone.value!==value) {
    phone.value=value;
    let pos=0, seen=0;
    while (pos<value.length && seen<before) {if (/\d/.test(value[pos++])) seen++;}
    phone.setSelectionRange(pos,pos);
  }
  phone.setCustomValidity(digits.length===length ? '' : 'Введите номер полностью.');
}
phone.addEventListener('input',formatPhone);
function syncCountry() {
  const format=formats[quizForm.elements.country.value];
  countryMenu.querySelector('[data-country-code]').textContent=(format.flag+' '+format.prefix).trim();
  phone.placeholder=format.prefix==='+375'?'(29) 123-45-67':format.prefix?'(999) 123-45-67':'+ код страны и номер';
  formatPhone();
}
const handles = {
  Telegram:['Имя пользователя или ссылка в Telegram','@username'],
  VK:['Ссылка на профиль или короткое имя в VK','vk.com/username'],
  WeChat:['Ваш WeChat ID','WeChat ID']
};
function syncContact() {
  const channel=quizForm.elements.channel.value;
  const handle=handles[channel];
  const byPhone=!handle;
  quizForm.querySelector('[data-channel-value]').textContent=channel;
  quizForm.querySelector('[data-contact-phone]').hidden=phone.disabled=!byPhone;
  countryMenu.querySelectorAll('input').forEach(input=>input.disabled=!byPhone);
  phone.required=byPhone;
  quizForm.querySelector('[data-phone-label]').textContent=channel==='Телефон'?'Телефон':'Номер телефона в '+channel;
  const messenger=quizForm.elements.messengerContact;
  messenger.disabled=quizForm.querySelector('[data-contact-messenger]').hidden=byPhone;
  messenger.required=!byPhone;
  if (handle) {
    quizForm.querySelector('[data-contact-messenger] span').textContent=handle[0];
    messenger.placeholder=handle[1];
  }
}
channelMenu.addEventListener('change',()=>{syncContact();channelMenu.open=false;channelMenu.querySelector('summary').focus();});
countryMenu.addEventListener('change',()=>{phone.value='';syncCountry();countryMenu.open=false;phone.focus();});
let step = 0;
let sending = false;
function updateQuizProgress(completed) {
  const value = Math.round(completed / quizSteps.length * 100);
  quiz.querySelector('progress').value = value;
  quiz.querySelector('#quiz-percent').textContent = value + '%';
}
function displayStep() {
  updateQuizProgress(step);
  const lastStep = step === quizSteps.length - 1;
  const previewOnly = quizForm.hasAttribute('data-preview-only') && lastStep;
  quizSteps.forEach((field, index) => {
    field.hidden = field.disabled = index !== step;
  });
  next.disabled = previewOnly;
  quiz.querySelector('#quiz-progress').textContent = 'Шаг ' + (step + 1) + ' из ' + quizSteps.length;
  back.hidden = step === 0;
  next.textContent = step === quizSteps.length - 1 ? 'Отправить заявку' : 'Далее';
  feedback.textContent = '';
  quizSteps[step].querySelector('summary, input:not([disabled])').focus();
  quiz.scrollTop=0;
}
document.addEventListener('click', event => {
  const link = event.target.closest('a[href]');
  if (link?.origin !== location.origin || link.pathname !== (pagesBase || '') + '/raschet/') return;
  if (!link || sending || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const params = new URL(link.href).searchParams;
  const house = params.get('house') || (!params.has('topic') && document.querySelector('.project')?.dataset.house) || '';
  quizSteps=allSteps;
  for(const field of allSteps) field.hidden=field.disabled=true;
  quizForm.reset();
  countryMenu.open=channelMenu.open=false;
  syncCountry();
  syncContact();
  quizForm.hidden = false;
  quizForm.elements.house.value = house;
  quizForm.elements.topic.value = ({sketch:'Свой эскиз',promo:'Условия акции',bath:'Баня'})[params.get('topic')] || 'Типовой дом';
  quiz.querySelector('.quiz-context').textContent = house ? 'Расчёт дома № ' + house : 'Консультация по строительству';
  if (house || ['sketch','promo','bath'].includes(params.get('topic'))) quizForm.elements.objectType.value = quizForm.elements.topic.value;
  step = 0;
  quiz.showModal();
  displayStep();
});
quiz.querySelector('.quiz-close').onclick = () => quiz.close();
back.onclick = () => { if (!sending && step > 0) { step--; displayStep(); } };
quizForm.querySelectorAll('input[type=radio]').forEach(input => {input.required = true;});
quizForm.addEventListener('keyup', event => {
  if (event.key === ' ' && event.target.matches('.quiz-choice input:checked')) {
    event.preventDefault();
    event.target.click();
  }
});
quizForm.addEventListener('click', event => {
  if (event.target.matches('.quiz-choice input[type=radio]') && event.target.closest('fieldset') === quizSteps[step]) {
    quizForm.requestSubmit(next);
  }
});
quizForm.onsubmit = async event => {
  event.preventDefault();
  if (sending) return;
  if (step===0) {
    const topic = quizForm.elements.objectType.value;
    quizForm.elements.topic.value = topic;
    const field = quizForm.querySelector('[data-details-step]');
    if (field.dataset.topic !== topic) {
      const [question,...choices] = {
        'Типовой дом':['Какой дом рассматриваете?','Одноэтажный','Двухэтажный','Нужна помощь с выбором'],
        'Свой эскиз':['Что уже подготовлено для расчёта?','Рисунок от руки','Чертёж с размерами','Пока только идея'],
        'Баня':['Что важно предусмотреть в бане?','Парную и моечную','Комнату отдыха','Террасу','Хочу обсудить планировку'],
        'Комплектация и отделка':['Какие работы хотите обсудить?','Утепление','Внутреннюю отделку','Наружную отделку','Полную комплектацию'],
        'Доставка на участок':['Что уточнить по доставке?','Стоимость до участка','Подъезд и разгрузку','Сроки доставки'],
        'Условия акции':['Что хотите узнать об акции?','Какие проекты участвуют','Как закрепить скидку','Как получить расчёт'],
        'Другой вопрос':['С чем связан ваш вопрос?','С домом','С баней','С организацией работ','Другое']
      }[topic];
      field.dataset.topic = topic;
      field.querySelector('legend').textContent = question;
      field.querySelectorAll('label').forEach(label=>label.remove());
      for (const choice of choices) {
        const label=document.createElement('label'), input=document.createElement('input');
        label.className='quiz-choice';
        input.type='radio'; input.name='details'; input.value=choice; input.required=true;
        label.append(input,' '+choice); field.append(label);
      }
    }
  }
  if (step < quizSteps.length - 1) { step++; displayStep(); return; }
  if (quizForm.hasAttribute('data-preview-only')) return;
  const data = new URLSearchParams(new FormData(quizForm));
  if (!phone.disabled) data.set('phone',formats[quizForm.elements.country.value].prefix+phone.value.replace(/[^+0-9]/g,''));
  data.delete('country');
  data.set('message', quizSteps.slice(0,-1).map(field =>
    field.querySelector('legend').textContent + ' ' + field.querySelector(':checked').value
  ).join('\n'));
  sending = next.disabled = back.disabled = true;
  feedback.textContent = 'Отправляем…';
  try {
    const response = await fetch(quizForm.action, {method:'POST',body:data,headers:{Accept:'application/json'}});
    if (response.ok) {
      quizForm.hidden = true;
      updateQuizProgress(quizSteps.length);
      feedback.textContent = 'Заявка отправлена. Мы свяжемся с вами выбранным способом.';
      quiz.querySelector('.quiz-close').focus();
    } else {
      feedback.textContent = response.status === 422 ? 'Проверьте контактные данные и согласие.' : 'Не удалось отправить заявку. Попробуйте ещё раз.';
    }
  } catch {
    feedback.textContent = 'Нет связи с сервером. Попробуйте ещё раз.';
  } finally {
    sending = next.disabled = back.disabled = false;
  }
};

const reviews = document.querySelector('.review-cards');
if (reviews) {
  const controls = document.querySelector('.review-controls');
  const cards = [...reviews.children];
  const desktop = matchMedia('(min-width:751px)');
  let index = 0;
  function show(next) {
    const visible = Math.min(desktop.matches ? 2 : 1, cards.length);
    const positions = cards.length - visible + 1;
    index = (next + positions) % positions;
    cards.forEach((card,i) => { card.hidden = i < index || i >= index + visible; });
    controls.hidden = positions <= 1;
  }
  controls.querySelector('button:first-child').onclick = () => show(index-1);
  controls.querySelector('button:last-child').onclick = () => show(index+1);
  enableSwipe(reviews, direction=>show(index+direction));
  desktop.addEventListener('change', () => show(Math.min(index, Math.max(0,cards.length-(desktop.matches ? 2 : 1)))));
  show(0);
}

const menus = [...document.querySelectorAll('.channel-picker details, .country-picker')];
for (const menu of menus) {
  const panel = menu.querySelector('[role=radiogroup]');
  const summary = menu.querySelector('summary');
  menu.addEventListener('toggle', () => {
    if (!menu.open) return;
    for (const other of menus) if (other !== menu) other.open=false;
    const rect=summary.getBoundingClientRect();
    const modal=menu.closest('dialog')?.getBoundingClientRect();
    const top=Math.max(0,modal?.top || 0);
    const bottom=Math.min(innerHeight,modal?.bottom ?? innerHeight);
    const above=rect.top-top-10, below=bottom-rect.bottom-10;
    const up=below<160 && above>below;
    menu.classList.toggle('opens-up',up);
    panel.style.maxHeight=Math.min(280,Math.max(52,up?above:below))+'px';
  });
  menu.addEventListener('keydown',event=>{
    if (event.key==='Escape' && menu.open) {
      event.preventDefault();event.stopPropagation();menu.open=false;summary.focus();
    }
  });
  if (!menu.closest('.field-picker')) continue;
  function refresh() {
    summary.querySelector('span').textContent=menu.querySelector(':checked').closest('label').textContent;
  }
  menu.addEventListener('change',()=>{refresh();menu.open=false;summary.focus();});
  menu.closest('form').addEventListener('reset',()=>queueMicrotask(refresh));
}
document.addEventListener('pointerdown',event=>{
  for (const menu of menus) if (menu.open && !menu.contains(event.target)) menu.open=false;
});

const clockFace=document.querySelector('.promo-clock');
if (clockFace) {
  const units=clockFace.querySelectorAll('[data-unit]');
  const cycle=20*60*60;
  const plural = new Intl.PluralRules('ru');
  const words = [{one:'час',few:'часа',many:'часов'},{one:'минута',few:'минуты',many:'минут'},{one:'секунда',few:'секунды',many:'секунд'}];
  function refreshClock() {
    const seconds=cycle-1-Math.floor(Date.now()/1000)%cycle;
    [Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60].forEach((value,i)=>{
      units[i].textContent=String(value).padStart(2,'0');
      units[i].nextElementSibling.textContent=words[i][plural.select(value)];
    });
  }
  refreshClock();
  clockFace.hidden=false;
  setInterval(refreshClock,1000);
}

const specScreen = document.querySelector('.spec-screen');
if (specScreen) {
  const slides = [...specScreen.querySelectorAll('img')];
  const cards = [...document.querySelectorAll('.spec-list h3')];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const phoneLayout = matchMedia('(max-width:750px)');
  let active = 0, visible = false, manual = false, timer;
  const buttons = cards.map((heading, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = heading.textContent;
    button.setAttribute('aria-controls', specScreen.id);
    button.setAttribute('aria-pressed', String(index === active));
    heading.replaceChildren(button);
    button.onclick = () => {
      manual = true;
      show(index);
      clearTimeout(timer);
    };
    return button;
  });
  const slideLabel = document.createElement('span');
  slideLabel.className = 'spec-caption';
  specScreen.append(slideLabel);
  const labelSlide = index => { slideLabel.textContent = (index + 1) + ' / ' + slides.length + ' · ' + buttons[index].textContent; };
  labelSlide(0);
  let requested = 0;
  async function show(index) {
    if (!slides[index]) return;
    requested = index;
    if (active === index) return;
    const incoming = slides[index];
    try { await incoming.decode(); } catch { return; }
    if (requested !== index || active === index) return;
    const previous = active;
    active = index;
    slides.forEach((slide, i) => {
      slide.getAnimations().forEach(animation => animation.cancel());
      slide.classList.toggle('outgoing', i === previous);
      slide.classList.toggle('current', i === index);
      slide.setAttribute('aria-hidden', String(i !== index));
      buttons[i].setAttribute('aria-pressed', String(i === index));
    });
    labelSlide(index);
    if (!motion.matches) incoming.animate([{opacity:0},{opacity:1}], {duration:240,easing:'ease-out'});
  }
  function schedule() {
    clearTimeout(timer);
    if (!manual && !phoneLayout.matches && visible && !document.hidden && !motion.matches && active < slides.length - 1) {
      timer = setTimeout(async () => { await show(active + 1); schedule(); }, 2100);
    }
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  }, {threshold:0.45}).observe(specScreen);
  phoneLayout.addEventListener('change', schedule);
  motion.addEventListener('change', schedule);
  document.addEventListener('visibilitychange', schedule);
  const arrows = specScreen.querySelector('.spec-arrows');
  const move = direction => buttons[(requested + direction + slides.length) % slides.length].click();
  arrows.firstElementChild.onclick = () => move(-1);
  arrows.lastElementChild.onclick = () => move(1);
  arrows.hidden = false;
  enableSwipe(specScreen, move);
  enableSwipe(document.querySelector('.spec-list'), move);
}

if (matchMedia('(min-width:801px) and (prefers-reduced-motion:no-preference)').matches) {
  const appear = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      const heading = entry.target;
      const title = heading.textContent;
      const words = title.split(/[ \t\n\r]+/);
      const glyphCount = words.join('').length;
      let index = 0;
      const fragment = document.createDocumentFragment();
      for (const word of words) {
        const run = document.createElement('span');
        run.className = 'heading-word';
        run.setAttribute('aria-hidden','true');
        for (const char of word) {
          const glyph = document.createElement('span');
          glyph.textContent = char;
          glyph.style.animationDelay = Math.round(index++ * 760 / glyphCount) + 'ms';
          run.append(glyph);
        }
        fragment.append(run, ' ');
      }
      heading.setAttribute('aria-label',title);
      heading.replaceChildren(fragment);
      appear.unobserve(entry.target);
    }
  });
  document.querySelectorAll('main h2').forEach(heading => {
    if (!heading.closest('.project .detail, .privacy-copy') && !heading.children.length && heading.textContent.trim()) appear.observe(heading);
  });
}


const cookieNotice = document.querySelector('.cookie-notice');
const preferenceKey = 'karkasnye-doma:cookie-preference-v2';
const sessionKey = preferenceKey + ':dismissed';
function readPreference(storage, key) {
  try { return window[storage].getItem(key); } catch { return null; }
}
function rememberPreference(storage, key, value) {
  try { window[storage].setItem(key,value); } catch { /* The choice still applies on this page. */ }
}
const savedPreference = readPreference('localStorage',preferenceKey);
cookieNotice.hidden = ['accept','decline'].includes(savedPreference) || readPreference('sessionStorage',sessionKey) === 'yes';
cookieNotice.onclick = event => {
  const choice = event.target.closest('[data-cookie]')?.dataset.cookie;
  if (!choice) return;
  if (choice === 'close') rememberPreference('sessionStorage',sessionKey,'yes');
  else {
    rememberPreference('localStorage',preferenceKey,choice);
  }
  cookieNotice.hidden = true;
};
