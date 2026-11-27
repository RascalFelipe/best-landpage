(() => {
  'use strict';
  const demo=document.querySelector('.fh-demo');
  if(!demo)return;
  const interactiveOnly=demo.hasAttribute('data-interactive');
  const find=s=>demo.querySelector(s);
  const tabs=Array.from(demo.querySelectorAll('[data-topic]'));
  const decks=new Map(Array.from(demo.querySelectorAll('[data-deck]'),panel=>[panel.dataset.deck,{panel,frames:Array.from(panel.querySelectorAll('.fh-frame'))}]));
  const stage=find('.fh-workspace'), product=find('.fh-product'), steps=find('.fh-steps'), play=find('[data-do="play"]');
  const soundButton=find('[data-do="sound"]'), exploreButton=find('[data-do="explore"]'), booking=document.getElementById('booking');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)'), compact=matchMedia('(max-width:900px)');
  const roleText={Professor:['Portal do professor','professor'],Escola:['Portal da escola','escola'],Aluno:['Portal do aluno','aluno']};
  // One clock drives every action, so a pause also holds changes within a screen.
  const cues={
    agenda:[[[2550,'assign',1150]],[[1150,'arrive']],[[1650,'select',1100],[4200,'register',950]],[[1300,'progress']]],
    trilhas:[[[3200,'open-lesson',1200],[6100,'request-lesson',1100]],[[2800,'see-request',850]]],
    turmas:[[[3800,'use-pair',1150]],[[900,'name-group'],[2350,'schedule-group',700],[5050,'create-group',1050],[6200,'show-group']],[[1550,'compare-pair'],[4550,'compare-details'],[6850,'compare-next']]],
    acompanhamento:[[],[[1150,'prepare-followup'],[4150,'save-followup']],[]],
    feedback:[[[1150,'add'],[2850,'add'],[4600,'add']],[[950,'publish']],[[850,'review'],[2100,'review'],[3150,'review'],[4450,'review'],[5500,'review'],[6900,'review']]],
    conquistas:[[[550,'select-class'],[1950,'register']],[[850,'confirm-streak']],[],[]]
  };
  let topic='agenda',beat=0,run=0,serial=0,cue=0,elapsed=0,last=0,raf=0,lastPaint=0;
  let wants=!interactiveOnly&&!compact.matches&&!reduced.matches, explicitlyPaused=false, visible=false, explore=interactiveOnly, href='', manual=false;
  let tourReady=false, nativeReady=false, nativeScene=null, surfaceReady=false, shortOutcome=0;
  let audio=null,silenced=false;
  let pendingStudentResult=false;
  const features=window.createHeroFeatures(demo,()=>pause());
  const deck=()=>decks.get(topic);
  const frame=()=>deck().frames[beat];
  const limit=()=>Number(frame().dataset.seconds)*1000;
  const end=()=>beat===deck().frames.length-1;
  const nextTopic=()=>tabs[(tabs.findIndex(t=>t.dataset.topic===topic)+1)%tabs.length].dataset.topic;
  const role=()=>explore&&topic==='trilhas'?'Professor':explore&&topic==='turmas'?'Escola':frame().dataset.role;
  const runnable=()=>!interactiveOnly&&wants&&visible&&!document.hidden&&!booking?.open&&!reduced.matches&&surfaceReady;
  const tourMessage=(type,data={})=>product.contentWindow?.postMessage({source:'best-tour-host',type,...data},location.origin);
  const nativeMessage=(type,scene)=>product.contentWindow?.postMessage({source:'best-demo-host',type,scene},location.origin);
  const cursor=find('.fh-cursor');
  let aimed=-1, pointerAction='', lastPoint=null, pointerTravel=null, pulse=null;
  function hideCursor(forget=false){
    aimed=-1;pointerAction='';pointerTravel?.cancel();pulse?.cancel();cursor.hidden=true;
    if(forget)lastPoint=null;
  }
  function pointTo(message){
    if(!runnable() || explore || message.action!==pointerAction || !Number.isFinite(message.x)||!Number.isFinite(message.y))return;
    const box=stage.getBoundingClientRect(),inside=product.getBoundingClientRect();
    const x=inside.left-box.left+message.x,y=inside.top-box.top+message.y;
    if(x<0||x>box.width||y<0||y>box.height)return;
    const from=cursor.hidden?(lastPoint||{x:box.width*.29,y:Math.min(box.height*.46,y+90)}):cursor.getBoundingClientRect();
    const sx=cursor.hidden?Math.min(box.width-12,from.x):from.left-box.left;
    const sy=cursor.hidden?Math.min(box.height-12,from.y):from.top-box.top;
    const bend=Math.min(52,Math.hypot(x-sx,y-sy)*.12),cx=sx+(x-sx)*.52,cy=sy+(y-sy)*.48-bend;
    const frames=Array.from({length:13},(_,i)=>{
      const t=i/12,u=1-t;
      return {transform:'translate('+ (u*u*sx+2*u*t*cx+t*t*x)+'px,'+(u*u*sy+2*u*t*cy+t*t*y)+'px)'};
    });
    pointerTravel?.cancel();cursor.hidden=false;
    cursor.style.transform=frames.at(-1).transform;
    const due=cues[topic][beat][aimed]?.[0]??elapsed;
    pointerTravel=cursor.animate(frames,{duration:Math.max(70,due-elapsed-100),easing:'cubic-bezier(.37,.03,.19,1)'});
    lastPoint={x,y};
  }
  function clickPulse(action){
    if(cursor.hidden||action!==pointerAction||!runnable())return;
    pulse?.cancel();
    const ring=cursor.querySelector('i');
    pulse=ring.animate([{transform:'scale(.28)',opacity:1},{transform:'scale(1)',opacity:0}],{duration:480,easing:'ease-out'});
    cursor.querySelector('svg').animate([{scale:'1'},{scale:'.84',offset:.36},{scale:'1'}],{duration:230});
  }
  function sync(){
    if(tourReady)tourMessage('show',{scene:{topic,step:beat,serial,run,href,explore,manual,playing:runnable()}});
  }
  function soundLabel(){
    const on=!silenced&&audio?.state==='running';
    soundButton.setAttribute('aria-pressed',String(on));soundButton.querySelector('span').textContent=on?'Silenciar aviso':'Ativar som';
  }
  function unlock(){
    if(silenced||audio?.state==='running')return;
    const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
    try {audio ||= new Audio();audio.resume().then(soundLabel).catch(()=>{});} catch{}
  }
  function pop(){
    if(!audio||silenced||audio.state!=='running'||document.hidden||!visible)return;
    const wave=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime;
    wave.type='sine';wave.frequency.setValueAtTime(620,t);wave.frequency.exponentialRampToValueAtTime(940,t+.055);
    gain.gain.setValueAtTime(.001,t);gain.gain.exponentialRampToValueAtTime(.13,t+.012);gain.gain.exponentialRampToValueAtTime(.001,t+.16);
    wave.connect(gain).connect(audio.destination);wave.start(t);wave.stop(t+.17);
  }
  const allowSound=event=>{if(!interactiveOnly&&event.isTrusted&&!event.target.closest?.('[data-do="sound"]'))unlock();};
  for(const name of ['pointerdown','keydown'])document.addEventListener(name,allowSound,{capture:true,passive:true});
  function paint(){
    Array.from(steps.children).forEach((b,i)=>b.style.setProperty('--fill',String(i<beat?1:i===beat?Math.max(.04,elapsed/limit()):0)));
  }
  function buildSteps(){
    steps.replaceChildren(...deck().frames.map((f,i)=>{
      const b=document.createElement('button');b.type='button';b.className='fh-step';b.dataset.beat=i;
      b.setAttribute('aria-label','Etapa '+(i+1)+' · '+f.dataset.step);
      const bar=document.createElement('span');bar.className='fh-bar';bar.setAttribute('aria-hidden','true');b.append(bar,f.dataset.step);return b;
    }));
  }
  function playbackLabel(){
    const label=reduced.matches?(end()?'Próximo recurso':'Avançar'):wants?'Pausar':elapsed?'Continuar':'Ver em ação';
    play.querySelector('use').setAttribute('href','#fh-i-'+(reduced.matches?'arrow':wants?'pause':'play'));
    play.querySelector('span').textContent=label;play.setAttribute('aria-label',label+' · '+tabs.find(t=>t.dataset.topic===topic).textContent.trim());
  }
  function otherRole(){
    const current=role();
    if(current==='Aluno')return 'Professor';
    if(topic==='turmas'||topic==='acompanhamento')return current==='Professor'?'Escola':'Professor';
    if(current==='Escola')return 'Professor';
    return 'Aluno';
  }
  function update(){
    const current=frame(), person=explore&&topic==='trilhas'?'Felipe':explore&&topic==='turmas'?'Coordenação':current.dataset.name;
    deck().frames.forEach((f,i)=>{f.hidden=i!==beat;});
    features.enter(current);
    find('[data-portal]').textContent=roleText[role()][0];find('[data-who]').textContent=person;find('[data-initial]').textContent=person[0];
    find('[data-caption-line]').textContent=explore&&topic==='trilhas'?'Edite a trilha e confira o resultado no portal de Lívia.':explore&&topic==='turmas'?'Consulte o cadastro e os horários das turmas da escola.':current.dataset.caption;
    find('[data-other-role]').textContent=pendingStudentResult&&topic==='conquistas'?'Ver resultado no portal do aluno':'Ver como '+roleText[otherRole()][1];
    for(const button of demo.querySelectorAll('[data-portal-target]')){
      const target=button.dataset.portalTarget;
      button.setAttribute('aria-pressed',String(target===role()));
      button.classList.toggle('has-result',target==='Aluno'&&pendingStudentResult&&topic==='conquistas');
      const available=deck().frames.some(f=>f.dataset.role===target)||(topic==='turmas'&&target==='Escola');
      button.title=available?roleText[target][0]:roleText[target][0]+' · abrir Agenda';
    }
    const resultPrompt=find('[data-result-prompt]');
    if(resultPrompt){
      resultPrompt.hidden=!pendingStudentResult||topic!=='conquistas';
      resultPrompt.textContent=features.custom()?'Conquista concedida. Abra o portal do aluno para ver o resultado.':'Presença registrada. Abra o portal do aluno para ver a nova conquista.';
    }
    const fullLabels={agenda:role()==='Aluno'?'Abrir frequência completa':'Abrir agenda completa',trilhas:'Abrir Track Forge',feedback:role()==='Aluno'?'Abrir prática completa':'Abrir caderno da turma'};
    exploreButton.hidden=!fullLabels[topic];find('[data-explore-label]').textContent=explore?'Voltar à demonstração':fullLabels[topic]||'';
    soundButton.hidden=topic!=='agenda';
    product.hidden=topic==='conquistas';
    if(product.hidden)deck().panel.scrollTop=0;
    Array.from(steps.children).forEach((b,i)=>{if(i===beat)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');});
    paint();playbackLabel();sync();
  }
  function clock(){
    const can=runnable();
    features.setPaused(document.hidden||!visible||Boolean(booking?.open)||explicitlyPaused);
    if(!can){hideCursor();cancelAnimationFrame(raf);raf=0;last=0;return;}
    if(!raf)raf=requestAnimationFrame(tick);
  }
  function pause(explicit=false){
    wants=false;if(explicit)explicitlyPaused=true;
    tourMessage('pause');playbackLabel();clock();
  }
  function show(index,byHand=false){
    if(!deck().frames[index])return;
    clearTimeout(shortOutcome);hideCursor();
    const hadFocus=frame().contains(document.activeElement);
    if(interactiveOnly&&(topic==='agenda'||topic==='feedback'))explore=true;
    beat=index;manual=byHand;elapsed=0;last=0;cue=0;serial++;surfaceReady=topic==='conquistas';nativeScene=null;
    if(byHand)wants=false;
    update();
    if(byHand){
      find('[data-announcement]').textContent=find('[data-portal]').textContent+'. '+find('[data-caption-line]').textContent;
      if(hadFocus)stage.focus({preventScroll:true});
      if(!interactiveOnly&&topic==='conquistas'&&beat===1)requestAnimationFrame(()=>{if(topic==='conquistas'&&beat===1)features.complete();});
    }
    clock();
  }
  function selectTopic(value,playing=false,replay=false){
    if(!decks.has(value)||value===topic&&!replay)return;
    hideCursor(true);pendingStudentResult=false;topic=value;run++;beat=0;href='';explore=interactiveOnly&&(value==='agenda'||value==='feedback');wants=!interactiveOnly&&playing&&!reduced.matches;
    for(const tab of tabs){const active=tab.dataset.topic===value;tab.setAttribute('aria-selected',String(active));tab.tabIndex=active?0:-1;decks.get(tab.dataset.topic).panel.hidden=!active;}
    if(value==='conquistas')features.reset();
    buildSteps();show(0);
    if(!playing)find('[data-announcement]').textContent=frame().dataset.caption;
  }
  function selectPortal(target){
    if(!interactiveOnly||!roleText[target]||target===role())return;
    pendingStudentResult=false;href='';
    if(topic==='turmas'&&(target==='Escola'||target==='Professor')){
      explore=target==='Escola';show(beat,true);return;
    }
    explore=false;
    if(topic==='conquistas'&&target==='Aluno'){show(features.hasResult()?2:1,true);return;}
    let index=deck().frames.findIndex(f=>f.dataset.role===target);
    if(index<0){
      // Every portal has an interactive calendar, even when this feature's
      // example only involves two roles.
      selectTopic('agenda');
      index=deck().frames.findIndex(f=>f.dataset.role===target);
    }
    show(index,true);
  }
  function next(byHand=false){
    href='';explore=false;
    if(end()){selectTopic(nextTopic(),!byHand);return;}
    show(topic==='conquistas'&&beat===0&&features.custom()?2:beat+1,byHand);
  }
  function action(name){
    if(topic!=='conquistas'){tourMessage('cue',{serial,action:name});return;}
    if(name==='select-class')features.selectClass();
    if(name==='register')features.register();
    if(name==='confirm-streak')features.complete();
  }
  function tick(now){
    raf=0;if(!runnable()){last=0;return;}
    if(last)elapsed+=now-last;last=now;
    const actions=cues[topic]?.[beat]||[];
    while(cue<actions.length){
      const [time,name,travel]=actions[cue];
      if(travel && aimed!==cue && elapsed>=time-travel){
        aimed=cue;pointerAction=name;tourMessage('aim',{serial,action:name});
      }
      if(elapsed<time)break;
      action(name);cue++;
    }
    if(elapsed>=limit()){next();return;}
    if(now-lastPaint>60){paint();lastPaint=now;}
    clock();
  }
  function start(){
    if(interactiveOnly)return;
    explicitlyPaused=false;
    if(explore){explore=false;show(beat);}
    wants=true;playbackLabel();sync();clock();
  }
  demo.addEventListener('click',event=>{
    const b=event.target.closest('button');if(!b||!demo.contains(b))return;
    if(b.dataset.portalTarget){selectPortal(b.dataset.portalTarget);return;}
    if(b.dataset.topic){selectTopic(b.dataset.topic,event.detail!==0&&!explicitlyPaused,b.dataset.topic===topic);return;}
    if(b.hasAttribute('data-beat')){
      const index=Number(b.dataset.beat);href='';explore=false;
      if(index===0){selectTopic(topic,false,true);return;}show(index,true);return;
    }
    if(interactiveOnly&&b.hasAttribute('data-badge-path')){pendingStudentResult=false;update();return;}
    switch(b.dataset.do){
      case 'play': if(reduced.matches)next(true);else if(wants)pause(true);else start();break;
      case 'next':next(true);break;
      case 'role':{
        if(interactiveOnly&&topic==='conquistas'&&role()!=='Aluno'){pendingStudentResult=false;show(features.hasResult()?2:1,true);break;}
        if(topic==='turmas'){explore=!explore;href='';show(beat,true);break;}
        const index=deck().frames.findIndex(f=>f.dataset.role===otherRole());
        explore=false;href='';show(Math.max(0,index),true);break;
      }
      case 'explore':explore=!explore;href='';show(beat,true);break;
      case 'sound':
        if(!silenced&&audio?.state==='running')silenced=true;
        else {silenced=false;unlock();}
        soundLabel();break;
      case 'select-class':pause();features.selectClass();break;
      case 'register':
      case 'grant':
        features.register();explore=false;
        if(interactiveOnly){pendingStudentResult=true;update();break;}
        if(features.custom()){show(2,true);break;}
        explicitlyPaused=false;wants=!reduced.matches;show(1);
        if(reduced.matches){features.complete();const id=serial;shortOutcome=setTimeout(()=>{if(serial===id)show(2,true);},1250);}
        break;
    }
  });
  window.addEventListener('message',e=>{
    if(e.origin!==location.origin||e.source!==product.contentWindow)return;
    const m=e.data;
    if(m?.source==='best-tour'){
      if(m.type==='ready'){tourReady=true;sync();return;}
      if(m.serial!==serial)return;
      if(m.type==='surface'){nativeScene=m.scene;if(nativeReady)nativeMessage('show',nativeScene);surfaceReady=nativeScene.topic==='none'||nativeReady;clock();}
      if(m.type==='pointer-target')pointTo(m);
      if(m.type==='pointer-click')clickPulse(m.action);
      if(m.type==='pop')pop();
      if(m.type==='advance')next(true);
      if(m.type==='step'&&deck().frames[m.step])show(m.step,true);
      return;
    }
    if(m?.source!=='best-playable')return;
    if(m.type==='ready'){nativeReady=true;if(nativeScene){nativeMessage('show',nativeScene);surfaceReady=true;clock();}return;}
    if(m.type==='interact'){if(wants)pause();return;}
    let target=m.topic,idx=Number(m.step),route='';
    if(m.type==='route'){
      route=String(m.href);
      if(route.includes('/badges')){target='conquistas';idx=3;}
      else if(route.includes('/class-feedback')){target='feedback';idx=0;}
      else if(route.includes('/analytics')){target='acompanhamento';idx=route.includes('/admin')?2:0;}
      else return;
    } else if(m.type!=='go')return;
    if(!decks.has(target)||!decks.get(target).frames[idx])return;
    if(target!==topic)selectTopic(target);
    href=route;explore=target==='feedback';show(idx,true);
  });
  function connect(){
    nativeMessage('hello');tourMessage('hello');
    try{for(const name of ['pointerdown','keydown'])product.contentDocument?.addEventListener(name,allowSound,{capture:true,passive:true});}catch{}
  }
  product.addEventListener('load',connect);connect();stage.tabIndex=-1;
  stage.addEventListener('focusin',e=>{if(e.target!==stage&&e.target.matches(':focus-visible'))pause();});
  find('[role="tablist"]').addEventListener('keydown',e=>{
    const i=tabs.indexOf(e.target),dest={ArrowRight:(i+1)%tabs.length,ArrowLeft:(i+tabs.length-1)%tabs.length,Home:0,End:tabs.length-1};
    if(i<0||!(e.key in dest))return;e.preventDefault();const tab=tabs[dest[e.key]];tab.focus({preventScroll:true});selectTopic(tab.dataset.topic);
  });
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting&&entry.intersectionRect.height>=.35*Math.min(entry.boundingClientRect.height,entry.rootBounds?.height||innerHeight);
    if(!visible)tourMessage('pause');clock();
  },{threshold:[0,.1,.2,.3,.35,.4,.5,.6,.7,.8,.9,1]}).observe(find('.fh-app'));
  document.addEventListener('visibilitychange',()=>{if(document.hidden)tourMessage('pause');clock();});
  if(booking)new MutationObserver(()=>{if(booking.open)tourMessage('pause');clock();}).observe(booking,{attributes:true,attributeFilter:['open']});
  reduced.addEventListener('change',()=>pause(true));compact.addEventListener('change',()=>{if(compact.matches)pause();});
  buildSteps();show(0);
})();
