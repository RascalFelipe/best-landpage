import { createFusionEnergy, TRAIL_LIFETIME } from './fusion-energy.js?v=f05ae8732b89';
import { createTextVortex } from './text-vortex.js?v=f05ae8732b89';
import { projectOrbit, captureOrbit } from './professor-loop.js?v=f05ae8732b89';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const clamp=n=>Math.max(0,Math.min(1,n));
const smooth=n=>{const t=clamp(n);return t*t*(3-2*t);};
const center=rect=>({x:rect.left+rect.width/2,y:rect.top+rect.height/2});
function pointAt(dot,t,end,scale){
  const angle=dot.angle+(1.45+dot.rank%3*.14)*Math.PI*2*t;
  const radius=dot.radius*scale*Math.pow(1-t,.85);
  const p=projectOrbit(radius,angle);
  return {x:end.x+p.x,y:end.y+p.y};
}
export function startOrbitArrival(map, loopOrbits, offers) {
  const loop=document.querySelector('#percurso'), diagram=loop.querySelector('.loop-diagram');
  const originalTitle=loop.querySelector('.loop-intro'), originalKeys=loop.querySelector('.loop-legend');
  const afterTitle=loop.querySelector('.after-intro'), afterKeys=loop.querySelector('.after-legend');
  const photo=loop.querySelector('.loop-portrait > img'), happy=loop.querySelector('.happy-portrait');
  const experience=document.querySelector('.experience'),section=map.scene;
  const holder=experience.querySelector('.loop-hold'),launch=experience.querySelector('.best-launch');
  const skip=document.querySelector('[data-skip-experience]'),nextSection=document.querySelector('#atualizacoes');
  const transit=document.querySelector('.transit-layer'),light=transit.querySelector('.journey-light');
  const layer=document.querySelector('.flight-layer'), sprites=layer.querySelector('.flight-sprites');
  const status=document.querySelector('.sr-status[role="status"]');
  const sources=[...diagram.querySelectorAll('[data-ring] .loop-node')];
  const glow=document.createElement('div');
  glow.className='portrait-fusion';
  glow.innerHTML='<div class="fusion-corona"></div><div class="fusion-light-core"></div>';
  glow.setAttribute('aria-hidden','true');diagram.append(glow);
  const globe=diagram.querySelector('.loop-portrait');
  const energy=createFusionEnergy(diagram);
  const textVortex=createTextVortex({loop,layer,outgoing:[originalTitle,originalKeys],incoming:[afterTitle,afterKeys]});
  let phase='idle', frame=0, travelFrame=0, heldY=0, startTime=0, timeline, journey, dots=[], swapped=false, peakAt=null, swappedAt=null;
  let oldOverflow='', oldBodyStyle='', locked=false;
  let skipped=false;
  let navigationUntil=0;
  let bypassedCheckpoint=false;
  function rememberDestination(target){
    if(target&&!experience.contains(target)&&(experience.compareDocumentPosition(target)&Node.DOCUMENT_POSITION_FOLLOWING)){
      bypassedCheckpoint=true;
    }
  }
  const rememberHash=()=>rememberDestination(document.getElementById(location.hash.slice(1)));
  rememberHash();
  window.addEventListener('hashchange',rememberHash);
  const setPhase=value=>{phase=value;experience.dataset.phase=value;loopOrbits.setPhase(value);};
  // The landing header scrolls normally. Retain the experience's document offset
  // when fixing the body; the standalone demo used zero here.
  const navHeight=()=>0;
  const pageY=()=>locked?heldY:scrollY;
  const experienceTop=()=>pageY()+experience.getBoundingClientRect().top;
  const arrivalY=()=>Math.max(0,experienceTop()-navHeight());
  const inLoop=()=>{const box=loop.getBoundingClientRect();return box.top<innerHeight&&box.bottom>0;};
  const threshold=()=>Math.max(0,scrollY+loop.getBoundingClientRect().bottom-innerHeight);
  const pose=()=>Math.max(0,scrollY+center(diagram.getBoundingClientRect()).y-(innerHeight+navHeight())/2);
  const instant=y=>window.scrollTo({top:y,behavior:'instant'});
  function portrait(resolved) {
    if(resolved) loop.dataset.state='joined';
    else delete loop.dataset.state;
    afterTitle.hidden=afterKeys.hidden=!resolved;
    originalTitle.inert=originalKeys.inert=resolved;
    if(resolved){
      originalTitle.setAttribute('aria-hidden','true');originalKeys.setAttribute('aria-hidden','true');
      loop.setAttribute('aria-labelledby','loop-resolvido');
      photo.setAttribute('aria-hidden','true');happy.removeAttribute('aria-hidden');
      happy.setAttribute('role','img');happy.setAttribute('aria-label','Felipe sorrindo à mesa, no último quadro da história.');
    } else {
      originalTitle.removeAttribute('aria-hidden');originalKeys.removeAttribute('aria-hidden');
      loop.setAttribute('aria-labelledby','loop-do-professor');
      photo.removeAttribute('aria-hidden');happy.setAttribute('aria-hidden','true');
    }
    loop.style.removeProperty('--orbits-left');
  }
  function release(y=heldY){
    if(!locked)return;
    document.body.style.cssText=oldBodyStyle;
    document.documentElement.style.overflow=oldOverflow;
    locked=false;delete document.documentElement.dataset.orbitLocked;instant(y);
  }
  function holdExploration(){
    if(locked||offers.complete||skipped)return;
    heldY=arrivalY();instant(heldY);oldOverflow=document.documentElement.style.overflow;oldBodyStyle=document.body.style.cssText;
    document.documentElement.style.overflow='hidden';
    Object.assign(document.body.style,{position:'fixed',top:-heldY+'px',left:'0',width:'100%'});locked=true;document.documentElement.dataset.orbitLocked='true';
    experience.dataset.exploration='pending';
  }
  function alignExploration(){
    if(!locked||phase==='travelling')return;
    const delta=phase==='ready' ? experience.getBoundingClientRect().top-navHeight()
      : center(diagram.getBoundingClientRect()).y-(innerHeight+navHeight())/2;
    if(Math.abs(delta)>.5){heldY+=delta;document.body.style.top=-heldY+'px';}
  }
  // The comic above can finish measuring after the loop changes height.
  // Keep the pinned destination anchored when that preceding layout settles.
  new ResizeObserver(alignExploration).observe(document.body);
  offers.subscribe(complete=>{
    if(phase==='ready'&&complete){release();experience.dataset.exploration='complete';status.textContent='As quatro áreas foram exploradas. Você já pode continuar rolando.';}
  });
  function syncSkip(){const box=experience.getBoundingClientRect();skip.hidden=box.bottom<=navHeight()+60||box.top>=innerHeight;}
  new IntersectionObserver(syncSkip,{threshold:[0,.01]}).observe(experience);
  window.addEventListener('scroll',syncSkip,{passive:true});window.addEventListener('resize',syncSkip);syncSkip();
  function clearMerge(){
    cancelAnimationFrame(frame);frame=0;timeline?.kill();timeline=null;
    layer.hidden=true;sprites.replaceChildren();dots=[];
    glow.style.opacity=0;energy.clear();textVortex.clear();
  }
  function invite(){
    clearMerge();portrait(true);delete loop.dataset.fusion;setPhase('awaiting');alignExploration();
    launch.disabled=false;launch.focus({preventScroll:true});
    status.textContent='Tudo reunido na BEST. Clique no B para explorar o seu universo.';
  }
  function sizeDestination(){
    const height=Math.max(innerWidth<=600?700:620,innerHeight-navHeight());
    experience.style.setProperty('--destination-height',height+'px');
    map.layout();
  }
  function finishJourney(){
    const destinationY=arrivalY();
    cancelAnimationFrame(travelFrame);travelFrame=0;journey?.kill();journey=null;clearMerge();
    transit.hidden=true;section.style.top='0px';
    gsap.set(section,{autoAlpha:1,y:0});map.showInstant();
    setPhase('ready');section.inert=false;section.removeAttribute('aria-hidden');
    holder.inert=true;holder.setAttribute('aria-hidden','true');
    nextSection.hidden=false;
    release(destinationY);instant(destinationY);section.scrollTop=0;holdExploration();alignExploration();requestAnimationFrame(alignExploration);section.querySelector('#orbit-title').focus({preventScroll:true});syncSkip();
    if(offers.complete)experience.dataset.exploration='complete';
    if(skipped)experience.dataset.exploration='skipped';
    status.textContent='Você está no centro. Explore as quatro letras para continuar ou use Pular.';
  }
  function travel(){
    if(phase!=='awaiting')return;
    // Sample the moving button before changing phase; pausing preserves its orbit angle.
    const start=center(launch.getBoundingClientRect());
    setPhase('travelling');launch.disabled=true;holder.inert=true;
    sizeDestination();section.style.top=(heldY-experienceTop())+'px';map.reset();
    gsap.set(section,{autoAlpha:1,y:0});
    const target=center(map.core.getBoundingClientRect());
    if(reduced.matches){finishJourney();return;}
    transit.hidden=false;
    gsap.set(light,{x:start.x,y:start.y,scale:1,opacity:1});
    gsap.set(light.querySelector('img'),{opacity:1});gsap.set(light.querySelector('span'),{opacity:0});
    // Keep the light's trajectory responsive while the scene moves upward beneath it.
    const motion={progress:0},from={x:start.x/innerWidth,y:start.y/innerHeight},to={x:target.x/innerWidth,y:target.y/innerHeight};
    const placeLight=()=>{
      const t=motion.progress,u=1-t;
      const x=u*u*u*from.x+3*u*u*t*(from.x-.08)+3*u*t*t*(to.x+.15)+t*t*t*to.x;
      const y=u*u*u*from.y+3*u*u*t*(from.y+.13)+3*u*t*t*(to.y+.08)+t*t*t*to.y;
      gsap.set(light,{x:x*innerWidth,y:y*innerHeight});
    };
    journey=gsap.timeline({paused:true});
    journey.to('.launch-hint',{opacity:0,duration:.18},0)
      .to(launch,{opacity:0,duration:.2},.05)
      .to(light.querySelector('img'),{opacity:0,duration:.3},.1)
      .to(light.querySelector('span'),{opacity:1,duration:.4},.08)
      .to(holder,{y:-innerHeight*1.1,opacity:0,duration:1.6,ease:'power2.inOut'},.25)
      .fromTo(section.querySelector('.destination-backdrop'),{opacity:0},{opacity:1,duration:1.4},.25)
      .to(motion,{progress:1,duration:2.25,ease:'power2.inOut',onUpdate:placeLight},.15)
      .to(light,{scale:.55,duration:.5,ease:'power2.in'},1.9)
      .to(light,{opacity:0,duration:.3},2.35);
    const revealAt=2.5;
    map.reveal(journey,revealAt);
    let revealSoundPlayed=false;
    // Advance by wall time, like the merge: a dropped frame cannot stretch the scroll hold.
    const journeyStart=performance.now();
    function advanceJourney(now){
      if(phase!=='travelling'||!journey)return;
      const elapsed=(now-journeyStart)/1000,duration=journey.duration();
      journey.time(Math.min(duration,elapsed));
      if(!revealSoundPlayed && elapsed>=revealAt){
        revealSoundPlayed=true;
        experience.dispatchEvent(new Event('orbit:reveal'));
      }
      if(elapsed>=duration){finishJourney();return;}
      travelFrame=requestAnimationFrame(advanceJourney);
    }
    travelFrame=requestAnimationFrame(advanceJourney);
    status.textContent='A BEST encontra seu lugar ao seu redor.';
  }
  function freeze(){
    layer.hidden=false;
    const target=center(globe.getBoundingClientRect());
    const rings=[...diagram.querySelectorAll('[data-ring]')];
    const colors=['#ffc365','#ffe2a3','#fff1c2','#ffb553','#ffdb8f'];
    const firstPull=.56,anticipation=.47;
    timeline=gsap.timeline({paused:true});
    dots=sources.map((source,index)=>{
      const box=source.getBoundingClientRect(),p=center(box);
      const color=colors[rings.indexOf(source.closest('[data-ring]'))%colors.length];
      const el=document.createElement('div');el.className='air-tool';el.style.width=el.style.height=box.width+'px';
      el.style.setProperty('--tool-color',color);el.append(source.querySelector('img').cloneNode());sprites.append(el);
      el.style.setProperty('--icon-tilt',source.style.getPropertyValue('--icon-tilt'));
      const rank=index*7%sources.length;
      const dot={el,rank,history:[],opacity:1,...captureOrbit(p.x-target.x,p.y-target.y),baseOpacity:parseFloat(source.style.opacity)||1,
        diagramWidth:diagram.getBoundingClientRect().width,charge:0,travel:0};
      const launch=firstPull+rank*.035;
      // Preserve the slow lead-in, then pull harder through the final approach.
      // The same curve drives logos and sampled trails, without a longer hold.
      const accelerate=progress=>.1*progress+.9*Math.pow(progress,3.1+(index%3)*.2);
      dot.launch=launch;dot.duration=2.5+(index%3)*.1;dot.accelerate=accelerate;
      timeline.to(dot,{charge:1,duration:anticipation,ease:'sine.inOut'},launch-anticipation)
        .to(dot,{travel:1,duration:dot.duration,ease:accelerate},launch);
      return dot;
    });
    textVortex.begin(firstPull);
    loop.dataset.state='departing';
  }
  function tick(now){
    if(phase!=='swirl')return;
    const elapsed=(now-startTime)/1000;
    timeline.time(Math.min(timeline.duration(),elapsed));
    const origin=layer.getBoundingClientRect(),r=globe.getBoundingClientRect(),c=center(r);
    const end={x:c.x-origin.left,y:c.y-origin.top},diagramBox=diagram.getBoundingClientRect();
    for(const dot of dots){
      const t=dot.travel,scale=diagramBox.width/dot.diagramWidth;
      const p=pointAt(dot,t,end,scale);
      const wind=t===0?Math.sin(dot.charge*Math.PI):0,shake=Math.sin(dot.charge*Math.PI*10)*wind;
      dot.el.style.transform='translate3d('+(p.x+shake*3)+'px,'+(p.y+wind*2)+'px,0) translate(-50%,-50%) rotate('+(Math.sin(t*Math.PI)*26+shake*8)+'deg) scale('+(1-.88*smooth((t-.35)/.65))+')';
      // Absorb each logo within the portrait, without a pile of miniatures at its centre.
      const distance=Math.hypot(p.x-end.x,p.y-end.y);
      // A projected spiral can pass behind the portrait more than once. Once
      // absorbed, a logo must not brighten again on the wider side of its orbit.
      const absorption=dot.absorption=Math.max(dot.absorption||0,1-smooth((distance-r.width*.12)/(r.width*.26)));
      dot.el.style.opacity=(1-absorption)*dot.baseOpacity;
      dot.el.style.visibility=absorption===1?'hidden':'visible';
      dot.opacity=1-absorption;
      // Sample the same captured orbit and easing by time, even after a missed frame.
      // Bounded 12ms samples keep the curve smooth without accumulating frame history.
      dot.history.length=0;
      if(t>0 && absorption<1){
        const from=Math.max(dot.launch,elapsed-TRAIL_LIFETIME/1000);
        const steps=Math.max(1,Math.ceil((elapsed-from)/.012));
        for(let sample=0;sample<=steps;sample++){
          const at=from+(elapsed-from)*sample/steps;
          const travel=dot.accelerate(clamp((at-dot.launch)/dot.duration));
          const position=pointAt(dot,travel,{x:0,y:0},scale);
          dot.history.push({x:position.x/diagramBox.width,y:position.y/diagramBox.width});
        }
      }

    }
    const closeAt=Math.max(timeline.duration(),textVortex.absorbEnd);
    const glowAmount=swappedAt===null ? smooth((elapsed-(closeAt-.75))/.6) : 1-smooth((now-swappedAt-350)/750);
    glow.style.left=(c.x-diagramBox.left)+'px';glow.style.top=(c.y-diagramBox.top)+'px';
    glow.style.width=glow.style.height=r.width*1.85+'px';
    glow.style.opacity=glowAmount;
    glow.style.setProperty('--fusion-spread',String(1+glowAmount*.10));
    energy.draw({
      width:diagramBox.width, height:diagramBox.height,
      x:c.x-diagramBox.left, y:c.y-diagramBox.top, radius:r.width/2,
      elapsed, now, dots, charge:glowAmount, release:swappedAt===null?-1:(now-swappedAt)/1000
    });
    loop.style.setProperty('--orbits-left',String(1-smooth((elapsed-.7)/1.8)));
    if(glowAmount===1 && peakAt===null)peakAt=now;
    if(!swapped && elapsed>=closeAt+.1 && peakAt!==null && now>peakAt){
      // The opaque inner disc completely covers the portrait at the swap.
      portrait(true);swapped=true;swappedAt=now;loop.dataset.fusion='covered';
      textVortex.eject(elapsed);
    }
    textVortex.draw(elapsed,end,origin,r.width/2);
    if(swappedAt!==null && now-swappedAt>=670)loop.dataset.fusion='returning';
    if(swappedAt!==null && now-swappedAt>=1500 && textVortex.ready(elapsed)){invite();return;}
    frame=requestAnimationFrame(tick);
  }
  function begin(){
    if(phase!=='idle')return;
    setPhase('swirl');heldY=pose();instant(heldY);
    oldOverflow=document.documentElement.style.overflow;
    document.documentElement.style.overflow='hidden';
    heldY=pose();instant(heldY);
    oldBodyStyle=document.body.style.cssText;
    Object.assign(document.body.style,{position:'fixed',top:-heldY+'px',left:'0',width:'100%'});
    locked=true;document.documentElement.dataset.orbitLocked='true';launch.disabled=true;syncSkip();
    loop.dataset.fusion='collecting';swapped=false;peakAt=swappedAt=null;
    if(reduced.matches){invite();return;}
    freeze();startTime=performance.now();tick(startTime);
  }
  window.addEventListener('scroll',()=>{
    if(locked){if(scrollY>0)instant(0);return;}
    if(phase!=='idle'||bypassedCheckpoint)return;
    // A restored scroll position or scrollbar jump can also land past the loop.
    if(loop.getBoundingClientRect().bottom<=0){bypassedCheckpoint=true;return;}
    if(performance.now()>=navigationUntil && inLoop() && scrollY>0 && scrollY>=threshold()-1)begin();
  },{passive:true});
  function input(delta,event){
    if(event.defaultPrevented || event.ctrlKey || !delta)return;
    navigationUntil=0;
    if(event.target.closest?.('dialog[open]')||(phase==='ready'&&event.target.closest?.('.orbit-destination')))return;
    if(locked || (!bypassedCheckpoint && delta>0 && phase==='idle' && inLoop() && scrollY+delta>=threshold())){
      if(event.cancelable)event.preventDefault();
      if(phase==='idle')begin();
    }
  }
  window.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)<=Math.abs(e.deltaY))input(e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1),e);},{passive:false});
  let touchY=0;
  window.addEventListener('touchstart',e=>{if(e.touches.length===1)touchY=e.touches[0].clientY;},{passive:true});
  window.addEventListener('touchmove',e=>{
    if(e.touches.length!==1)return;
    const next=e.touches[0].clientY;input(touchY-next,e);touchY=next;
  },{passive:false});
  window.addEventListener('keydown',e=>{
    if(e.target.closest('button,input,textarea,select,[contenteditable],dialog[open]')||(phase==='ready'&&e.target.closest('.orbit-destination')))return;
    const down=['ArrowDown','PageDown','End',' '].includes(e.key);
    if(locked && ['ArrowUp','PageUp','Home'].includes(e.key)){e.preventDefault();return;}
    if(down)input(e.key==='End'?document.documentElement.scrollHeight:e.key==='ArrowDown'?40:innerHeight*.8,e);
  });
  window.addEventListener('resize',()=>{
    sizeDestination();
    if(locked&&phase!=='ready'){heldY=Math.max(0,heldY+center(diagram.getBoundingClientRect()).y-(innerHeight+navHeight())/2);document.body.style.top=-heldY+'px';}
    // Complete cleanly rather than land at a stale point after orientation changes.
    if(phase==='travelling')finishJourney();
  });
  launch.addEventListener('click',travel);
  skip.addEventListener('click',()=>{
    skipped=true;portrait(true);delete loop.dataset.fusion;
    if(phase!=='ready')finishJourney();else{release();experience.dataset.exploration='skipped';}
    nextSection.hidden=false;
    window.scrollTo({top:scrollY+nextSection.getBoundingClientRect().top-navHeight(),behavior:reduced.matches?'instant':'smooth'});
    nextSection.querySelector('h2').focus({preventScroll:true});
    status.textContent='Você avançou para a próxima seção.';
  });
  // A smooth header jump to updates crosses the loop. Explicit navigation must
  // reach its chosen destination instead of activating the scroll checkpoint.
  document.addEventListener('click',event=>{
    const link=event.target.closest('a[href^="#"]');
    if(!link||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    const target=document.getElementById(link.hash.slice(1));
    rememberDestination(target);
    if(target&&!experience.contains(target))navigationUntil=performance.now()+3000;
  },true);
  function openExplorer(){
    if(phase==='idle')begin();
    else if(phase==='awaiting'){instant(locked?0:pose());launch.focus({preventScroll:true});}
    else if(phase==='ready'){section.querySelector('#orbit-title').focus({preventScroll:true});window.scrollTo({top:locked?0:arrivalY(),behavior:reduced.matches?'instant':'smooth'});}
  }
  function resetExperience(){
    cancelAnimationFrame(travelFrame);travelFrame=0;journey?.kill();journey=null;clearMerge();release();transit.hidden=true;
    setPhase('idle');offers.reset();
    skipped=false;delete experience.dataset.exploration;skip.hidden=false;
    holder.inert=false;holder.removeAttribute('aria-hidden');
    gsap.set(holder,{clearProps:'transform,opacity'});gsap.set(launch,{clearProps:'opacity'});gsap.set('.launch-hint',{clearProps:'opacity'});
    launch.disabled=true;section.style.top='0px';
    section.inert=true;section.setAttribute('aria-hidden','true');gsap.set(section,{autoAlpha:0});
    // The real updates section always remains in document order.
    portrait(false);delete loop.dataset.fusion;instant(arrivalY());
  }
  reduced.addEventListener('change',()=>{if(!reduced.matches)return;if(phase==='swirl')invite();else if(phase==='travelling')finishJourney();});
  window.addEventListener('pagehide',()=>{clearMerge();cancelAnimationFrame(travelFrame);journey?.kill();release();});
  window.addEventListener('pageshow',e=>{if(!e.persisted||phase==='idle')return;if(phase!=='ready')resetExperience();else holdExploration();});
  sizeDestination();
  // Do not reset the full landing's scroll position during initialization.
  return openExplorer;
}
