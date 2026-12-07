import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createReadStream, readdirSync, mkdirSync, statSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { home, detail, catalog, information, form, page, articleIndex, journalArticle, privacy, consent, enquiryTopics, houses, media, url } from './views.mjs';

const root=fileURLToPath(new URL('.',import.meta.url));
const dir=process.env.DATA_DIR || path.join(root,'.runtime');
mkdirSync(dir,{recursive:true});
const db=new DatabaseSync(path.join(dir,'requests.sqlite'));
db.exec('PRAGMA journal_mode=WAL; CREATE TABLE IF NOT EXISTS requests(id INTEGER PRIMARY KEY, created_at TEXT DEFAULT CURRENT_TIMESTAMP, house INTEGER, topic TEXT, phone TEXT NOT NULL, name TEXT, message TEXT, consent INTEGER NOT NULL)');
db.exec('BEGIN IMMEDIATE');
try {
 const columns = db.prepare('PRAGMA table_info(requests)').all().map(row => row.name);
 if (!columns.includes('channel')) db.exec("ALTER TABLE requests ADD COLUMN channel TEXT NOT NULL DEFAULT 'Телефон'");
 if (!columns.includes('messenger_contact')) db.exec("ALTER TABLE requests ADD COLUMN messenger_contact TEXT NOT NULL DEFAULT ''");
 db.exec('COMMIT');
} catch (error) {
 db.exec('ROLLBACK');
 throw error;
}
const insert=db.prepare('INSERT INTO requests(house,topic,phone,name,message,consent,channel,messenger_contact) VALUES(?,?,?,?,?,1,?,?)');
const assets=new Map(['/style.css','/site.js','/typography.mjs','/favicon.svg','/atlas/house-cutaway.webp','/atlas/spec-finish.webp','/atlas/bathhouse.webp','/atlas/bath-steam.webp','/atlas/bath-wash.webp','/atlas/bath-setting.webp','/atlas/bath-lounge.webp','/atlas/bath-plan.svg','/project-17.mp4','/project-12.mp4','/fonts/Inter-site.woff2','/fonts/Inter.ttf','/fonts/OFL.txt'].map(p=>[p,path.join(root,'public',p)]));
for (const [prefix,count] of [['step',6],['review',8]]) {
 for (let i=1;i<=count;i++) {
  const file='/atlas/'+prefix+'-'+i+'.webp';
  assets.set(file,path.join(root,'public',file));
 }
}
for (const slug of ['plan','karkas','uchastok']) {
 for (const kind of ['article','inside']) {
  const file='/atlas/'+kind+'-'+slug+'.webp';
  assets.set(file,path.join(root,'public',file));
 }
}
for(const h of houses) for(const f of h.images) assets.set(media(f),path.join(root,'Галереи домов',f));
for (const name of readdirSync(path.join(root,'public','atlas'))) {
 if (name.endsWith('.avif')) assets.set('/atlas/'+name,path.join(root,'public','atlas',name));
}
const types={'.avif':'image/avif','.woff2':'font/woff2','.mjs':'text/javascript','.svg':'image/svg+xml','.mp4':'video/mp4','.css':'text/css','.js':'text/javascript','.ttf':'font/ttf','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.png':'image/png','.txt':'text/plain'};
async function submit(req,res){
 const json=req.headers.accept?.includes('application/json');
 const reply=(status,message)=>{
   res.writeHead(status,{'Content-Type':json?'application/json; charset=utf-8':'text/html; charset=utf-8','Cache-Control':'no-store'});
   res.end(json?JSON.stringify({message}):page('Заявка',`<section class="wrap"><h1>${message}</h1><a href="/proekty/">В каталог</a></section>`));
 };
 if(!req.headers['content-type']?.startsWith('application/x-www-form-urlencoded')) return reply(415,'Неподдерживаемый формат');
 const chunks=[];let size=0;
 for await(const chunk of req){size+=chunk.length;if(size>16000)return reply(413,'Слишком большой запрос');chunks.push(chunk);}
 const data=new URLSearchParams(Buffer.concat(chunks).toString());
 const get=k=>(data.get(k)||'').trim();
 const phone=get('phone'),digits=phone.replace(/\D/g,''),house=get('house'),topic=get('topic')||(house?'Типовой дом':'');
 const channel=get('channel') || 'Телефон';
 const messenger=get('messengerContact');
 const validPhone=/^[+0-9()\s-]{7,32}$/.test(phone) && digits.length>=10 && digits.length<=15;
 const byPhone=['Телефон','WhatsApp','Viber','MAX'].includes(channel);
 const validContact=byPhone ? validPhone : ['Telegram','VK','WeChat'].includes(channel) && messenger.length>=3 && messenger.length<=120;
 if(!validContact||get('consent')!=='yes'||(house&&!houses.some(h=>String(h.id)===house))||!enquiryTopics.includes(topic)||get('message').length>2000||get('name').length>80) return reply(422,'Проверьте данные заявки');
 insert.run(house?Number(house):null,topic,byPhone?phone:'',get('name'),get('message'),channel,byPhone?'':messenger);
 return reply(201,'Заявка отправлена');
}
const pages=new Map(houses.map(h=>[url(h),h]));
const server=http.createServer(async(req,res)=>{
 try {
  const u=new URL(req.url,'http://localhost'),p=u.pathname;
  if(req.method==='POST'&&p==='/zayavki/')return await submit(req,res);
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);return res.end();}
  if(assets.has(p)){
   const f=assets.get(p),stats=statSync(f);
   res.writeHead(200,{'Content-Type':types[path.extname(f)],'Content-Length':stats.size,'Cache-Control':'public, max-age=3600'});
   if(req.method==='HEAD')return res.end();
   return createReadStream(f).on('error',()=>res.destroy()).pipe(res);
  }
  let html,status=200;
  if(p==='/')html=home(process.env.PREVIEW_REVIEWS==='1');
  else if(p==='/proekty/')html=catalog(u.searchParams);
  else if(pages.has(p))html=detail(pages.get(p));
  else if(p==='/stroitelstvo/'||p==='/kontakty/')html=information(p==='/kontakty/');
  else if(p==='/raschet/')html=form(houses.find(h=>String(h.id)===u.searchParams.get('house')),u.searchParams.get('topic'));
  else if(p==='/privacy/')html=privacy();
  else if(p==='/consent/')html=consent();
  else if(p==='/zhurnal/')html=articleIndex();
  else if (/^\/zhurnal\/[a-z]+\/$/.test(p)) html=journalArticle(p.split('/')[2]);
  if(!html){status=404;html=page('Страница не найдена','<section class="wrap"><h1>Страница не найдена</h1><a href="/proekty/">Перейти в каталог</a></section>');}
  res.writeHead(status,{'Content-Type':'text/html; charset=utf-8'});res.end(req.method==='HEAD'?undefined:html);
 }catch(error){console.error(error.message);if(!res.headersSent)res.writeHead(500);res.end();}
});
server.listen(Number(process.env.PORT??3101),process.env.HOST||'127.0.0.1',()=>console.log('Listening on http://'+server.address().address+':'+server.address().port));
