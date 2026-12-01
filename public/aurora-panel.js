const workspace=document.querySelector('#aurora-workspace');
const editor=document.querySelector('#aurora-editor');
document.querySelector('#use-aurora').onclick=()=>{
 if(!editor.hasAttribute('src'))editor.src='modelos/aurora/index.html';
 workspace.hidden=false;
 workspace.scrollIntoView({block:'start'});
};
document.querySelector('#minimize-aurora').onclick=()=>{workspace.hidden=true;document.querySelector('#use-aurora').focus()};
