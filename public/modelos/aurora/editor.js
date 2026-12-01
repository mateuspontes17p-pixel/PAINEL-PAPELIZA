// Editor de aparência da vitrine (modelo Aurora), por loja. Abre dentro do painel autenticado.
// Autorização: as consultas usam a sessão do painel e as políticas do Supabase (authorized_store_ids).
import {client} from '../../supabase-client.js';
import {storefrontPath} from '../../store-context.js';
import {mountShop,normalizeSettings,compressImage,palette,whatsappNumber,safeLink,DEFAULT_NOTICES} from './shop.js';
import {baseSettings,resolverFor,productFromRow,categoryPhotoFor} from './store-data.js';

const $=id=>document.getElementById(id);
const TEXT=['name','city','address','phone','title','sub','midTitle','midText','about','tagline','maps','instagram','facebook','youtube','tiktok'];
const COLORS=['primary','accent','stripColor','navColor'];
let store,base,shop,resolve,state={},row=null,busy=0,saving=false,installed=true,dirty=false;

const say=(s,error=false)=>{$('status').textContent=s;$('status').classList.toggle('error',error)};
function explain(e){
 if(e?.code==='42P01'||e?.code==='PGRST205'||/storefront_settings/.test(e?.message||''))return 'A aparência por loja ainda não foi instalada no banco (database/storefront-settings.sql). A prévia funciona, mas salvar fica indisponível até a instalação.';
 if(e?.code==='42501'||e?.status===403)return 'Seu acesso não permite alterar esta loja.';
 return 'Não foi possível salvar. Confira a conexão e tente novamente.';
}

/** Estado do formulário → configuração salva (só campos da aparência; nada do catálogo). */
function collect(){
 const s={};for(const k of TEXT)s[k]=$('f-'+k).value.trim();
 for(const k of COLORS){const auto=$('auto-'+k);s[k]=auto&&auto.checked?'':$('f-'+k).value}
 s.notices=[0,1,2].map(i=>$('f-notice-'+i).value.trim()).filter(Boolean);
 s.logo=state.logo||'';s.heroImages=state.heroImages.slice();s.midImages=state.midImages.slice();
 return s;
}
function fill(s){
 for(const k of TEXT)$('f-'+k).value=s[k]||'';
 for(const k of COLORS){const v=s[k]||(k==='stripColor'||k==='navColor'?s.primary:'#007c83');$('f-'+k).value=v;$('f-'+k).nextElementSibling.textContent=v.toUpperCase();const auto=$('auto-'+k);if(auto){auto.checked=!s[k];$('f-'+k).disabled=auto.checked}}
 [0,1,2].forEach(i=>$('f-notice-'+i).value=s.notices?.[i]||'');
 state={logo:s.logo||'',heroImages:[...(s.heroImages||[])],midImages:[...(s.midImages||[])]};
 drawSlots();$('logo-text').textContent=state.logo?'Trocar logo':'Enviar logo';$('logo-remove').hidden=!state.logo;
}
function current(){return normalizeSettings(collect(),base,store.id)}
function refresh(){dirty=true;const cur=current();for(const k of ['stripColor','navColor']){const auto=$('auto-'+k);if(auto.checked){$('f-'+k).value=cur.primary;$('f-'+k).nextElementSibling.textContent=cur.primary.toUpperCase()}}if(shop)shop.update(cur);const n=whatsappNumber($('f-phone').value);$('phone-hint').textContent=n?'Pedidos irão para wa.me/'+n:'Informe o WhatsApp com DDD para receber pedidos.'}

async function upload(file,maxSide){
 const {blob,canvas}=await compressImage(file,{maxSide,maxBytes:900000});
 const path=store.id+'/vitrine/'+crypto.randomUUID()+'.webp';
 const {error}=await client.storage.from('catalog-images').upload(path,blob,{contentType:'image/webp',upsert:false});
 if(error)throw error;
 return {path,canvas};
}
async function withBusy(fn){busy++;setButtons();try{await fn()}catch(e){say(e?.message&&!e.code?e.message:explain(e),true)}finally{busy--;setButtons()}}
function setButtons(){for(const id of ['save-draft','publish','discard','restore'])$(id).disabled=busy>0||saving||(!installed&&id!=='restore');}

function drawSlots(){
 for(const key of ['heroImages','midImages']){
  const host=$(key);host.replaceChildren();
  for(let i=0;i<3;i++){
   const node=$('slot').content.firstElementChild.cloneNode(true),img=node.querySelector('img'),label=node.querySelector('span'),input=node.querySelector('input'),remove=node.querySelector('button');
   const value=state[key][i];img.hidden=remove.hidden=!value;if(value)img.src=resolve(value);label.textContent=(value?'Trocar imagem ':'Adicionar imagem ')+(i+1);
   remove.setAttribute('aria-label','Remover imagem '+(i+1));
   remove.onclick=()=>{state[key].splice(i,1);drawSlots();refresh()};
   input.onchange=()=>{const f=input.files[0];input.value='';if(!f)return;withBusy(async()=>{say('Enviando imagem…');const {path}=await upload(f,1440);if(i<state[key].length)state[key][i]=path;else state[key].push(path);drawSlots();refresh();say('Imagem adicionada à prévia. Publique para aplicar na vitrine.')})};
   host.append(node);
   if(!value&&i>=state[key].length)break;
  }
 }
}

async function persist(publish){
 if(!installed||saving||busy)return;
 const settings=collect();
 if(!settings.name){say('Informe o nome da papelaria.',true);$('f-name').focus();return}
 if(publish&&!whatsappNumber(settings.phone)){say('Informe o WhatsApp da loja com DDD antes de publicar.',true);$('f-phone').focus();return}
 for(const k of ['maps','instagram','facebook','youtube','tiktok'])if(settings[k]&&!safeLink(settings[k])){say('Use um link completo começando com https:// em '+k+'.',true);$('f-'+k).focus();return}
 saving=true;setButtons();say(publish?'Publicando…':'Salvando rascunho…');
 try{
  const record={store_id:store.id,template:'aurora',draft:settings};
  if(publish){record.published=settings;record.published_at=new Date().toISOString()}
  const {data,error}=await client.from('storefront_settings').upsert(record,{onConflict:'store_id'}).select('draft,published,published_at').single();
  if(error)throw error;
  row=data;dirty=false;
  say(publish?'Publicado! A vitrine já mostra a nova aparência (recarregue a página da vitrine).':'Rascunho salvo. A vitrine continua com a versão publicada.');
 }catch(e){say(explain(e),true);if(/instalada/.test(explain(e))){installed=false}}
 finally{saving=false;setButtons()}
}

async function start(){
 const slug=new URLSearchParams(location.search).get('loja');
 const {data:auth}=await client.auth.getUser();
 if(!auth?.user){$('gate').textContent='Entre no painel para editar a aparência da vitrine.';return}
 const stores=await client.from('stores').select('id,name,slug').eq('slug',slug||'');
 if(stores.error||stores.data.length!==1){$('gate').textContent='Esta conta não tem acesso à loja solicitada.';return}
 store=stores.data[0];base=baseSettings(store);resolve=resolverFor(store.id);
 $('store-label').textContent=store.name;const path=storefrontPath(store.slug)||'loja/index.html?loja='+encodeURIComponent(store.slug);$('open-store').href='/'+path;$('open-store').hidden=false;
 const [products,categories,settings]=await Promise.all([
  client.from('catalog_products').select('*').eq('store_id',store.id).eq('visible',true).eq('archived',false).order('created_at').order('id'),
  client.from('catalog_categories').select('name').eq('store_id',store.id).order('created_at').order('name'),
  client.from('storefront_settings').select('draft,published,published_at').eq('store_id',store.id).maybeSingle()
 ]);
 if(products.error||categories.error){$('gate').textContent='Não foi possível carregar o catálogo da loja. Atualize a página.';return}
 if(settings.error){installed=false;say(explain(settings.error),true)}
 row=settings.data||null;
 const saved=row?.draft&&Object.keys(row.draft).length?row.draft:row?.published||{};
 const merged=normalizeSettings(saved,base,store.id);
 // Cores automáticas: sem valor salvo, a faixa e a barra acompanham a cor principal/logo.
 fill({...merged,stripColor:saved.stripColor||'',navColor:saved.navColor||''});
 if(!merged.notices.length)DEFAULT_NOTICES.forEach((n,i)=>$('f-notice-'+i).value=n);
 $('gate').remove();$('layout').hidden=false;
 shop=mountShop($('app'),{store,settings:current(),preview:true,resolveImage:resolve,categoryImage:categoryPhotoFor(store.slug),catalog:{products:products.data.map(p=>productFromRow(p,store.id)),categories:categories.data.map(c=>c.name)}});
 refresh();dirty=false;setButtons();
 if(row?.draft&&Object.keys(row.draft).length&&JSON.stringify(row.draft)!==JSON.stringify(row.published))say('Você tem um rascunho ainda não publicado.');
}

for(const k of TEXT)$('f-'+k).addEventListener('input',refresh);
for(let i=0;i<3;i++)$('f-notice-'+i).addEventListener('input',refresh);
for(const k of COLORS){const input=$('f-'+k);input.addEventListener('input',()=>{input.nextElementSibling.textContent=input.value.toUpperCase();refresh()});const auto=$('auto-'+k);if(auto)auto.addEventListener('change',()=>{input.disabled=auto.checked;refresh()})}
$('f-logo').onchange=()=>{const f=$('f-logo').files[0];$('f-logo').value='';if(!f)return;withBusy(async()=>{say('Enviando logo…');const {path,canvas}=await upload(f,600);state.logo=path;const [p,a]=palette(canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data);for(const [k,v] of [['primary',p],['accent',a]]){$('f-'+k).value=v;$('f-'+k).nextElementSibling.textContent=v.toUpperCase()}$('logo-text').textContent='Trocar logo';$('logo-remove').hidden=false;refresh();say('Logo aplicada. As cores foram ajustadas pela logo; você pode mudar manualmente.')})};
$('logo-remove').onclick=()=>{state.logo='';$('logo-text').textContent='Enviar logo';$('logo-remove').hidden=true;refresh()};
$('save-draft').onclick=()=>persist(false);
$('editor').onsubmit=e=>{e.preventDefault();persist(true)};
$('discard').onclick=()=>{const s=normalizeSettings(row?.published||{},base,store.id);fill({...s,stripColor:row?.published?.stripColor||'',navColor:row?.published?.navColor||''});refresh();dirty=false;say('Alterações descartadas. O formulário mostra a versão publicada.')};
$('restore').onclick=()=>{fill({...normalizeSettings({},base,store.id),stripColor:'',navColor:''});refresh();say('Padrão da loja restaurado no formulário. Publique para aplicar na vitrine.')};
addEventListener('beforeunload',e=>{if(dirty&&!saving){e.preventDefault()}});
start().catch(()=>{$('gate').textContent='Não foi possível abrir o editor. Confira a conexão e atualize a página.'});
