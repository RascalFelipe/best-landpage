import { catalog, letters } from './catalog.js?v=dc360f5baf9f';
const ns='http://www.w3.org/2000/svg';
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const icon=name=>`<svg class="glyph" aria-hidden="true" viewBox="0 0 24 24"><use href="#i-${name}"/></svg>`;
const extensions=[
 ['b','equipe','sugestoes','Recomendações de turmas','recomendacoes-de-turmas','Consulte sugestões de turmas para alunos com perfis parecidos.','Proponha uma turma ou aula extra a partir das recomendações.'],
 ['e','pratica','tarefas','Tarefas com prazo','tarefas','Organize atividades de prática e defina quando o aluno deve entregá-las.','O aluno vê as tarefas no portal e sabe qual atividade fazer a seguir.'],
 ['s','alertas','contato','Acompanhamento do aluno','suporte','Registre o contato com o aluno a partir dos sinais de atenção e acompanhe a resposta.','As orientações ficam disponíveis para o próximo acompanhamento.'],
 ['t','orientacao','etapas','Etapas de integração','trilha-rh-etapas','Organize um treinamento em etapas que apresentam as práticas da equipe.','Quem entra na equipe encontra uma sequência para seguir.']
];
const groups=structuredClone(catalog);
for(const [letter,parent,key,name,file,description,result] of extensions){groups[letter].features.push({key,name,icon:groups[letter].features.find(f=>f.key===parent).icon,heading:name,description,result,screens:[{file,label:'Prévia',alt:name+' no BEST'}]});}
export function createOrbitMap(){
 const scene=document.querySelector('.orbit-destination'),field=scene.querySelector('.orbital-field');
 const svg=field.querySelector('.orbital-lines'),ringsHost=field.querySelector('[data-orbit-rings]'),satellitesHost=field.querySelector('[data-orbit-satellites]');
 const markers=[...field.querySelectorAll('[data-area]')],core=field.querySelector('.teacher-core'),flash=field.querySelector('.landing-flash');
 const rings=[],satellites=[];
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let geometry=[],orbitTime=0,orbitFrame=0,previousTime=null,active=false,inView=true;
 let echoesRunning=false;
 const echoes=markers.map(marker=>{
   const letter=marker.querySelector('.marker-letter');
   const glow=document.createElement('span');glow.className='marker-glow';glow.setAttribute('aria-hidden','true');letter.append(glow);
   const waves=Array.from({length:4},()=>{const wave=document.createElement('span');wave.className='marker-echo';wave.setAttribute('aria-hidden','true');letter.append(wave);return wave;});
   return {glow,waves,timer:0,animations:[]};
 });
 function burst(state){
   if(!echoesRunning)return;
   state.animations.forEach(animation=>animation.cancel());
   // Three echoes most often, with occasional pairs or four-wave groups.
   const chance=Math.random(),count=chance<.2?2:chance>.8?4:3;
   state.animations=state.waves.slice(0,count).map((wave,index)=>wave.animate([
     {opacity:.8,transform:'scale(1)'},
     {opacity:.42,transform:'scale(1.32)',offset:.3},
     {opacity:0,transform:'scale(1.95)'}
   ],{duration:560,delay:index*160,easing:'cubic-bezier(.16,.7,.25,1)'}));
   state.animations.push(state.glow.animate([{opacity:.15},{opacity:.85,offset:.2},{opacity:0}],{duration:160,iterations:count,easing:'ease-out'}));
   state.timer=setTimeout(()=>burst(state),560+(count-1)*160+1800+Math.random()*1600);
 }
 function stopEchoes(){
   echoesRunning=false;
   echoes.forEach(state=>{clearTimeout(state.timer);state.animations.forEach(animation=>animation.cancel());state.animations=[];});
 }
 function startEchoes(){
   if(echoesRunning)return;
   echoesRunning=true;
   echoes.forEach((state,index)=>{state.timer=setTimeout(()=>burst(state),220+index*340+Math.random()*130);});
 }
 function paintSatellites(){
   geometry.forEach((g,i)=>{
     const t=g.start+orbitTime*Math.PI*2/(84+i*24),x=g.rx*Math.cos(t),y=g.ry*Math.sin(t);
     satellites[i].setAttribute('cx',g.cx+x*g.cos-y*g.sin);
     satellites[i].setAttribute('cy',g.cy+x*g.sin+y*g.cos);
   });
 }
 function stopSatellites(){cancelAnimationFrame(orbitFrame);orbitFrame=0;previousTime=null;}
 function tickSatellites(now){
   if(!active||!inView||document.hidden||reduced.matches){stopSatellites();return;}
   if(previousTime!==null)orbitTime+=Math.min((now-previousTime)/1000,.1);
   previousTime=now;paintSatellites();orbitFrame=requestAnimationFrame(tickSatellites);
 }
 function syncMotion(){
   if(active&&inView&&!document.hidden&&!reduced.matches){if(!orbitFrame)orbitFrame=requestAnimationFrame(tickSatellites);startEchoes();}
   else {stopSatellites();stopEchoes();}
 }
 new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;syncMotion();}).observe(scene);
 document.addEventListener('visibilitychange',syncMotion);
 reduced.addEventListener('change',syncMotion);
 window.addEventListener('pagehide',()=>{stopSatellites();stopEchoes();});
 window.addEventListener('pageshow',syncMotion);
 const mask=document.createElementNS(ns,'mask');mask.id='orbit-label-mask';mask.setAttribute('maskUnits','userSpaceOnUse');
 const maskBase=document.createElementNS(ns,'rect');maskBase.setAttribute('fill','white');mask.append(maskBase);svg.querySelector('defs').append(mask);
 const labels=[scene.querySelector('.orbit-eyebrow'),scene.querySelector('#orbit-title'),...field.querySelectorAll('.marker-copy'),scene.querySelector('.discovery-panel')].filter(Boolean);
 const gaps=labels.map(()=>{const rect=document.createElementNS(ns,'rect');rect.setAttribute('fill','black');mask.append(rect);return rect;});
 ringsHost.setAttribute('mask','url(#orbit-label-mask)');satellitesHost.setAttribute('mask','url(#orbit-label-mask)');
 for(let i=0;i<4;i++){
   const ring=document.createElementNS(ns,'ellipse');ring.classList.add('orbital-ring');ring.setAttribute('pathLength','1000');ring.style.strokeDasharray='1000';ring.style.strokeDashoffset='1000';ringsHost.append(ring);rings.push(ring);
   const satellite=document.createElementNS(ns,'circle');satellite.classList.add('orbit-satellite');satellite.setAttribute('r',i===0?2.5:2);satellitesHost.append(satellite);satellites.push(satellite);
 }
 function layout(){
   const w=field.clientWidth,h=field.clientHeight,mobile=w<=600,compact=w<=1050;
   // Keep the rings concentric with the slightly cropped, raised portrait.
   const cx=core.offsetWidth*.38,cy=compact?Math.max(160,h*.2)+20:h*.365,angle=22*Math.PI/180;
   const unit=Math.min(w/1400,h/1000),span=Math.min(Math.max(w,360),(h*.61-100)/.88);
   const radii=mobile?[.40,.65,1.04,1.65].map(n=>n*span):[460,640,820,1020].map(n=>n*unit);
   const thetas=mobile?[-65,56,68,78]:[-64,-35,0,50];
   const starts=mobile?[20,-5,25,52]:[30,20,-55,-20];
   geometry=[];
   const point=(rx,ry,t)=>({x:cx+rx*Math.cos(t)*Math.cos(angle)-ry*Math.sin(t)*Math.sin(angle),y:cy+rx*Math.cos(t)*Math.sin(angle)+ry*Math.sin(t)*Math.cos(angle)});
   svg.setAttribute('viewBox',`0 0 ${w} ${h}`);
   for(let i=0;i<4;i++){
     let rx=radii[i],ry=rx*(mobile?.5:.4),p=point(rx,ry,thetas[i]*Math.PI/180);const ring=rings[i];
     if(compact){p={x:w*[.40,.49,.52,.43][i],y:Math.max(160,h*.2)+i*(mobile?60:74)};const dx=p.x-cx,dy=p.y-cy,u=dx*Math.cos(angle)+dy*Math.sin(angle),v=-dx*Math.sin(angle)+dy*Math.cos(angle);rx=Math.hypot(u,v/.5);ry=rx*.5;}
     for(const [key,value]of Object.entries({cx,cy,rx,ry,transform:`rotate(${angle*180/Math.PI} ${cx} ${cy})`}))ring.setAttribute(key,value);
     markers[i].style.left=p.x+'px';markers[i].style.top=p.y+'px';
     geometry.push({cx,cy,rx,ry,cos:Math.cos(angle),sin:Math.sin(angle),start:starts[i]*Math.PI/180});
   }
   paintSatellites();
   for(const el of [core,flash]){el.style.left=cx+'px';el.style.top=cy+'px';}
   mask.setAttribute('x',0);mask.setAttribute('y',0);mask.setAttribute('width',w);mask.setAttribute('height',h);maskBase.setAttribute('width',w);maskBase.setAttribute('height',h);
   const fieldBox=field.getBoundingClientRect();
   labels.forEach((label,i)=>{const r=label.getBoundingClientRect();for(const [k,v] of Object.entries({x:r.left-fieldBox.left-6,y:r.top-fieldBox.top-4,width:r.width+12,height:r.height+8}))gaps[i].setAttribute(k,v);});
 }
 for(const [i,marker]of markers.entries()){
   const highlight=on=>rings[i].dataset.active=String(on);
   marker.addEventListener('pointerenter',()=>highlight(true));marker.addEventListener('pointerleave',()=>highlight(false));
   marker.addEventListener('focus',()=>highlight(true));marker.addEventListener('blur',()=>highlight(false));
 }
 new ResizeObserver(layout).observe(field);document.fonts.ready.then(layout);
 function reset(){
   active=false;stopSatellites();stopEchoes();orbitTime=0;paintSatellites();
   gsap.set([core,markers,scene.querySelector('.destination-heading'),scene.querySelector('.discovery-panel'),satellites],{autoAlpha:0});
   gsap.set(rings,{opacity:0,strokeDashoffset:1000});
   gsap.set(flash.children,{opacity:0,scale:1});
 }
 function reveal(timeline,start=0){
   timeline.to(flash.querySelector('i'),{opacity:1,scale:1.25,duration:.22,ease:'power2.out'},start)
    .to(flash.querySelector('i'),{opacity:0,scale:1.65,duration:.75,ease:'power2.out'},start+.22)
    .fromTo(flash.querySelector('b'),{opacity:.75,scale:.2},{opacity:0,scale:3.8,duration:1.1,immediateRender:false,ease:'power2.out'},start+.1)
    .fromTo(core,{autoAlpha:0,scale:.85},{autoAlpha:1,scale:1,duration:.7,ease:'power2.out'},start+.2)
    .to(rings,{opacity:1,strokeDashoffset:0,duration:1.3,stagger:.15,ease:'power2.inOut'},start+.35)
    .to(scene.querySelector('.destination-heading'),{autoAlpha:1,duration:.75},start+.6)
    .to(markers,{autoAlpha:1,duration:.55,stagger:.14},start+1.1)
    .to(satellites,{autoAlpha:.8,duration:.5,stagger:.1},start+1.1)
    .to(scene.querySelector('.discovery-panel'),{autoAlpha:1,duration:.5},start+1.8);
 }
 function showInstant(){active=true;syncMotion();gsap.set([core,markers,scene.querySelector('.destination-heading'),scene.querySelector('.discovery-panel'),satellites],{autoAlpha:1,scale:1});gsap.set(rings,{opacity:1,strokeDashoffset:0});gsap.set(flash.children,{opacity:0});}
 reset();layout();
 return {scene,core,layout,reset,reveal,showInstant};
}
export function mountOfferModals(){
 const dialog=document.querySelector('.offer-dialog'),lightbox=document.querySelector('.screen-dialog');
 const areaNav=dialog.querySelector('.offer-areas'),featureNav=dialog.querySelector('.offer-features'),detail=dialog.querySelector('.offer-detail');
 const storage='best:orbital-discoveries:v1';let seen=new Set(),opener,screenOpener,currentLetter='b',feature,shot=0;const listeners=new Set(),visitedAreas=new Set();let complete=false;
 try{seen=new Set(JSON.parse(sessionStorage.getItem(storage)||'[]'));}catch{}
 const valid=new Set(Object.values(groups).flatMap(g=>g.features.map(f=>f.key)));seen=new Set([...seen].filter(k=>valid.has(k)));
 function update(){
   document.querySelector('[data-discovered]').textContent=seen.size;
   document.querySelector('[data-total]').textContent=valid.size;
   document.querySelector('.discovery').style.setProperty('--discovered',seen.size/valid.size*100+'%');
   dialog.querySelector('[data-offer-count]').textContent=`${seen.size} de ${valid.size} recursos descobertos`;
   document.querySelectorAll('.orbit-marker').forEach(button=>{button.dataset.visited=String(groups[button.dataset.area].features.some(f=>seen.has(f.key)));});
   // Checklist progress belongs to this run, independently of remembered resource discoveries.
   const visited=[...visitedAreas];complete=visited.length===4;
   areaNav.querySelectorAll('[data-letter]').forEach(button=>{button.dataset.visited=String(visitedAreas.has(button.dataset.letter));});
   document.querySelectorAll('[data-area-check]').forEach(item=>{const done=visited.includes(item.dataset.areaCheck);item.dataset.complete=String(done);item.querySelector('[data-check-state]').textContent=done?' — Concluído':' — Ainda não visitado';});
   listeners.forEach(listener=>listener(complete));
   try{sessionStorage.setItem(storage,JSON.stringify([...seen]));}catch{}
 }
 areaNav.innerHTML=letters.map(letter=>`<button type="button" data-letter="${letter}" aria-pressed="false"><b>${letter.toUpperCase()}</b><span>${groups[letter].name}</span></button>`).join('');
 function pickShot(i){
   shot=i;const s=feature.screens[i],image=detail.querySelector('.screen-preview img');
   detail.querySelector('h3').textContent=s.heading||feature.heading;
   detail.querySelector('.offer-description').textContent=s.description||feature.description;
   detail.querySelector('.offer-outcome').textContent=s.result||feature.result;
   image.src='/assets/orbit/media/'+s.file+'.webp';image.alt=s.alt;
   detail.querySelector('.screen-preview').setAttribute('aria-label','Ampliar '+feature.name+' — '+s.label);
   detail.querySelectorAll('[data-shot]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.shot===i)));
 }
 function showFeature(key){
   feature=groups[currentLetter].features.find(f=>f.key===key);seen.add(key);update();
   featureNav.querySelectorAll('button').forEach(b=>{b.setAttribute('aria-pressed',String(b.dataset.feature===key));b.querySelector('.seen-mark').hidden=!seen.has(b.dataset.feature);});
   detail.innerHTML=`<h3>${esc(feature.heading)}</h3><p class="offer-description">${esc(feature.description)}</p><div class="screen-options" role="group" aria-label="Capturas deste recurso">${feature.screens.map((s,i)=>`<button type="button" data-shot="${i}" aria-pressed="false">${esc(s.label)}</button>`).join('')}</div><button type="button" class="screen-preview"><img alt="" decoding="async"><span class="expand-hint">${icon('zoom')} Ampliar</span></button><p class="offer-outcome">${esc(feature.result)}</p>`;
   detail.querySelectorAll('[data-shot]').forEach(b=>b.addEventListener('click',()=>pickShot(+b.dataset.shot)));
   detail.querySelector('.screen-preview').addEventListener('click',e=>{
     screenOpener=e.currentTarget;const s=feature.screens[shot];lightbox.querySelector('img').src='/assets/orbit/media/'+s.file+'.webp';lightbox.querySelector('img').alt=s.alt;
     lightbox.querySelector('h2').textContent=feature.name+' · '+s.label;lightbox.showModal();lightbox.querySelector('button').focus();
   });
   pickShot(0);
 }
 function showArea(letter){
   currentLetter=letter;visitedAreas.add(letter);const group=groups[letter];
   areaNav.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.letter===letter)));
   dialog.querySelector('[data-offer-name]').textContent=group.name;dialog.querySelector('#offer-title').textContent=group.title;dialog.querySelector('[data-offer-summary]').textContent=group.summary;
   featureNav.innerHTML=group.features.map(f=>`<button type="button" data-feature="${f.key}" aria-pressed="false">${icon(f.icon)}<span>${esc(f.name)}</span><span class="seen-mark" hidden><svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="m4 10 4 4 8-9" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="sr-only">Recurso descoberto</span></span></button>`).join('');
   featureNav.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>showFeature(b.dataset.feature)));
   showFeature(group.features[0].key);dialog.scrollTop=0;
 }
 areaNav.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>showArea(b.dataset.letter)));
 document.querySelectorAll('.orbit-marker').forEach(button=>button.addEventListener('click',()=>{opener=button;showArea(button.dataset.area);dialog.showModal();dialog.querySelector('[data-close-offer]').focus({preventScroll:true});}));
 dialog.querySelector('[data-close-offer]').addEventListener('click',()=>dialog.close());dialog.querySelector('[data-back-orbits]').addEventListener('click',()=>dialog.close());
 for(const modal of [dialog,lightbox]){modal.addEventListener('click',e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close();}});}
 dialog.addEventListener('close',()=>{if(lightbox.open)lightbox.close();opener?.focus({preventScroll:true});});
 lightbox.querySelector('[data-close-screen]').addEventListener('click',()=>lightbox.close());lightbox.addEventListener('close',()=>{if(dialog.open)screenOpener?.focus({preventScroll:true});});
 update();
 return {get complete(){return complete;},reset(){visitedAreas.clear();update();},subscribe(listener){listeners.add(listener);}};
}
