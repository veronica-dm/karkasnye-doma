import {test, before, after} from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {mkdtempSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {houses, media, url} from '../views.mjs';

const dir=mkdtempSync(path.join(tmpdir(),'atlas-test-'));
let child,base;
before(async()=>{
 child=spawn(process.execPath,['server.mjs'],{env:{...process.env,PORT:'0',HOST:'127.0.0.1',DATA_DIR:dir},stdio:['ignore','pipe','inherit']});
 const [out]=await once(child.stdout,'data');
 base=out.toString().trim().split(' ').at(-1);
});
after(async()=>{
 if(child && child.exitCode===null){const done=once(child,'exit');child.kill();await done;}
 rmSync(dir,{recursive:true,force:true});
});
test('all 19 project pages and 176 gallery files are served',async()=>{
 assert.equal(houses.length,19);
 assert.equal(houses.flatMap(h=>h.images).length,176);
 for(const h of houses){
  assert.ok(h.images.filter(file=>file.includes('Визуализация')).length >= 4);
  const res=await fetch(base+url(h));assert.equal(res.status,200);
  assert.match(await res.text(),new RegExp('raschet/\\?house='+h.id+'"'));
  for(const image of h.images){
   const file=await fetch(base+media(image),{method:'HEAD'});
   assert.equal(file.status,200);assert.ok(+file.headers.get('content-length')>0);
  }
 }
});
test('floor and size filters intersect, empty results have recovery',async()=>{
 for(const [query,n] of [['floors=2',3],['floors=1&size=6 × 8',3],['floors=2&size=8 × 13',0],['budget=750000',4],['budget=1500000&floors=2',3]]){
  const html=await (await fetch(base+'/proekty/?'+query)).text();
  assert.equal((html.match(/<article>/g)||[]).length,n);
  assert.ok(html.includes('<span class="result-count">Найдено: '+n+'</span>'));
  assert.ok(html.includes('Сбросить фильтры'));
 }
});
test('only valid enquiries are saved, with the selected house',async()=>{
 const submit=(house,phone)=>fetch(base+'/zayavki/',{method:'POST',body:new URLSearchParams({house,phone,consent:'yes'}),headers:{Accept:'application/json'}});
 assert.equal((await submit('8','abc')).status,422);
 assert.equal((await submit('99','+70000000000')).status,422);
 assert.equal((await submit('8','+70000000000')).status,201);
 const db=new DatabaseSync(path.join(dir,'requests.sqlite'),{readOnly:true});
 const rows=db.prepare('select house,phone from requests').all();db.close();
 assert.equal(rows.length,1);assert.equal(rows[0].house,8);
 assert.equal((await fetch(base+'/.runtime/requests.sqlite')).status,404);
});

test('home preview connects each view to the corresponding house 3 image', async () => {
 const html = await (await fetch(base + '/')).text();
 const preview = html.match(/<figure[^>]*data-preview[^>]*>([\s\S]*?)<\/figure>/)?.[1];
 assert.ok(preview);
 const house = houses.find(item => item.id === 3);
 for (const label of ['Визуализация', 'Фасад', 'Планировка']) {
  const file = house.images.find(name => name.includes(label));
  assert.ok(preview.includes('data-src="' + media(file) + '" data-caption="' + label + ' · дом № 3"'));
 }
 assert.equal((preview.match(/aria-pressed="true"/g) || []).length, 1);
});

test('landing links resolve to journal articles, local film and enquiry handler', async () => {
 const home = await (await fetch(base + '/')).text();
 const articles = [...home.matchAll(/href="(\/zhurnal\/[a-z]+\/)"/g)].map(match => match[1]);
 assert.equal(new Set(articles).size, 3);
 const index = await (await fetch(base + '/zhurnal/')).text();
 assert.match(index, /<h1>Статьи<\/h1>/);
 for (const article of new Set(articles)) assert.ok(index.includes('href="' + article + '"'));
 for (const article of articles) {
  const response = await fetch(base + article);
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /class="article-body"/);
  const crumbs = html.match(/<nav class="crumbs"[^>]*>(.*?)<\/nav>/s)?.[1];
  assert.ok(crumbs?.includes('href="/zhurnal/">Статьи</a>'));
  assert.ok(crumbs.includes('aria-current="page">' + html.match(/<h1>(.*?)<\/h1>/s)[1] + '</span>'));
 }
 assert.equal((await fetch(base + '/zhurnal/missing/')).status, 404);
 const film = await fetch(base + '/project-17.mp4', {method:'HEAD'});
 assert.equal(film.headers.get('content-type'), 'video/mp4');
 const enquiry = home.match(/<section class="home-enquiry">([\s\S]*?)<\/section>/)[1];
 assert.match(enquiry, /class="button" href="\/raschet\/\?topic=choose"/);
 assert.doesNotMatch(enquiry, /href="tel:/);
 assert.match(await (await fetch(base+'/raschet/')).text(), /class="request" method="post" action="\/zayavki\/"/);
});

test('quiz enquiry stores its answers and selected house together', async () => {
 const answers = 'Есть ли у вас участок? Уже есть\nСколько этажей рассматриваете? Один этаж\nЧто важнее обсудить сначала? Планировку';
 const data = new URLSearchParams({house:'12',phone:'+70000000012',consent:'yes',message:answers});
 const response = await fetch(base + '/zayavki/', {method:'POST',body:data,headers:{Accept:'application/json'}});
 assert.equal(response.status, 201);
 const db = new DatabaseSync(path.join(dir,'requests.sqlite'), {readOnly:true});
 try {
  const row = db.prepare('select house, message from requests where phone = ?').get('+70000000012');
  assert.equal(row.house, 12);
  assert.equal(row.message, answers);
 } finally { db.close(); }
 for (const id of [12,17]) {
  const video = await fetch(base + '/project-' + id + '.mp4', {method:'HEAD'});
  assert.equal(video.status,200);
  assert.equal(video.headers.get('content-type'),'video/mp4');
 }
});

test('messenger contacts retain the chosen channel and use its required field', async () => {
 const submit = fields => fetch(base+'/zayavki/', {method:'POST',
  body:new URLSearchParams({topic:'Свой эскиз',consent:'yes',...fields}),
  headers:{Accept:'application/json'}});
 assert.equal((await submit({channel:'Telegram',messengerContact:'@example'})).status,201);
 assert.equal((await submit({channel:'Telegram',messengerContact:''})).status,422);
 assert.equal((await submit({channel:'WhatsApp',phone:'+70000000051'})).status,201);
 assert.equal((await submit({channel:'WhatsApp',messengerContact:'@example'})).status,422);
 assert.equal((await submit({channel:'unknown',phone:'+70000000051'})).status,422);
 const db = new DatabaseSync(path.join(dir,'requests.sqlite'), {readOnly:true});
 try {
  const row = db.prepare('select phone, messenger_contact from requests where channel = ?').get('Telegram');
  assert.equal(row.phone,'');
  assert.equal(row.messenger_contact,'@example');
 } finally { db.close(); }
});

test('MAX uses a phone number and promotion enquiries keep their topic',async()=>{
 const submit = fields => fetch(base+'/zayavki/',{method:'POST',headers:{Accept:'application/json'},
  body:new URLSearchParams({topic:'Условия акции',consent:'yes',channel:'MAX',...fields})});
 assert.equal((await submit({messengerContact:'@example'})).status,422);
 assert.equal((await submit({phone:'+79990000013'})).status,201);
 const db=new DatabaseSync(path.join(dir,'requests.sqlite'),{readOnly:true});
 try {
  assert.equal(db.prepare('select topic from requests where phone=?').get('+79990000013').topic,'Условия акции');
 } finally {db.close();}
});
test('additional enquiry subjects are available and can be submitted', async () => {
 const html = await (await fetch(base + '/raschet/')).text();
 assert.match(html, /Что вы хотите обсудить/);
 for (const topic of ['Доставка на участок','Комплектация и отделка','Другой вопрос']) {
  assert.ok(html.includes('value="' + topic + '"'));
  const res = await fetch(base + '/zayavki/', {method:'POST', headers:{Accept:'application/json'}, body:new URLSearchParams({topic,phone:'+79990000014',consent:'yes'})});
  assert.equal(res.status,201);
 }
});
test('article images open at the same index as their full size links',async()=>{
 const html=await (await fetch(base+'/zhurnal/karkas/')).text();
 const links=[...html.matchAll(/href="([^"]+)" data-gallery="12" data-slide="(\d+)"/g)];
 const project=JSON.parse(html.match(/data-projects="([^"]+)"/)[1].replaceAll('&quot;','"'))[0];
 assert.equal(links.length,2);
 for(const [,href,index] of links) assert.equal(href,project.slides[Number(index)].src);
});

test('home offer and shared benefits retain all four cards and a single main action', async () => {
 const home = await (await fetch(base+'/')).text();
 assert.match(home,/Каркасные дома и\u00a0бани под\u00a0ключ/);
 assert.match(home,/290\s000 ₽/);
 const actions=home.match(/<div class="actions">(.*?)<\/div>/s)[1];
 assert.equal((actions.match(/class="button"/g)||[]).length,1);
 assert.match(actions,/topic=sketch/);
 const portfolio = home.split('class="portfolio"')[1].split('</section>')[0];
 assert.deepEqual([...portfolio.matchAll(/class="cover" data-gallery="(\d+)"/g)].map(match=>Number(match[1])),[1,2,4,9,13,19]);
 for (const asset of new Set([...home.matchAll(/(\/atlas\/house-[\w-]+\.avif)/g)].map(match=>match[1]))) {
  assert.equal((await fetch(base+asset,{method:'HEAD'})).headers.get('content-type'),'image/avif');
 }
 for(const path of ['/privacy/','/atlas/bath-plan.svg','/atlas/bathhouse.webp']) assert.equal((await fetch(base+path)).status,200);
 assert.match(actions,/topic=choose/);
 assert.equal((home.match(/class="advantages [^"]*"/g)||[]).length,2);
 assert.ok(home.includes('Гарантия до\u00a05 лет'));
 for(const slug of ['plan','karkas','uchastok']){
  const asset=await fetch(base+'/atlas/article-'+slug+'.webp',{method:'HEAD'});
  assert.equal(asset.status,200);
 }
});

test('both contact sections share the attributed street diagram and Yandex directions', async () => {
 for (const route of ['/','/kontakty/']) {
  const html = await (await fetch(base+route)).text();
  assert.ok(html.includes('src="/atlas/contact-scheme.svg"'));
  assert.ok(html.includes('srcset="/atlas/contact-scheme-mobile.svg"'));
  assert.ok(html.includes('https://www.openstreetmap.org/copyright'));
  assert.ok(!html.includes('contact-map.webp'));
  assert.ok(html.includes('href="https://yandex.ru/maps/?text='));
  assert.ok(!html.includes('map-widget'));
 }
 for (const name of ['contact-scheme','contact-scheme-mobile']) {
  assert.equal((await fetch(base+'/atlas/'+name+'.svg',{method:'HEAD'})).headers.get('content-type'),'image/svg+xml');
 }
});
test('all eight review portraits are available on the home page', async () => {
 const home = await (await fetch(base+'/')).text();
 const portraits = [...home.matchAll(/src="(\/atlas\/review-\d+\.webp)"/g)].map(match=>match[1]);
 assert.equal(new Set(portraits).size,8);
 for (const src of portraits) assert.equal((await fetch(base+src,{method:'HEAD'})).status,200);
});
