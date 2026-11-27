import {cardSeeds, initialPractice, practiceAction, reconcileTerms} from '@/modules/class-feedback/domain';
import {day, groups, livia} from './fixtures';

const uid=()=>crypto.randomUUID();
const session=(date,key,groupId,studentId)=>({id:uid(),group_id:groupId,student_id:studentId,occurrence_key:key,actual_date:date,
  topic:groups.find(g=>g.id===groupId)?.name??'',successful_use:'',use_kind:'independent',revision:1});
const sessions=[session(day,'group:projects:'+day,'projects',null)], notes=[], cards=[], practice={};
function makeNote(sessionId,text,category=null,shared=false,id=uid()){
  return {id,session_id:sessionId,text,category,terms:reconcileTerms(text,category,[],uid),
    revision:1,shared,withdrawn:false};
}
for(const [front,back] of [['move the deadline','To agree on a different due date. Could we move the deadline to Friday?'],['deliver a proposal','To present a plan for consideration. We will deliver the proposal on Monday.']]){
  const n=makeNote(sessions[0].id,front,'vocabulary',true);notes.push(n);
  const [seed]=cardSeeds(n),content={...seed.content,back,provenance:'teacher'};
  cards.push({id:uid(),session_id:n.session_id,note_id:n.id,term_id:seed.termId,draft:content,published:{...content},source_revision:n.revision,revision:1,needs_review:false});
}
export function feedbackData(url,body,student){
  const studentId=url.searchParams.get('studentId')||body?.studentId||(student?livia.id:null);
  const groupId=url.searchParams.get('groupId')||(!studentId?'projects':null);
  const availableSessions=sessions.filter(s=>{
    if(!student)return groupId?s.group_id===groupId:s.student_id===studentId;
    const enrolled=s.student_id===studentId||groups.some(g=>g.id===s.group_id&&g.members.some(m=>m.id===studentId));
    return enrolled&&(notes.some(n=>n.session_id===s.id&&n.shared&&!n.withdrawn)||cards.some(c=>c.session_id===s.id&&c.published));
  });
  const sid=body?.sessionId??url.searchParams.get('sessionId')??availableSessions[0]?.id;
  const s=sessions.find(s=>s.id===sid),n=notes.find(n=>n.id===body?.noteId);
  const c=cards.find(c=>c.id===body?.cardId);
  const availableNotes=()=>notes.filter(n=>n.session_id===sid&&!n.withdrawn&&(!student||n.shared));
  const availableCards=()=>cards.filter(c=>c.session_id===sid&&!notes.find(n=>n.id===c.note_id)?.withdrawn&&(!student||c.published));
  if(!body)return {enabled:true,sessions:availableSessions,notes:availableNotes(),cards:availableCards(),
    pending:availableNotes().filter(n=>!n.attempt).length,practice};
  switch(body.action){
    case 'session':{
      let current=availableSessions.find(s=>s.occurrence_key===body.occurrenceKey);
      if(!current){current=session(body.date,body.occurrenceKey,groupId,studentId);sessions.unshift(current);}
      return current;
    }
    case 'note':{const found=notes.find(n=>n.id===body.noteId);if(found)return found;const row=makeNote(sid,body.text,null,false,body.noteId);notes.push(row);return row;}
    case 'editNote':
      Object.assign(n,{text:body.text??n.text,category:body.category??n.category,revision:n.revision+1});
      n.terms=reconcileTerms(n.text,n.category,n.terms,uid);
      for(const row of cards.filter(c=>c.note_id===n.id))row.needs_review=true;
      break;
    case 'share':for(const row of availableNotes())if(row.category)row.shared=true;break;
    case 'withdraw':n.withdrawn=true;break;
    case 'answer':
      n.draft=body.answer;
      if(body.submit){n.attempt={id:uid(),note_revision:n.revision,answer:body.answer,status:'submitted',comment:'',created_at:new Date().toISOString()};
        n.responses=[{studentId:livia.id,studentName:livia.name,attempt:n.attempt}];}break;
    case 'review':{
      const row=notes.find(item=>item.attempt?.id===body.attemptId);
      Object.assign(row.attempt,{status:body.status,comment:body.comment});break;
    }
    case 'wrapup':Object.assign(s,{topic:body.topic,successful_use:body.successfulUse,use_kind:body.useKind,revision:s.revision+1});break;
    case 'buildCards':
      for(const note of availableNotes().filter(n=>n.category))for(const seed of cardSeeds(note,note.attempt)){
        if(!cards.some(c=>c.note_id===note.id&&c.term_id===seed.termId))cards.push({id:uid(),session_id:sid,note_id:note.id,term_id:seed.termId,draft:seed.content,published:null,source_revision:note.revision,revision:1,needs_review:true});
      }break;
    case 'card':case 'useAnswer':{
      const source=notes.find(n=>n.id===c.note_id);
      const content=body.content??cardSeeds(source,source.attempt).find(s=>s.termId===c.term_id)?.content;
      if(!content)throw Error('No answer is available.');
      Object.assign(c,{draft:{...content,provenance:body.content?'teacher':'student'},source_revision:source.revision,revision:c.revision+1});break;
    }
    case 'publishCards':
      for(const row of availableCards()){
        if(!row.draft.front.trim()||!row.draft.back.trim()||!row.draft.category)throw Error('Complete every card before publishing.');
      }
      for(const row of availableCards()){row.published={...row.draft};row.revision++;row.needs_review=false;}break;
    case 'practice':{
      const initial=initialPractice(availableCards().filter(c=>c.published).map(c=>c.id),practice[sid]);
      return practice[sid]=practiceAction(initial,body.practiceAction);
    }
    default:throw Error('Unknown feedback action.');
  }
  return {ok:true};
}
