// Motor compartilhado das vitrines Papeliza no modelo Aurora.
// Usado pelas vitrines publicadas (/vitrine/, /london/, /loja/) e pela prévia do editor no painel.
// Todo texto vindo da loja entra com textContent; URLs passam por safeURL/resolveImage.

const paths={bag:'M4 8h16l1 13H3z M8 9V6a4 4 0 0 1 8 0v3',chat:'M3 21l1-5A9 9 0 1 1 8 20z M8 7q0 7 8 9l1-3-3-1-1 1-2-2 1-1-2-3z',search:'M16 16l5 5 M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',pencil:'m5 16 11-12 4 4L9 20l-6 1z M14 6l4 4 M5 16l4 4',menu:'M3 6h18M3 12h18M3 18h18',user:'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M3 21v-3a5 5 0 0 1 5-5h8a5 5 0 0 1 5 5v3z',trash:'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 10v7m4-7v7'};
export const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>';

export const LIMITS={name:70,city:70,address:200,phone:20,title:90,sub:140,notice:80,about:1200,tagline:140,midTitle:60,midText:90};
export const DEFAULT_NOTICES=['Escolha seus produtos e adicione ao carrinho','Finalize seu pedido no WhatsApp','Atendimento direto com a loja'];
const HEX=/^#[0-9a-f]{6}$/i;

export const money=n=>(n/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
export const slugify=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const text=(v,max)=>typeof v==='string'?v.trim().slice(0,max):'';
const color=(v,fallback)=>typeof v==='string'&&HEX.test(v)?v.toLowerCase():fallback;

/** Aceita https, caminho do próprio site (/...) ou caminho do Storage da própria loja (<store_id>/...). */
export function safeImage(v,storeId){
 if(typeof v!=='string'||!v||v.length>600)return '';
 if(v.startsWith('/')&&!v.startsWith('//')&&!v.includes('..'))return v;
 if(/^https:\/\//i.test(v))return v;
 // Prévia do painel: imagem escolhida e ainda não enviada (URL local criada pelo próprio navegador).
 if(/^blob:https?:\/\/[^\s]+$/i.test(v))return v;
 if(storeId&&v.startsWith(storeId+'/')&&!v.includes('..'))return v;
 return '';
}
export function safeLink(v){try{const u=new URL(v);return u.protocol==='https:'?u.href:''}catch{return ''}}

/** Normaliza a configuração de aparência: o que não for válido volta ao padrão da loja. */
export function normalizeSettings(raw,base,storeId){
 const r=raw&&typeof raw==='object'?raw:{},b=base||{};
 const pick=(k,max)=>{const v=text(r[k],max);return v||text(b[k],max)};
 const list=(k,fn,n=3)=>{const src=Array.isArray(r[k])?r[k]:(Array.isArray(b[k])?b[k]:[]);return src.map(fn).filter(Boolean).slice(0,n)};
 const primary=color(r.primary,color(b.primary,'#007c83'));
 return {
  name:pick('name',LIMITS.name),city:pick('city',LIMITS.city),address:pick('address',LIMITS.address),
  phone:pick('phone',LIMITS.phone),
  logo:safeImage(r.logo,storeId)||safeImage(b.logo,storeId),
  primary,accent:color(r.accent,color(b.accent,'#ffcf4b')),
  stripColor:color(r.stripColor,color(b.stripColor,'')),navColor:color(r.navColor,color(b.navColor,'')),
  notices:list('notices',v=>text(v,LIMITS.notice)).length?list('notices',v=>text(v,LIMITS.notice)):DEFAULT_NOTICES.slice(),
  title:pick('title',LIMITS.title),sub:pick('sub',LIMITS.sub),
  heroImages:list('heroImages',v=>safeImage(v,storeId)),
  midImages:list('midImages',v=>safeImage(v,storeId)),
  midTitle:pick('midTitle',LIMITS.midTitle),midText:pick('midText',LIMITS.midText),
  about:pick('about',LIMITS.about),tagline:pick('tagline',LIMITS.tagline),
  instagram:safeLink(r.instagram)||safeLink(b.instagram),facebook:safeLink(r.facebook)||safeLink(b.facebook),
  youtube:safeLink(r.youtube)||safeLink(b.youtube),tiktok:safeLink(r.tiktok)||safeLink(b.tiktok),
  maps:safeLink(r.maps)||safeLink(b.maps),
  sprite:safeImage(b.sprite,storeId)
 };
}

/** Número do WhatsApp no formato internacional (55 + DDD + número) ou '' se inválido. */
export function whatsappNumber(phone){let n=String(phone||'').replace(/\D/g,'');if(n.length>11&&n.startsWith('55'))n=n.slice(2);return /^[1-9]\d{9,10}$/.test(n)?'55'+n:''}
export function whatsappURL(phone,message){const n=whatsappNumber(phone);return n?'https://wa.me/'+n+'?text='+encodeURIComponent(message):''}

/** Cor de texto legível sobre a cor de fundo. */
export function ink(hex){if(!HEX.test(hex||''))return '#ffffff';const v=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return v[0]*.2126+v[1]*.7152+v[2]*.0722>.179?'#14292d':'#ffffff'}

/** Duas cores predominantes de uma imagem (logo), ignorando fundo branco/transparente. */
export function palette(data){const bins=new Map();for(let i=0;i<data.length;i+=4){if(data[i+3]<130)continue;const rgb=[data[i],data[i+1],data[i+2]];if(Math.min(...rgb)>238)continue;const key=rgb.map(x=>x>>5).join(',');const bin=bins.get(key)||[0,0,0,0];bin[0]++;rgb.forEach((n,j)=>bin[j+1]+=n);bins.set(key,bin)}const colors=[...bins.values()].sort((a,b)=>b[0]-a[0]).map(b=>b.slice(1).map(x=>Math.round(x/b[0])));const main=colors[0]||[0,124,131],other=colors.find(a=>a.reduce((s,x,i)=>s+(x-main[i])**2,0)>9000);const hex=a=>'#'+a.map(x=>x.toString(16).padStart(2,'0')).join('');return [hex(main),other?hex(other):ink(hex(main))]}

/** Redimensiona e comprime uma imagem para WebP (máx. `maxSide` px e `maxBytes`). */
export async function compressImage(file,{maxSide=1440,maxBytes=900000}={}){
 if(!['image/png','image/jpeg','image/webp'].includes(file.type))throw Error('Escolha uma imagem PNG, JPG ou WebP.');
 const url=URL.createObjectURL(file);
 try{
  const photo=new Image();photo.src=url;await photo.decode();
  const canvas=document.createElement('canvas');let scale=Math.min(1,maxSide/Math.max(photo.width,photo.height));
  for(let attempt=0;attempt<6;attempt++){
   canvas.width=Math.max(1,Math.round(photo.width*scale));canvas.height=Math.max(1,Math.round(photo.height*scale));
   const ctx=canvas.getContext('2d');ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(photo,0,0,canvas.width,canvas.height);
   const blob=await new Promise(ok=>canvas.toBlob(ok,'image/webp',.82));
   if(blob&&blob.size<=maxBytes)return {blob,canvas};
   scale*=.75;
  }
  throw Error('A imagem é grande demais mesmo após compactar.');
 }finally{URL.revokeObjectURL(url)}
}

const running=new Map();
setInterval(()=>{for(const [host,advance] of running){if(!host.isConnected)running.delete(host);else if(!document.hidden)advance()}},5000);
/** Carrossel com pontos, pausa e gesto de arrastar. */
export function mountGallery(host,items,label){
 running.delete(host);host.replaceChildren();if(!items.length)return;
 host.classList.add('gallery');host.setAttribute('role','region');host.setAttribute('aria-label',label);
 const slides=items.map((item,i)=>{if(item instanceof HTMLElement)return item;const img=document.createElement('img');img.className='galleryPhoto';img.src=item;img.alt=label+' — imagem '+(i+1)+' de '+items.length;img.decoding='async';return img});
 host.append(...slides);let index=0,paused=matchMedia('(prefers-reduced-motion: reduce)').matches;const buttons=[];
 const show=n=>{index=(n+slides.length)%slides.length;slides.forEach((s,i)=>s.hidden=i!==index);buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)))};
 if(slides.length>1){
  const controls=document.createElement('div');controls.className='slideControls';host.append(controls);
  slides.forEach((_,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label','Mostrar item '+(i+1));b.onclick=()=>show(i);buttons.push(b);controls.append(b)});
  const pause=document.createElement('button');pause.type='button';pause.className='play';const lbl=()=>{pause.textContent=paused?'▶':'Ⅱ';pause.setAttribute('aria-label',paused?'Reproduzir':'Pausar')};pause.onclick=()=>{paused=!paused;lbl()};lbl();controls.append(pause);
  let start=0;host.ontouchstart=e=>{start=e.touches[0].clientX};host.ontouchend=e=>{const d=e.changedTouches[0].clientX-start;if(Math.abs(d)>40)show(index+(d<0?1:-1))};
  running.set(host,()=>{if(!paused)show(index+1)});
 }
 show(0);
}

const MARKUP=`<article id="shop">
<div class="pinkStrip"></div>
<header class="shophead"><button id="navShop" type="button" aria-label="Abrir menu da loja" aria-haspopup="dialog">${icon('menu')}</button><div class="centerBrand"><div class="mark"></div><div class="storetitle"><b class="shopName"></b><small class="city"></small></div></div><div class="headActions"><button id="shopInfo" type="button" aria-label="Dados da loja">${icon('user')}</button><button id="cart" type="button" aria-label="Abrir carrinho">${icon('bag')}<b id="count">0</b></button></div></header>
<label class="search">${icon('search')}<input aria-label="Buscar produtos" id="query" type="search" placeholder="Buscar produtos" autocomplete="off"></label>
<div class="storebody"><div id="heroGallery"></div><nav class="categoryStrip" aria-label="Categorias de produtos"><h2>Compre por categoria</h2><div class="filters" id="filters"></div></nav><div class="cataloghead"><h2>Produtos</h2><p id="results" role="status"></p></div><div class="grid" id="products"></div></div>
<footer><section id="aboutStore" class="aboutStore"><h2>✿ Olá, tudo bem? ✿</h2><p id="aboutText"></p></section><nav id="socialLinks" aria-label="Redes sociais e contato"></nav><div class="footerInfo"><section><h3 class="shopName"></h3><p id="tagline"></p></section><section><h3>Informações</h3><a href="#aboutStore">Quem somos</a><button type="button" id="all">Ver todos os produtos</button><button type="button" id="footCart">Meu carrinho</button></section><section><h3>Entre em contato</h3><p class="city"></p><p id="footAddr"></p><a id="mapLink" target="_blank" rel="noopener noreferrer" hidden>Ver no mapa</a><button type="button" id="footPhone"></button></section></div></footer>
<button id="wa" type="button" aria-label="Falar no WhatsApp">${icon('chat')}<span>WhatsApp</span></button></article>
<dialog id="modal"><button id="close" type="button" aria-label="Fechar">×</button><div id="content"></div></dialog><div id="toast" role="status"></div>`;

/**
 * Monta a vitrine em `root`.
 * @param {HTMLElement} root
 * @param {{store:{id:string,slug:string,name:string}, settings:object, catalog:{products:Array,categories:string[]}, resolveImage:(v:string)=>string, categoryImage?:(name:string)=>string, preview?:boolean}} opts
 */
export function mountShop(root,opts){
 root.innerHTML=MARKUP;
 const q=s=>root.querySelector(s),$=id=>root.querySelector('#'+id);
 let {store,settings,catalog}=opts;const resolve=v=>v?opts.resolveImage(v):'';
 let category='Todos',buyer='',timer;
 const cartKey='papeliza:carrinho:'+store.slug;
 let cart={};try{if(!opts.preview)cart=JSON.parse(localStorage.getItem(cartKey)||'{}')||{}}catch{}
 const saveCart=()=>{if(opts.preview)return;try{localStorage.setItem(cartKey,JSON.stringify(cart))}catch{}};
 const products=()=>catalog.products.filter(p=>p.available!==false);
 const byId=id=>catalog.products.find(p=>p.id===id);

 function toast(s){const t=$('toast');t.textContent=s;t.style.display='block';clearTimeout(timer);timer=setTimeout(()=>t.style.display='none',1800)}
 function modal(build){const c=$('content');c.replaceChildren();build(c);if(!$('modal').open)$('modal').showModal()}
 $('close').onclick=()=>$('modal').close();

 function productImage(p,cls){
  const node=document.createElement('div');node.className=cls;node.setAttribute('role','img');node.setAttribute('aria-label',p.name);
  if(typeof p.image==='string'&&p.image){node.style.backgroundImage='url('+JSON.stringify(p.image)+')';node.style.backgroundSize='cover';node.style.backgroundPosition='center'}
  else if(settings.sprite){const i=Number(p.image)||0;node.style.backgroundImage='url('+JSON.stringify(settings.sprite)+')';node.style.backgroundSize='300% 200%';node.style.backgroundPosition=[0,50,100][i%3]+'% '+(i%6<3?0:100)+'%'}
  else{node.classList.add('noPhoto');node.textContent=p.name.slice(0,1)}
  return node;
 }
 function categoryPic(name){
  const custom=opts.categoryImage?.(name);const first=catalog.products.find(p=>p.category===name&&typeof p.image==='string'&&p.image);
  const pic=document.createElement('span');pic.className='categoryPic';
  if(custom||first){const img=document.createElement('img');img.alt='';img.loading='lazy';img.src=custom||first.image;pic.append(img)}
  else{const p=catalog.products.find(x=>x.category===name);pic.append(p?productImage(p,'catSprite'):Object.assign(document.createElement('b'),{textContent:name.slice(0,1)}))}
  return pic;
 }

 function draw(){
  const st=root.style,brand=settings.primary,strip=settings.stripColor||brand,nav=settings.navColor||brand;
  st.setProperty('--brand',brand);st.setProperty('--accent',settings.accent);st.setProperty('--ink',ink(brand));st.setProperty('--accentInk',ink(settings.accent));
  st.setProperty('--header-fill',strip);st.setProperty('--header-ink',ink(strip));st.setProperty('--nav-fill',nav);st.setProperty('--nav-ink',ink(nav));
  root.classList.add('brandHeader');
  root.querySelectorAll('.shopName').forEach(e=>e.textContent=settings.name);root.querySelectorAll('.city').forEach(e=>e.textContent=settings.city);
  const mark=q('.mark');mark.innerHTML=icon('pencil');const logo=resolve(settings.logo);if(logo){const im=new Image();im.src=logo;im.alt=settings.name;mark.replaceChildren(im)}
  // Avisos
  mountGallery(q('.pinkStrip'),settings.notices.map(m=>Object.assign(document.createElement('strong'),{textContent:m})),'Avisos da loja');
  // Banner inicial
  const heroImages=settings.heroImages.map(resolve).filter(Boolean);
  const hero=document.createElement('div');hero.className='hero';const ht=document.createElement('div');ht.className='herotext';ht.append(Object.assign(document.createElement('h2'),{textContent:settings.title}),Object.assign(document.createElement('p'),{textContent:settings.sub}));hero.append(ht);
  hero.style.background='linear-gradient(120deg,color-mix(in srgb,var(--brand) 18%,white),color-mix(in srgb,var(--accent) 35%,white))';
  mountGallery($('heroGallery'),heroImages.length?heroImages:[hero],'Banner inicial');
  // Rodapé
  $('aboutText').textContent=settings.about||('Somos a '+settings.name+(settings.city?', de '+settings.city:'')+'. Escolha seus produtos e fale com a gente pelo WhatsApp.');
  $('tagline').textContent=settings.tagline||'Materiais para estudar, organizar e criar.';
  $('footAddr').textContent=settings.address;$('footPhone').textContent=settings.phone?'WhatsApp: '+settings.phone:'';$('footPhone').hidden=!settings.phone;
  const map=$('mapLink');map.hidden=!settings.maps;if(settings.maps)map.href=settings.maps;
  const links=$('socialLinks');links.replaceChildren();
  for(const [key,label,symbol] of [['facebook','Facebook','f'],['instagram','Instagram','◎'],['youtube','YouTube','▶'],['tiktok','TikTok','♪']]){if(!settings[key])continue;const a=document.createElement('a');a.href=settings[key];a.target='_blank';a.rel='noopener noreferrer';a.title=label;a.setAttribute('aria-label',label);a.textContent=symbol;links.append(a)}
  const c=document.createElement('button');c.type='button';c.innerHTML=icon('chat');c.title='WhatsApp';c.setAttribute('aria-label','WhatsApp');c.onclick=()=>$('wa').click();links.append(c);
  if(!opts.preview)document.title=settings.name+' — Papelaria';
  drawFilters();renderProducts();drawNav();
 }
 function drawFilters(){
  const names=['Todos',...catalog.categories.filter(n=>catalog.products.some(p=>p.category===n&&p.available!==false))];
  $('filters').replaceChildren(...names.map(name=>{const b=document.createElement('button');b.type='button';b.dataset.category=name;b.append(name==='Todos'?Object.assign(document.createElement('span'),{className:'categoryPic all',innerHTML:icon('bag')}):categoryPic(name),Object.assign(document.createElement('span'),{textContent:name}));return b}));
 }
 function midBanner(){
  const imgs=settings.midImages.map(resolve).filter(Boolean);
  if(imgs.length){const g=document.createElement('section');g.className='catalogGallery';mountGallery(g,imgs,'Destaques da loja');return g}
  const s=document.createElement('section');s.className='artBanner midBanner';const copy=document.createElement('div');copy.className='bannerCopy';
  copy.append(Object.assign(document.createElement('h2'),{textContent:settings.midTitle||'Peça pelo WhatsApp'}),Object.assign(document.createElement('p'),{textContent:settings.midText||'Monte seu carrinho e envie direto para a loja.'}));
  const btn=document.createElement('button');btn.type='button';btn.textContent='Ver carrinho';btn.onclick=showCart;copy.append(btn);s.append(copy);return s;
 }
 function columns(){const g=$('products');const cols=getComputedStyle(g).gridTemplateColumns.split(' ').filter(Boolean).length;return Math.max(1,cols||2)}
 function renderProducts(){
  const term=slugify($('query').value);
  const list=products().filter(p=>(category==='Todos'||p.category===category)&&(!term||slugify(p.name+' '+p.category+' '+(p.detail||'')).includes(term)));
  const grid=$('products');grid.replaceChildren();$('results').textContent=list.length+' produto'+(list.length===1?'':'s');
  if(!list.length){grid.append(Object.assign(document.createElement('p'),{className:'emptyGrid',textContent:'Nenhum produto encontrado.'}))}
  list.forEach(p=>{
   const card=document.createElement('div');card.className='card';card.append(productImage(p,'pimg'));
   if(p.tag)card.append(Object.assign(document.createElement('b'),{className:'sale',textContent:p.tag}));
   const info=document.createElement('div');info.className='info';info.append(Object.assign(document.createElement('small'),{textContent:p.category}),Object.assign(document.createElement('h3'),{textContent:p.name}),Object.assign(document.createElement('div'),{className:'price',textContent:money(p.priceCents)}));
   const add=document.createElement('button');add.type='button';add.className='add';add.textContent='+ Adicionar';add.setAttribute('aria-label','Adicionar '+p.name+' ao carrinho');add.onclick=()=>{change(p.id,1);toast(p.name+' adicionado ao carrinho')};info.append(add);card.append(info);grid.append(card);
  });
  const cols=columns();
  if(category==='Todos'&&!term&&list.length>cols)grid.children[cols-1].after(midBanner());
  for(const b of $('filters').children){const on=b.dataset.category===category;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on))}
 }
 function count(){$('count').textContent=Object.entries(cart).reduce((n,[id,q])=>n+(byId(id)?.available!==false&&byId(id)?q:0),0)}
 function change(id,d){const q=Math.min(99,Math.max(0,(cart[id]||0)+d));if(q)cart[id]=q;else delete cart[id];saveCart();count()}
 function openWhatsApp(message){const url=whatsappURL(settings.phone,message);if(!url){toast('Esta loja ainda não informou o WhatsApp.');return null}window.open(url,'_blank','noopener');return url}
 $('wa').onclick=()=>openWhatsApp('Olá! Gostaria de saber mais sobre os produtos da '+settings.name+'.');
 function showCart(){
  const items=Object.entries(cart).map(([id,q])=>({p:byId(id),q})).filter(x=>x.p&&x.p.available!==false&&x.q>0);
  const total=items.reduce((n,x)=>n+x.q*x.p.priceCents,0);
  modal(c=>{
   const head=document.createElement('div');head.className='cartTitle';head.innerHTML='<i>'+icon('bag')+'</i>';head.append(Object.assign(document.createElement('h2'),{textContent:'Carrinho de compras'}));c.append(head);
   if(!items.length){c.append(Object.assign(document.createElement('p'),{className:'emptyCart',textContent:'Seu carrinho está vazio.'}))}
   else{
    const ul=document.createElement('ul');ul.className='cartList';
    for(const {p,q} of items){
     const li=document.createElement('li');li.className='cartRow';li.append(productImage(p,'cartThumb'));
     const data=document.createElement('div');data.className='itemData';data.append(Object.assign(document.createElement('strong'),{textContent:p.name}),Object.assign(document.createElement('small'),{textContent:money(p.priceCents)+' / un.'}));
     const foot=document.createElement('div');foot.className='itemFoot';const step=document.createElement('div');step.className='stepper';
     const minus=Object.assign(document.createElement('button'),{type:'button',textContent:'−'});minus.setAttribute('aria-label','Diminuir quantidade de '+p.name);minus.onclick=()=>{change(p.id,-1);showCart()};
     const plus=Object.assign(document.createElement('button'),{type:'button',textContent:'+'});plus.setAttribute('aria-label','Aumentar quantidade de '+p.name);plus.onclick=()=>{change(p.id,1);showCart()};
     step.append(minus,Object.assign(document.createElement('span'),{textContent:String(q)}),plus);foot.append(step,Object.assign(document.createElement('b'),{textContent:money(q*p.priceCents)}));data.append(foot);
     const rm=document.createElement('button');rm.type='button';rm.className='removeItem';rm.innerHTML=icon('trash');rm.setAttribute('aria-label','Remover '+p.name);rm.onclick=()=>{change(p.id,-q);showCart()};
     li.append(data,rm);ul.append(li);
    }
    const sum=document.createElement('div');sum.className='orderSummary';const gt=document.createElement('div');gt.className='grandTotal';gt.append('Total ',Object.assign(document.createElement('strong'),{textContent:money(total)}));sum.append(gt);
    const form=document.createElement('form');form.id='order';const lbl=document.createElement('label');lbl.textContent='Seu nome';const inp=Object.assign(document.createElement('input'),{id:'buyer',required:true,maxLength:80,autocomplete:'given-name',value:buyer});inp.oninput=()=>buyer=inp.value;lbl.append(inp);
    const send=document.createElement('button');send.className='checkout';send.innerHTML=icon('chat');send.append(' Finalizar pedido no WhatsApp');form.append(lbl,send);
    form.onsubmit=e=>{e.preventDefault();if(!buyer.trim())return;openWhatsApp('Olá! Sou '+buyer.trim()+' e gostaria de fazer este pedido na '+settings.name+':\n'+items.map(x=>x.q+' × '+x.p.name+' — '+money(x.q*x.p.priceCents)).join('\n')+'\nTotal: '+money(total))};
    c.append(ul,sum,form);
   }
   const more=Object.assign(document.createElement('button'),{type:'button',id:'continueShopping',textContent:'Ver mais produtos'});more.onclick=()=>$('modal').close();c.append(more);
  });
 }
 $('cart').onclick=$('footCart').onclick=showCart;
 $('footPhone').onclick=()=>$('wa').click();
 $('filters').onclick=e=>{const b=e.target.closest('[data-category]');if(b){category=b.dataset.category;renderProducts()}};
 $('query').oninput=renderProducts;
 $('all').onclick=()=>{category='Todos';$('query').value='';renderProducts();$('filters').scrollIntoView({block:'start'})};
 const jumpTo=sel=>{if($('modal').open)$('modal').close();q(sel)?.scrollIntoView({block:'start'})};
 $('shopInfo').onclick=()=>jumpTo('#shop footer');
 $('navShop').onclick=()=>modal(c=>{
  c.append(Object.assign(document.createElement('h2'),{textContent:'Menu da loja'}));const nav=document.createElement('nav');nav.className='storeMenu';
  const add=(label,fn)=>{const b=Object.assign(document.createElement('button'),{type:'button',textContent:label});b.onclick=fn;nav.append(b)};
  add('Todos os produtos',()=>{category='Todos';$('query').value='';renderProducts();jumpTo('.cataloghead')});
  for(const name of catalog.categories.filter(n=>catalog.products.some(p=>p.category===n&&p.available!==false)))add(name,()=>{category=name;$('query').value='';renderProducts();jumpTo('.cataloghead')});
  add('Dados da loja e contato',()=>jumpTo('#shop footer'));add('Meu carrinho',showCart);c.append(nav);
 });
 // Navegação de categorias (desktop) e posição da busca
 const head=q('.shophead'),search=q('#shop>.search'),dnav=document.createElement('nav');dnav.className='desktopNav';dnav.setAttribute('aria-label','Categorias da vitrine');head.after(dnav);
 function drawNav(){
  dnav.replaceChildren();const add=(label,fn)=>{const b=Object.assign(document.createElement('button'),{type:'button',textContent:label});b.onclick=fn;dnav.append(b)};
  add('Categorias',()=>$('navShop').click());add('Início',()=>q('.pinkStrip').scrollIntoView());
  add('Produtos',()=>{category='Todos';$('query').value='';renderProducts();jumpTo('.cataloghead')});
  for(const name of catalog.categories.filter(n=>catalog.products.some(p=>p.category===n&&p.available!==false)).slice(0,8))add(name,()=>{category=name;$('query').value='';renderProducts();jumpTo('.cataloghead')});
 }
 const wide=matchMedia('(min-width:840px)');
 const arrange=()=>{if(wide.matches)head.querySelector('.headActions').before(search);else dnav.after(search)};
 wide.addEventListener('change',()=>{arrange();renderProducts()});arrange();
 // Logo centralizada no celular; ao rolar, cabeçalho compacto com logo à esquerda
 // Histerese: compacta depois de passar 120px da faixa e só volta acima dela, evitando oscilação com a mudança de altura.
 const marker=q('.pinkStrip');let compact=false,ticking=false;
 const edge=()=>marker.getBoundingClientRect().bottom+scrollY;
 const onScroll=()=>{ticking=false;const y=scrollY;if(!compact&&y>edge()+120)compact=true;else if(compact&&y<edge())compact=false;head.classList.toggle('compact',compact)};
 addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(onScroll)}},{passive:true});onScroll();
 let lastCols=0;new ResizeObserver(()=>{const c=columns();if(c!==lastCols){lastCols=c;renderProducts()}}).observe($('products'));

 count();draw();
 return {
  update(next){settings=next;draw();count()},
  setCatalog(next){catalog=next;drawFilters();renderProducts();drawNav();count()},
  get settings(){return settings}
 };
}
