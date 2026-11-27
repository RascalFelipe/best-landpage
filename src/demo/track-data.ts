import type {WorldDraft, WorldGraph} from '@/modules/world/domain/world-types';
import {seed,localizeEarlierSample} from './track-seed';
import {limitMessage, fitLegacyDraft} from './track-limits';
import {LocalUserError} from '@/lib/client-errors';

export const layouts = [
  {key:'canvas', label:'Mapa livre'},
  {key:'track', label:'Trilha horizontal'},
  {key:'list', label:'Lista em pastas'},
] as const;
export type Layout = typeof layouts[number]['key'];
const layoutKey = 'best-demo-forge-layout-v1';
const keyFor = (layout: Layout) => 'best-demo-forge-draft-v2-' + layout;
const isLayout = (value: unknown): value is Layout => layouts.some(item => item.key === value);
export const worldIdFor = (layout: Layout) => 'projects-' + layout;

function read(key: string) {
  try { return sessionStorage.getItem(key); } catch { return null; }
}
function write(key: string, value: string) {
  try { sessionStorage.setItem(key, value); } catch { /* The in-memory draft still works. */ }
}
const previousLayout = read(layoutKey);
let selectedLayout: Layout = isLayout(previousLayout) ? previousLayout : 'canvas';
export const activeLayout = () => selectedLayout;
export function chooseLayout(layout: Layout) {
  selectedLayout = layout;
  write(layoutKey, layout);
}

type Attestation = {revision:number; approved:boolean; reason:string};
type Example = {
  graph:WorldGraph; edited?:boolean; revision:number; publishedVersion:number; versions:number[];
  access:{mode:'all'|'selected';studentIds:string[];revision:number};
  confirmations:Record<string,Attestation>; covers:Record<string,string>;
};
const examples = new Map<Layout,Example>();
export function example(layout: Layout): Example {
  const active = examples.get(layout);
  if (active) return active;
  let restored: Example | undefined;
  try {
    const current = read(keyFor(layout));
    const value = JSON.parse(current ?? read('best-demo-forge-draft-v1-'+layout) ?? 'null');
    if (value?.graph?.layout===layout && Array.isArray(value.graph.nodes) && Array.isArray(value.graph.edges)
      && Array.isArray(value.graph.clusters) && Array.isArray(value.versions) && value.access && value.confirmations && value.covers) {
      const graph=fitLegacyDraft(current ? value.graph : localizeEarlierSample(value.graph));
      restored={...value,graph};
      if (!current || graph!==value.graph) write(keyFor(layout),JSON.stringify(restored));
    }
  } catch { /* Open the example if the stored draft is unavailable. */ }
  const state=restored ?? {graph:seed(layout),revision:1,publishedVersion:1,versions:[1],
    access:{mode:'all' as const,studentIds:[],revision:1},confirmations:{},covers:{}};
  examples.set(layout,state);
  return state;
}
const dirty = new Set<Layout>();
let timer: ReturnType<typeof setTimeout>;
function flush() {
  for (const layout of dirty) write(keyFor(layout),JSON.stringify(example(layout)));
  dirty.clear();
}
if (typeof window!=='undefined') window.addEventListener('pagehide',flush);
function changed(layout:Layout) {
  dirty.add(layout);
  clearTimeout(timer);
  timer=setTimeout(flush,180);
}
export function rememberGraph(graph:WorldGraph, edited:boolean) {
  const layout=graph.layout;
  if (!isLayout(layout)) return;
  const warning=limitMessage(graph);
  if (warning) throw new LocalUserError(warning);
  const state=example(layout);
  state.graph=graph;
  if (edited) {
    state.edited=true;
    changed(layout);
  }
}
export function editorDraft(layout:Layout): WorldDraft {
  const {graph,revision,publishedVersion,versions,access}=example(layout);
  return {id:worldIdFor(layout),title:graph.title,layout,graph,revision,publishedVersion,
    versions:[...versions],ownerTeacherId:'felipe',accessMode:access.mode,overhaulAvailable:true};
}
function layoutForId(id:string) {
  const match=layouts.find(item=>worldIdFor(item.key)===id);
  if (!match) throw Error('Esta trilha não está disponível.');
  return match.key;
}
export function requestedMaterial(worldId:string,nodeId:string,lessonId:string) {
  const state=example(layoutForId(worldId));
  const lesson=state.graph.nodes.find(node=>node.id===nodeId)?.lessons.find(item=>item.id===lessonId);
  if (!lesson?.driveUrl) throw Error('O material desta aula não está disponível.');
  return {worldTitle:state.graph.title,lessonTitle:lesson.title,lessonUrl:lesson.driveUrl};
}
export function coverIn(layout:Layout, id:string) {
  const imageData=example(layout).covers[id];
  if (!imageData) throw Error('Capa indisponível.');
  return {imageData};
}

export async function editorRequest(query:string,body?:Record<string,any>):Promise<any> {
  const params=new URLSearchParams(query);
  const layout=layoutForId(body?.id ?? params.get('id')), state=example(layout);
  if (!body) {
    if (params.has('cover')) return coverIn(layout,params.get('cover')!);
    if (params.has('access')) return {...state.access,students:[{id:'livia',name:'Lívia',reference:'B1a'}],unavailableCount:0};
    if (params.has('attestationsFor')) return {version:state.publishedVersion,progressionEnabled:false,enrollment:null,
      nodes:state.graph.nodes.filter(n=>n.completion==='teacher').map(n=>({id:n.id,title:n.title,...state.confirmations[n.id]}))};
    if (params.has('versionsBefore')) return {versions:[],versionCursor:null};
    if (params.has('operation')) return {status:'confirmed'};
    return editorDraft(layout);
  }
  let result;
  switch (body.action) {
    case 'save': {
      const warning=limitMessage(body.graph);
      if (warning) throw new LocalUserError(warning);
      state.revision++;
      result={revision:state.revision}; break;
    }
    case 'publish':
      state.publishedVersion=Math.max(...state.versions)+1;
      state.versions.unshift(state.publishedVersion);
      result={publishedVersion:state.publishedVersion}; break;
    case 'rollback':
      if (!state.versions.includes(body.version)) throw Error('Versão indisponível.');
      state.publishedVersion=body.version; result={publishedVersion:body.version}; break;
    case 'access':
      state.access={...body.access,revision:state.access.revision+1};
      result={revision:state.access.revision}; break;
    case 'attest': {
      const value=body.attestation;
      const revision=(state.confirmations[value.nodeId]?.revision ?? 0)+1;
      state.confirmations[value.nodeId]={approved:value.approved,reason:value.reason,revision};
      result={revision}; break;
    }
    case 'uploadCover': {
      const coverId='cover_'+crypto.randomUUID();
      state.covers[coverId]=body.imageData;
      result={coverId}; break;
    }
    default: throw Error('Esta ação não está disponível nesta demonstração.');
  }
  changed(layout);
  return result;
}
