import {feedbackData} from './tour-api.js';

const examples = [
  {category:'vocabulary', label:'Vocabulário', front:'push back the deadline', back:'Adiar o prazo. “Could we push back the deadline?”'},
  {category:'pronunciation', label:'Pronúncia', front:'proposal', back:'pruh-POH-zuhl · A sílaba tônica é a segunda.'},
  {category:'grammar', label:'Gramática', front:'Could we ___ the deadline?', back:'extend · Depois de “could”, use o verbo na forma base.'}
];
const teacherURL=new URL('/api/teacher/class-feedback?groupId=projects',location.origin);
const receiptCache=new Map();

function publish(drafts) {
  const signature=JSON.stringify(drafts);
  if (receiptCache.has(signature)) return receiptCache.get(signature);
  const session=feedbackData(teacherURL,{action:'session',groupId:'projects',occurrenceKey:'tour-'+crypto.randomUUID(),date:'2026-11-18'},false);
  const write=body=>feedbackData(teacherURL,{...body,sessionId:session.id},false);
  const byNote=new Map();
  for(const draft of drafts) {
    const note=write({action:'note',text:draft.category==='vocabulary'?examples[0].front:draft.front,noteId:crypto.randomUUID()});
    write({action:'editNote',noteId:note.id,category:draft.category});
    byNote.set(note.id,draft);
  }
  write({action:'buildCards'});
  teacherURL.searchParams.set('sessionId',session.id);
  for(const card of feedbackData(teacherURL,null,false).cards) {
    const draft=byNote.get(card.note_id);
    write({action:'card',cardId:card.id,content:{...card.draft,front:draft.front,back:draft.back,provenance:'teacher'}});
  }
  write({action:'publishCards'});
  receiptCache.set(signature,session.id);
  return session.id;
}

export function feedbackTour(root, notify) {
  let step=0, drafts=[], session=null, cards=[], index=0, flipped=false, finished=false;
  function reset() {drafts=[];session=null;cards=[];index=0;flipped=false;finished=false;}
  function makeRow(draft,index) {
    const row=document.createElement('li');
    const lead=document.createElement('span');lead.className='gw-code';lead.textContent=['Aa','/ə/','G'][index];
    const group=document.createElement('div'), type=document.createElement('small'), front=document.createElement('strong');
    type.textContent=examples[index].label;front.textContent=draft.front;front.lang='en';group.append(type,front);row.append(lead,group);
    return row;
  }
  function drawTeacher() {
    const composing=step===0 && drafts.length<3;
    root.innerHTML='<div class="gw-panel"><header class="gw-head"><small>Feedback da aula · Inglês para projetos</small><h2></h2></header><div class="gw-notes-layout"><div class="gw-composer" hidden><h3 data-cat></h3><label>Frente<input data-front lang="en" maxlength="140" required></label><label>Verso<textarea data-back rows="2" maxlength="420" required></textarea></label><button class="gw-primary" data-act="add">Adicionar cartão</button></div><div class="gw-set"><h3>Cartões da aula <span data-count></span></h3><ol class="gw-card-list"></ol><p data-empty>Os cartões criados aparecem aqui.</p></div></div><div class="gw-actions" data-release hidden><span role="status"></span><button class="gw-primary" data-act="publish"></button></div></div>';
    root.querySelector('h2').textContent=step===0 ? 'Criar cartões da aula' : 'Publicar flashcards';
    root.querySelector('[data-count]').textContent=drafts.length+' / 3';
    root.querySelector('.gw-composer').hidden=!composing;
    if(composing) {
      const draft=examples[drafts.length];root.querySelector('[data-cat]').textContent=draft.label;
      root.querySelector('[data-front]').value=draft.front;root.querySelector('[data-back]').value=draft.back;
    }
    const list=root.querySelector('.gw-card-list');drafts.forEach((draft,i)=>list.append(makeRow(draft,i)));
    root.querySelector('[data-empty]').hidden=drafts.length>0;
    const release=root.querySelector('[data-release]');release.hidden=drafts.length<3;
    release.querySelector('span').textContent=session ? '✓  Conjunto publicado para a turma.' : '3 cartões prontos para a turma.';
    const button=release.querySelector('button');button.textContent=session ? 'Praticar como Lívia' : 'Publicar os 3 flashcards';
    button.classList.toggle('gw-confirmed',Boolean(session));
  }
  function ensureCards() {
    while(drafts.length<3) drafts.push({...examples[drafts.length]});
    session ||= publish(drafts);
    const url=new URL('/api/student/class-feedback',location.origin);
    url.searchParams.set('studentId','livia');url.searchParams.set('sessionId',session);
    cards=feedbackData(url,null,true).cards.filter(c=>c.published).map(c=>c.published);
  }
  function drawPractice() {
    root.innerHTML='<div class="gw-panel"><header class="gw-head"><small>Meus flashcards · Inglês para projetos</small><h2>Prática da Lívia</h2></header><div class="gw-flash-top"><span data-order></span><div class="gw-pips" aria-hidden="true"><i></i><i></i><i></i></div></div><button class="gw-flash" data-act="flip"><small data-kind></small><strong data-face></strong><span data-hint></span></button><div class="gw-actions"><span role="status" data-review-status></span><button class="gw-primary" data-act="review">Conferir resposta</button></div></div>';
    paintCard();
  }
  function paintCard() {
    const c=cards[index];if(!c) return;
    const card=root.querySelector('.gw-flash');
    card.classList.toggle('gw-flipped',flipped);card.disabled=finished;card.setAttribute('aria-pressed',String(flipped));
    root.querySelector('[data-order]').textContent=finished ? 'Revisão concluída' : 'Cartão '+(index+1)+' de '+cards.length;
    root.querySelector('[data-kind]').textContent=examples.find(row=>row.category===c.category).label;
    root.querySelector('[data-face]').textContent=flipped ? c.back : c.front;
    root.querySelector('[data-face]').lang=flipped ? 'pt-BR' : 'en';
    root.querySelector('[data-hint]').textContent=flipped ? 'Verso' : 'Frente · Toque para virar';
    root.querySelector('[data-review-status]').textContent=finished ? '✓  Lívia revisou os três flashcards.' : '';
    root.querySelector('[data-act="review"]').textContent=finished ? 'Praticar novamente' : !flipped ? 'Conferir resposta' : index===cards.length-1 ? 'Concluir revisão' : 'Próximo cartão';
    root.querySelectorAll('.gw-pips i').forEach((p,i)=>{p.classList.toggle('done',finished||i<index);p.classList.toggle('current',!finished&&i===index);});
  }
  function enter(indexStep) {
    step=indexStep;
    if(step===1) while(drafts.length<3) drafts.push({...examples[drafts.length]});
    if(step<2) return drawTeacher();
    ensureCards();index=0;flipped=false;finished=false;drawPractice();
  }
  function act(action,manual=false) {
    if(action==='add' && step===0 && drafts.length<3) {
      const front=root.querySelector('[data-front]'),back=root.querySelector('[data-back]');
      if(!front.value.trim()||!back.value.trim()) {(!front.value.trim()?front:back).focus();return;}
      drafts.push({...examples[drafts.length],front:front.value.trim(),back:back.value.trim()});drawTeacher();
      if(manual)(root.querySelector('[data-front]')||root.querySelector('[data-act="publish"]'))?.focus({preventScroll:true});
    } else if(action==='publish' && step<2) {
      if(manual && session) {notify('step',{step:2});return;}
      ensureCards();drawTeacher();
    } else if(step===2) {
      if(action==='flip' && !finished) flipped=!flipped;
      if(action==='review') {
        if(finished){index=0;flipped=false;finished=false;}
        else if(!flipped)flipped=true;
        else if(index<cards.length-1){index++;flipped=false;}
        else finished=true;
      }
      paintCard();
    }
  }
  return {reset,enter,act};
}
