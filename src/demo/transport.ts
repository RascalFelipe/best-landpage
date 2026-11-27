import {groups,livia,recommendations,saveGroup,schoolCalendar,teacherCalendar} from './fixtures';
import {requestedMaterial} from './track-data';
import {feedbackData} from './feedback';
import {supportData} from './support';

let request=null;
const savedViews=new Map();
export const savedWorldView=(id:string)=>savedViews.get(id)??null;
export const pendingLesson=()=>request?.status==='pending'?request:null;
export function worldAction(body){
  if(body.action==='saveView'){
    const {worldId,camera}=body.view,revision=(savedViews.get(worldId)?.revision??0)+1;
    savedViews.set(worldId,{...camera,revision});
    return {revision};
  }
  const r=body.request;
  if(body.action==='requestLesson')request={id:crypto.randomUUID(),world_id:r.worldId,world_version:r.worldVersion,node_id:r.nodeId,
    lesson_id:r.lessonId,revision:1,status:'pending',studentId:livia.id,studentName:livia.name,
    ...requestedMaterial(r.worldId,r.nodeId,r.lessonId),createdAt:new Date().toISOString()};
  else if(request&&request.id===r.id)Object.assign(request,{revision:request.revision+1,status:body.action==='cancelRequest'?'cancelled':r.status});
  return request??{};
}
async function requestLocal(path,options={}){
  const url=new URL(path,location.origin),body=options.body?JSON.parse(options.body):null,view=url.searchParams.get('view');
  const role=url.pathname.split('/')[2];
  try{
    let result;
    if(url.pathname.endsWith('class-feedback'))result=feedbackData(url,body,role==='student');
    else if(url.pathname.includes('/support')||url.pathname.includes('/retention')||url.pathname.includes('/vacation'))result=supportData(url,body,role);
    else if(view==='calendar')result=teacherCalendar(url.searchParams.get('from'),url.searchParams.get('to'));
    else if(view==='school-calendar')result=schoolCalendar(url.searchParams.get('from'),url.searchParams.get('to'));
    else if(view==='feedback-group')result={group:groups.find(g=>g.id===url.searchParams.get('groupId'))};
    else if(url.pathname.endsWith('/groups'))result=body?saveGroup(body):{groupsEnabled:true,groups,recommendations:recommendations(url.searchParams.get('studentId')||livia.id)};
    else if(url.pathname.endsWith('/activities')&&url.searchParams.has('published'))result={activities:[]};
    else if(url.pathname.endsWith('/world'))result=body?worldAction(body):{requests:pendingLesson()?[pendingLesson()]:[],nextCursor:null};
    else throw Error('This example could not be loaded.');
    return Response.json(result);
  }catch(error){return Response.json({error:error.message},{status:400});}
}
export const fetchWithAdminAuth=requestLocal,fetchWithTeacherAuth=requestLocal,fetchWithStudentAuth=requestLocal,fetchWithMasterAuth=requestLocal;
