(() => {
 const hero=document.querySelector('.hs-hero'), scene=hero?.querySelector('.hs-opening');
 if(!scene || scene.dataset.initialized)return;
 scene.dataset.initialized='true';
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 // Deep links and reduced-motion visitors get the destination immediately.
 if(reduced.matches || (location.hash && location.hash!=='#aula'))return;
 const copy=hero.querySelector('.hs-copy'),gallery=hero.querySelector('.hs-gallery');
 hero.classList.add('hs-intro-active');scene.hidden=false;copy.inert=true;gallery.inert=true;
 const headline=scene.querySelector('.hs-opening-headline'),dot=scene.querySelector('.hs-opening-dot');
 const runs=Array.from(scene.querySelectorAll('[data-type-at]'),element=>({element,text:element.textContent,start:+element.dataset.typeAt,keyMs:+element.dataset.keyMs||38,eraseAt:+element.dataset.eraseAt||Infinity}));
 runs.forEach(run=>{
  run.element.textContent='';
  run.element.setAttribute('aria-hidden','true');
  run.node=run.element.appendChild(document.createTextNode(''));
 });
 const cursor=document.createElement('i');
 cursor.className='hs-typing-cursor';
 cursor.setAttribute('aria-hidden','true');
 const logos=[
 ['notion',-.83,-.61,-16,.93],['google-calendar',-.15,-.89,10,.90],
 ['canva',.57,-.63,17,1.04],['google-classroom',1,-.13,-10,.79],
 ['moodle',-.88,.08,9,.80],['obsidian',-.18,-.21,-9,.94],
 ['trello',.42,.10,12,1.04],['outlook',-.48,.42,-12,1.04],
 ['google-slides',.02,.83,14,.82],['powerpoint',.91,.49,-12,.84],
 ['calendly',.49,.85,10,.74],['canvas-lms',-1,.72,-8,.66]];
 const tiles=logos.map(([name])=>{const el=document.createElement('img');el.src='/assets/opening/'+name+'.webp';el.alt='';el.className='hs-opening-tile';scene.querySelector('.hs-opening-logos').append(el);return el});
 const clamp=v=>Math.max(0,Math.min(1,v)),ease=x=>x*x*(3-2*x),ramp=(t,s,d)=>ease(clamp((t-s)/d));
 let clock=0,previous=0,frame=0,done=false;
 function finish(){
  if(done)return;done=true;cancelAnimationFrame(frame);
  const focused=scene.contains(document.activeElement);
  hero.classList.remove('hs-intro-active');hero.style.removeProperty('--intro-reveal');
  scene.remove();copy.inert=false;gallery.inert=false;
  if(focused){const title=copy.querySelector('h1');title.tabIndex=-1;title.focus({preventScroll:true})}
  hero.dispatchEvent(new Event('best-intro-complete'));
 }
 function draw(t){
  let active;
  if(t<6250){
   for(const {node,text,start,keyMs,eraseAt} of runs){
    const count=t>=eraseAt?text.length-Math.floor((t-eraseAt)/85)-1:Math.floor((t-start)/keyMs)+1;
    node.data=text.slice(0,Math.max(0,count));
   }
   active=runs[t<990?0:t<1630?1:t<2050?2:t<3770?3:4].element;
   if(t>=5200){
    let remaining=Math.floor((t-5200)/20);
    for(const run of [...runs].reverse()){
     const length=run.node.data.length;
     run.node.data=run.node.data.slice(0,Math.max(0,length-remaining));
     remaining=Math.max(0,remaining-length);
    }
    active=[...runs].reverse().find(run=>run.node.data.length)?.element||runs[0].element;
   }
  }else{
   runs.forEach(run=>{run.node.data=''});
   runs[0].node.data='Não perca mais tempo'.slice(0,Math.max(0,Math.floor((t-6250)/45)+1));
   runs[1].node.data='Nem alunos.'.slice(0,Math.max(0,Math.floor((t-7300)/55)+1));
   active=runs[t<7300?0:1].element;
   headline.classList.add('hs-opening-resolution');
   headline.setAttribute('aria-label','Não perca mais tempo. Nem alunos.');
  }
  if(cursor.parentElement!==active)active.append(cursor);
  const blinking=t>=2320 && t<3280;
  const finalBlink=t>=7905 && t<8865 && (t-7905)%480>=240;
  cursor.style.opacity=(blinking && (t-2320)%480>=240) || finalBlink || t>8900?'0':'1';
  headline.style.opacity=1-ramp(t,8910,460);
  // A single blend timeline begins only after the replacement message and its hold.
  const blendTime=Math.max(0,t-9050);
  const w=scene.clientWidth,h=scene.clientHeight,mobile=w<=650,collapse=ramp(blendTime,150,850);
  tiles.forEach((el,i)=>{
   const [,x,y,r,s]=logos[i],enter=1,converge=ramp(blendTime,i*55,900);
   const xx=mobile?x*w*.31:w*.218+x*Math.min(w*.128,195);
   const yy=mobile?h*.155+y*Math.min(h*.19,122):y*Math.min(h*.315,180);
   const drift=0,curve=Math.sin(converge*Math.PI)*(mobile?26:43);
   el.style.transform=`translate(-50%,-50%) translate(${xx*(1-converge)+curve*(i%2?1:-1)}px,${(yy+drift+(1-enter)*25)*(1-converge)-curve}px) rotate(${r*(1-converge)}deg) scale(${s*(.82+.18*enter)*(1-.94*converge)})`;
   el.style.opacity=enter*(1-ramp(converge,.74,.26));
  });
  const reveal=ramp(blendTime,1600,800);
  dot.style.opacity=ramp(blendTime,800,400)*(1-ramp(blendTime,1600,250));
  dot.style.transform=`scale(${.4+collapse*.6+Math.sin(ramp(blendTime,1010,620)*Math.PI)*.55})`;
  hero.style.setProperty('--intro-reveal',reveal);
  scene.style.opacity=1-reveal;
  if(blendTime>=2400)finish();
 }
 function tick(now){if(previous)clock+=Math.min(now-previous,100);previous=now;draw(clock);if(!done)frame=requestAnimationFrame(tick)}
 function run(){previous=0;cancelAnimationFrame(frame);if(!done)frame=requestAnimationFrame(tick)}
 scene.querySelector('button').onclick=finish;
 document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelAnimationFrame(frame);else run()});
 reduced.addEventListener('change',()=>{if(reduced.matches)finish()});
 // Header navigation remains usable during the introduction.
 window.addEventListener('hashchange',finish,{once:true});
 draw(0);run();
})();
