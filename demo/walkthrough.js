import {agendaTour} from './guided-agenda.js?v=2';
import {feedbackTour} from './guided-feedback.js';
import {groups,activeLayout,example,worldIdFor,pendingLesson,fetchWithStudentAuth,fetchWithAdminAuth} from './tour-api.js?v=2';

const guide=document.getElementById('walkthrough'), product=document.getElementById('root');
const notify=(type,data={})=>parent.postMessage({source:'best-tour',type,...data},location.origin);
const sendAction=(type,data)=>notify(type,{serial:current?.serial,...data});
const agenda=agendaTour(guide,sendAction), feedback=feedbackTour(guide,sendAction);
let current=null, run=-1, observer=null, task=null, trackChoice=null, guideRequest=null;

function stopWaiting() {observer?.disconnect();observer=null;task=null;}
function whenReady(fn) {
  stopWaiting();
  if(fn())return;
  task=fn;
  observer=new MutationObserver(()=>{if(task?.())stopWaiting();});
  observer.observe(product,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-pressed','open']});
}
function canStudy(state) {return state.access.mode!=='selected'||state.access.studentIds.includes('livia');}
function lessonChoice() {
  const state=example(activeLayout());if(!canStudy(state))return null;
  const select=product.querySelector('[aria-label="Explorar uma etapa"]');
  const options=select ? [...select.options].filter(o=>!o.textContent.includes('bloqueada')&&!o.textContent.includes('no horizonte')).map(o=>o.value) : null;
  const candidates=state.graph.nodes.filter(n=>n.lessons?.length && (!options||options.includes(n.id)));
  return candidates.find(n=>n.id==='escopo') || candidates[0];
}
function sendLessonRequest(node) {
  if(!node)return;
  const layout=activeLayout(), state=example(layout);
  if(!canStudy(state))return;
  const request={worldId:worldIdFor(layout),worldVersion:state.publishedVersion,nodeId:node.id,lessonId:node.lessons[0].id};
  // The local transport applies its mutation before returning the response.
  fetchWithStudentAuth('/api/student/demo/world',{method:'POST',body:JSON.stringify({action:'requestLesson',request})});
  guideRequest=pendingLesson()?.id;
}
const groupName='Projetos · Lívia e Bruno';
let createdGroupId=null, scrollMotion=0;
function cancelScroll(){cancelAnimationFrame(scrollMotion);scrollMotion=0;}
function clearDemoGroup(){
  const i=groups.findIndex(group=>group.id===createdGroupId);
  if(i!==-1)groups.splice(i,1);
  createdGroupId=null;
}
function pairButton(){
  return [...product.querySelectorAll('.group-suggestion-card')].find(card=>
    card.querySelector('b')?.textContent.trim()==='Lívia + Bruno')?.querySelector('button');
}
function groupForm(){return product.querySelector('.group-editor form');}
function namedPair(){
  const form=groupForm();
  if(!form)return false;
  if(!form.querySelector('.group-member-option input:checked')){const pair=pairButton();if(!pair)return false;pair.click();return false;}
  const input=form.querySelector('input[required]');if(!input)return false;
  if(!input.value){
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,groupName);
    input.dispatchEvent(new Event('input',{bubbles:true}));
  }
  return true;
}
function createdCard(){
  return [...product.querySelectorAll('.group-card')].find(card=>card.querySelector('h3')?.textContent===groupName);
}
function flowNode(){
  const node=lessonChoice();if(!node)return null;
  const wrapper=product.querySelector('.react-flow__node[data-id="'+CSS.escape(node.id)+'"]');
  return wrapper?.querySelector('.world-node-title')||wrapper?.querySelector('.world-node')||wrapper;
}
function targetFor(action){
  if(current?.topic==='agenda')return guide.querySelector('[data-act="'+action+'"]');
  if(action==='open-lesson')return flowNode();
  if(action==='request-lesson')return product.querySelector('.world-lesson-request button');
  if(action==='see-request')return product.querySelector('.bento-requests .portal-focus-summary');
  if(action==='use-pair')return pairButton();
  if(action==='schedule-group')return groupForm()?.querySelector('.class-schedule-heading button');
  if(action==='create-group')return groupForm()?.querySelector('button[type="submit"]');
}
function reveal(el){
  // Keep camera motion inside the product viewport, including a lesson dialog.
  for(let p=el.parentElement;p&&p!==document.body;p=p.parentElement){
    if(!/auto|scroll/.test(getComputedStyle(p).overflowY)||p.scrollHeight<=p.clientHeight+1)continue;
    const r=el.getBoundingClientRect(), f=p.getBoundingClientRect();
    if(r.top<f.top+10||r.bottom>f.bottom-10)p.scrollTop+=r.top-f.top-(p.clientHeight-r.height)*.48;
  }
  const r=el.getBoundingClientRect();
  if(r.top<10||r.bottom>innerHeight-12)window.scrollBy({top:r.top-(innerHeight-r.height)*.49,behavior:'instant'});
}
function aim(action){
  whenReady(()=>{
    const el=targetFor(action);if(!el || !el.getClientRects().length)return false;
    reveal(el);
    const r=el.getBoundingClientRect();
    sendAction('pointer-target',{action,x:r.left+r.width*.5,y:r.top+r.height*.5});
    return true;
  });
}
function clickTarget(action){
  const el=targetFor(action);if(!el || el.disabled || !el.getClientRects().length)return false;
  reveal(el);sendAction('pointer-click',{action});el.click();return true;
}
function scrollComparison(action){
  const cards=product.querySelectorAll('.group-match-tabs [data-slot=tabs-content]:not([hidden]) .group-match-card');
  const target=action==='compare-pair'?cards[0]:action==='compare-details'?cards[0]?.querySelector('.match-guidance-grid'):cards[1];
  if(!target)return false;
  cancelScroll();
  const from=window.scrollY,to=Math.min(document.documentElement.scrollHeight-innerHeight,Math.max(0,from+target.getBoundingClientRect().top-28));
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return true;
  const began=performance.now(),seconds=action==='compare-next'?1250:1500;
  const move=now=>{
    const t=Math.min(1,(now-began)/seconds);
    window.scrollTo({top:from+(to-from)*t*t*(3-2*t),behavior:'instant'});
    if(t<1)scrollMotion=requestAnimationFrame(move);
  };
  scrollMotion=requestAnimationFrame(move);return true;
}
function openLesson(){
  if(product.querySelector('.world-lesson-screen[open]'))return true;
  const select=product.querySelector('[aria-label="Explorar uma etapa"]');
  if(!select)return false;
  const node=lessonChoice();if(!node)return true;
  trackChoice=node;
  if(clickTarget('open-lesson'))return true;
  if(select.value!==node.id){select.value=node.id;select.dispatchEvent(new Event('change',{bubbles:true}));return false;}
  const open=product.querySelector('.world-journey-open,.world-track-detail .world-primary,.world-track-open');
  if(open){open.click();return true;}
  const item=[...product.querySelectorAll('button')].find(b=>b.textContent.includes(node.title)&&/Abrir|Ver aula|Acessar/.test(b.textContent));
  if(item){item.click();return true;}
  return false;
}
function requestVisibleLesson() {
  const button=product.querySelector('.world-lesson-request button');
  if(!button){openLesson();return false;}
  if(button.disabled)return false;
  if(button.getAttribute('aria-pressed')!=='true'){
    clickTarget('request-lesson');guideRequest=pendingLesson()?.id;
  }
  return true;
}
function showRequest() {
  return Boolean(product.querySelector('.next-class-requests'))||clickTarget('see-request');
}

function prepareFollowup(){
  const form=product.querySelector('.support-editor-fields')?.closest('form');
  if(!form)return false;
  const values={
    'Action status':'Completed','Context':'Schedule conflict','Student response':'Replied and agreed',
    'Staff notes':'Felipe conversou com Rafa sobre a mudança de turno.',
    'Student reply (can be added later)':'À noite eu consigo participar.',
    'Agreed next step and responsible person':'Felipe vai combinar um horário à noite com Rafa.'
  };
  for(const label of form.querySelectorAll('label')){
    const text=label.firstChild?.textContent?.trim(), input=label.querySelector('select,textarea'),value=values[text];
    if(!input||!value||input.value===value)continue;
    if(input.matches('select')){input.value=value;input.dispatchEvent(new Event('change',{bubbles:true}));}
    else {Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(input,value);input.dispatchEvent(new Event('input',{bubbles:true}));}
  }
  return true;
}
const caseReceipt=document.querySelector('.gw-case-receipt');
async function showCase(serial){
  const url='/api/admin/retention/support?studentId=rafa';
  const data=await (await fetchWithAdminAuth(url)).json();
  const action=data.episode?.actions?.at(-1);
  if(current?.serial!==serial||!action)return;
  caseReceipt.replaceChildren();
  const title=document.createElement('strong'), detail=document.createElement('p');
  title.textContent='Acompanhamento de Rafa';detail.textContent=action.nextStep||action.notes;
  caseReceipt.append(title,detail);caseReceipt.hidden=false;
}
function surface(s) {
  if(!s.explore && (s.topic==='agenda'||s.topic==='feedback'||s.topic==='conquistas'))return {topic:'none',step:0};
  if(s.topic==='trilhas')return {topic:'trilhas',step:s.explore?0:s.step===0?1:2};
  if(s.topic==='turmas')return {topic:'turmas',step:s.explore?0:[1,0,2][s.step]};
  if(s.topic==='agenda')return {topic:'agenda',step:s.step===3?2:0,school:s.step===0};
  return {topic:s.topic,step:s.step};
}
function show(s) {
  if(current?.serial===s.serial){
    current=s;
    if(!s.playing)stopWaiting();
    return;
  }
  stopWaiting();cancelScroll();
  if(run!==s.run) {
    run=s.run;
    if(s.topic==='agenda')agenda.reset();
    if(s.topic==='feedback')feedback.reset();
    if(s.topic==='turmas')clearDemoGroup();
    if(s.topic==='trilhas'){
      if(guideRequest && pendingLesson()?.id===guideRequest)fetchWithStudentAuth('/api/student/demo/world',{method:'POST',body:JSON.stringify({action:'cancelRequest',request:{id:guideRequest}})});
      guideRequest=null;trackChoice=null;
    }
  }
  current=s;
  caseReceipt.hidden=true;
  const scene={...surface(s),href:s.href,guide:false,run:s.run};
  const interactive=scene.topic!=='none';
  guide.hidden=interactive||s.topic==='conquistas';product.hidden=!interactive;
  document.body.classList.toggle('tour-learner-track',scene.topic==='trilhas' && scene.step===1);
  document.body.classList.toggle('tour-group-suggestions',s.topic==='turmas'&&!s.explore&&s.step===0);
  document.body.classList.toggle('tour-group-editor',s.topic==='turmas'&&!s.explore&&s.step===1);
  if(!guide.hidden){
    const tour=s.topic==='agenda'?agenda:feedback;
    tour.enter(s.step);
    if(s.manual && s.topic==='agenda' && (s.step===1||s.step===3)){
      requestAnimationFrame(()=>{if(current?.serial===s.serial)tour.act(s.step===1?'arrive':'progress');});
    }
  }
  if(s.manual && s.topic==='trilhas' && !s.explore && s.step===1 && !pendingLesson())sendLessonRequest(trackChoice||lessonChoice());
  if(s.topic==='acompanhamento' && s.step===2)showCase(s.serial);
  notify('surface',{serial:s.serial,scene});
  window.scrollTo({top:0,behavior:'instant'});
}
function apply(action) {
  if(current.explore)return;
  if(current.topic==='agenda'){
    if(['assign','select','register'].includes(action))whenReady(()=>clickTarget(action));
    else agenda.act(action);
  }
  else if(current.topic==='feedback')feedback.act(action);
  else if(action==='open-lesson')whenReady(openLesson);
  else if(action==='request-lesson')whenReady(requestVisibleLesson);
  else if(action==='see-request')whenReady(showRequest);
  else if(action==='prepare-followup')whenReady(prepareFollowup);
  else if(action==='save-followup')whenReady(()=>{
    const button=product.querySelector('.support-editor-actions button[type=submit]');if(!button||button.disabled)return false;button.click();return true;
  });
  else if(action==='use-pair')whenReady(()=>clickTarget(action));
  else if(action==='schedule-group')whenReady(()=>Boolean(groupForm()?.querySelector('.class-schedule-row'))||clickTarget(action));
  else if(action==='name-group')whenReady(namedPair);
  else if(action==='create-group')whenReady(()=>{
    const form=groupForm();
    if(!form?.checkValidity()||!form.querySelector('.class-schedule-row'))return false;
    if(!form.querySelector('input[required]')?.value)return false;
    clearDemoGroup();const existing=new Set(groups.map(g=>g.id));
    if(!clickTarget(action))return false;
    createdGroupId=groups.find(g=>!existing.has(g.id)&&g.name===groupName)?.id;
    return true;
  });
  else if(action==='show-group')whenReady(()=>{
    const card=createdCard();if(!card)return false;reveal(card.querySelector('h3')||card);return true;
  });
  else if(action.startsWith('compare-'))whenReady(()=>scrollComparison(action));
}
product.addEventListener('click',event=>{
  if(event.isTrusted && current?.topic==='turmas' && !current.explore && current.step===0 && event.target.closest('.group-suggestion-card button')){
    sendAction('step',{step:1});
  }
});
guide.addEventListener('click',event=>{
  const button=event.target.closest('[data-act]');if(!button || !current)return;
  (current.topic==='agenda'?agenda:feedback).act(button.dataset.act,event.isTrusted);
});
window.addEventListener('message',event=>{
  if(event.source!==parent||event.origin!==location.origin||event.data?.source!=='best-tour-host')return;
  const {type,scene,action,serial}=event.data;
  if(type==='hello')notify('ready');
  if(type==='show')show(scene);
  if(type==='aim' && serial===current?.serial)aim(action);
  if(type==='cue' && serial===current?.serial)apply(action);
  if(type==='pause'){stopWaiting();cancelScroll();}
});
notify('ready');
