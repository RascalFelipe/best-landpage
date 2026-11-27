import { buildGroupRecommendations } from '@/modules/learning-profile/matching';
import { buildCalendarEvents, calendarDates, shiftDate } from '@/modules/teachers/calendar';
import { availabilitySlotKey } from '@/modules/teachers/calendar-availability';
import { buildSchoolCalendarSlots } from '@/modules/teachers/school-calendar';
import { classGivenWarning } from '@/modules/teachers/class-given';
import { parseGroupDraft } from '@/modules/groups/domain';
import { STREAK_MILESTONES } from '@/modules/students/attendance-streak';
import { todayKey } from '@/lib/portal';

export const day = todayKey();
export const teachers = [
  {id:'felipe',name:'Felipe',active:true}, {id:'marina',name:'Marina',active:true},
  {id:'ana',name:'Ana',active:true}
];
const hour = (weekday:number, startTime:string, endTime:string) => ({weekday,startTime,endTime});
const profileNames = {driver:'Driver',explorer:'Explorer',connector:'Connector',challenger:'Challenger'};
function student(id, name, stage, first, second, teacherId, schedule) {
  const profile = first && {title:profileNames[first],primary:{key:first,name:profileNames[first]},
    secondary:{key:second,name:profileNames[second]},scores:{driver:16,explorer:14,connector:15,challenger:12,[first]:24,[second]:20}};
  const progress={livia:65,bruno:40,camila:70,andre:45,rafa:30,bia:60,dani:20}[id];
  return {id,name,reference:id.toUpperCase(),active:true,currentStage:stage,progress,profile,teacherId,
    teacherName:teachers.find(t=>t.id===teacherId).name,schedule,weekdays:schedule.map(slot=>slot.weekday)};
}
export const students = [
  student('livia','Lívia','B1a','driver','connector','felipe',[hour(1,'09:00','10:00'),hour(4,'09:00','10:00')]),
  student('bruno','Bruno','B1a','explorer','driver','felipe',[hour(2,'08:00','09:00'),hour(4,'11:00','12:00')]),
  student('camila','Camila','B1b','connector','explorer','marina',[hour(3,'09:00','10:00')]),
  student('andre','André','B1a','challenger','explorer','felipe',[hour(5,'08:00','09:00')]),
  student('rafa','Rafa','A2b','connector','driver','felipe',[hour(3,'08:00','09:00')]),
  student('bia','Bia','C1a','explorer','connector','ana',[hour(2,'10:00','11:00')]),
  student('dani','Dani','B1a',null,null,'marina',[hour(1,'08:00','09:00')])
];
export const livia=students[0], teacherStudents=students.filter(s=>s.teacherId==='felipe');
export const recommendations=(id:string)=>buildGroupRecommendations(id,students);
export const groups = [{
  id:'projects',name:'Inglês para projetos',teacherId:'marina',teacherName:'Marina',active:true,
  schedule:[hour(2,'19:00','20:00')],members:[students[0],students[2],students[3]]
}];
const groupEvents=()=>groups.filter(g=>g.active).map(g=>({...g,memberIds:g.members.map(s=>s.id)}));
export const attendance = [];
function initialRecord(studentId,date,status,other={}) {
  const start=students.find(s=>s.id===studentId).schedule.find(s=>s.weekday===new Date(date+'T12:00:00Z').getUTCDay());
  return {id:studentId+'-'+date,studentId,date,status,note:'',rescheduledTo:null,cancellationType:null,
    scheduledStartTime:start?.startTime??null,scheduledEndTime:start?.endTime??null,
    updatedAt:date+'T20:00:00Z',...other};
}
for(let i=-65;i<0;i++){
  const date=shiftDate(day,i),weekday=new Date(date+'T12:00:00Z').getUTCDay();
  for(const s of students){
    const group=groups.find(g=>g.members.some(m=>m.id===s.id)&&g.schedule.some(slot=>slot.weekday===weekday));
    if(!s.weekdays.includes(weekday)&&!group)continue;
    const absent=(s.id==='rafa'&&i>=-9)||(s.id==='livia'&&i===-17);
    attendance.push(initialRecord(s.id,date,absent?'cancelled':'attended',{
      ...(group?{groupId:group.id,scheduledStartTime:group.schedule[0].startTime}:{}),
      ...(absent?{cancellationType:'unexcused',note:'Falta não justificada.'}:{})}));
  }
}
export let availability = [];
for(const [teacherId, weekday, startHour,status] of [
  ['felipe',4,8,'available'],['felipe',4,10,'unavailable'],['marina',4,9,'available'],
  ['ana',4,9,'unavailable'],['ana',1,8,'available'],['marina',2,8,'available']
])availability.push({teacherId,scope:'weekly',slotKey:String(weekday),startHour,status,revision:1,updatedAt:new Date().toISOString()});
export function teacherCalendar(from,to){
  return {from,to,attendance:attendance.filter(r=>!r.groupId&&teacherStudents.some(s=>s.id===r.studentId)),
    availability:availability.filter(r=>r.teacherId==='felipe'),groups:groupEvents().filter(g=>g.teacherId==='felipe')};
}
export function schoolCalendar(from,to){
  const dates=from===to?[from]:calendarDates(from,'week');
  return {from,to,generatedAt:new Date().toISOString(),teachers,
    slots:buildSchoolCalendarSlots(teachers,students,attendance.filter(r=>!r.groupId),availability,groupEvents(),dates)};
}
export function classEvent(studentId='livia',date=day){
  return buildCalendarEvents(students.filter(s=>s.id===studentId),attendance.filter(r=>r.studentId===studentId),[date])
    .find(e=>!e.movedFrom);
}
export const changes=new EventTarget();
export function changed(){changes.dispatchEvent(new Event('change'));}
export function saveCalendar(body){
  if(body.action==='setCalendarAvailability'){
    const slotKey=availabilitySlotKey(body.scope,body.date);
    const same=r=>r.teacherId==='felipe'&&r.scope===body.scope&&r.slotKey===slotKey&&r.startHour===body.startHour;
    const record={teacherId:'felipe',scope:body.scope,startHour:body.startHour,slotKey,status:body.status,
      revision:(availability.find(same)?.revision??0)+1,updatedAt:new Date().toISOString()};
    availability=[...availability.filter(r=>!same(r)),record];changed();return {availability:record};
  }
  const index=attendance.findIndex(r=>r.studentId===body.studentId&&r.date===body.date);
  const old=index>=0?attendance[index]:initialRecord(body.studentId,body.date,'scheduled');
  if(body.status==='attended'){
    const warning=classGivenWarning(old.rescheduledTo??old.date,old.rescheduledStartTime??old.scheduledStartTime);
    if(warning)throw new Error(warning);
  }
  const record={...old,...body,rescheduledTo:body.status==='rescheduled'?body.rescheduledTo:old.rescheduledTo,updatedAt:new Date().toISOString()};
  if(index>=0)attendance[index]=record;else attendance.push(record);
  changed();return record;
}
export function saveGroup(body){
  if(body.action==='setGroupActive'){
    const g=groups.find(g=>g.id===body.groupId);g.active=body.active;changed();return {};
  }
  const parsed=parseGroupDraft(body);
  if(parsed.error)throw Error(parsed.error);
  const draft=parsed.value,members=students.filter(s=>draft.memberIds.includes(s.id)),teacher=teachers.find(t=>t.id===draft.teacherId);
  if(!teacher||members.length!==draft.memberIds.length)throw Error('Choose an available teacher and students.');
  const g={id:body.groupId||crypto.randomUUID(),name:draft.name,teacherId:teacher.id,teacherName:teacher.name,
    schedule:draft.schedule,members,active:groups.find(group=>group.id===body.groupId)?.active??true};
  const i=groups.findIndex(item=>item.id===g.id);if(i<0)groups.push(g);else groups[i]=g;
  changed();return {};
}
export function studentMonth(month:string) {
  const mine=attendance.filter(r=>r.studentId===livia.id), schedule=[...livia.schedule];
  for(const g of groups.filter(g=>g.active&&g.members.some(m=>m.id===livia.id)))schedule.push(...g.schedule);
  const weekdays=[...new Set(schedule.map(s=>s.weekday))];
  const dates=[];for(let d=month+'-01';d.startsWith(month);d=shiftDate(d,1)){
    if(weekdays.includes(new Date(d+'T12:00:00Z').getUTCDay())||mine.some(r=>r.rescheduledTo===d))dates.push(d);
  }
  const monthly=mine.filter(r=>r.date.startsWith(month)||r.rescheduledTo?.startsWith(month));
  let current=0,best=0;
  const awards=[];
  for(const r of [...mine].sort((a,b)=>(a.rescheduledTo??a.date).localeCompare(b.rescheduledTo??b.date))){
    if(r.status==='attended')current++;else if(r.status==='cancelled'&&r.cancellationType==='unexcused')current=0;
    if(current>best&&STREAK_MILESTONES.some(count=>count===current))awards.push({id:'streak-'+current,count:current,awardedAt:r.updatedAt,reviewRequired:false,acknowledged:true});
    best=Math.max(best,current);
  }
  return {student:{...livia,schedule,weekdays,scheduleWeekdays:weekdays},attendance:monthly,dates,
    streak:{current,best,pending:false,pendingSince:null,paused:false,trackingSince:shiftDate(day,-65),policyVersion:1,
      badgesEnabled:true,awards}};
}
