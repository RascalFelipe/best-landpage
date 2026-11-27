import type {WorldGraph} from '@/modules/world/domain/world-types';
import {normalizeTrack} from '@/modules/world/domain/track';
import {sampleNodeIds,sampleClusterIds} from './track-seed';

export type Addition='node'|'cluster';
export const demoLimits={nodes:4,clusters:1} as const;
function extraCount(items:ReadonlyArray<{id:string}>,sampleIds:Set<string>) {
  return items.reduce((count,item)=>count+Number(!sampleIds.has(item.id)),0);
}
export function addedElements(graph:WorldGraph) {
  return {nodes:extraCount(graph.nodes,sampleNodeIds),clusters:extraCount(graph.clusters,sampleClusterIds)};
}
// Check the proposed graph for bulk edits, or reserve one prospective placement.
export function limitMessage(graph:WorldGraph,addition?:Addition,count=1):string {
  const used=addedElements(graph);
  if (used.nodes+(addition==='node'?count:0)>demoLimits.nodes)
    return 'Limite da demonstração atingido. Você pode adicionar até 4 nós. Exclua um nó que você adicionou para criar outro.';
  if (used.clusters+(addition==='cluster'?count:0)>demoLimits.clusters)
    return 'Limite da demonstração atingido. Você pode adicionar apenas 1 região. Exclua a região que você adicionou para criar outra.';
  return '';
}
export function importLimitMessage(graph:WorldGraph,quantity:number):string {
  const warning=limitMessage(graph,'node',quantity);
  if (!warning) return '';
  const spaces=demoLimits.nodes-addedElements(graph).nodes;
  if (spaces<=0) return warning;
  return `Esta seleção ultrapassa o limite de ${demoLimits.nodes} nós adicionais da demonstração. ${spaces===1?'Resta 1 vaga. Selecione apenas uma aula':`Restam ${spaces} vagas. Selecione no máximo ${spaces} aulas`} para importar.`;
}
function keepFirstExtras<T extends {id:string}>(items:T[],sampleIds:Set<string>,limit:number) {
  let used=0;
  return items.filter(item=>sampleIds.has(item.id) || used++<limit);
}

// Cap earlier unlimited sessions on read. The previous storage key retains the
// original draft. Keep edited sample elements and the visitor's earliest additions.
export function fitLegacyDraft(graph:WorldGraph):WorldGraph {
  if (!limitMessage(graph)) return graph;
  const clusters=keepFirstExtras(graph.clusters,sampleClusterIds,demoLimits.clusters);
  const retained=keepFirstExtras(graph.nodes,sampleNodeIds,demoLimits.nodes);
  const nodeIds=new Set(retained.map(n=>n.id)), regionIds=new Set(clusters.map(c=>c.id));
  const nodes=retained.map(n=>{
    const required=n.prerequisites?.nodeIds.filter(id=>nodeIds.has(id));
    const gateIds=n.gate?.requiredNodeIds.filter(id=>nodeIds.has(id));
    const fallback=graph.layout==='track'||graph.layout==='list'?clusters[0]?.id??null:null;
    return {...n,clusterId:n.clusterId && regionIds.has(n.clusterId)?n.clusterId:fallback,
      prerequisites:required?.length?{...n.prerequisites!,nodeIds:required}:undefined,
      gate:n.gate?{...n.gate,requiredNodeIds:gateIds!,teacherApproval:n.gate.teacherApproval || gateIds!.length!==n.gate.requiredNodeIds.length}:null};
  });
  const roots=graph.discovery?.startingNodeIds.filter(id=>nodeIds.has(id))??[];
  return normalizeTrack({...graph,nodes,clusters,edges:graph.edges.filter(e=>nodeIds.has(e.source)&&nodeIds.has(e.target)),
    discovery:graph.discovery?{...graph.discovery,startingNodeIds:roots.length?roots:nodes.slice(0,1).map(n=>n.id)}:undefined});
}
