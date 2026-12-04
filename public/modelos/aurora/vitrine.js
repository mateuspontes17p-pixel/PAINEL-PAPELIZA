// Inicialização das vitrines no modelo Papelaria Aurora (/loja/?loja=<slug>).
// A aparência vem do mesmo sistema do painel (storefront_appearance): rascunho, publicação e histórico.
// ?preview=1 dentro do painel: recebe o rascunho por postMessage (mesma origem) e não grava nada.
import {mountShop,normalizeSettings} from './shop.js';
import {loadPublicStore,resolverFor,categoryPhotoFor,settingsFromAppearance,baseSettings} from './store-data.js';
import {validateAppearance,CLASSIC_PAGE} from '../../template-registry.js';

function listenForPreview(onConfig){
 window.addEventListener('message',event=>{
  if(event.origin!==location.origin||event.source!==window.parent||event.data?.type!=='papeliza:appearance')return;
  onConfig(event.data);
 });
 // O painel considera a prévia pronta após o "load" do iframe; aqui as imagens da vitrine atrasam o load,
 // então o aviso é repetido depois dele para o painel reenviar o rascunho atual.
 const ready=()=>window.parent.postMessage({type:'papeliza:preview-ready'},location.origin);
 ready();
 if(document.readyState!=='complete')window.addEventListener('load',()=>setTimeout(ready,0),{once:true});
}

export async function boot(slug){
 const app=document.getElementById('app'),status=document.getElementById('status');
 const params=new URLSearchParams(location.search);
 const preview=params.get('preview')==='1'&&window.parent!==window;
 if(!slug||!/^[a-z0-9-]{1,80}$/.test(slug)){status.textContent='Endereço de vitrine inválido.';status.className='loadError';return}
 // Prévia: escuta o painel desde já; a configuração recebida antes da vitrine montar fica guardada.
 let pending=null,onPreview=message=>{pending=message};
 if(preview)listenForPreview(message=>onPreview(message));
 try{
  const data=await loadPublicStore(slug);
  // Loja com página clássica que não publicou o Aurora: os visitantes continuam na página atual.
  if(!preview&&data.appearance?.templateId!=='aurora'&&Object.hasOwn(CLASSIC_PAGE,slug)){location.replace('/'+CLASSIC_PAGE[slug]);return}
  status.remove();
  document.title=data.settings.name||document.title;
  const shop=mountShop(app,{store:data.store,settings:data.settings,catalog:data.catalog,resolveImage:resolverFor(data.store.id),categoryImage:categoryPhotoFor(data.store.slug),preview});
  if(preview){
   document.documentElement.dataset.preview='1';
   const base=baseSettings(data.store);
   const apply=message=>{
    try{
     const config=validateAppearance(message.config||{},{storeId:data.store.id});
     const localImages={};
     for(const key of ['logoPath','bannerPath'])if(typeof message.localImages?.[key]==='string'&&message.localImages[key].startsWith('blob:'))localImages[key]=message.localImages[key];
     shop.update(normalizeSettings(settingsFromAppearance(config,localImages),base,data.store.id));
    }catch{}
   };
   if(pending)apply(pending);
   onPreview=apply;
  }
 }catch{
  status.className='loadError';status.textContent='Não foi possível carregar a vitrine agora. Confira sua conexão e tente novamente.';
  const retry=document.createElement('button');retry.type='button';retry.textContent='Tentar novamente';retry.onclick=()=>location.reload();status.append(document.createElement('br'),retry);
 }
}
