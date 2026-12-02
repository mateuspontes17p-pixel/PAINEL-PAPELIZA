const hosts={
 google:['maps.app.goo.gl','goo.gl','maps.google.com','maps.google.com.br','google.com','www.google.com','google.com.br','www.google.com.br'],
 instagram:['instagram.com','www.instagram.com'],
 facebook:['facebook.com','www.facebook.com','m.facebook.com','fb.com']
};
function publicURL(raw,key){
 const url=new URL(raw);
 if(url.protocol!=='https:'||url.username||url.password||url.port||!hosts[key].includes(url.hostname))throw Error();
 return url;
}
function decodeText(s){
 return String(s||'').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/&nbsp;/g,' ').trim();
}
function pageFields(html,key,url){
 const meta={};
 for(const tag of html.match(/<meta\b[^>]*>/gi)||[]){
  const attrs={};
  for(const m of tag.matchAll(/([\w:-]+)\s*=\s*(["'])(.*?)\2/gs))attrs[m[1].toLowerCase()]=decodeText(m[3]);
  meta[attrs.property||attrs.name||attrs.itemprop]=attrs.content;
 }
 const out={};
 const nodes=[];
 for(const m of html.matchAll(/<script\b[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)){
  try{const data=JSON.parse(m[1]);nodes.push(...[data].flat().flatMap(x=>x?.['@graph']||x))}catch{}
 }
 const biz=nodes.find(x=>x?.address&&x.name);
 if(biz){
  out.name=biz.name;
  const a=biz.address;
  out.address=typeof a==='string'?a:[a.streetAddress,a.addressLocality,a.addressRegion,a.postalCode].filter(Boolean).join(', ');
  if(a.addressLocality)out.city=[a.addressLocality,a.addressRegion].filter(Boolean).join(' - ');
 }
 const title=(meta['og:title']||meta.name||'').split(/\s+[·|]\s+|\s+\(@/)[0].replace(/\s*[-–]\s*(Google Maps|Facebook|Instagram).*$/i,'').trim();
 if(!out.name&&title&&!/log in|entrar|sign in|login|^instagram$|^facebook$|google maps|consent/i.test(title))out.name=title;
 if(key==='google'){
  const place=url.pathname.match(/\/place\/([^/]+)/);
  if(!out.name&&place)out.name=decodeURIComponent(place[1].replace(/\+/g,' '));
  const desc=meta['og:description']||meta.description||'';
  const address=desc.split(/\s+[·•]\s+/).find(s=>/\b(rua|avenida|travessa|alameda|rodovia|estrada|r\.|av\.)\s/i.test(s));
  if(!out.address&&address)out.address=address;
  const city=out.address?.match(/(?:,| - )\s*([^,–-]+?)\s*[-–]\s*([A-Z]{2})\b/);
  if(!out.city&&city)out.city=city[1].trim()+' - '+city[2];
 }
 const wa=html.match(/(?:wa\.me\/|api\.whatsapp\.com\/send\?phone=)(55\d{10,11})\b/i);
 if(wa)out.phone=wa[1].slice(2);
 return Object.fromEntries(Object.entries(out).filter(([,v])=>typeof v==='string'&&v.trim()));
}
async function readProfile(raw,key){
 let url=publicURL(raw,key);
 for(let i=0;i<5;i++){
  const res=await fetch(url,{redirect:'manual',signal:AbortSignal.timeout(6500),headers:{Accept:'text/html','Accept-Language':'pt-BR'}});
  if(res.status>=300&&res.status<400&&res.headers.has('location')){url=publicURL(new URL(res.headers.get('location'),url).href,key);continue}
  if(!res.ok)return pageFields('',key,url);
  const reader=res.body.getReader(),decoder=new TextDecoder();let html='',size=0;
  try{while(size<600000){const {value,done}=await reader.read();if(done)break;html+=decoder.decode(value,{stream:true});size+=value.length}}finally{await reader.cancel()}
  return pageFields(html,key,url);
 }
 return {};
}
export async function importLinks(req){
 const plain=(s,status)=>new Response(s,{status});
 const raw=await req.text();if(raw.length>4500)return plain('Links muito longos',400);
 let links;try{links=JSON.parse(raw)}catch{return plain('Links inválidos',400)}
 const keys=Object.keys(hosts).filter(k=>links?.[k]);
 try{if(!keys.length)throw Error();keys.forEach(k=>publicURL(links[k],k))}catch{return plain('Confira os links de Google Maps, Instagram e Facebook.',400)}
 const result=await Promise.all(keys.map(async k=>{try{return await readProfile(links[k],k)}catch{return {}}}));
 return Response.json(Object.assign({},...result.reverse()));
}
