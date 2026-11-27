import {useState} from 'react';
import {StudentSupportPanel} from '@/modules/retention/support-panel';
import {SupportEditor} from '@/modules/retention/support-editor';
import {StudentSupportAnalytics} from '@/modules/retention/support-analytics';
import {students} from './fixtures';
import {notify} from './bridge';
const updated=async()=>{};
export default function Followup({step,href}){
  const [,setDirty]=useState(false),role=step===2?'admin':'teacher';
  if(href?.includes('/analytics'))return <StudentSupportAnalytics role={role} students={students}/>;
  if(step===1)return <SupportEditor role="teacher" studentId="rafa" onDirty={setDirty} onSaved={updated} onBack={()=>notify('go',{topic:'acompanhamento',step:0})}/>;
  return <StudentSupportPanel role={role} students={students} analytics={false}/>;
}
