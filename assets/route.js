"use strict";

(() => {
  const section = document.querySelector(".route-story");
  if (!section) return;
  const board = section.querySelector(".route-board");
  const pin = section.querySelector(".route-pin");
  const svg = section.querySelector(".route-svg");
  const wires = svg.querySelector("[data-wires]");
  const tracer = svg.querySelector(".traveller");
  const nodes = new Map([...board.querySelectorAll("[data-node]")].map(el => [el.dataset.node,el]));
  const chapters = [...section.querySelectorAll("[data-chapter]")];
  const controls = [...section.querySelectorAll("[data-stop]")];
  const restore = section.querySelector("[data-reset-map]");
  const smallScreen = matchMedia("(max-width:800px)");
  const staticView = matchMedia("(max-height:570px), (prefers-reduced-motion:reduce)");
  const layout = section.dataset.layout;
  const ns = "http://www.w3.org/2000/svg";
  const clamp = (n, min = 0, max = 1) => Math.max(min,Math.min(max,n));

  // Coordinates are fractions of the visible board, so routes also follow dragged nodes after a resize.
  const layouts = {
    circuito: {entry:[.038,0],hub:[.038,.12],notes:[.26,.19],pack:[.68,.12],group:[.82,.32],edit:[.42,.43],preview:[.23,.66],track:[.73,.65],next:[.48,.87],exit:[.038,1]},
    pulso: {entry:[0,.5],hub:[.035,.5],notes:[.145,.2],pack:[.155,.75],group:[.33,.12],edit:[.415,.52],preview:[.615,.24],track:[.72,.75],next:[.885,.49],exit:[1,.49]},
    modulo: {entry:[.96,0],hub:[.96,.1],notes:[.7,.15],pack:[.29,.12],group:[.17,.36],edit:[.55,.43],preview:[.26,.61],track:[.77,.68],next:[.53,.89],exit:[.96,1]},
    mobile: {entry:[.035,0],hub:[.035,.08],notes:[.24,.14],pack:[.64,.13],group:[.82,.34],edit:[.43,.4],preview:[.22,.64],track:[.75,.65],next:[.5,.87],exit:[.035,1]}
  };
  const birth = {notes:0,pack:.12,group:.225,edit:.385,preview:.555,track:.655,next:.845};
  const phases = [0,.325,.55,.835];
  const stops = [0,.425,.69,.97];
  const edges = [
    ["entry","hub",0,.04], ["hub","notes",.015,.10], ["hub","pack",.06,.17],
    ["hub","group",.13,.255], ["notes","edit",.205,.39], ["pack","edit",.235,.415],
    ["group","edit",.285,.435], ["edit","preview",.435,.58], ["edit","track",.51,.685],
    ["preview","next",.65,.87], ["track","next",.72,.9], ["next","exit",.885,1]
  ];
  const offsets = new Map();
  const points = {};
  const paths = edges.map(([from,to,start,end]) => {
    const base = document.createElementNS(ns,"path");
    base.setAttribute("class","wire-base");
    const live = document.createElementNS(ns,"path");
    live.setAttribute("class","wire-live" + (from==="pack" || from==="track" || to==="track" ? " wire-alt" : ""));
    live.setAttribute("pathLength","1");
    live.setAttribute("stroke-dasharray","1 1");
    wires.append(base,live);
    return {from,to,start,end,base,live,length:0};
  });
  let width = 0, height = 0, progress = -1, chapter = -1, scrollFrame = 0;

  function direction(a,b) {
    if (layout === "pulso" && !smallScreen.matches) {
      const middle = (a.x+b.x)/2;
      return "M "+a.x+" "+a.y+" C "+middle+" "+a.y+" "+middle+" "+b.y+" "+b.x+" "+b.y;
    }
    const knee = a.y + (b.y-a.y)*.49;
    if (layout === "modulo") {
      const bend = Math.min(Math.abs(b.x-a.x)*.3, Math.abs(b.y-a.y)*.22,22);
      const dx = Math.sign(b.x-a.x)*bend, dy = Math.sign(b.y-a.y)*bend;
      return "M "+a.x+" "+a.y+" V "+(knee-dy)+" l "+dx+" "+dy+" H "+(b.x-dx)+" l "+dx+" "+dy+" V "+b.y;
    }
    const bend = Math.min(Math.abs(b.x-a.x)*.12,Math.abs(b.y-a.y)*.18,13);
    const dx = Math.sign(b.x-a.x)*bend, dy = Math.sign(b.y-a.y)*bend;
    return "M "+a.x+" "+a.y+" V "+(knee-dy)+" Q "+a.x+" "+knee+" "+(a.x+dx)+" "+knee+
      " H "+(b.x-dx)+" Q "+b.x+" "+knee+" "+b.x+" "+(knee+dy)+" V "+b.y;
  }
  function drawEdges() {
    for (const p of paths) {
      const d = direction(points[p.from],points[p.to]);
      p.live.setAttribute("d",d); p.base.setAttribute("d",d);
      p.length = p.live.getTotalLength();
    }
  }
  function positionNodes() {
    const model = smallScreen.matches ? layouts.mobile : layouts[layout];
    for (const [name,[x,y]] of Object.entries(model)) {
      const node=nodes.get(name), delta=offsets.get(name)||[0,0];
      let cx=x*width, cy=y*height;
      if(node) {
        const mx=node.offsetWidth/2+2, my=node.offsetHeight/2+3;
        cx=clamp((x+delta[0])*width,mx,width-mx);
        cy=clamp((y+delta[1])*height,my,height-my);
        node.style.left=cx+"px"; node.style.top=cy+"px";
      }
      points[name]={x:cx,y:cy};
    }
    drawEdges();
  }
  function updateChapter(index) {
    if (index===chapter) return;
    chapter=index;
    chapters.forEach((el,i)=>el.hidden=i!==index);
    controls.forEach((el,i)=>el.setAttribute("aria-pressed",String(i===index)));
  }
  function paint(value, force = false) {
    if (value===progress && !force) return;
    progress=value;
    const amount=staticView.matches?1:value;
    let active=null;
    for (const p of paths) {
      const t=clamp((amount-p.start)/(p.end-p.start));
      p.live.style.strokeDashoffset=String(1-t);
      p.live.style.opacity=t>0?"1":"0";
      p.base.style.opacity=amount>p.start-.035?".58":".36";
      if (t>0 && t<1) active={path:p,fraction:t};
    }
    for(const [key,node] of nodes) {
      const reveal=key==="notes" ? 1 : clamp((amount-birth[key])/.038);
      node.style.opacity=String(reveal);
      node.style.visibility=reveal===0?"hidden":"visible";
      node.tabIndex=reveal>.85?0:-1;
    }
    if(active && active.path.length) {
      const at=active.path.live.getPointAtLength(active.fraction*active.path.length);
      tracer.setAttribute("cx",at.x); tracer.setAttribute("cy",at.y);
      tracer.style.opacity="1";
    } else {
      tracer.style.opacity="0";
    }
    section.style.setProperty("--travel",String(amount));
    if (!staticView.matches) updateChapter(phases.filter(p=>value>=p).length-1);
    else if(chapter<0) updateChapter(0);
  }
  function fromScroll(force = false) {
    scrollFrame=0;
    const rect=section.getBoundingClientRect();
    const distance=rect.height-pin.getBoundingClientRect().height;
    paint(staticView.matches?1:clamp(-rect.top/Math.max(1,distance)), force);
  }
  function resize() {
    width=board.clientWidth; height=board.clientHeight;
    if (!width || !height) return;
    svg.setAttribute("viewBox","0 0 "+width+" "+height);
    positionNodes(); fromScroll(true);
  }
  function navigate(index) {
    if (staticView.matches) { updateChapter(index); return; }
    const rect=section.getBoundingClientRect();
    const distance=rect.height-pin.getBoundingClientRect().height;
    window.scrollTo({top:window.scrollY+rect.top+distance*stops[index]+1,behavior:"smooth"});
  }
  controls.forEach((button,index)=>button.addEventListener("click",()=>navigate(index)));
  window.addEventListener("scroll",()=>{
    if (!scrollFrame) scrollFrame=requestAnimationFrame(()=>fromScroll());
  },{passive:true});
  if ("ResizeObserver" in window) new ResizeObserver(resize).observe(board);
  window.addEventListener("resize",resize);
  staticView.addEventListener("change",resize);
  document.fonts?.ready.then(resize);

  function displace(key,dx,dy) {
    const node=nodes.get(key), model=smallScreen.matches?layouts.mobile:layouts[layout];
    const position=points[key];
    const mx=node.offsetWidth/2+2,my=node.offsetHeight/2+3;
    const x=clamp(position.x+dx,mx,width-mx)/width;
    const y=clamp(position.y+dy,my,height-my)/height;
    offsets.set(key,[x-model[key][0],y-model[key][1]]);
    positionNodes();paint(progress,true);
    if (restore) restore.hidden=false;
  }
  for(const [key,node] of nodes){
    let drag=null,blockClick=0;
    node.addEventListener("click",()=>{
      if(performance.now()>blockClick) window.openBestProof(node.dataset.file);
    });
    if(layout!=="circuito") continue;
    node.title="Arraste para mover. Pelo teclado, use as setas. Enter abre a captura.";
    node.addEventListener("pointerdown",event=>{
      if(!event.isPrimary || event.button!==0) return;
      drag={id:event.pointerId,x:event.clientX,y:event.clientY,moved:false};
      node.setPointerCapture(event.pointerId);
    });
    node.addEventListener("pointermove",event=>{
      if(!drag || drag.id!==event.pointerId) return;
      const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
      if(!drag.moved && Math.hypot(dx,dy)<5) return;
      drag.moved=true;node.classList.add("is-held");
      displace(key,dx,dy);drag.x=event.clientX;drag.y=event.clientY;
    });
    function finish(){
      if(drag?.moved) blockClick=performance.now()+350;
      drag=null;node.classList.remove("is-held");
    }
    node.addEventListener("pointerup",finish);
    node.addEventListener("pointercancel",finish);
    node.addEventListener("lostpointercapture",finish);
    node.addEventListener("keydown",event=>{
      const delta={ArrowUp:[0,-10],ArrowDown:[0,10],ArrowLeft:[-10,0],ArrowRight:[10,0]}[event.key];
      if(delta){event.preventDefault();displace(key,delta[0],delta[1]);}
    });
  }
  restore?.addEventListener("click",()=>{
    offsets.clear();positionNodes();paint(progress,true);restore.hidden=true;
    nodes.get("notes").focus({preventScroll:true});
  });
  resize();
})();
