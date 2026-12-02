import {readFile,writeFile,readdir,mkdir,copyFile} from 'node:fs/promises';
import {extname} from 'node:path';
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};
const assets={};
for(const path of await readdir('public',{recursive:true,withFileTypes:true})){
 if(!path.isFile())continue;
 const full=path.parentPath+'/'+path.name;
 assets[full.replace(/^public/,'')]=[mime[extname(full)],(await readFile(full)).toString('base64')];
}
await mkdir('dist/server',{recursive:true});await mkdir('dist/.openai',{recursive:true});
const importer=await readFile('import-links.js','utf8');
const worker=(await readFile('worker.js','utf8')).replace("import {importLinks} from './import-links.js';",()=>importer.replace('export async function importLinks','async function importLinks'));
await writeFile('dist/server/index.js',worker.replace("import {assets} from './assets.js';",()=> 'const assets='+JSON.stringify(assets)+';'));
await copyFile('.openai/hosting.json','dist/.openai/hosting.json');
