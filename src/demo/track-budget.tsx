import {useCallback,useState} from 'react';
import type {WorldGraph} from '@/modules/world/domain/world-types';
import {addedElements,demoLimits,limitMessage,type Addition} from './track-limits';

export function useDemoCapacity() {
  const [warning,setWarning]=useState<{text:string;attempt:number}|null>(null);
  const allow=useCallback((graph:WorldGraph,addition?:Addition)=>{
    const text=limitMessage(graph,addition);
    if (text) setWarning(previous=>({text,attempt:(previous?.attempt??0)+1}));
    else setWarning(null);
    return !text;
  },[]);
  return {warning,allow,dismiss:()=>setWarning(null)};
}
export function DemoBudget({graph}:{graph:WorldGraph}) {
  const used=addedElements(graph);
  return <p className="demo-forge-budget" aria-label="Limites da demonstração" aria-live="polite">
    <span>Nós adicionais <b>{used.nodes}/{demoLimits.nodes}</b></span>
    <span>Regiões adicionais <b>{used.clusters}/{demoLimits.clusters}</b></span>
  </p>;
}
export function DemoLimitAlert({warning,dismiss}:Pick<ReturnType<typeof useDemoCapacity>,'warning'|'dismiss'>) {
  if (!warning) return null;
  return <div className="demo-limit-alert">
    <span role="alert" key={warning.attempt}>{warning.text}</span>
    <button type="button" onClick={dismiss} aria-label="Fechar aviso de limite">Fechar</button>
  </div>;
}
