import {changes} from './fixtures';
const school={id:'demo-school',name:'BEST',publicKey:'best'};
export const useSchool=()=>({school});
export const COLLECT_DRAFTS='best:collect-unsaved-drafts';
export function watchSchoolCalendar({onChange,onConnectionChange}){
  onConnectionChange('live');changes.addEventListener('change',onChange);
  return ()=>changes.removeEventListener('change',onChange);
}
