import {useState} from 'react';
import {WorldEditor} from '@/modules/world/editor/WorldEditor';
import {activeLayout, chooseLayout, editorDraft, editorRequest, example, layouts, type Layout} from './track-data';

function OpenEditor({layout,engine,onBack}) {
  const [draft]=useState(()=>editorDraft(layout));
  return <WorldEditor draft={draft} request={editorRequest} onBack={onBack} engine={engine}/>;
}

export default function TrackEditor({engine}) {
  const [layout,setLayout]=useState<Layout>(activeLayout);
  const [showTracks,setShowTracks]=useState(false);
  function open(key:Layout) {
    chooseLayout(key);
    setLayout(key);
    setShowTracks(false);
  }
  if (showTracks) return <section className="world-studio demo-track-library">
    <header className="world-heading"><div><span className="world-eyebrow">TRACK FORGE</span><h2>Trilhas de exemplo</h2></div></header>
    <div className="demo-track-examples">{layouts.map(item=><button key={item.key} className="world-button" onClick={()=>open(item.key)}>
      <strong>{item.label}</strong><span>{example(item.key).graph.title}</span></button>)}</div>
  </section>;
  return <div className="demo-forge">
    <div className="demo-forge-bar">
      <label>Trilha de exemplo <select aria-label="Trilha de exemplo" value={layout} onChange={event=>open(event.target.value as Layout)}>
        {layouts.map(item=><option key={item.key} value={item.key}>{item.label}</option>)}
      </select></label>
    </div>
    <OpenEditor key={layout} layout={layout} engine={engine} onBack={()=>setShowTracks(true)}/>
  </div>;
}
