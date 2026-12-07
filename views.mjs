import {bindWords} from './public/typography.mjs';
import { readFileSync } from 'node:fs';

const read = file => JSON.parse(readFileSync(new URL(file, import.meta.url), 'utf8').replace(/^\uFEFF/, ''));
export const houses = read('./content/houses.json');
export const site = read('./content/site.json');
export const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const number = id => String(id).padStart(2,'0');
export const url = h => '/proekty/dom-'+number(h.id)+'/';
export const media = file => '/media/'+file.split('/').map(encodeURIComponent).join('/');
export const enquiryTopics = ['Типовой дом','Свой эскиз','Баня','Комплектация и отделка','Доставка на участок','Условия акции','Другой вопрос'];
const floor = h => h.floors === 1 ? '1 этаж' : '2 этажа';
const price = h => h.priceFrom ? 'от '+new Intl.NumberFormat('ru-RU').format(h.priceFrom)+' ₽' : 'Цена по запросу';
const arrow = '<span aria-hidden="true">↗</span>';
const link = (href,label,style='button') => `<a class="${style}" href="${esc(href)}">${label} ${arrow}</a>`;
const paths = {
 catalogue:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
 contract:'M5 2h10l4 4v16H5z M14 2v5h5 M8 11h8 M8 15h6',
 handover:'M2 12l10-9 10 9 M5 10v11h14V10 M8 15l3 3 5-6',
 delivery:'M2 5h12v11H2z M14 9h4l4 4v3h-8 M8 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0m12 0a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
 foundation:'M2 20h20 M4 17h16 M6 17V8l6-5 6 5v9 M10 17v-6h4v6',
 insulation:'M4 3v18m16-18v18 M7 4l10 4-10 4 10 4-10 4',
 workshop:'M2 20V9l6 3V7l6 4V5h5l2 15z M5 16h2m3 0h2m3 0h2',
 layout:'M3 3h18v18H3z M12 3v6m0 4v8m0-10h9M3 14h5',
 sketch:'M2 21l5-1 13-13-4-4L3 16z M14 5l4 4 M3 16l4 4',
 finish:'M3 4h14v6H3z M17 7h4v6l-9 2v3 M10 18h4v4h-4z',
 size:'M4 20V4h16 M4 8l4-4 M16 8l4-4 M8 16l8-8 M8 12v4h4',
 floors:'M3 11l9-8 9 8 M5 10v11h14V10 M9 21v-7h6v7'
};
const icon = name => `<svg class="line-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
const logo = '<svg aria-hidden="true" viewBox="0 0 42 36" width="42" height="36" fill="var(--sand)"><path fill="none" stroke="var(--sand)" stroke-width="4" d="M3 33V17L21 3l18 14v16"/><path d="M15 19h5v5h-5zm7 0h5v5h-5zm-7 7h5v5h-5zm7 0h5v5h-5z"/></svg>';
const brand = `<a class="brand" href="/">${logo}<strong>${esc(site.brand)}</strong></a>`;
const mainTitle = 'КАРКАСНЫЕ ДОМА ПОД КЛЮЧ. Строительство каркасных домов под ключ. Построить одноэтажный или двухэтажный каркасный дом для проживания в Москве и Московской Области на сваях или фундаменте';
const descriptions = {
 'Строительство в Москве и области':'Строим каркасные дома и бани под ключ в Москве и Московской области. Сравните цены, фасады и планировки 19 проектов или запросите расчёт по своему эскизу.',
 'Каталог проектов':'Сравните 19 проектов каркасных домов по цене, этажности и размерам. В карточках доступны фасады, виды дома и планы этажей.',
 'Как строим':'Как проходит строительство каркасного дома: выбор планировки, согласование комплектации, изготовление деталей, монтаж и приёмка.',
 'Статьи':'Статьи о каркасном строительстве: как выбрать участок, разобраться в планировке и сравнить способы сборки дома.',
 'Запросить расчёт':'Обсудите проект каркасного дома или бани, свой эскиз, отделку и доставку на участок.',
 'Контакты':site.address + '. Свяжитесь с нами по телефону ' + site.phone + ', чтобы обсудить строительство дома или бани.',
 'Политика конфиденциальности':'Какие данные используются для ответа на заявку и как связаться с компанией по поводу их обработки.'
};
const mainNav = `<nav aria-label="Основное меню"><a class="catalog-link" href="/proekty/">${icon('catalogue')}Каталог домов</a><a href="/stroitelstvo/">Как строим</a><a class="wide-nav" href="/zhurnal/">Статьи и новости</a><a class="wide-nav" href="/#reviews">Отзывы</a><a href="/kontakty/">Контакты</a></nav>`;
const consentTitle = 'Согласие на обработку персональных данных';
const consentLabel = 'Даю <a href="/consent/" target="_blank" rel="noopener">согласие на обработку персональных данных</a> в соответствии с <a href="/privacy/" target="_blank" rel="noopener">политикой конфиденциальности</a>.';
const cookieNotice = `<aside class="cookie-notice" hidden aria-labelledby="cookie-title">
 <button class="cookie-close" type="button" aria-label="Закрыть уведомление о cookie" data-cookie="close">×</button>
 <strong id="cookie-title">Файлы cookie</strong>
 <p>С вашего согласия мы будем собирать статистику посещений с помощью Яндекс Метрики. Подробнее в <a href="/privacy/">политике конфиденциальности</a>.</p>
 <div class="cookie-actions"><button type="button" data-cookie="accept">Принять</button><button type="button" class="outline" data-cookie="decline">Отклонить</button></div>
 </aside>`;
export function page(title,body,description = descriptions[title] || title) {
 const html = `<!doctype html><html lang="ru"><meta charset="utf-8"><link rel="icon" type="image/svg+xml" href="/favicon.svg?v=2"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="${esc(description)}"><meta name="robots" content="index,follow"><title>${title==='Строительство в Москве и области'?mainTitle:esc(title)+' · '+esc(site.brand)}</title><link rel="stylesheet" href="/style.css?v=39"><script type="module" src="/site.js?v=36"></script><body><a class="skip" href="#main">К содержанию</a><header>${brand}${mainNav}<a class="headphone" href="tel:${site.tel}">${esc(site.phone)}</a>${link('/raschet/','Запросить расчёт')}<button class="menu-toggle" type="button" aria-label="Открыть меню" aria-haspopup="dialog" aria-controls="mobile-menu"><svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round"><path d="M3 6h18M3 12h18M3 18h18"/></svg></button></header><dialog id="mobile-menu" aria-label="Меню сайта"><div class="menu-bar">${brand}<button type="button" class="menu-close" aria-label="Закрыть меню" autofocus>×</button></div>${mainNav}<a href="tel:${site.tel}">${esc(site.phone)}</a><p>${esc(site.address)}</p>${link('/raschet/','Запросить расчёт')}</dialog><main id="main">${body}</main><footer class="site-footer"><div>${brand}<p>${esc(site.region)}</p></div><nav aria-label="Меню в подвале"><a href="/proekty/">Каталог домов</a><a href="/stroitelstvo/">Как строим</a><a href="/zhurnal/">Статьи о строительстве</a></nav><nav class="footer-docs" aria-label="Документы"><strong>Документы</strong><a href="/privacy/">Политика конфиденциальности</a><a href="/consent/">${consentTitle}</a></nav><div><a href="tel:${site.tel}">${esc(site.phone)}</a><p>${esc(site.address)}</p><a class="outline" href="/raschet/">Запросить расчёт ↗</a></div></footer>${cookieNotice}${quiz()}</body></html>`;
 // Format text nodes in our HTML templates; keep URLs, field values and gallery data intact.
 return html.replace(/>([^<>]+)</g, (_, text) => '>' + bindWords(text) + '<');
}
function quiz() {
 return `<dialog id="quiz" aria-labelledby="quiz-title">
 <div class="quiz-bar"><div class="quiz-meter"><div><span id="quiz-progress"></span><span id="quiz-percent"></span></div><progress aria-label="Заполнено шагов" max="100" value="0"></progress></div><button type="button" class="quiz-close" aria-label="Закрыть опрос">×</button></div>
 <h2 id="quiz-title" tabindex="-1">Обсудим ваш проект</h2><p class="quiz-context"></p>
 <form method="post" action="/zayavki/">
 <input type="hidden" name="house"><input type="hidden" name="topic">
 <fieldset hidden data-object-step><legend>Что вы хотите обсудить?</legend>${enquiryTopics.map(value=>`<label class="quiz-choice"><input type="radio" name="objectType" value="${value}"> ${value}</label>`).join('')}</fieldset>
 <fieldset hidden data-details-step><legend></legend></fieldset>
 <fieldset hidden><legend>На каком этапе вы сейчас?</legend>${['Изучаю варианты','Сравниваю предложения','Готовлюсь заказать работы'].map(v=>`<label class="quiz-choice"><input type="radio" required name="readiness" value="${v}"> ${v}</label>`).join('')}</fieldset>
 <fieldset hidden><legend>Как с вами связаться?</legend><div class="channel-picker"><span>Способ связи</span><details><summary aria-label="Выбрать способ связи"><span data-channel-value>Телефон</span></summary><div role="radiogroup" aria-label="Способ связи">${['Телефон','Telegram','WhatsApp','MAX','VK','Viber','WeChat'].map((c,i)=>`<label><input type="radio" name="channel" value="${c}" ${i===0?'checked':''}>${c}</label>`).join('')}</div></details></div><div data-contact-phone><label for="quiz-phone" data-phone-label>Телефон</label><div class="phone-field"><details class="country-picker"><summary aria-label="Страна и телефонный код"><span data-country-code>🇷🇺 +7</span></summary><div role="radiogroup" aria-label="Страна номера">${[['RU','Россия +7'],['KZ','Казахстан +7'],['BY','Беларусь +375'],['other','Другой код']].map(([value,label],i)=>`<label><input type="radio" name="country" value="${value}" ${i===0?'checked':''}>${label}</label>`).join('')}</div></details><input id="quiz-phone" type="tel" inputmode="tel" required autocomplete="tel-national" name="phone" placeholder="(999) 123-45-67" maxlength="24"></div></div><label data-contact-messenger hidden><span>Контакт в мессенджере</span><input type="text" name="messengerContact" maxlength="120" disabled></label><label class="quiz-consent"><input type="checkbox" required name="consent" value="yes"><span>${consentLabel}</span></label></fieldset>
 <div class="quiz-actions"><button type="button" class="outline" data-back>Назад</button><button type="submit" data-next>Далее</button></div>
 </form><p role="status"></p></dialog>`;
}
function viewer(list) {
 const projects = list.map(h => ({
  id:h.id, title:h.title || 'Дом № '+number(h.id), url:h.articleUrl || url(h),
  slides:h.slides || h.images.map(file => ({src:media(file), rendering:file.includes('Визуализация'), label:file.split(' — ').at(-1).split('.')[0]}))
 }));
 return `<dialog id="zoom" aria-labelledby="gallery-title" data-projects="${esc(JSON.stringify(projects))}">
  <div class="viewer-head"><h2 id="gallery-title"></h2><button type="button" class="dismiss" aria-label="Закрыть галерею" autofocus>×</button></div>
  <div class="viewer-stage"><img alt=""><div class="preview-arrows"><button type="button" data-step="-1" aria-label="Предыдущее изображение">←</button>
   <button type="button" data-step="1" aria-label="Следующее изображение">→</button></div></div><div class="viewer-tools"><span role="status" aria-live="polite"></span><a class="viewer-project outline">Подробнее о доме ↗</a></div></dialog>`;
}
const featuredIds = [1,2,4,9,13,19];
function previewSources(h, file=h.images[0], kind='preview') {
 return `srcset="/atlas/house-${h.id}-${kind}.avif 960w, ${media(file)} 1680w"`;
}
function cards(list) {
 return `<div class="cards">${list.map(h=>`<article><a class="cover" data-gallery="${h.id}" href="${url(h)}"><img loading="lazy" ${featuredIds.includes(h.id) ? previewSources(h)+' sizes="(max-width:720px) 100vw, 50vw"' : ''} src="${media(h.images[0])}" alt="Визуализация дома № ${h.id}"></a><div class="card-summary"><div class="card-copy"><h3><a data-gallery="${h.id}" href="${url(h)}">Дом № ${number(h.id)}</a></h3><p class="house-metrics"><span>${floor(h)}${h.area?' · '+esc(h.area)+' м²':''} · ${esc(h.size)} м</span> <b>${price(h)}</b></p></div>${link(url(h),'Подробнее','outline')}</div></article>`).join('')}</div>${viewer(list)}`;
}
function benefitCards(items,style='') {
 return `<div class="advantages ${style}">${items.map(([symbol,title,copy])=>
  `<div><div class="step-index"><h3>${esc(title)}</h3>${icon(symbol)}</div><p>${esc(copy)}</p></div>`
 ).join('')}</div>`;
}
function processSteps() {
 return `<div class="journal-stack build-stack">${site.steps.map(([title,text,symbol],i)=>
  `<article><div><span class="step-index">${icon(symbol)} Этап ${i+1}</span><h3>${esc(title)}</h3><p>${esc(text)}</p></div><figure><img loading="lazy" src="/atlas/step-${i+1}.webp" alt="${esc(title)}"></figure></article>`
 ).join('')}</div>`;
}
const guide = read('./content/guide.json');
function questions() {
 return `<section class="spread faq"><div><h2>Частые вопросы о строительстве дома</h2></div><div>
  ${guide.map(item=>`<details><summary>${esc(item.question)}</summary><div class="answer">${esc(item.answer)}</div></details>`).join('')}
 </div></section>`;
}
function photo(h,alt='Визуализация',file=h.images[0],enlarge=false) {
 const img = `<img loading="lazy" src="${media(file)}" alt="${esc(alt)} дома № ${h.id}">`;
 const content = enlarge ? `<a href="${media(file)}" data-gallery="${h.id}" data-slide="${h.images.indexOf(file)}" aria-label="Увеличить: ${esc(alt)}, дом № ${h.id}">${img}</a>` : img;
 return `<figure class="project-photo">${content}<figcaption>${esc(alt)} · дом № ${h.id}</figcaption></figure>`;
}
function projectPreview(h) {
 const views = ['Визуализация','Фасад','Планировка'].map(label => ({
  label, file:h.images.find(file => file.includes(label))
 })).filter(view => view.file);
 return `<figure class="project-photo" data-preview><div class="preview-stage"><img loading="lazy" ${previewSources(h)} sizes="(max-width:650px) 100vw, 50vw" src="${media(views[0].file)}" alt="Визуализация дома № ${h.id}">
 <div class="preview-arrows" hidden><button type="button" aria-label="Предыдущий вид">←</button><button type="button" aria-label="Следующий вид">→</button></div></div>
 <figcaption class="project-switch"><span aria-live="polite">Визуализация · дом № ${h.id}</span><span class="switch-controls" hidden>${views.map(({label,file},i) =>
  `<button type="button" aria-label="${label} дома № ${h.id}" aria-pressed="${i===0}" data-src="${media(file)}" data-caption="${label} · дом № ${h.id}"></button>`
 ).join('')}</span></figcaption></figure>`;
}
function bathGallery() {
 const slides=[['bathhouse.webp','Фасад'],['bath-lounge.webp?v=3','Комната отдыха'],['bath-wash.webp?v=3','Моечная'],['bath-steam.webp?v=3','Парная'],['bath-plan.svg?v=3','Планировка']];
 return `<figure class="bath-gallery" data-preview><div class="preview-stage"><img loading="lazy" src="/atlas/bathhouse.webp" alt="Фасад каркасной бани в саду"><div class="preview-arrows" hidden><button type="button" aria-label="Предыдущий вид бани">←</button><button type="button" aria-label="Следующий вид бани">→</button></div></div><figcaption class="project-switch"><span aria-live="polite">Фасад</span><span class="switch-controls" hidden>${slides.map(([file,label],i)=>`<button type="button" data-src="/atlas/${file}" data-caption="${label}" aria-label="${label}" aria-pressed="${i===0}"></button>`).join('')}</span></figcaption></figure>`;
}
const articles = read('./content/articles.json');
function articleCards() {
 return `<div class="article-cards">
    ${articles.map(a=>{
     const href='/zhurnal/'+a.slug+'/';
     return `<article><div><h3><a href="${href}">${esc(a.title)}</a></h3><p>${esc(a.lead)}</p>${link(href,'Читать статью','outline')}</div><figure class="project-photo"><a href="${href}" aria-label="${esc(a.title)}"><img loading="lazy" src="${esc(a.cover)}" alt="${esc(a.coverAlt)}"></a></figure></article>`;
    }).join('')}
   </div>`;
}
export function articleIndex() {
 return page('Статьи',`<section class="editorial article-index"><h1>Статьи</h1>${articleCards()}</section>`);
}
function breadcrumbs(sectionUrl,sectionName,title) {
 return `<nav class="crumbs" aria-label="Хлебные крошки"><a href="/">Главная</a><span aria-hidden="true">/</span><a href="${sectionUrl}">${esc(sectionName)}</a><span aria-hidden="true">/</span><span aria-current="page">${esc(title)}</span></nav>`;
}
export function journalArticle(slug) {
 const a = articles.find(item => item.slug === slug);
 if (!a) return null;
 const slides=[{src:a.cover,label:a.coverAlt},a.illustration];
 const gallery={id:a.house,title:a.title,articleUrl:'/zhurnal/'+a.slug+'/',slides};
 const figure=i=>`<figure class="project-photo"><a href="${esc(slides[i].src)}" data-gallery="${gallery.id}" data-slide="${i}"><img src="${esc(slides[i].src)}" alt="${esc(slides[i].label)}"></a></figure>`;
 const paragraphs=items=>items.map(text=>`<p>${esc(text)}</p>`).join('');
 return page(a.title,`<article class="editorial reading">${breadcrumbs('/zhurnal/','Статьи',a.title)}<h1>${esc(a.title)}</h1>${figure(0)}<div class="article-body"><p class="article-lead">${esc(a.lead)}</p>${paragraphs(a.paragraphs.slice(0,2))}<h2>${esc(a.subheading)}</h2>${paragraphs(a.paragraphs.slice(2,4))}</div>${figure(1)}<div class="article-body"><h2>${esc(a.conclusion)}</h2>${paragraphs(a.paragraphs.slice(4))}</div></article>${viewer([gallery])}`,a.lead);
}
function addressMap() {
 const query = encodeURIComponent(site.address);
 return `<iframe class="address-map" loading="lazy" title="Адрес на Яндекс Картах" src="https://yandex.ru/map-widget/v1/?text=${query}&amp;z=16"></iframe>`;
}
function contactMap() {
 const query = encodeURIComponent(site.address);
 return `<section class="map-section"><h2>Контакты</h2><div class="contact-row"><div><p>${esc(site.address)}</p><a class="outline" href="https://yandex.ru/maps/?text=${query}">Открыть в Яндекс Картах ↗</a></div><div><a class="contact-phone" href="tel:${site.tel}">${esc(site.phone)}</a></div></div>${addressMap()}</section>`;
}
function filmSection(h,title,copy,href,action,variant) {
 return `<section class="film ${variant}">
    <img class="film-poster" loading="lazy" alt="" src="${media(h.images[0])}"><video muted playsinline preload="none" aria-hidden="true" data-src="/project-${h.id}.mp4"></video>
    <div class="film-grid" aria-hidden="true"></div>
    <div class="film-copy"><h2>${title}</h2><p>${esc(copy)}</p>${link(href,action)}</div>
    ${variant==='promo-film'
      ? `<div class="promo-clock" role="timer" aria-live="off" hidden>${['Часы','Минуты','Секунды'].map(label=>`<div><b data-unit>00</b><span>${label}</span></div>`).join('')}</div>`
      : `<figure class="sketch-plate"><img loading="lazy" src="/atlas/step-2.webp" alt="Эскиз планировки и макет каркасного дома"></figure>`}

   </section>`;
}
export function home(previewReviews=false) {
 const reviews=previewReviews ? [...site.reviews,...site.draftReviews] : site.reviews;
 const enquiryHouse = houses.find(h => h.id === 7);
 const featured = houses.find(h => h.id === 19);
 const secondView = featured.images.filter(file => file.includes('Визуализация'))[1];
 return page('Строительство в Москве и области', `
  <section class="panorama">
   <picture class="panorama-sources"><source type="image/avif" media="(max-width:500px)" srcset="/atlas/house-19-portrait.avif"><source type="image/avif" srcset="/atlas/house-19-cover.avif"><img class="panorama-photo" data-views="${esc(JSON.stringify(featured.images.filter(f=>f.includes('Визуализация')).map(media)))}" fetchpriority="high" src="${media(featured.images[0])}" alt="Визуализация дома № 19 на участке"></picture>
   <p class="panorama-region">${esc(site.region)}</p>
   <div class="panorama-title"><h1>${esc(site.title)}</h1><p class="panorama-offer">${esc(site.heroDescription)}${site.startingPrice ? ` от ${new Intl.NumberFormat('ru-RU').format(site.startingPrice)} ₽` : ''}.</p>
    <div class="actions">${link('/raschet/?topic=choose','Рассчитать стоимость')}${link('/raschet/?topic=sketch','У меня свой эскиз','outline')}</div>
    <div class="cover-pager" hidden aria-label="Ракурсы дома № 19">${featured.images.filter(f=>f.includes('Визуализация')).map((_,i)=>`<button type="button" aria-pressed="${i===0}" aria-label="Ракурс ${i+1}"></button>`).join('')}</div>
   </div>
   <aside class="project-note">
    <div class="project-facts"><span>${icon('layout')}${esc(featured.size)} м</span><span>${icon('foundation')}${floor(featured)} · ${esc(featured.area)} м²</span></div>
    <img ${previewSources(featured,secondView,'note')} sizes="(max-width:750px) 100vw, 25vw" src="${media(secondView)}" alt="Второй ракурс дома № 19">${link(url(featured),'Смотреть проект','outline')}
   </aside>
  </section>
  <div class="editorial landing">
   <section class="about-grid"><div class="about-intro"><h2>Как мы работаем</h2>
    <div><p class="statement">От размеров участка до планировки комнат</p><p>Начните с габаритов дома. Посмотрите, куда выходит терраса и как связаны комнаты.</p>
    ${link('/proekty/','Подобрать проект','outline')}</div>${projectPreview(houses[2])}</div>
    ${benefitCards([
     ['contract', 'Без предоплаты', 'Первый платёж вы вносите по приезде бригады на участок, второй — после подписания акта.'],
     ['delivery', 'Бесплатная доставка', 'Первые 500 км от производственной базы доставляем материалы за свой счёт.'],
     ['workshop', 'Своё производство', 'Доработаем типовой проект: обсудим расположение комнат, входа и окон до изготовления деталей.'],
     ['sketch', 'По вашему чертежу', 'Примем даже эскиз от руки. По нему подготовим проект и коммерческое предложение.']
    ])}
   </section>
   <section class="house-spec"><div class="spec-intro"><div class="spec-copy"><h2>Что входит в проект дома</h2><p>Обсудим с вами планировку, утепление и отделку дома. Затем подготовим расчёт, чтобы вы заранее знали, какие материалы и работы входят в стоимость.</p></div><div class="spec-screen" id="spec-screen">${[
    ['step-5','Силовой каркас дома на основании'],['house-cutaway','Разрез утеплённой стены дома'],['spec-finish','Готовая внутренняя отделка'],['step-6','Готовый дом и ключи при передаче']
   ].map(([file,alt],i)=>`<img loading="lazy" src="/atlas/${file}.webp" alt="${alt}" aria-hidden="${i!==0}" class="${i===0?'current':''}">`).join('')}<div class="preview-arrows spec-arrows" hidden><button type="button" aria-controls="spec-screen" aria-label="Предыдущая карточка">←</button><button type="button" aria-controls="spec-screen" aria-label="Следующая карточка">→</button></div></div></div>${benefitCards([
     ['foundation', 'Прочный каркас', 'Подберём фундамент для вашего участка. Рассчитаем каркас с учётом размеров дома и расположения окон и дверей.'],
     ['insulation', 'Тёплый дом', 'Уточним, планируете ли вы жить в доме круглый год или только летом. Это поможет нам подобрать толщину утеплителя для стен, пола и кровли.'],
     ['finish', 'Дом с отделкой', 'Поможем выбрать материалы для фасада и комнат. Выполним наружную и внутреннюю отделку — вам не придётся искать отдельную бригаду.'],
     ['handover', 'Гарантия до 5 лет', 'Укажем в договоре срок гарантии и работы, на которые она распространяется. Гарантия начнёт действовать в день передачи дома.']
    ],'spec-list')}</section>
   <section class="company-figures"><h2>О нас в цифрах</h2><dl>${site.companyFigures.map(([value,label])=>`<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl></section>
   <section class="portfolio"><div class="sectionhead"><h2>Типовые проекты</h2>${link('/proekty/','Все проекты','outline')}</div>
    ${cards(featuredIds.map(id => houses.find(h => h.id === id)))}</section>
   ${filmSection(houses[16],'Акция на строительство каркасного дома','Забронируйте скидку на строительство. Оставьте заявку сейчас, а решение о строительстве примите после расчёта.','/raschet/?topic=promo','Забронировать скидку','promo-film')}
   <section class="process"><h2>Как строим дом от эскиза до приёмки</h2>${processSteps()}</section>
   ${filmSection(houses[11],'Дом по вашему эскизу',site.description,'/raschet/?topic=sketch','Обсудить свой проект','project-film')}
   <section id="journal" class="journal"><div class="sectionhead"><h2>Статьи и новости</h2>${link('/zhurnal/','Все статьи','outline')}</div>${articleCards()}</section>
   <section id="reviews" class="review"><div><h2>Что говорят клиенты</h2><div class="review-controls" hidden><button type="button" class="outline" aria-label="Предыдущий отзыв">←</button><span aria-live="polite"></span><button type="button" class="outline" aria-label="Следующий отзыв">→</button></div></div><div class="review-cards">${reviews.map(r=>`<figure><figcaption>${r.image ? `<img loading="lazy" src="${esc(r.image)}" alt="Портрет автора отзыва — ${esc(r.name)}">` : `<span class="review-initial" aria-hidden="true">${esc(r.name[0])}</span>`}${esc(r.name)}</figcaption><blockquote>${esc(r.text)}</blockquote></figure>`).join('')}</div></section>
   <section class="bath-section">${bathGallery()}<div class="bath-copy"><h2>Каркасные бани под ключ</h2><p>Проект бани начинаем с участка и планировки. Согласуем габариты, расположение входа, парной и моечной, подберём материалы для внутренней и наружной отделки.</p><p>По согласованному проекту подготовим расчёт. До изготовления деталей зафиксируем комплектацию и сроки работ в договоре.</p>${link('/raschet/?topic=bath','Рассчитать баню')}</div></section>
   ${questions()}
   <section class="home-enquiry"><div class="enquiry-copy"><h2>Обсудим ваш проект</h2><p>Расскажите, какой дом или баню хотите построить. Обсудим планировку и материалы, затем рассчитаем стоимость.</p>${link('/raschet/?topic=choose','Запросить расчёт')}</div>
    <div class="enquiry-images"><img loading="lazy" src="${media(enquiryHouse.images[0])}" alt="Каркасный дом № 7, вид с участка"><img loading="lazy" src="${media(enquiryHouse.images.find(file => file.includes('Планировка')))}" alt="Планировка этого же дома, 7 на 5 метров"></div></section>
   ${contactMap()}
  </div>`);
}
function picker(label,name,options,selected) {
 const active=options.find(([value])=>value===selected) || options[0];
 return `<div class="channel-picker field-picker"><span>${esc(label)}</span><details><summary aria-label="${esc(label)}"><span>${esc(active[1])}</span></summary><div role="radiogroup" aria-label="${esc(label)}">${options.map(([value,text])=>`<label><input type="radio" name="${name}" value="${esc(value)}" ${value===active[0]?'checked':''}>${esc(text)}</label>`).join('')}</div></details></div>`;
}
export function catalog(params) {
 const floors=params.get('floors')||'', size=params.get('size')||'';
 const limits=[750000,1000000,1500000,2000000];
 const requested=Number(params.get('budget'));
 const budget=limits.includes(requested)?requested:0;
 const sizes=[...new Set(houses.map(h=>h.size))];
 const list=houses.filter(h=>(!floors||String(h.floors)===floors)&&(!size||h.size===size)&&(!budget||h.priceFrom<=budget));
 return page('Каталог проектов',`<section class="editorial catalogue"><div class="spread page-opening"><h1>Проекты домов</h1><span class="result-count">Найдено: ${list.length}</span><p>Сравните габариты, посмотрите фасады и откройте планировку каждого этажа.</p></div><form class="filters">${picker('Этажность','floors',[['','Любая'],['1','Один этаж'],['2','Два этажа']],floors)}${picker('Габариты','size',[['','Любые'],...sizes.map(s=>[s,s+' м'])],size)}${picker('Бюджет до','budget',[['','Любая'],...limits.map(value=>[String(value),new Intl.NumberFormat('ru-RU').format(value)+' ₽'])],budget?String(budget):'')}<button>Показать дома</button>${floors||size||budget?'<a class="outline" href="/proekty/">Сбросить фильтры</a>':''}</form>${list.length?cards(list):'<h2>С такими параметрами домов пока нет</h2><a href="/raschet/?topic=sketch">Обсудить свой проект</a>'}</section>`);
}
export function detail(h) {
 const swipeHint = '<svg class="swipe-hint" width="28" height="28" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-label="Можно листать пальцем" role="img"><path d="M4 5h16M7 2 4 5l3 3m10-6 3 3-3 3M10 19v-7a2 2 0 0 1 4 0v4l2-1 5 2v4l-3 5h-6l-6-7a2 2 0 0 1 3-2z"/></svg>';
 const group=(term,label)=>h.images.filter(f=>f.includes(term)).map((f,i)=>`<figure><a href="${media(f)}" data-gallery="${h.id}" data-group="${term}" data-slide="${h.images.indexOf(f)}"><img loading="lazy" src="${media(f)}" alt="${label} · дом № ${h.id}, изображение ${i+1}"></a></figure>`).join('');
 return page('Дом № '+h.id,`<section class="editorial project" data-house="${h.id}">${breadcrumbs('/proekty/','Проекты домов','Дом № '+number(h.id))}<div class="sectionhead"><h1>Дом № ${number(h.id)}</h1></div><div class="detail"><figure><img src="${media(h.images[0])}" alt="Визуализация дома № ${h.id}"></figure><aside><h2>${esc(h.size)} м</h2><p>${floor(h)}</p>${h.area?`<p>Общая площадь <b>${esc(h.area)} м²</b></p><p>Жилая площадь <b>${esc(h.living)} м²</b></p>`:'<p>Площадь уточняется</p>'}<p>${price(h)}</p><div class="actions">${link('/raschet/?house='+h.id,'Запросить расчёт')}${link('#plan','Смотреть планировку','outline')}</div></aside></div><section class="spread drawing"><div><h2 id="plan">Планировка${h.images.filter(f=>f.includes('Планировка')).length>1?swipeHint:''}</h2><p>На плане дома ${esc(h.size)} м показано, как расположены комнаты и связаны проходы между ними. Сверьте размеры с мебелью, которую хотите разместить, и посмотрите, куда открываются двери. Если потребуется изменить планировку, обсудим ваши пожелания до расчёта.</p></div><div class="gallery plans">${group('Планировка','План этажа')}</div></section><h2>Виды дома${swipeHint}</h2><div class="gallery-band"><div class="gallery renderings">${group('Визуализация','Визуализация')}</div></div><h2>Фасады${swipeHint}</h2><div class="gallery-band"><div class="gallery">${group('Фасад','Фасад')}</div></div><div class="spread estimate"><h2>Комплектация и стоимость</h2><div><p>Уточним основание, отделку и доставку для вашего участка при расчёте.</p>${link('/raschet/?house='+h.id,'Запросить расчёт')}</div></div></section>${viewer([h])}`,`Каркасный дом № ${h.id}, ${h.size} м, ${floor(h)}. Цена ${price(h)}. Посмотрите виды дома, фасады и планы этажей.`);
}
const operatorDetails = '<p>Оператор: [наименование организации или ФИО индивидуального предпринимателя]. Адрес: [адрес оператора]. Электронная почта для обращений: [адрес электронной почты].</p>';
export function privacy() {
 const title = 'Политика конфиденциальности';
 return page(title,`<section class="editorial info"><h1>${title}</h1><div class="privacy-copy">${operatorDetails}
 <h2>Какие данные входят в заявку</h2><p>Когда вы отправляете заявку, в неё входят указанные вами имя, номер телефона или контакт в мессенджере, выбранный способ связи, ответы на вопросы и пожелания по проекту. Имя можно оставить незаполненным.</p>
 <h2>Для чего нужны эти сведения</h2><p>Оператор использует сведения из заявки, чтобы связаться с вами, уточнить детали строительства и подготовить расчёт.</p>
 <h2>Файлы cookie и аналитика</h2><p>Плашка cookie запрашивает ваше разрешение на сбор статистики посещений с помощью Яндекс Метрики. После подключения счётчика такая статистика поможет нам понять, какие страницы интересуют посетителей.</p><p>Сайт запоминает ваш выбор для аналитики. Для показа адреса на главной и странице контактов загружается виджет Яндекс Карт. Этот сервис может использовать собственные cookie.</p>
 <h2>Хранение и обращения</h2><p>Срок хранения заявок: [указать срок или критерий его определения]. Чтобы узнать, какие сведения хранятся по вашей заявке, исправить их или отозвать согласие, направьте обращение оператору по указанным выше реквизитам.</p></div></section>`);
}
export function consent() {
 return page(consentTitle,`<section class="editorial info"><h1>${consentTitle}</h1><div class="privacy-copy">${operatorDetails}
 <h2>Цель и состав данных</h2><p>Я даю оператору согласие обработать сведения, которые указываю в заявке: имя, номер телефона или контакт в мессенджере, предпочтительный способ связи, ответы на вопросы и пожелания по проекту. Согласие даётся для ответа на моё обращение и подготовки расчёта.</p>
 <h2>Действия с данными</h2><p>Согласие охватывает сбор, запись, хранение, уточнение, использование и удаление сведений из моей заявки.</p>
 <h2>Срок и отзыв согласия</h2><p>Срок действия согласия: [указать срок или условие прекращения]. Я могу отозвать согласие, направив обращение оператору по указанным выше реквизитам.</p></div></section>`, 'Согласие на обработку контактных данных и сведений о проекте для ответа на заявку.');
}
export function information(contacts) {
 const title=contacts?'Контакты':'Как строим';
 const body=contacts
  ? `<div class="contact-sheet"><h1>Контакты</h1><div class="contact-row"><div><p>${esc(site.address)}</p></div><div><a class="contact-phone" href="tel:${site.tel}">${esc(site.phone)}</a>${link('/raschet/','Заказать звонок')}</div></div></div>${addressMap()}`
  : `<section class="construction-details"><h1>Из чего складывается каркасный дом</h1>${benefitCards([
 ['foundation','Основание','При выборе основания учитываем рельеф, грунт и габариты дома. Эти вопросы разбираем до расчёта.'],
 ['layout','Каркас и проёмы','Планировка определяет положение стен, окон и дверей. По согласованным чертежам готовим детали в цехе.'],
 ['insulation','Тепловой контур','Для дачного и круглогодичного проживания обсуждаем разные требования к утеплению пола, стен и кровли.'],
 ['finish','Наружная отделка','Фасад выбираем вместе с обликом окон, входа и террасы. Материалы и состав работ закрепляем в комплектации.']
 ])}</section><section class="process"><h2>Этапы строительства</h2>${processSteps()}</section>${questions()}`;
 return page(title,`<section class="editorial info">${body}</section>`);
}
export function form(h,topic) {
 return page('Запросить расчёт',`<section class="editorial enquiry spread"><div><h1>${h?'Запросить расчёт':'Обсудим ваш проект'}</h1><p>Оставьте контакт и расскажите, что важно учесть при строительстве.</p>${photo(h || houses[0])}</div>${requestForm(h,topic)}</section>`);
}

function requestForm(h,topic) {
 return `<form class="request" method="post" action="/zayavki/"><input type="hidden" name="house" value="${h?.id||''}">${h?'':`${picker('Что вы хотите обсудить?','topic',enquiryTopics.map(value=>[value,value]),topic==='promo'?'Условия акции':topic==='sketch'?'Свой эскиз':topic==='bath'?'Баня':'Типовой дом')}`}<label>Телефон<input type="tel" autocomplete="tel" name="phone" required maxlength="32" placeholder="+7 (___) ___-__-__"></label><label>Имя (по желанию)<input name="name" autocomplete="given-name" maxlength="80"></label><label>Что учесть при расчёте? <textarea name="message" rows="4" maxlength="2000"></textarea></label><label class="check"><input type="checkbox" required name="consent" value="yes"><span>${consentLabel}</span></label><button>Отправить заявку ↗</button><p role="status"></p></form>`;
}
