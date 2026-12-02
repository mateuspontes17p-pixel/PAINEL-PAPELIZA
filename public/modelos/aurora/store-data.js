// Dados públicos das vitrines no modelo Aurora: loja, catálogo (Supabase) e aparência publicada.
import {URL as API,KEY,imageURL} from '../../supabase-client.js';
import {demoProductImage} from '../../demo-product-images.js';
import {normalizeSettings,safeImage,DEFAULT_NOTICES} from './shop.js';
import {validateAppearance} from '../../template-registry.js';

/** Ponto de partida de cada loja já existente: preserva logo, cores, WhatsApp e redes atuais. */
export const STORE_DEFAULTS={
 'lapis-de-cor':{
  name:'Lápis de Cor',city:'',phone:'554399953336',logo:'/vitrine/assets/logo.png',sprite:'/vitrine/assets/products.png',
  primary:'#69509c',accent:'#c95b49',title:'Tudo para estudar e criar',sub:'Material escolar e papelaria com atendimento pelo WhatsApp.',
  heroImages:['/vitrine/assets/kit-escolar.png'],instagram:'https://www.instagram.com/lapisdecorpapelaria/'
 },
 'london-papelaria':{
  name:'London Papelaria & Presentes Criativos',city:'',phone:'5543996654884',logo:'/london/assets/london-logo-restaurada.png',sprite:'/london/assets/products.png',
  primary:'#07558a',accent:'#cf203c',title:'Papelaria & presentes criativos',sub:'Escolha seus favoritos e finalize o pedido pelo WhatsApp.',
  heroImages:['/london/assets/kit-escolar-london-sem-fundo-logo.png'],instagram:'https://www.instagram.com/londonpapelariaepresentes/'
 }
};
/** Demonstração Aurora: usada por vitrines novas, sem WhatsApp até a loja informar o seu. */
export const AURORA_DEMO={
 city:'',phone:'',logo:'',primary:'#007c83',accent:'#ffcf4b',title:'Tudo para estudar e criar',sub:'Materiais para dar vida às suas ideias.',
 heroImages:['/modelos/aurora/media/hero.webp'],midImages:[]
};
export function baseSettings(store){const b={...AURORA_DEMO,...(Object.hasOwn(STORE_DEFAULTS,store.slug)?STORE_DEFAULTS[store.slug]:{name:store.name})};if(b.sprite)b.sprite=optimized(b.sprite,1200);return b}

/** Imagem da configuração → URL: caminhos do Storage da loja viram URL pública do bucket. */
const LOCAL=()=>typeof location==='undefined'||location.protocol==='file:'||['localhost','127.0.0.1','::1'].includes(location.hostname);
/** Imagens do próprio site passam pelo otimizador da Netlify (WebP redimensionado), como nas vitrines anteriores. */
export const optimized=(path,w)=>LOCAL()||!path.startsWith('/')?path:'/.netlify/images?url='+encodeURIComponent(path)+'&w='+w+'&fm=webp&q=82';
export function resolverFor(storeId){return v=>{const s=safeImage(v,storeId);if(!s)return '';return s.startsWith(storeId+'/')?imageURL(s):optimized(s,1600)}}

const headers={apikey:KEY,Authorization:'Bearer '+KEY};
async function read(path,{optional=false}={}){
 const r=await fetch(API+'/rest/v1/'+path,{headers,cache:'no-store'});
 if(!r.ok){if(optional)return null;throw Error('catalog-unavailable')}
 return r.json();
}
export function productFromRow(p,storeId){return {id:p.id,name:p.name,detail:p.detail,category:p.category,priceCents:p.price_cents,image:p.image_path?imageURL(p.image_path):demoProductImage(p,storeId),tag:p.tag||'',available:p.available!==false}}

/**
 * Converte a aparência do editor do painel (contrato de template-registry.js, já validada) nos campos do
 * motor Aurora. Campo vazio = mantém o ponto de partida da loja (logo, cores, WhatsApp e redes atuais).
 * localImages (somente prévia do painel): URLs blob: das imagens escolhidas e ainda não enviadas.
 */
export function settingsFromAppearance(config,localImages={}){
 const c=config&&typeof config==='object'?config:{},t=c.texts||{},k=c.contact||{},img=c.images||{},col=c.colors||{};
 const out={};
 const set=(key,value)=>{if(typeof value==='string'&&value)out[key]=value};
 set('name',t.storeName);set('title',t.heroTitle?.replace(/\n/g,' '));set('sub',t.heroSubtitle);
 set('about',t.aboutText);set('address',t.address?.replace(/\n/g,' · '));set('tagline',t.footerTagline);
 set('primary',col.primary);set('accent',col.accent);set('phone',k.whatsapp);set('instagram',k.instagram);set('maps',k.mapUrl);
 if(t.heroEyebrow)out.notices=[t.heroEyebrow,...DEFAULT_NOTICES.slice(1)];
 const logo=localImages.logoPath||img.logoPath,banner=localImages.bannerPath||img.bannerPath;
 if(logo)out.logo=logo;
 if(banner)out.heroImages=[banner];
 return out;
}

/** Aparência publicada da loja (somente colunas públicas). Sem a tabela instalada, null: vale o padrão da loja. */
async function publishedAppearance(id){
 const rows=await read('storefront_appearance?store_id=eq.'+id+'&select=published_template_id,published',{optional:true});
 const row=Array.isArray(rows)?rows[0]:null;
 return row?{templateId:row.published_template_id,config:row.published||{}}:null;
}

/** Carrega uma vitrine pelo slug, só com dados públicos (produtos visíveis e aparência publicada). */
export async function loadPublicStore(slug){
 const stores=await read('stores?slug=eq.'+encodeURIComponent(slug)+'&select=id,name,slug');
 if(!Array.isArray(stores)||stores.length!==1)throw Error('store-unavailable');
 const store=stores[0],id=encodeURIComponent(store.id);
 const [rows,cats,appearance]=await Promise.all([
  read('catalog_products?store_id=eq.'+id+'&select=id,name,detail,category,price_cents,image_path,image_index,tag,available&order=created_at,id'),
  read('catalog_categories?store_id=eq.'+id+'&select=name&order=created_at,name'),
  publishedAppearance(id)
 ]);
 // Só aplica a configuração quando o Aurora é o modelo publicado; a de outro modelo não se mistura a este.
 let raw=null;
 if(appearance?.templateId==='aurora'){try{raw=settingsFromAppearance(validateAppearance(appearance.config,{storeId:store.id}))}catch{raw=null}}
 return {
  store,appearance,
  settings:normalizeSettings(raw,baseSettings(store),store.id),
  catalog:{products:rows.map(p=>productFromRow(p,store.id)),categories:cats.map(c=>c.name)}
 };
}

const LAPIS_PHOTOS={'cadernos':'cadernos','escrita':'canetas','acessorios':'estojos','presentes':'agendas-planners','lapis':'lapis','canetas':'canetas','estojos':'estojos','organizacao':'organizadores','agendas':'agendas-planners'};
/** Fotos redondas de categoria já aprovadas para a Lápis de Cor; as demais lojas usam a foto do 1º produto. */
export function categoryPhotoFor(slug){
 if(slug!=='lapis-de-cor')return null;
 return name=>{const key=String(name).normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();return Object.hasOwn(LAPIS_PHOTOS,key)?optimized('/vitrine/assets/categorias/'+LAPIS_PHOTOS[key]+'-v1.png',320):''};
}
