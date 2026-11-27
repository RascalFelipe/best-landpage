import type {WorldGraph} from '@/modules/world/domain/world-types';
import {EMPTY_WORLD_PROGRESS,type WorldProgress} from '@/modules/progress/world-progress/types';
import {previewAction,previewPreset} from '@/modules/world/editor/discovery-preview';
import {studentWorld} from '@/modules/world/runtime/access-engine';

export type Scenario='opening'|'explored'|'growing'|'initial';
export const studentStage='B1a';

export function learnerProgress(graph:WorldGraph,scenario:Scenario):WorldProgress {
  if (scenario==='opening') {
    const start=graph.discovery?.startingNodeIds[0] ?? graph.nodes[0]?.id;
    if (!start || previewAction(graph,studentStage,EMPTY_WORLD_PROGRESS,start)!=='complete') return EMPTY_WORLD_PROGRESS;
    return {...EMPTY_WORLD_PROGRESS,completedNodeIds:[start],lastCompletedNodeId:start};
  }
  if (scenario!=='explored') return previewPreset(graph,studentStage,scenario);
  // Walk outward through real, accessible routes. An unconnected edit, a CEFR
  // lock or a non-disclosing link must never expose a hidden lesson or region.
  const stepsToTraverse=new Set([
    ...graph.edges.filter(edge=>graph.layout!=='canvas' || edge.disclosure).map(edge=>edge.source),
    ...graph.nodes.flatMap(node=>[...(node.prerequisites?.nodeIds ?? []),...(node.gate?.requiredNodeIds ?? [])]),
  ]);
  let progress=EMPTY_WORLD_PROGRESS;
  for (;;) {
    const view=studentWorld(graph,studentStage,progress);
    const completed:string[]=[], approved:string[]=[];
    for (const node of view.graph.nodes) {
      // Leave the last lesson on each branch available for the visitor to try.
      if (node.type!=='gate' && !stepsToTraverse.has(node.id)) continue;
      const action=previewAction(graph,studentStage,progress,node.id,view.access);
      if (action==='complete') completed.push(node.id);
      if (action==='approve') approved.push(node.id);
    }
    if (!completed.length && !approved.length) return progress;
    progress={completedNodeIds:[...progress.completedNodeIds,...completed],
      approvedGateIds:[...progress.approvedGateIds,...approved]};
  }
}
