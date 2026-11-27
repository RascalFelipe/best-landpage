import {useEffect,useState} from 'react';
import {TeacherCalendar} from '@/modules/teachers/teacher-calendar';
import {ClassRecordDialog} from '@/modules/teachers/class-record-dialog';
import {SchoolCalendar} from '@/modules/teachers/school-calendar-view';
import {StudentAttendancePanel} from '@/modules/students/student-attendance-panel';
import {frequencyForMonth} from '@/components/portal-shared';
import {AdminGroups} from '@/components/admin-groups';
import {TeacherGroupRecommendations} from '@/components/group-recommendations';
import {changes,students,teacherStudents,teachers,classEvent,saveCalendar,studentMonth,recommendations,day} from './fixtures';

export function StudentCalendar(){const [month,setMonth]=useState(day.slice(0,7)),p=studentMonth(month);
  return <div className="demo-student-calendar"><StudentAttendancePanel student={p.student} attendance={p.attendance} attendanceDates={p.dates}
    streak={p.streak} badgesHref="/student/demo/badges" month={month} onMonthChange={setMonth} frequency={frequencyForMonth(p.student,p.attendance,month)}
    loading={false} locale="pt-BR" initiallyExpanded presentation="card" onRetry={()=>{}}/></div>;
}
export function Agenda({step,school}){
  const [revision,setRevision]=useState(0),[dialog,setDialog]=useState(step===1);
  useEffect(()=>{const handler=()=>setRevision(n=>n+1);changes.addEventListener('change',handler);return ()=>changes.removeEventListener('change',handler);},[]);
  if(school)return <SchoolCalendar/>;
  if(step===2)return <StudentCalendar/>;
  const event=classEvent();
  return <><TeacherCalendar students={teacherStudents} refreshKey={revision} onSave={async body=>saveCalendar(body)}/>
    {dialog&&event&&<ClassRecordDialog today={day} event={event} onClose={()=>setDialog(false)} onSave={async body=>{
      saveCalendar({...body,action:'setAttendance',date:event.originalDate,studentId:event.student.id});setDialog(false);
    }}/>}</>;
}
function scrollToPanel(panel:Element) {window.scrollBy({top:panel.getBoundingClientRect().top-12,behavior:'instant'});}
export function Groups({step}){
  const [id,setId]=useState('livia');
  useEffect(()=>{
    if(step!==1)return;
    const show=()=>{
      const target=document.querySelector('.group-suggestions');
      if(target)scrollToPanel(target);
      return Boolean(target);
    };
    if(show())return;
    const observer=new MutationObserver(()=>{if(show())observer.disconnect();});
    observer.observe(document.getElementById('root'),{childList:true,subtree:true});
    return ()=>observer.disconnect();
  },[step]);
  if(step===3)return <StudentCalendar/>;
  if(step===2)return <><label className="demo-select">Aluno<select value={id} onChange={e=>setId(e.target.value)}>{students.map(s=><option value={s.id} key={s.id}>{s.name} · {s.currentStage}</option>)}</select></label><TeacherGroupRecommendations recommendations={recommendations(id)}/></>;
  return <><nav className="demo-locations" aria-label="Navegar em turmas">{[['Cadastro','.group-editor'],['Lista de turmas','.group-roster'],['Recomendações','.group-suggestions']].map(([label,target])=><button key={target} onClick={()=>{const panel=document.querySelector(target);if(panel)scrollToPanel(panel);}}>{label}</button>)}</nav><AdminGroups teachers={teachers} students={students}/></>;
}
