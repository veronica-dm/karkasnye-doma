import {cpSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {home, detail, catalog, information, form, articleIndex, journalArticle, privacy, consent, houses, site, url} from './views.mjs';

const base = process.env.PAGES_BASE_PATH ?? '/karkasnye-doma';
if (!/^(\/[a-zA-Z0-9_-]+)*$/.test(base)) throw Error('Invalid PAGES_BASE_PATH');
const output = path.join('.runtime', 'pages' + base);
mkdirSync(output, {recursive:true});
const put = (file, data) => writeFileSync(path.join(output, file), data);
const call = '<p>Заявки на расчёт принимаем по телефону.</p><a class="button" href="tel:'+site.tel+'">'+site.phone+'</a>';
const endpoint = process.env.PAGES_ENQUIRY_URL && new URL(process.env.PAGES_ENQUIRY_URL);
if (endpoint && (endpoint.protocol !== 'https:' || endpoint.username || endpoint.password || endpoint.search || endpoint.hash)) {
  throw Error('PAGES_ENQUIRY_URL must be an HTTPS form endpoint without credentials, query or fragment');
}
const origin = new URL(process.env.PAGES_ORIGIN || 'https://veronica-dm.github.io').origin;
const locations = [];
function render(route, html) {
  const canonical = origin + base + route;
  locations.push(canonical);
  html = html.replace('<meta charset="utf-8">','<meta charset="utf-8"><link rel="canonical" href="'+canonical+'">');
  const folder = path.join(output, route);
  mkdirSync(folder, {recursive:true});
  html = html.replace(/<form class="request"[\s\S]*?<\/form>/g, '<div>'+call+'</div>')
    .replace('<form method="post" action="/zayavki/">', endpoint
      ? '<form method="post" action="'+endpoint.href+'">'
      : '<form method="post" action="/zayavki/" data-preview-only>')
    .replace(/(\d+w, )\/(?!\/)/g, '$1'+base+'/')
    .replace(/(["']|&quot;)\/(?!\/)/g, '$1'+base+'/')
    .replace('<meta charset="utf-8">','<meta charset="utf-8"><meta name="pages-base" content="'+base+'">');
  writeFileSync(path.join(folder, 'index.html'), html);
}
cpSync('public', output, {recursive:true, filter: file => !/review-[4-8]\.webp$/.test(file)});
put('style.css', readFileSync('public/style.css','utf8').replaceAll("url('/","url('"+base+"/"));
put('.nojekyll','');
render('/', home());
render('/kontakty/',information(true));
render('/stroitelstvo/',information(false));
render('/zhurnal/',articleIndex());
render('/privacy/',privacy());
render('/consent/',consent());
render('/raschet/',form());
for (const article of JSON.parse(readFileSync('content/articles.json','utf8'))) {
  render('/zhurnal/'+article.slug+'/',journalArticle(article.slug));
}
for (const house of houses) {
  render(url(house), detail(house));
  for (const file of house.images) cpSync(path.join('Галереи домов',file),path.join(output,'media',file));
}
const metrics = houses.map(({id, floors, size, priceFrom}) => ({id, floors, size, priceFrom}));
render('/proekty/', catalog(new URLSearchParams()).replace('</body>',
  '<script type="application/json" id="catalog-data">'+JSON.stringify(metrics)+'</script><script type="module" src="/pages-catalog.js"></script></body>'));

put('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+locations.map(loc=>'<url><loc>'+loc+'</loc></url>').join('')+'</urlset>');
put('robots.txt','User-agent: *\nAllow: /\nSitemap: '+origin+base+'/sitemap.xml\n');
