export const notify=(type:string,data:Record<string,unknown>={})=>{
  if(window.parent!==window)window.parent.postMessage({source:'best-playable',type,...data},location.origin);
};
