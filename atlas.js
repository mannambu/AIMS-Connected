const input=document.querySelector('input'),results=document.querySelector('#results')
function norm(s){return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('đ','d').trim()}
function filter(){results.hidden=false;for(let a of results.children)a.hidden=!norm(a.textContent).includes(norm(input.value))}
input.onfocus=input.oninput=filter
input.onkeydown=e=>{if(e.key==='Escape')results.hidden=true;if(e.key==='Enter')results.querySelector('a:not([hidden])')?.click()}
document.addEventListener('click',e=>{if(!e.target.closest('.search'))results.hidden=true})
function reveal(){let el=document.getElementById(location.hash.slice(1));if(el?.tagName==='DETAILS'){el.open=true;el.scrollIntoView()}}
window.addEventListener('hashchange',reveal)
document.addEventListener('click',e=>{if(e.target.hash&&e.target.hash===location.hash)setTimeout(reveal)})
reveal()
