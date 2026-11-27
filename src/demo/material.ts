import {materials} from './materials';
const id=new URLSearchParams(location.search).get('lesson')??'prazo';
const m=materials[id]??materials.prazo;
document.title=m.title+' · BEST';
for(const [key,value] of Object.entries(m))document.querySelector('[data-'+key+']').textContent=value;
