const runningGalleries=new Map();
function mountGallery(host,images,label){
 runningGalleries.delete(host);
 host.replaceChildren();
 if(!images.length)return;
 host.classList.add('gallery');
 host.setAttribute('role','region');
 host.setAttribute('aria-label',label);
 const slides=images.map((item,i)=>{
  if(item instanceof HTMLElement)return item;
  const img=document.createElement('img');
  img.className='galleryPhoto';
  img.src=item;
  img.alt=label+' — imagem '+(i+1)+' de '+images.length;
  return img;
 });
 host.append(...slides);
 let index=0,paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const buttons=[];
 function show(next){
  index=(next+slides.length)%slides.length;
  slides.forEach((slide,i)=>slide.hidden=i!==index);
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
 }
 if(images.length>1){
  const controls=document.createElement('div');
  controls.className='slideControls';
  host.append(controls);
  images.forEach((_,i)=>{
   const b=document.createElement('button');
   b.type='button';b.setAttribute('aria-label','Mostrar imagem '+(i+1));
   b.onclick=()=>show(i);buttons.push(b);controls.append(b);
  });
  const pause=document.createElement('button');
  function pauseLabel(){pause.textContent=paused?'▶':'Ⅱ';pause.setAttribute('aria-label',paused?'Reproduzir carrossel':'Pausar carrossel')}
  pause.type='button';pause.className='play';pause.onclick=()=>{paused=!paused;pauseLabel()};pauseLabel();controls.append(pause);
  let start;
  host.ontouchstart=e=>{start=e.touches[0].clientX};
  host.ontouchend=e=>{const delta=e.changedTouches[0].clientX-start;if(Math.abs(delta)>40)show(index+(delta<0?1:-1))};
  runningGalleries.set(host,()=>{if(!paused)show(index+1)});
 }
 show(0);
}
setInterval(()=>{
 for(const [host,advance] of runningGalleries){
  if(!host.isConnected)runningGalleries.delete(host);
  else if(!document.hidden)advance();
 }
},5000);

async function prepareSlide(file){
 if(!['image/png','image/jpeg','image/webp'].includes(file.type))throw Error();
 const url=URL.createObjectURL(file);
 try{
  const photo=new Image();photo.src=url;await photo.decode();
  const canvas=document.createElement('canvas');
  let scale=Math.min(1,1440/Math.max(photo.width,photo.height));
  for(let attempt=0;attempt<5;attempt++){
   canvas.width=Math.max(1,Math.round(photo.width*scale));
   canvas.height=Math.max(1,Math.round(photo.height*scale));
   canvas.getContext('2d').drawImage(photo,0,0,canvas.width,canvas.height);
   const src=canvas.toDataURL('image/webp',.82);
   if(src.length<=1100000)return src;
   scale*=.75;
  }
  throw Error();
 }finally{URL.revokeObjectURL(url)}
}
function setupSlots(host,onChange,pending){
 const slots=[null,null,null];
 const guide=document.createElement('p');guide.className='slotHint';guide.textContent='Adicione até 3 imagens na ordem de exibição.';host.append(guide);
 slots.forEach((_,i)=>{
  const row=document.createElement('div');row.className='slideSlot';
  const label=document.createElement('label');
  const thumb=document.createElement('img');thumb.alt='';thumb.hidden=true;
  const text=document.createElement('span');text.textContent='Adicionar imagem '+(i+1);
  const file=document.createElement('input');file.type='file';file.accept='image/png,image/jpeg,image/webp';
  const remove=document.createElement('button');remove.type='button';remove.textContent='×';remove.hidden=true;remove.setAttribute('aria-label','Remover imagem '+(i+1));
  label.append(thumb,text,file);row.append(label,remove);host.append(row);
  function update(src){
   slots[i]=src;thumb.hidden=remove.hidden=!src;if(src)thumb.src=src;else thumb.removeAttribute('src');
   text.textContent=(src?'Trocar imagem ':'Adicionar imagem ')+(i+1);
   onChange(slots.filter(Boolean));
  }
  remove.onclick=()=>update(null);
  file.onchange=async()=>{if(!file.files.length)return;pending(1);file.disabled=remove.disabled=true;
   try{update(await prepareSlide(file.files[0]))}catch{toast('Escolha uma imagem PNG, JPG ou WebP válida.')}
   finally{file.value='';file.disabled=remove.disabled=false;pending(-1)}
  };
 });
}
