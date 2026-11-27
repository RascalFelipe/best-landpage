"use strict";

(() => {
  const bench=document.getElementById("bancada");
  const pieces=[...bench.querySelectorAll("[data-piece]")];
  const mounts=[...bench.querySelectorAll("[data-slot]")];
  const labels=Object.fromEntries(pieces.map(piece=>[piece.dataset.piece,piece.textContent.trim()]));
  const symbols={base:"▣",pratica:"●",desafio:"◆"};
  const reset=bench.querySelector("[data-bench-reset]");
  const status=bench.querySelector(".bench-status");
  const award=bench.querySelector(".award-proof");
  const slots=[null,null,null];
  let selected=null,drag=null,suppressClick=0;
  function render(message){
    pieces.forEach(piece=>{
      const key=piece.dataset.piece;
      piece.setAttribute("aria-pressed",String(key===selected));
      piece.classList.toggle("is-assigned",slots.includes(key));
    });
    mounts.forEach((mount,index)=>{
      const key=slots[index],name=key?labels[key]:"Encaixar peça";
      mount.classList.toggle("filled",Boolean(key));
      mount.querySelector("b").textContent=key?symbols[key]:"+";
      mount.querySelector("span").textContent=name;
      mount.setAttribute("aria-label","Etapa "+(index+1)+", "+(key?name:"vazia")+(selected?". Encaixar "+labels[selected]:""));
    });
    award.hidden=!slots.every(Boolean);
    reset.disabled=!slots.some(Boolean)&&!selected;
    status.textContent=message;
  }
  function choose(key){
    selected=key;
    render("Peça selecionada. Escolha a etapa para "+labels[key]+".");
  }
  function place(key,index){
    const original=slots.indexOf(key),displaced=slots[index];
    if(original>=0&&original!==index)slots[original]=displaced;
    slots[index]=key;selected=null;
    const complete=slots.every(Boolean);
    render(complete?"Trilha montada com "+slots.map(value=>labels[value]).join(" · ")+".":labels[key]+" na etapa "+(index+1)+". Escolha outra peça.");
  }
  function cancel(){
    if(drag?.ghost)drag.ghost.remove();
    mounts.forEach(mount=>mount.classList.remove("drag-over"));
    drag=null;
  }
  bench.addEventListener("click",event=>{
    if(performance.now()<suppressClick)return;
    const piece=event.target.closest("[data-piece]"),mount=event.target.closest("[data-slot]");
    if(piece){choose(piece.dataset.piece);return;}
    if(mount){
      const index=Number(mount.dataset.slot);
      if(selected)place(selected,index);
      else if(slots[index])choose(slots[index]);
      else render("Escolha uma peça disponível e depois sua posição.");
    }
  });
  bench.addEventListener("pointerdown",event=>{
    if(!event.isPrimary||event.button!==0)return;
    const source=event.target.closest("[data-piece],[data-slot]");
    if(!source)return;
    const key=source.dataset.piece||slots[Number(source.dataset.slot)];
    if(!key)return;
    drag={key,id:event.pointerId,source,x:event.clientX,y:event.clientY,ghost:null};
  });
  function hit(x,y){return document.elementFromPoint(x,y)?.closest("[data-slot]");}
  window.addEventListener("pointermove",event=>{
    if(!drag||drag.id!==event.pointerId)return;
    if(!drag.ghost){
      if(Math.hypot(event.clientX-drag.x,event.clientY-drag.y)<6)return;
      const ghost=document.createElement("div");
      ghost.className="piece-ghost";ghost.textContent=labels[drag.key];ghost.setAttribute("aria-hidden","true");
      document.body.append(ghost);drag.ghost=ghost;drag.source.setPointerCapture(drag.id);
    }
    drag.ghost.style.left=event.clientX+"px";drag.ghost.style.top=event.clientY+"px";
    const target=hit(event.clientX,event.clientY);
    mounts.forEach(mount=>mount.classList.toggle("drag-over",mount===target));
  });
  window.addEventListener("pointerup",event=>{
    if(!drag||drag.id!==event.pointerId)return;
    if(drag.ghost){
      suppressClick=performance.now()+400;
      const dest=hit(event.clientX,event.clientY);
      if(dest)place(drag.key,Number(dest.dataset.slot));
      else if(document.elementFromPoint(event.clientX,event.clientY)?.closest(".tool-tray")){
        const index=slots.indexOf(drag.key);
        if(index>=0){slots[index]=null;selected=null;render(labels[drag.key]+" voltou para a bancada.");}
      }
    }
    cancel();
  });
  window.addEventListener("pointercancel",cancel);
  window.addEventListener("blur",cancel);
  window.addEventListener("keydown",event=>{
    if(event.key==="Escape"&&(drag||selected)){cancel();selected=null;render("Seleção cancelada.");}
  });
  reset.addEventListener("click",()=>{cancel();slots.fill(null);selected=null;render("Trilha vazia. Escolha a primeira peça.");});
  render("Trilha vazia. Escolha a primeira peça.");
})();
