// Abre o editor de aparência (modelo Aurora) para a loja em administração.
const workspace=document.querySelector('#aurora-workspace');
const editor=document.querySelector('#aurora-editor');
document.querySelector('#use-aurora').onclick=()=>{
 const slug=window.PAPELIZA_STORE?.slug;
 if(!slug)return;
 const src='modelos/aurora/editor.html?loja='+encodeURIComponent(slug);
 if(editor.getAttribute('src')!==src)editor.src=src;
 workspace.hidden=false;
 workspace.scrollIntoView({block:'start'});
};
document.querySelector('#minimize-aurora').onclick=()=>{workspace.hidden=true;document.querySelector('#use-aurora').focus()};
