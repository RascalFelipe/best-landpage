import {lazy,useMemo,useState} from 'react';
import {ResumableWorldMap} from '@/modules/world/renderer/ResumableWorldMap';
import {WorldRenderer} from '@/modules/world/renderer/WorldRenderer';
import {WorldSearch} from '@/modules/world/renderer/WorldSearch';
import {WorldTrack} from '@/modules/world/renderer/WorldTrack';
import {WorldJourney,journeySelection} from '@/modules/world/renderer/WorldJourney';
import {nodeIsComplete} from '@/modules/world/renderer/node-presentation';
import {WorldLessonScreen} from '@/modules/world/renderer/WorldLessonScreen';
import {LessonRequestButton} from '@/modules/world/renderer/LessonRequestButton';
import {NextClassRequests} from '@/modules/teachers/next-class-requests';
import {studentWorld} from '@/modules/world/runtime/access-engine';
import {DEFAULT_ENGINE,DEFAULT_WORLD_OVERHAUL} from '@/modules/platform-admin/engine-schema';
import {pendingLesson,savedWorldView} from './transport';
import {activeLayout,coverIn,example,worldIdFor} from './track-data';
import {learnerProgress,studentStage,type Scenario} from './track-progress';
import {day} from './fixtures';

const TrackEditor=lazy(()=>import('./track-editor'));
const engine={...DEFAULT_ENGINE,world:{...DEFAULT_ENGINE.world,overhaul:{...DEFAULT_WORLD_OVERHAUL,enabled:true}}};


export default function Track({step}) {
  if (step===0) return <TrackEditor engine={engine}/>;
  if (step===2) return <NextClassRequests classes={[{id:'livia-thu',kind:'solo',name:'Lívia',date:day,originalDate:day,startTime:'09:00',endTime:'10:00',members:[{id:'livia',name:'Lívia'}]}]}/>;
  return <LearnerTrack/>;
}

function LearnerTrack() {
  const layout=activeLayout(), state=example(layout), graph=state.graph;
  const [mode,setMode]=useState<Scenario>(()=>state.edited?'explored':'opening');
  const progress=useMemo(()=>learnerProgress(graph,mode),[graph,mode]);
  const projection=useMemo(()=>studentWorld(graph,studentStage,progress),[graph,progress]);
  const shown=useMemo(()=>{
    if (mode!=='opening' || !graph.discovery?.enabled) return projection.graph;
    const nodes=projection.graph.nodes.filter(node=>projection.visibility[node.id]==='revealed');
    const ids=new Set(nodes.map(node=>node.id)), regions=new Set(nodes.map(node=>node.clusterId));
    return {...projection.graph,nodes,edges:projection.graph.edges.filter(edge=>ids.has(edge.source)&&ids.has(edge.target)),
      clusters:projection.graph.clusters.filter(region=>regions.has(region.id))};
  },[graph,mode,projection]);
  const [selected,setSelected]=useState(()=>progress.lastCompletedNodeId ?? ''),[open,setOpen]=useState(''),[focus,setFocus]=useState('');
  const [focusRequest,setFocusRequest]=useState(0),[pending,setPending]=useState(pendingLesson);
  const active=journeySelection(shown,projection.access,progress.completedNodeIds,selected);
  const position=progress.lastCompletedNodeId??progress.completedNodeIds.at(-1)??shown.discovery?.startingNodeIds.find(id=>!projection.access[id]?.locked)??shown.nodes.find(n=>!projection.access[n.id]?.locked)?.id;
  const worldId=worldIdFor(layout),version=state.publishedVersion,resumeKey='best-playable-livia-forge-'+worldId;
  const coverRequest=useMemo(()=>async(id:string)=>coverIn(layout,id),[layout]);
  function pick(id:string) {setSelected(id);setFocus('');setOpen(id);}
  function jump(id:string) {setSelected(id);setFocus(id);setFocusRequest(n=>n+1);setOpen('');}
  function changeMode(value:Scenario) {setMode(value);setSelected(value==='opening'?graph.discovery?.startingNodeIds[0]??'':'');setOpen('');setFocus('');}
  const lesson=shown.nodes.find(n=>n.id===open);
  const mapProps={graph:shown,engine,access:projection.access,completedNodeIds:progress.completedNodeIds,selectedId:active,focusId:focus,focusRequest,onSelect:pick,suspended:Boolean(lesson)};
  const completed=lesson&&nodeIsComplete(lesson,projection.access[lesson.id],progress.completedNodeIds.includes(lesson.id));
  if (state.access.mode==='selected'&&!state.access.studentIds.includes('livia')) return <p className="world-message">Lívia ainda não tem acesso a esta trilha. O professor pode liberá-la em Acesso dos alunos.</p>;
  return <section className="world-studio demo-track" data-study={true}>
    <header className="demo-track-head"><div><span className="world-eyebrow">TRILHAS / SEU APRENDIZADO</span><h2>{graph.title}</h2></div>
      <label className="demo-forge-scenario">Progresso de exemplo <select value={mode} onChange={event=>changeMode(event.target.value as Scenario)}>
        <option value="opening">Primeira aula concluída</option><option value="initial">Primeiro acesso</option><option value="growing">Em andamento</option><option value="explored">Percurso explorado</option>
      </select></label>
    </header>
    <div className="world-student-controls">
      <label>Explorar uma etapa<select aria-label="Explorar uma etapa" value={active} onChange={e=>jump(e.target.value)}>
        {shown.nodes.map(n=><option key={n.id} value={n.id}>{projection.access[n.id]?.reason==='discovery'?'Uma nova possibilidade · no horizonte':n.title+' · '+(n.stage??n.cefr)+(projection.access[n.id]?.locked?' · bloqueada':'')}</option>)}
      </select></label><button className="world-button" disabled={!position} onClick={()=>jump(position)}>↓ Minha posição</button>
      {layout!=='list'&&<WorldSearch graph={shown} access={projection.access} onSelect={jump}/>}
    </div>
    {layout==='canvas'?<div className="world-studio-body world-student-layout">
      {mode==='opening'
        ? <div className="world-resumable-map"><WorldRenderer {...mapProps} positionNodeId={position}/></div>
        : <ResumableWorldMap {...mapProps} token="demo" worldId={worldId} resumeKey={resumeKey} version={version} view={savedWorldView(worldId)} positionNodeId={position}/>}
      <div className="world-map-journey"><WorldJourney compact graph={shown} access={projection.access} completed={progress.completedNodeIds} selected={active} onSelect={jump} onOpen={()=>pick(active)} onClose={()=>setOpen('')} locale="pt-BR"/></div>
    </div>:<WorldTrack graph={shown} pt selected={active} onSelect={id=>{setSelected(id);setFocus('');}} onOpen={pick} access={projection.access} progress={progress} focusRequest={focusRequest} stage={studentStage} storageKey={resumeKey}/>}
    {lesson&&<WorldLessonScreen node={lesson} access={projection.access[lesson.id]} completed={completed} coverRequest={coverRequest}
      completionState={progress.nodeStates?.[lesson.id]} starting={shown.discovery?.startingNodeIds.includes(lesson.id)} worldId={worldId} worldVersion={version} locale="pt-BR"
      onClose={()=>setOpen('')} requestAction={lessonId=><LessonRequestButton token="demo" worldId={worldId} worldVersion={version} nodeId={lesson.id} lessonId={lessonId} pending={pending} onChanged={()=>setPending(pendingLesson())}/>}/>}
  </section>;
}
