const $=id=>document.getElementById(id);
const paths={shop:'M3 10v10h18V10 M2 9l2-6h16l2 6 M2 9q2 5 5 0 2 5 5 0 2 5 5 0 3 5 5 0 M8 20v-6h5v6',help:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20 M9 9a3 3 0 1 1 5 2c-2 1-2 2-2 3 M12 17h.01',sliders:'M3 6h7m4 0h7M3 12h13m4 0h1M3 18h3m4 0h11M10 3v6m6 0v6M6 15v6',eye:'M2 12q10-15 20 0-10 15-20 0 M15 12a3 3 0 1 0-6 0 3 3 0 0 0 6 0',upload:'M12 16V3m-5 5 5-5 5 5M4 15v5h16v-5',spark:'m12 3 2 6 6 2-6 2-2 6-2-6-6-2 6-2z M20 2v4m-2-2h4',bag:'M4 8h16l1 13H3z M8 9V6a4 4 0 0 1 8 0v3',chat:'M3 21l1-5A9 9 0 1 1 8 20z M8 7q0 7 8 9l1-3-3-1-1 1-2-2 1-1-2-3z',search:'M16 16l5 5 M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',pencil:'m5 16 11-12 4 4L9 20l-6 1z M14 6l4 4 M5 16l4 4'};
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>';
document.querySelectorAll('[data-i]').forEach(e=>e.innerHTML=icon(e.dataset.i));
const catalog=[['Mochila Escolar','Mochilas',14990],['Kit Estojo Completo','Estojos',5990,7990],['Kit Arte Escolar','Arte e pintura',8990],['Organizador de Mesa','Organização',3990],['Kit Canetas Coloridas','Arte e pintura',2490],['Caderno Inteligente','Organização',6990]];
const categories=['Todos','Mochilas','Estojos','Arte e pintura','Organização'];
const money=n=>(n/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const slug=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'papelaria';
let state={},category='Todos',cart={},buyer='',timer;
const fields=['name','city','phone','title','sub','primary','accent','about','instagram','youtube','tiktok','google','facebook','address'];
function ink(hex){const v=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return v[0]*.2126+v[1]*.7152+v[2]*.0722>.179?'#14292d':'#ffffff'}
function drawFooter(){
 $('footAddr').textContent=state.address||'';
 const map=$('mapLink');map.hidden=!/^https:\/\//i.test(state.google||'');if(!map.hidden)map.href=state.google;
 $('aboutText').textContent=state.about?.trim()||('Somos a '+state.name+', de '+state.city+'. Por aqui você encontra cadernos, canetas e materiais de arte para estudar, criar e organizar o dia a dia. Escolha seus favoritos e fale com a gente pelo WhatsApp.');
 const links=$('socialLinks');links.replaceChildren();
 const socials=[['facebook','Facebook','f'],['instagram','Instagram','◎'],['youtube','YouTube','▶'],['tiktok','TikTok','♪']];
 for(const [key,label,symbol] of socials){
  let url;try{url=new URL(state[key])}catch{continue}
  if(url.protocol!=='https:')continue;
  const link=document.createElement('a');link.href=url.href;link.target='_blank';link.rel='noopener noreferrer';link.title=label;link.setAttribute('aria-label',label);link.textContent=symbol;links.append(link);
 }
 const contact=document.createElement('button');contact.innerHTML=icon('chat');contact.title='WhatsApp';contact.setAttribute('aria-label','WhatsApp');contact.onclick=()=>$('wa').click();links.append(contact);
 $('footPhone').onclick=()=>$('wa').click();
}
function draw(){document.body.classList.toggle('brandHeader',Boolean(state.logo||state.manualPrimary||state.primary.toLowerCase()!=='#007c83'));drawFooter();document.querySelectorAll('.shopName').forEach(e=>e.textContent=state.name);document.querySelectorAll('.city').forEach(e=>e.textContent=state.city);$('heroTitle').textContent=state.title;$('heroSub').textContent=state.sub;$('footPhone').textContent=state.phone;$('slug').textContent='/loja/'+slug(state.name);const st=document.body.style;st.setProperty('--brand',state.primary);st.setProperty('--accent',state.accent);st.setProperty('--ink',ink(state.primary));st.setProperty('--accentInk',ink(state.accent));const mark=document.querySelector('.mark');mark.innerHTML=icon('pencil');if(state.logo){const im=new Image();im.src=state.logo;im.alt='Logo da papelaria';mark.replaceChildren(im)}if(state.banner){document.querySelector('.hero').style.backgroundImage='linear-gradient(90deg,#ffffffed,transparent),url("'+state.banner+'")'}for(const k of ['primary','accent']){$(k).value=state[k];$(k).nextElementSibling.textContent=state[k].toUpperCase()}}
function products(){const query=slug($('query').value);$('products').innerHTML=catalog.map(([name,cat,price,old],i)=>{if(category!=='Todos'&&cat!==category||$('query').value.trim()&&!slug(name+' '+cat).includes(query))return '';return '<div class="card"><img src="/media/p'+(i+1)+'.webp" alt="'+name+'">'+(old?'<b class="sale">Oferta</b>':'')+'<div class="info"><small>'+cat+'</small><h3>'+name+'</h3><div class="price">'+money(price)+' '+(old?'<del>'+money(old)+'</del>':'')+'</div><button class="add" data-add="'+i+'">+ Adicionar</button></div></div>'}).join('')||'<p>Nenhum produto encontrado.</p>';
 if(category==='Todos'&&!$('query').value.trim()){
  $('products').children[matchMedia('(min-width:840px)').matches&&!document.body.classList.contains('creative')?2:1].insertAdjacentHTML('afterend','<section class="artBanner"><div class="bannerCopy"><h2>Solte a sua<br><em>criatividade!</em></h2><button type="button" data-art>Ver arte e pintura</button></div><div class="artPhotos" aria-hidden="true"><figure><img alt="" src="/media/p3.webp"></figure><figure><img alt="" src="/media/p5.webp"></figure></div></section>');
 }
 const promo=document.querySelector('.artBanner');
 if(promo&&state.catalogImages?.length){
  promo.className='catalogGallery';
  mountGallery(promo,state.catalogImages,'Catálogo');
 }
 for(const btn of $('filters').children){const active=btn.dataset.category===category;btn.setAttribute('aria-pressed',String(active));btn.classList.toggle('active',active)}
}
const categoryImages=[6,1,2,3,4];
$('filters').innerHTML=categories.map((name,i)=>'<button type="button" data-category="'+name+'"><span class="categoryPic"><img alt="" src="/media/p'+categoryImages[i]+'.webp"></span><span>'+name+'</span></button>').join('');
$('filters').onclick=e=>{const button=e.target.closest('[data-category]');if(button){category=button.dataset.category;products()}};$('query').oninput=products;$('all').onclick=()=>{category='Todos';$('query').value='';products();$('filters').scrollIntoView()};
function toast(s){$('toast').textContent=s;$('toast').style.display='block';clearTimeout(timer);timer=setTimeout(()=>$('toast').style.display='none',1600)}
function change(i,d){cart[i]=Math.max(0,(cart[i]||0)+d);$('count').textContent=Object.values(cart).reduce((a,b)=>a+b,0)}
$('products').onclick=e=>{if(e.target.closest('[data-art]')){category='Arte e pintura';products();$('filters').querySelector('.active').focus();return}if(e.target.dataset.add!==undefined){change(+e.target.dataset.add,1);toast('Produto adicionado ao carrinho')}};
function modal(html){$('content').innerHTML=html;if(!$('modal').open)$('modal').showModal()}
$('close').onclick=()=>$('modal').close();$('help').onclick=()=>modal('<h2>Como funciona</h2><p>Preencha os dados da papelaria e envie a logo para aplicar as cores da loja.</p><p>Confira a prévia, clique em <b>Gerar Vitrine Agora</b> e copie o link para compartilhar.</p>');
function phone(){let n=state.phone.replace(/\D/g,'');if(n.length>11&&n.startsWith('55'))n=n.slice(2);return /^[1-9]\d{9,10}$/.test(n)?'55'+n:''}
function whatsapp(message){if(document.body.classList.contains('demoV2')){modal('<h2>Prévia da mensagem</h2><p id="sampleMessage"></p>');$('sampleMessage').textContent=message;return}if(!phone()){toast('Preencha o WhatsApp da loja com DDD.');$('modal').close();$('phone').focus();return}window.open('https://wa.me/'+phone()+'?text='+encodeURIComponent(message),'_blank','noopener')}
$('wa').onclick=()=>whatsapp('Olá! Gostaria de saber mais sobre os produtos da '+state.name+'.');
function cartRow({p,i,q}){
 const [name,,price,oldPrice]=p;
 return `<li class="cartRow">
  <img src="/media/p${i+1}.webp" alt="${name}">
  <div class="itemData"><strong>${name}</strong>
   <small>${oldPrice?'<del>'+money(oldPrice)+'</del> ':''}${money(price)} / un.</small>
   <div class="itemFoot"><div class="stepper">
    <button aria-label="Diminuir quantidade de ${name}" data-i="${i}" data-d="-1">−</button>
    <span>${q}</span><button aria-label="Aumentar quantidade de ${name}" data-i="${i}" data-d="1">+</button>
   </div><b>${money(q*price)}</b></div>
  </div><button class="removeItem" aria-label="Remover ${name}" data-i="${i}" data-d="-${q}"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 10v7m4-7v7"/></svg></button>
 </li>`;
}
function showCart(){
 const items=catalog.map((p,i)=>({p,i,q:cart[i]||0})).filter(x=>x.q);
 const total=items.reduce((n,x)=>n+x.q*x.p[2],0);
 const savings=items.reduce((n,x)=>n+x.q*((x.p[3]||x.p[2])-x.p[2]),0);
 const summary=savings?`<div class="summaryLine">Subtotal antes da oferta <span>${money(total+savings)}</span></div><div class="summaryLine">Desconto aplicado <span>− ${money(savings)}</span></div>`:'';
 modal(`<div class="cartTitle"><i>${icon('bag')}</i><h2>Carrinho de compras</h2></div>
  ${items.length?`<ul class="cartList">${items.map(cartRow).join('')}</ul><div class="orderSummary">${summary}<div class="grandTotal">Total <strong>${money(total)}</strong></div></div>
  <form id="order"><label>Seu nome<input id="buyer" required maxlength="80" autocomplete="given-name"></label><button class="checkout">${icon('chat')} Finalizar Pedido no WhatsApp</button></form>`:'<p class="emptyCart">Seu carrinho está vazio.</p>'}
  <button id="continueShopping">Ver mais produtos</button>`);
 $('continueShopping').onclick=()=>$('modal').close();
 if(items.length){$('buyer').value=buyer;$('buyer').oninput=e=>buyer=e.target.value;$('order').onsubmit=e=>{e.preventDefault();if(!buyer.trim())return;whatsapp('Olá! Sou '+buyer.trim()+' e gostaria de fazer este pedido:\n'+items.map(x=>x.q+' × '+x.p[0]+' — '+money(x.q*x.p[2])).join('\n')+'\nTotal '+money(total))}}}
$('content').onclick=e=>{const btn=e.target.closest('button[data-d]');if(btn){change(+btn.dataset.i,+btn.dataset.d);showCart()}};$('cart').onclick=$('footCart').onclick=showCart;
for(const k of fields){state[k]=$(k).value;$(k).oninput=()=>{state[k]=$(k).value;if(k==='primary')state.manualPrimary=true;$('result').hidden=true;$('status').textContent='';draw()}}
function palette(data){const bins=new Map();for(let i=0;i<data.length;i+=4){if(data[i+3]<130)continue;const rgb=[...data.slice(i,i+3)];if(Math.min(...rgb)>238)continue;const key=rgb.map(x=>x>>5).join(',');let bin=bins.get(key)||[0,0,0,0];bin[0]++;rgb.forEach((n,j)=>bin[j+1]+=n);bins.set(key,bin)}const colors=[...bins.values()].sort((a,b)=>b[0]-a[0]).map(b=>b.slice(1).map(x=>Math.round(x/b[0])));const main=colors[0]||[255,255,255],other=colors.find(a=>a.reduce((s,x,i)=>s+(x-main[i])**2,0)>9000);const hex=a=>'#'+a.map(x=>x.toString(16).padStart(2,'0')).join('');return [hex(main),other?hex(other):ink(hex(main))]}
let busy=0;
for(const k of ['logo'])$(k).onchange=async e=>{const f=e.target.files[0];if(!f)return;busy++;const url=URL.createObjectURL(f);try{if(!['image/png','image/jpeg','image/webp'].includes(f.type))throw Error();const im=new Image();im.src=url;await im.decode();const canvas=document.createElement('canvas'),scale=Math.min(1,(k==='logo'?280:1200)/Math.max(im.width,im.height));canvas.width=Math.max(1,Math.round(im.width*scale));canvas.height=Math.max(1,Math.round(im.height*scale));const ctx=canvas.getContext('2d');ctx.drawImage(im,0,0,canvas.width,canvas.height);state[k]=canvas.toDataURL('image/webp',.82);if(k==='logo'){[state.primary,state.accent]=palette(ctx.getImageData(0,0,canvas.width,canvas.height).data);$('logoText').textContent='Trocar logo'}$('result').hidden=true;draw()}catch{toast('Escolha uma imagem PNG, JPG ou WebP válida.')}finally{busy--;URL.revokeObjectURL(url)}};
$('editor').onsubmit=async e=>{e.preventDefault();if(busy){toast('Aguarde o processamento da imagem.');return}if(!phone()){$('phone').setCustomValidity('Informe o número com DDD.');$('phone').reportValidity();$('phone').setCustomValidity('');return}const button=document.querySelector('.generate');button.disabled=true;$('result').hidden=true;$('status').textContent='Gerando vitrine…';try{const response=await fetch('/api/lojas',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(state)});if(!response.ok)throw Error();const {path}=await response.json();$('open').href=path;$('status').textContent='Sua vitrine está pronta!';$('result').hidden=false}catch{$('status').textContent='Não foi possível salvar. Tente novamente.'}finally{button.disabled=false}};
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText($('open').href);toast('Link copiado!')}catch{window.prompt('Copie o link da vitrine',$('open').href)}};
async function init(){if(location.pathname==='/v2/demo'){
 const q=new URLSearchParams(location.search);
 const safeColor=(key,fallback)=>/^#[0-9a-f]{6}$/i.test(q.get(key))?q.get(key):fallback;
 const creative=q.get('modelo')==='02';
 Object.assign(state,{name:(q.get('nome')||'Minha papelaria').slice(0,70),primary:safeColor('cor','#007c83'),accent:safeColor('apoio','#ffcf4b'),manualPrimary:true,city:'',phone:''});
 state.about='Conheça a '+state.name+' e explore os materiais para estudar, criar e organizar sua rotina.';
 document.body.classList.add('live','demoV2');document.body.classList.toggle('creative',creative);
 document.title=state.name+' · InovaVitrine';
 if(window===window.top){
 const link=document.createElement('a');link.className='activate';link.textContent='Quero ativar minha loja';link.target='_blank';link.rel='noopener';
 link.href='https://wa.me/5543998073435?text='+encodeURIComponent('Olá! Quero ativar a loja '+state.name+'. Modelo '+(creative?'02 — Criativo e personalizado':'01 — Moderno e organizado')+'. Demonstração: '+location.href);
 document.body.append(link);
 }
 }else if(location.pathname.startsWith('/loja/')){document.body.classList.add('live');try{const r=await fetch('/api'+location.pathname);if(!r.ok)throw Error();state=await r.json();document.title=state.name+' — Papelaria'}catch{document.querySelector('main').textContent='Não foi possível carregar esta vitrine.';return}}draw();products();refreshHero()}init();
function refreshHero(){
 const images=state.heroImages||[];
 const original=document.querySelector('.hero');
 const campaign=$('fridayTemplate').content.firstElementChild.cloneNode(true);
 const host=$('heroGallery');
 // Keep the editable default banner available when custom images are removed.
 if(original.parentElement===host)host.before(original);
 original.hidden=true;
 host.hidden=false;
 mountGallery(host,[campaign,...(images.length?images:[original])],'Banner inicial');
}
for(const key of ['heroImages','catalogImages']){
 setupSlots($(key),async (images)=>{
  state[key]=images;
  $('result').hidden=true;
  $('status').textContent='';
  if(key==='heroImages')refreshHero();else products();
 },delta=>busy+=delta);
}
const headerMarker=document.querySelector('#shop .demo');
new IntersectionObserver(([entry])=>{
 document.querySelector('.shophead').classList.toggle('compact',entry.boundingClientRect.bottom<=0);
}).observe(headerMarker);
const notices=['Parcelamos em 3 vezes','Escolha seus produtos e adicione ao carrinho','Finalize seu pedido no WhatsApp'];
mountGallery(document.querySelector('.pinkStrip'),notices.map(message=>{
 const line=document.createElement('strong');line.textContent=message;return line;
}),'Avisos da loja');
function jumpTo(selector){$('modal').close();document.querySelector(selector).scrollIntoView({block:'start'})}
$('shopInfo').onclick=()=>jumpTo('#shop footer');
$('navShop').onclick=()=>{
 modal('<h2>Menu da loja</h2><nav class="storeMenu">'+categories.map(c=>'<button data-filter="'+c+'">'+(c==='Todos'?'Todos os produtos':c)+'</button>').join('')+'<button data-jump="#heroGallery">Banner inicial</button><button data-jump="catalog">Catálogo</button><button data-jump=".giftBoard">Presentes</button><button data-jump=".partners">Marcas queridinhas</button><button data-jump="#shop footer">Dados da loja e contato</button><button data-basket>Meu carrinho</button></nav>');
 document.querySelector('.storeMenu').onclick=e=>{
  const btn=e.target.closest('button');if(!btn)return;
  if(btn.hasAttribute('data-basket')){showCart();return}
  if(btn.dataset.filter||btn.dataset.jump==='catalog'){
   category=btn.dataset.filter||'Todos';$('query').value='';products();
   jumpTo(btn.dataset.filter?'.cataloghead':'.catalogGallery,.artBanner');return
  }
  jumpTo(btn.dataset.jump);
 };
};
const shopHeader=document.querySelector('.shophead');
const shopSearch=document.querySelector('#shop>.search');
const desktopNav=document.createElement('nav');
desktopNav.className='desktopNav';
desktopNav.setAttribute('aria-label','Navegação da vitrine');
for(const label of ['Categorias','Início','Produtos',...categories.slice(1)]){
 const button=document.createElement('button');
 button.textContent=label;
 button.onclick=()=>{
  if(label==='Categorias')return $('navShop').click();
  if(label==='Início'){document.querySelector('.pinkStrip').scrollIntoView();return}
  category=label==='Produtos'?'Todos':label;
  $('query').value='';products();jumpTo('.cataloghead');
 };
 desktopNav.append(button);
}
shopHeader.after(desktopNav);
const wideHeader=matchMedia('(min-width:840px)');
function arrangeSearch(){
 if(wideHeader.matches)shopHeader.querySelector('.headActions').before(shopSearch);
 else desktopNav.after(shopSearch);
}
wideHeader.addEventListener('change',arrangeSearch);
arrangeSearch();
$('importLinks').onclick=async()=>{
 const button=$('importLinks'),status=$('importStatus');
 const links=Object.fromEntries(['google','instagram','facebook'].map(k=>[k,$(k).value.trim()]));
 if(!Object.values(links).some(Boolean)){status.textContent='Cole pelo menos um link.';return}
 button.disabled=true;status.textContent='Consultando os perfis públicos…';
 try{
  const res=await fetch('/api/importar',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(links)});
  if(!res.ok)throw Error('Confira se os links são dos perfis oficiais e começam com https://.');
  const data=await res.json(),labels=[];
  for(const [key,label] of Object.entries({name:'nome',city:'cidade',address:'endereço',phone:'WhatsApp'})){
   if(!data[key])continue;
   $(key).value=data[key].slice(0,$(key).maxLength>0?$(key).maxLength:24);$(key).dispatchEvent(new Event('input'));labels.push(label);
  }
  status.textContent=labels.length?'Confira os dados preenchidos: '+labels.join(', ')+'. Complete os campos restantes.':'Os links foram mantidos. Os perfis não disponibilizaram dados para preencher; complete os campos abaixo.';
 }catch(e){status.textContent=e.message}finally{button.disabled=false}
};

wideHeader.addEventListener('change',products);
