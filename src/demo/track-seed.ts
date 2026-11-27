import type {WorldGraph} from '@/modules/world/domain/world-types';
import type {NodeUse} from '@/modules/world/domain/node-types';
import {normalizeTrack} from '@/modules/world/domain/track';
import {materials,materialUrl,earlierBrief} from './materials';
import type {Layout} from './track-data';

const nodes: Array<[keyof typeof materials, string, NodeUse, number, number]> = [
  ['inicio', 'kickoff', 'grammar', 10, 185],
  ['escopo', 'kickoff', 'vocabulary', 196, 93],
  ['prioridades', 'kickoff', 'exercise', 196, 276],
  ['prazo', 'negociacao', 'challenge', 431, 68],
  ['proposta', 'negociacao', 'exercise', 431, 310],
  ['riscos', 'negociacao', 'vocabulary', 635, 68],
  ['objecoes', 'negociacao', 'challenge', 635, 310],
  ['entrega', 'entregas', 'exercise', 873, 184],
  ['marco', 'entregas', 'gate', 1066, 184],
];
export const sampleNodeIds=new Set<string>(nodes.map(([id])=>id));
export const sampleClusterIds=new Set(nodes.map(([,clusterId])=>clusterId));
export function localizeEarlierSample(graph:WorldGraph):WorldGraph {
  const nodes=graph.nodes.map(node=>{
    if (sampleNodeIds.has(node.id) && node.description===earlierBrief[node.id])
      return {...node,description:materials[node.id as keyof typeof materials].brief};
    if (!sampleNodeIds.has(node.id) && node.title==='New lesson') return {...node,title:'Nova aula'};
    return node;
  });
  const clusters=graph.clusters.map(region=>
    !sampleClusterIds.has(region.id) && ['New cluster','New module'].includes(region.title)
      ? {...region,title:'Nova região'} : region);
  return {...graph,nodes,clusters};
}
const paths: Array<[string,string,'progression'|'recommended']> = [
  ['inicio','escopo','progression'], ['inicio','prioridades','progression'],
  ['escopo','prazo','progression'], ['prioridades','proposta','progression'],
  ['prazo','riscos','progression'], ['proposta','objecoes','progression'],
  ['prazo','objecoes','recommended'], ['riscos','entrega','progression'],
  ['objecoes','entrega','progression'], ['entrega','marco','progression'],
];
export function seed(layout: Layout): WorldGraph {
  const clusters: WorldGraph['clusters'] = [
    {id:'kickoff',title:'Kickoff',description:'Abra a reunião e defina as prioridades.',position:{x:-12,y:34},width:374,height:412,tone:'sage',order:0},
    {id:'negociacao',title:'Negociação',description:'Negocie o prazo ou defenda uma proposta.',position:{x:404,y:8},width:407,height:474,tone:'gold',order:1},
    {id:'entregas',title:'Entregas',description:'Reúna as decisões e confirme a entrega.',position:{x:840,y:115},width:399,height:250,tone:'blue',order:2},
  ];
  return normalizeTrack({
    schemaVersion:3, layout, title:'Inglês para projetos', description:'Conduza um projeto em inglês, do kickoff à entrega.',
    presentation:{connectionMode:'curved'},
    discovery:{enabled:layout==='canvas',policyVersion:1,startingNodeIds:['inicio'],previewHorizon:1},
    clusters,
    nodes:nodes.map(([id,clusterId,use,x,y],order) => {
      const material = materials[id], isGate = use==='gate';
      return {id,clusterId,use,order,position:{x,y},type:isGate?'gate':'lesson',cefr:'B1',stage:'B1a',
        title:material.title,description:material.brief,completion:isGate?'nonblocking':'teacher',
        lessons:isGate?[]:[{id:'material-'+id,title:material.title,driveUrl:materialUrl(id)}],activities:[],
        gate:isGate?{requiredNodeIds:['entrega'],teacherApproval:false}:null,
        ...(id==='entrega'?{prerequisites:{mode:'any' as const,nodeIds:['riscos','objecoes']}}:{}),
        trackRequired:!['proposta','objecoes'].includes(id)};
    }),
    edges:paths.map(([source,target,type])=>({id:'path-'+source+'-'+target,source,target,type,disclosure:true})),
  });
}
