import {useEffect} from 'react';
import {FeedbackWorkspace} from '@/modules/class-feedback/FeedbackWorkspace';
import {GroupFeedbackWorkspace} from '@/modules/class-feedback/GroupFeedbackWorkspace';
import {FlashcardReview} from '@/modules/class-feedback/FlashcardReview';
import {useState} from 'react';
import {feedbackData} from './feedback';
import {notify} from './bridge';
export default function Feedback({step,href}){
  if(step===2)return <StudentReview/>;
  if(step===1)return <Review/>;
  const params=new URL(href||location.href,location.origin).searchParams;
  return params.has('studentId')?<FeedbackWorkspace role="teacher" studentId={params.get('studentId')}/>:<GroupFeedbackWorkspace groupId="projects"/>;
}
function StudentReview(){
  useEffect(()=>{
    const select=()=>{const button=document.querySelector('.cf-tabs button:nth-child(2)');if(button){button.click();return true;}return false;};
    if(select())return;
    const obs=new MutationObserver(()=>{if(select())obs.disconnect();});obs.observe(document.body,{childList:true,subtree:true});return ()=>obs.disconnect();
  },[]);
  return <FeedbackWorkspace role="student" token="demo" studentId="livia" locale="pt-BR"/>;
}
function Review(){
  const url=new URL(location.href);
  const [data,setData]=useState(()=>feedbackData(url,null,false)),[error,setError]=useState('');
  const save=async body=>{try{const result=feedbackData(url,body,false);setData(feedbackData(url,null,false));setError('');return result;}catch(e){setError(e.message);}};
  return <FlashcardReview cards={data.cards} notes={data.notes} session={data.sessions[0]} busy={false} error={error}
    onSave={(card,content)=>save({action:'card',cardId:card.id,content})} onUseAnswer={(card,attemptId)=>save({action:'useAnswer',cardId:card.id,attemptId})}
    onClose={()=>notify('go',{topic:'feedback',step:0})} onPublish={async()=>{if(await save({action:'publishCards',sessionId:data.sessions[0].id}))notify('go',{topic:'feedback',step:2});}}/>;
}
