import {createRoot} from 'react-dom/client';
import {Component,lazy,Suspense,useEffect,useLayoutEffect,useState} from 'react';
import {Agenda,Groups} from './panels';
import {notify} from './bridge';
const Track=lazy(()=>import('./track')),Feedback=lazy(()=>import('./feedback-view')),Followup=lazy(()=>import('./followup'));
const base={topic:'agenda',step:0,school:false,guide:false,href:'',run:0};
function nativeClick(selector){const el=document.querySelector(selector);if(el&&!el.disabled){el.click();return true;}return false;}
function guideAction(scene) {
  if(scene.topic==='agenda'&&scene.step===1)nativeClick('.teacher-class-dialog button[type="submit"]');
  if(scene.topic==='turmas'&&scene.step===1)nativeClick('.group-suggestion-card button');
  if(scene.topic==='feedback'&&scene.step===2)nativeClick('.cf-flip');
  if(scene.topic==='trilhas'&&scene.step===1){
    if(!document.querySelector('.world-lesson-request'))nativeClick('.world-journey-open,.world-track-detail .world-primary');
    requestAnimationFrame(()=>{const btn=document.querySelector('.world-lesson-request button');if(btn?.getAttribute('aria-pressed')==='false')btn.click();});
  }
}
class ScreenBoundary extends Component {
  state={error:false};
  static getDerivedStateFromError(){return {error:true};}
  render(){return this.state.error?<p role="alert">Não foi possível abrir esta tela. <button onClick={()=>this.setState({error:false})}>Tentar novamente</button></p>:this.props.children;}
}
function Portal(){
  const [scene,setScene]=useState(base);
  useEffect(()=>{
    function receive(e){
      if(e.source!==window.parent||e.origin!==location.origin||e.data?.source!=='best-demo-host')return;
      if(e.data.type==='hello')notify('ready');
      if(e.data.type==='show'){
        const route=e.data.scene;
        const params=route.href?new URL(route.href,location.origin).search:'';
        history.replaceState(null,'',location.pathname+params);
        setScene(route);
      }
      if(e.data.type==='guide')guideAction(e.data.scene);
    }
    const interact=e=>{if(e.isTrusted)notify('interact');};
    window.addEventListener('message',receive);
    const events=['pointerdown','keydown','wheel','touchstart'];
    for(const type of events)document.addEventListener(type,interact,{capture:true,passive:true});
    notify('ready');
    return ()=>{window.removeEventListener('message',receive);for(const type of events)document.removeEventListener(type,interact,true);};
  },[]);
  const schoolGroups=scene.topic==='turmas'&&scene.step<2;
  const key=scene.topic+'-'+(schoolGroups?'school':scene.step)+'-'+scene.school+'-'+scene.href+'-'+scene.run;
  useLayoutEffect(()=>{window.scrollTo(0,0);},[key,scene.step]);
  return <ScreenBoundary key={key}><Suspense fallback={<p role="status">Abrindo a demonstração…</p>}>
    {scene.topic==='agenda'?<Agenda {...scene}/>:scene.topic==='turmas'?<Groups {...scene}/>:scene.topic==='trilhas'?<Track {...scene}/>:scene.topic==='feedback'?<Feedback {...scene}/>:scene.topic==='acompanhamento'?<Followup {...scene}/>:null}
  </Suspense></ScreenBoundary>;
}
createRoot(document.getElementById('root')).render(<Portal/>);
