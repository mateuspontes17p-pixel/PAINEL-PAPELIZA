// Inicialização das vitrines publicadas no modelo Aurora.
import {mountShop} from './shop.js';
import {loadPublicStore,resolverFor,categoryPhotoFor} from './store-data.js';

export async function boot(slug){
 const app=document.getElementById('app'),status=document.getElementById('status');
 if(!slug||!/^[a-z0-9-]{1,80}$/.test(slug)){status.textContent='Endereço de vitrine inválido.';status.className='loadError';return}
 try{
  const data=await loadPublicStore(slug);
  status.remove();
  mountShop(app,{store:data.store,settings:data.settings,catalog:data.catalog,resolveImage:resolverFor(data.store.id),categoryImage:categoryPhotoFor(data.store.slug)});
 }catch{
  status.className='loadError';status.textContent='Não foi possível carregar a vitrine agora. Confira sua conexão e tente novamente.';
  const retry=document.createElement('button');retry.type='button';retry.textContent='Tentar novamente';retry.onclick=()=>location.reload();status.append(document.createElement('br'),retry);
 }
}
