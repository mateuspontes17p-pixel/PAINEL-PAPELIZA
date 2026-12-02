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

