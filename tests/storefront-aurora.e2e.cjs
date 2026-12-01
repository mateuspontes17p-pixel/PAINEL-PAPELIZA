// Teste ponta a ponta das vitrines no modelo Aurora com duas lojas (Lápis de Cor e London).
// Sobe um servidor estático de public/ e simula o Supabase (REST, Storage e cliente JS) com regras de acesso por loja.
// Uso: node tests/storefront-aurora.e2e.cjs  (requer Playwright e Chrome; SHOTS=pasta para salvar capturas)
const {chromium}=require(process.env.PLAYWRIGHT||'playwright');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const ROOT=path.join(__dirname,'..','public'),SHOTS=process.env.SHOTS||null;
const SUPA='https://ipqawywfqydgyabcynbh.supabase.co';
const LAPIS='e1419ffd-709d-4242-925b-16e2a005ca7f',LONDON='5b1c0e4e-0000-4000-8000-00000000a001';
const db={
 stores:[{id:LAPIS,name:'Lápis de Cor',slug:'lapis-de-cor'},{id:LONDON,name:'London Papelaria & Presentes Criativos',slug:'london-papelaria'}],
 catalog_categories:[...['Cadernos','Escrita','Acessórios','Presentes'].map(name=>({store_id:LAPIS,name})),...['Agendas','Presentes'].map(name=>({store_id:LONDON,name}))],
 catalog_products:[
  ...[['caderno-rosa','Caderno Espiral Rosé','Cadernos',2490,0],['canetas-pastel','Kit Canetas Pastel','Escrita',1890,1],['planner-verde','Planner Botânico','Cadernos',3990,2],['estojo-lilas','Estojo Lavanda','Acessórios',2290,3],['blocos-adesivos','Blocos Adesivos Candy','Acessórios',1290,4],['kit-presente','Kit Novos Começos','Presentes',5990,5]]
   .map(([id,name,category,price_cents,image_index])=>({store_id:LAPIS,id,name,detail:name,category,price_cents,image_index,image_path:null,tag:'',visible:true,available:true,archived:false})),
  ...[['agenda-london','Agenda London 2027','Agendas',4590,2],['caneca-london','Caneca Criativa London','Presentes',3290,5],['kit-london','Kit Presente London','Presentes',7990,0],['planner-london','Planner London Azul','Agendas',5290,3],['marcador-london','Marcadores London','Presentes',1590,4],['oculto','Produto oculto London','Presentes',100,1]]
   .map(([id,name,category,price_cents,image_index],i)=>({store_id:LONDON,id,name,detail:name,category,price_cents,image_index,image_path:null,tag:i===0?'Novo':'',visible:id!=='oculto',available:true,archived:false}))
 ],
 storefront_settings:[],uploads:new Map()
};
let settingsInstalled=true;
const USERS={'lapis-admin':[LAPIS],'london-admin':[LONDON]};
const PNG=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==','base64');

function serve(){return new Promise(ok=>{const srv=http.createServer((req,res)=>{let p=decodeURIComponent(new URL(req.url,'http://x').pathname);if(p.endsWith('/'))p+='index.html';const file=path.join(ROOT,p);if(!file.startsWith(ROOT)||!fs.existsSync(file)){res.writeHead(404);res.end('not found');return}const type={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml'}[path.extname(file)]||'application/octet-stream';res.writeHead(200,{'content-type':type});fs.createReadStream(file).pipe(res)});srv.listen(0,'127.0.0.1',()=>ok(srv))})}

// Cliente Supabase simulado: mesmas chamadas do editor, enviadas para o "servidor" do teste.
const STUB=`
const call=body=>fetch('${SUPA}/__mock',{method:'POST',headers:{'content-type':'application/json','x-user':localStorage.getItem('test-user')||''},body:JSON.stringify(body)}).then(r=>r.json());
class Q{constructor(t){this.t=t;this.f=[];this.op='select'}
 select(){return this} eq(k,v){this.f.push([k,v]);return this} order(){return this}
 maybeSingle(){this.mode='maybe';return this} single(){this.mode='single';return this}
 upsert(record){this.op='upsert';this.record=record;return this}
 then(ok,err){return call({table:this.t,op:this.op,filters:this.f,record:this.record,mode:this.mode}).then(ok,err)}}
export function createClient(){return {
 from:t=>new Q(t),
 auth:{getUser:async()=>{const u=localStorage.getItem('test-user');return {data:{user:u?{id:u,email:u+'@example.test',email_confirmed_at:'2026-01-01'}:null},error:null}}},
 storage:{from:()=>({upload:async(path,blob)=>{const r=await fetch('${SUPA}/__upload/'+path,{method:'POST',headers:{'x-user':localStorage.getItem('test-user')||''},body:blob});return r.ok?{data:{path},error:null}:{data:null,error:{message:'denied',status:403}}}})}
}}`;

async function handle(route){
 const req=route.request(),url=new URL(req.url());
 if(url.hostname==='esm.sh')return route.fulfill({contentType:'text/javascript',body:STUB});
 const user=req.headers()['x-user']||'',allowed=USERS[user]||[];
 if(url.pathname==='/__mock'){
  const {table,op,filters,record,mode}=JSON.parse(req.postData());
  if(table==='storefront_settings'&&!settingsInstalled)return route.fulfill({json:{data:null,error:{code:'PGRST205',message:'Could not find the table public.storefront_settings'}}});
  if(op==='upsert'){
   if(!allowed.includes(record.store_id))return route.fulfill({json:{data:null,error:{code:'42501',message:'new row violates row-level security policy'}}});
   const i=db.storefront_settings.findIndex(r=>r.store_id===record.store_id),next={...(db.storefront_settings[i]||{}),...record};
   if(i<0)db.storefront_settings.push(next);else db.storefront_settings[i]=next;
   return route.fulfill({json:{data:next,error:null}});
  }
  let rows=db[table].filter(r=>table==='stores'?allowed.includes(r.id):allowed.includes(r.store_id));
  for(const [k,v] of filters)rows=rows.filter(r=>r[k]===v);
  if(mode==='maybe')return route.fulfill({json:{data:rows[0]||null,error:null}});
  if(mode==='single')return route.fulfill({json:rows.length===1?{data:rows[0],error:null}:{data:null,error:{message:'not single'}}});
  return route.fulfill({json:{data:rows,error:null}});
 }
 if(url.pathname.startsWith('/__upload/')){
  const p=decodeURIComponent(url.pathname.slice(10));
  if(!allowed.includes(p.split('/')[0]))return route.fulfill({status:403,json:{message:'denied'}});
  db.uploads.set(p,req.postDataBuffer());return route.fulfill({json:{Key:p}});
 }
 if(url.pathname.startsWith('/storage/v1/object/public/catalog-images/')){
  const p=decodeURIComponent(url.pathname.slice('/storage/v1/object/public/catalog-images/'.length));
  const body=db.uploads.get(p);return body?route.fulfill({contentType:'image/webp',body}):route.fulfill({status:404,body:''});
 }
 if(url.pathname.startsWith('/rest/v1/')){ // leitura pública (anon)
  const table=url.pathname.slice(9);
  if(table==='storefront_settings'&&!settingsInstalled)return route.fulfill({status:404,json:{code:'PGRST205'}});
  let rows=db[table].slice();
  for(const [k,v] of url.searchParams){if(!v.startsWith('eq.'))continue;rows=rows.filter(r=>String(r[k])===decodeURIComponent(v.slice(3)))}
  if(table==='catalog_products')rows=rows.filter(r=>r.visible&&!r.archived);
  if(table==='storefront_settings')rows=rows.filter(r=>r.published).map(r=>({published:r.published}));
  return route.fulfill({json:rows});
 }
 return route.fulfill({status:404,body:''});
}

async function open(browser,base,pathname,{width,height,user}){
 const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,isMobile:width<600,hasTouch:width<600});
 await context.route(/^https:\/\/(esm\.sh|ipqawywfqydgyabcynbh\.supabase\.co)\//,handle);
 await context.addInitScript(u=>{if(u)localStorage.setItem('test-user',u);window.__opened=[];window.open=(url)=>{window.__opened.push(url);return null}},user||'');
 const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base+pathname);return {page,context,errors};
}
const shot=async(page,name)=>{if(SHOTS){await page.evaluate(()=>Promise.race([Promise.all([...document.images].map(i=>i.decode().catch(()=>{}))),new Promise(r=>setTimeout(r,8000))]));await page.waitForTimeout(300);fs.mkdirSync(SHOTS,{recursive:true});await page.screenshot({path:path.join(SHOTS,name+'.png'),fullPage:false})}};

async function checkStore(browser,base,{route,name,phone,brand,productA,productB,excluded,width,height,label}){
 const {page,context,errors}=await open(browser,base,route,{width,height});
 await page.waitForSelector('#products .card');

 assert.equal(await page.title(),name+' — Papelaria');
 assert.equal(await page.locator('.shophead .mark img').getAttribute('alt'),name);
 assert.equal(await page.evaluate(()=>getComputedStyle(document.getElementById('app')).getPropertyValue('--brand').trim()),brand);
 const strip=await page.evaluate(()=>getComputedStyle(document.querySelector('.pinkStrip')).backgroundColor);
 const names=await page.locator('#products .card h3').allTextContents();
 assert.ok(names.includes(productA)&&names.includes(productB),label+': catálogo próprio');
 for(const x of excluded)assert.ok(!names.includes(x),label+': não mostra '+x);
 assert.ok(await page.locator('.categoryPic img, .categoryPic .catSprite').count()>=2,label+': categorias com imagem redonda');
 // Banner intermediário logo após a primeira linha completa
 const cols=await page.evaluate(()=>getComputedStyle(document.getElementById('products')).gridTemplateColumns.split(' ').length);
 const midIndex=await page.evaluate(()=>[...document.getElementById('products').children].findIndex(n=>n.matches('.midBanner,.catalogGallery')));
 const total=await page.locator('#products .card').count();
 assert.equal(midIndex,total>cols?cols:-1,label+': banner entre linhas completas ('+cols+' colunas)');
 // Cabeçalho: celular com logo centralizada e compacta ao rolar; desktop com busca no cabeçalho
 if(width<600){
  const centered=await page.evaluate(()=>{const m=document.querySelector('.shophead .mark').getBoundingClientRect(),h=document.querySelector('.shophead').getBoundingClientRect();return Math.abs((m.left+m.right)/2-(h.left+h.right)/2)});
  assert.ok(centered<40,label+': logo centralizada no celular ('+centered+'px)');
  await shot(page,label+'-celular-topo');
  await page.mouse.wheel(0,900);await page.waitForTimeout(400);
  assert.equal(await page.locator('.shophead.compact').count(),1,label+': cabeçalho compacto ao rolar');
  const left=await page.evaluate(()=>document.querySelector('.shophead .mark').getBoundingClientRect().left);
  assert.ok(left<120,label+': logo à esquerda ao rolar');
  assert.ok(await page.locator('#cart').isVisible()&&await page.locator('#navShop').isVisible(),label+': menu e carrinho acessíveis');
  await shot(page,label+'-celular-rolado');
 }else{
  assert.equal(await page.locator('.shophead>.search').count(),1,label+': busca no cabeçalho (desktop)');
  assert.ok(await page.locator('.desktopNav').isVisible(),label+': barra de categorias');
  await shot(page,label+'-desktop');
 }
 // Carrinho → WhatsApp da própria loja
 await page.locator('#products .card',{hasText:productA}).locator('.add').click();
 await page.locator('#products .card',{hasText:productB}).locator('.add').click();
 await page.locator('#cart').click();
 assert.equal(await page.locator('.cartRow').count(),2);
 assert.equal(await page.locator('.cartRow .cartThumb').count(),2,label+': miniaturas no carrinho');
 await page.locator('.cartRow',{hasText:productA}).getByRole('button',{name:'Aumentar quantidade de '+productA}).click();
 assert.equal(await page.locator('.cartRow',{hasText:productA}).locator('.stepper span').textContent(),'2');
 await shot(page,label+'-carrinho-'+(width<600?'celular':'desktop'));
 await page.locator('#buyer').fill('Cliente Teste');await page.locator('.checkout').click();
 const opened=await page.evaluate(()=>window.__opened);
 assert.equal(opened.length,1);assert.ok(opened[0].startsWith('https://wa.me/'+phone+'?text='),label+': WhatsApp correto '+opened[0].slice(0,40));
 const msg=decodeURIComponent(opened[0].split('text=')[1]);
 assert.ok(msg.includes('2 × '+productA)&&msg.includes('1 × '+productB)&&msg.includes('Total:'),label+': mensagem com itens e total');
 assert.deepEqual(errors,[],label+': sem erros de JavaScript');
 await context.close();
 return {strip};
}

(async()=>{
 const srv=await serve(),base='http://127.0.0.1:'+srv.address().port;
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});
 const lapis={route:'/vitrine/index.html',name:'Lápis de Cor',phone:'554399953336',brand:'#69509c',productA:'Kit Canetas Pastel',productB:'Planner Botânico',excluded:['Agenda London 2027']};
 const london={route:'/london/index.html',name:'London Papelaria & Presentes Criativos',phone:'5543996654884',brand:'#07558a',productA:'Agenda London 2027',productB:'Caneca Criativa London',excluded:['Kit Canetas Pastel','Produto oculto London']};
 try{
  for(const [w,h] of [[1366,900],[390,844]]){
   await checkStore(browser,base,{...lapis,width:w,height:h,label:'lapis'});
   await checkStore(browser,base,{...london,width:w,height:h,label:'london'});
  }
  console.log('PASS: Lápis de Cor e London no modelo Aurora (desktop 1366 e celular 390): dados, catálogo, categorias, banner entre linhas, cabeçalho, carrinho e WhatsApp de cada loja.');

  // Editor: conta da Lápis edita só a Lápis
  const ed=await open(browser,base,'/modelos/aurora/editor.html?loja=lapis-de-cor',{width:1366,height:900,user:'lapis-admin'});
  await ed.page.waitForSelector('#app .card');
  assert.equal(await ed.page.locator('#f-phone').inputValue(),'554399953336');
  await ed.page.locator('#f-name').fill('Lápis de Cor Teste');
  await ed.page.locator('#f-notice-0').fill('Frete grátis no bairro');
  await ed.page.locator('#auto-stripColor').uncheck();
  await ed.page.locator('#f-stripColor').evaluate((el)=>{el.value='#1d7a3a';el.dispatchEvent(new Event('input',{bubbles:true}))});
  await ed.page.getByText('Banner inicial (carrossel)').click();
  await ed.page.locator('#f-title').fill('Volta às aulas Lápis');
  await ed.page.locator('#f-logo').setInputFiles({name:'logo.png',mimeType:'image/png',buffer:PNG});
  await ed.page.waitForFunction(()=>/Logo aplicada/.test(document.getElementById('status').textContent));
  assert.equal(await ed.page.locator('#app .shopName').first().textContent(),'Lápis de Cor Teste','prévia ao vivo');
  await shot(ed.page,'editor-lapis');
  await ed.page.locator('#publish').click();
  await ed.page.waitForFunction(()=>/Publicado/.test(document.getElementById('status').textContent));
  const saved=db.storefront_settings.find(r=>r.store_id===LAPIS);
  assert.equal(saved.published.name,'Lápis de Cor Teste');assert.ok(saved.published.logo.startsWith(LAPIS+'/vitrine/'),'logo na pasta da própria loja');
  assert.equal(db.storefront_settings.filter(r=>r.store_id===LONDON).length,0,'London intacta no banco');
  await ed.context.close();

  const denied=await open(browser,base,'/modelos/aurora/editor.html?loja=london-papelaria',{width:1366,height:900,user:'lapis-admin'});
  await denied.page.waitForFunction(()=>/não tem acesso/.test(document.getElementById('gate')?.textContent||''));
  await denied.context.close();

  // Vitrines depois da publicação: Lápis mudou, London continua igual
  const after=await open(browser,base,'/vitrine/index.html',{width:1366,height:900});
  await after.page.waitForSelector('#products .card');
  assert.equal(await after.page.title(),'Lápis de Cor Teste — Papelaria');
  assert.ok((await after.page.locator('.pinkStrip').textContent()).includes('Frete grátis no bairro'));
  assert.equal(await after.page.evaluate(()=>getComputedStyle(document.querySelector('.pinkStrip')).backgroundColor),'rgb(29, 122, 58)','faixa com cor manual');
  assert.ok((await after.page.locator('.shophead .mark img').getAttribute('src')).includes('/catalog-images/'+LAPIS+'/vitrine/'));
  await shot(after.page,'lapis-publicada');await after.context.close();
  const lon=await checkStore(browser,base,{...london,width:1366,height:900,label:'london-depois'});
  assert.notEqual(lon.strip,'rgb(29, 122, 58)','London não herdou a cor da Lápis');
  console.log('PASS: editor publica só na loja autorizada; logo na pasta da loja; London intacta; conta sem acesso é bloqueada.');

  // Sem a tabela de aparência instalada: vitrines seguem com o padrão; editor avisa e não salva
  settingsInstalled=false;
  await checkStore(browser,base,{...lapis,width:1366,height:900,label:'lapis-sem-tabela'});
  const noTable=await open(browser,base,'/modelos/aurora/editor.html?loja=lapis-de-cor',{width:1366,height:900,user:'lapis-admin'});
  await noTable.page.waitForSelector('#app .card');
  assert.match(await noTable.page.locator('#status').textContent(),/ainda não foi instalada/);
  assert.equal(await noTable.page.locator('#publish').isDisabled(),true);
  await noTable.context.close();
  console.log('PASS: sem a tabela instalada, as vitrines usam o padrão de cada loja e o editor bloqueia o salvamento com aviso.');
 }finally{await browser.close();srv.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
