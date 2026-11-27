import {calculateRetention,retentionWindow,RETENTION_RULES} from '@/modules/retention/domain';
import {supportSummary} from '@/modules/retention/support-workflow';
import {shiftDate} from '@/modules/teachers/calendar';
import {attendance,day,students} from './fixtures';

const cases=new Map(),histories=new Map(),vacations=new Map();
function facts(id){
  const student=students.find(s=>s.id===id)??students[0];
  const assignments=id==='rafa'?[6,12,17,34,39,47,52].map((days,index)=>({
    id:'work-'+index,title:['Update the project team','Negotiate a deadline','Prepare a short briefing'][index%3],
    dueAt:shiftDate(day,-days)+'T18:00:00Z',createdAt:shiftDate(day,-days-5)+'T12:00:00Z',
    firstSubmittedAt:days>28?shiftDate(day,-days-1)+'T18:00:00Z':null,available:true
  })):[];
  const result=calculateRetention({student:{...student,createdAt:shiftDate(day,-150)+'T12:00:00Z'},
    assignments,attendance:attendance.filter(r=>r.studentId===id),attempts:[],vacations:vacations.get(id)??[]});
  return {...result,reason:result.signals[0]?.evidence??result.limits[0],support:supportSummary(result,cases.get(id)??null)};
}
export function supportData(url,body,role){
  const id=body?.studentId||url.searchParams.get('studentId')||'rafa';
  if(url.pathname.endsWith('/refresh'))return {nextCursor:null};
  if(url.pathname.endsWith('/retention')&&!body){
    const w=retentionWindow(new Date());
    const roster=url.searchParams.has('studentId')?students.filter(s=>s.id===id):students;
    return {students:roster.map(s=>facts(s.id)),nextCursor:null,ruleVersion:RETENTION_RULES.version,
      generatedAt:new Date().toISOString(),window:{currentFrom:w.currentDate,previousFrom:w.previousDate,untilExclusive:w.endDate,timezone:'America/Sao_Paulo'}};
  }
  if(body&&url.pathname.endsWith('/retention')&&'startsOn' in body){
    const v=body.vacation??body,list=vacations.get(id)??[];
    if(!v.startsOn||!v.endsOn||v.endsOn<v.startsOn)throw Error('Choose a valid date range.');
    const value={...v,id:v.id||crypto.randomUUID(),revision:(v.revision??0)+1};
    vacations.set(id,[...list.filter(item=>item.id!==value.id),value]);return {vacation:value};
  }
  const actor=role==='admin'?'school':'felipe',owners=[{id:'felipe',name:'Felipe'},{id:'school',name:'Coordenação'}];
  const history=histories.get(id)??[],existing=cases.get(id);
  if(!body){const summary=facts(id);return {episode:existing??null,summary,support:summary.support,events:history,nextCursor:null,actor,owners};}
  const record=existing??{id:crypto.randomUUID(),studentId:id,revision:0,actions:[],reviews:[],concerns:[],trend:'Waiting for evidence'};
  const type=body.command,owner=body.owner||actor;
  if(type==='save'){
    if(body.reviewOn<body.date)throw Error('Choose a follow-up on or after the action date.');
    const action={...body,id:body.actionId||crypto.randomUUID(),baseline:null,recordedAt:new Date().toISOString(),author:actor};
    const i=record.actions.findIndex(a=>a.id===action.id);if(i<0)record.actions.push(action);else record.actions[i]=action;
  }
  Object.assign(record,{owner,ownerName:owners.find(o=>o.id===owner)?.name,reviewOn:body.reviewOn||record.reviewOn,
    workflow:type==='school'?'School review':type==='save'?(body.response==='Awaiting reply'?'Awaiting reply':'Monitoring'):record.workflow??'Action needed',revision:record.revision+1});
  cases.set(id,record);
  histories.set(id,[{id:crypto.randomUUID(),kind:({save:'Support action',note:'Staff note',school:'School assistance requested',owner:'Owner updated',acknowledge:'Update acknowledged'})[type]??'Update',
    author:owners.find(o=>o.id===actor)?.name,createdAt:new Date().toISOString(),payload:body},...history]);
  return {ok:true};
}
