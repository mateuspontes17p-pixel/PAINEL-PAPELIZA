import {assets} from './assets.js';
const plain=(s,status)=>new Response(s,{status});
const image=/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/;
import {importLinks} from './import-links.js';
export default {async fetch(req,env){
 const path=new URL(req.url).pathname;
 if(req.method==='POST'&&path==='/api/importar')return importLinks(req);
 if(req.method==='POST'&&path==='/api/lojas'){
  if(Number(req.headers.get('content-length'))>8000000)return plain('Imagem muito grande',413);
  const raw=await req.text();if(raw.length>8000000)return plain('Imagem muito grande',413);
  let input;try{input=JSON.parse(raw)}catch{return plain('Dados inválidos',400)}
  const record={};for(const [key,max] of Object.entries({name:70,city:70,phone:24,title:90,sub:140,primary:7,accent:7})){
   if(typeof input?.[key]!=='string'||input[key].length>max)return plain('Dados inválidos',400);record[key]=input[key].trim()
  }
  if(!record.name||!record.city||! /^(55)?[1-9]\d{9,10}$/.test(record.phone.replace(/\D/g,''))||![record.primary,record.accent].every(c=>/^#[0-9a-f]{6}$/i.test(c)))return plain('Dados inválidos',400);
  for(const key of ['logo','banner'])if(input[key]){if(typeof input[key]!=='string'||!image.test(input[key]))return plain('Imagem inválida',400);record[key]=input[key]}
  for(const key of ['heroImages','catalogImages']){
   if(input[key]===undefined)continue;
   if(!Array.isArray(input[key])||input[key].length>3||!input[key].every(src=>typeof src==='string'&&src.length<=1100000&&image.test(src)))return plain('Imagens inválidas',400);
   record[key]=input[key];
  }
  for(const key of ['about','instagram','youtube','tiktok','google','facebook','address']){
   const value=input[key];if(!value)continue;
   if(typeof value!=='string'||value.length>(key==='about'?1200:500))return plain('Campo inválido',400);
   if(key!=='about'&&key!=='address'){try{if(new URL(value).protocol!=='https:')throw Error()}catch{return plain('Link inválido',400)}}
   record[key]=value.trim();
  }
  if(input.manualPrimary===true)record.manualPrimary=true;
  const base=record.name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'papelaria';
  for(let attempt=0;attempt<4;attempt++){const id=attempt?base+'-'+crypto.randomUUID().slice(0,8):base;const saved=await env.BUCKET.put('lojas/'+id,JSON.stringify(record),{onlyIf:{etagDoesNotMatch:'*'}});if(saved)return Response.json({path:'/loja/'+id},{status:201})}
  return plain('Tente novamente',409)
 }
 if(req.method!=='GET'&&req.method!=='HEAD')return plain('Método inválido',405);
 if(/^\/api\/loja\/[a-z0-9-]+$/.test(path)){const obj=await env.BUCKET.get('lojas/'+path.split('/').pop());return obj?new Response(obj.body,{headers:{'Content-Type':'application/json'}}):plain('Vitrine não encontrada',404)}
 const a=assets[path==='/v2'||path==='/v2/'?'/quiz.html':path==='/v2/demo'||path==='/'||/^\/loja\/[a-z0-9-]+$/.test(path)?'/index.html':path];if(!a)return plain('Página não encontrada',404);
 return new Response(req.method==='HEAD'?null:Uint8Array.from(atob(a[1]),c=>c.charCodeAt(0)),{headers:{'Content-Type':a[0],'X-Content-Type-Options':'nosniff'}})
}};
