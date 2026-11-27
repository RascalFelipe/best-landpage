"use strict";

const steps = [
  {file:"biblioteca", title:"Exercises Lab · Biblioteca", alt:"Biblioteca do Exercises Lab com o conjunto sobre negociação", copy:"O professor abre o conjunto de questões sobre negociação e escolhe o que vai reaproveitar."},
  {file:"atividade", title:"Exercises Lab · Editor", alt:"Editor da pergunta sobre o atraso do fornecedor", copy:"O contexto passa da equipe para o fornecedor. A nova pergunta pede que o aluno negocie outra data de entrega."},
  {file:"previa", title:"Exercises Lab · Prévia do aluno", alt:"Prévia do aluno com a pergunta e as respostas possíveis", copy:"Antes de usar o desafio em uma trilha, o professor confere o enunciado e testa as respostas na prévia do aluno."},
  {file:"mapa", title:"Track Forge · Mapa da trilha", alt:"Mapa de autoria do BEST com atividades e desafios em uma trilha", copy:"O professor organiza as etapas no mapa da trilha e define onde o exercício entra no percurso do aluno."},
  {file:"conquista", title:"Portal do aluno · Conquista", alt:"Conquista First Spark apresentada ao aluno no portal do BEST", copy:"No portal do aluno, a conquista ganha uma apresentação própria. Essa é uma das maneiras de tornar o progresso visível entre as aulas."}
];
const flowButtons = [...document.querySelectorAll(".flow-node")];
const flowList = document.querySelector(".node-list");
let stageIndex = 0;
const connections = [[0,1],[1,2],[1,3],[3,4]];
function drawConnections(animate) {
  const box = flowList.getBoundingClientRect();
  const baseLayer = flowList.querySelector(".flow-lines"), highlightLayer = flowList.querySelector(".lit-lines");
  baseLayer.replaceChildren(); highlightLayer.replaceChildren();
  const bounds = flowButtons.map(b=>b.getBoundingClientRect());
  for (const [parent,child] of connections) {
    const a=bounds[parent], b=bounds[child];
    const x1=a.x+a.width/2-box.x, x2=b.x+b.width/2-box.x;
    const y1=a.bottom-box.y, y2=b.top-box.y, mid=(y1+y2)/2;
    const d="M "+x1+" "+y1+" V "+mid+" H "+x2+" V "+y2;
    const path=document.createElementNS("http://www.w3.org/2000/svg","path");
    path.setAttribute("d",d);baseLayer.append(path);
    if (stageIndex === child || (child===1 && stageIndex>1) || (child===3 && stageIndex===4)) {
      const hot=path.cloneNode();highlightLayer.append(hot);
      if (animate && window.gsap && !window.bestMotion.matches) {
        const length=hot.getTotalLength();
        const delay=parent===0?0:parent===1?.15:.3;
        gsap.fromTo(hot,{strokeDasharray:length,strokeDashoffset:length},{strokeDashoffset:0,duration:.4,delay});
      }
    }
  }
}
function chooseStage(index) {
  if (index === stageIndex) return;
  stageIndex = index;
  flowButtons.forEach((button, i) => {
    button.classList.toggle("active", i === index);
    button.setAttribute("aria-pressed", String(i === index));
  });
  drawConnections(true);
  const step = steps[index];
  document.getElementById("stage-title").textContent = step.title;
  document.getElementById("stage-copy").textContent = step.copy;
  window.showCapture(document.getElementById("stage-image"), step.file, step.alt);
}
flowButtons.forEach((button,index) => {
  button.addEventListener("click", () => chooseStage(index));
  button.addEventListener("keydown", event => {
    const move = {ArrowDown:1, ArrowUp:-1}[event.key];
    if (!move) return;
    event.preventDefault();
    const next = (index + move + steps.length) % steps.length;
    chooseStage(next);
    flowButtons[next].focus();
  });
});
if ("ResizeObserver" in window) new ResizeObserver(()=>drawConnections(false)).observe(flowList);
else window.addEventListener("resize",()=>drawConnections(false));
drawConnections(false);

const schoolViews = [...document.querySelectorAll("[data-team]")];
for (const button of schoolViews) {
  button.addEventListener("click", () => {
    if (button.getAttribute("aria-pressed") === "true") return;
    schoolViews.forEach(view => view.setAttribute("aria-pressed",String(view===button)));
    const file = button.dataset.team;
    const alt = file==="agenda" ? "Semana de aulas no calendário do BEST, com horários e turmas" : "Turmas e atribuições de professores na gestão da escola";
    window.showCapture(document.getElementById("team-image"),file,alt);
  });
}

// A wireframe tube follows one closed path. Reusing its mesh keeps the projection inexpensive.
const orbitCanvas = document.getElementById("orbital");
const orbitStage = document.getElementById("orbit-stage");
const motionButton = document.getElementById("orbit-motion");
const ctx = orbitCanvas.getContext("2d");
const turns = 112, sides = 12, tau = Math.PI * 2;
const mesh = [], faces = [];
function centerAt(t) {
  const r = 1.3 + .46 * Math.cos(3*t);
  return [r*Math.cos(2*t), r*Math.sin(2*t), .76*Math.sin(3*t)];
}
function unit(a) { const size = Math.hypot(...a); return a.map(value => value/size); }
function cross(a,b) { return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]; }
for (let i=0;i<turns;i++) {
  const t=tau*i/turns, c=centerAt(t), ahead=centerAt(t+.001);
  const tangent=unit(ahead.map((v,k)=>v-c[k]));
  const normal=unit(cross(tangent,[0,0,1])), binormal=cross(tangent,normal);
  const radius=.245+.035*Math.cos(3*t);
  for(let j=0;j<sides;j++) {
    const v=tau*j/sides;
    mesh.push(c.map((value,k)=>value+radius*(Math.cos(v)*normal[k]+Math.sin(v)*binormal[k])));
    faces.push({a:i*sides+j,b:((i+1)%turns)*sides+j,c:((i+1)%turns)*sides+(j+1)%sides,d:i*sides+(j+1)%sides,band:j});
  }
}
const projection=mesh.map(()=>[0,0,0]);
let width=0,height=0,angle=.3,targetTilt=0,currentTilt=0,inView=true,userPaused=window.bestMotion.matches;
let raf=0,lastPaint=0;
function drawOrbit() {
  if (!ctx || !width || !height) return;
  ctx.clearRect(0,0,width,height);
  const midX=width*.50,midY=height*.51,scale=Math.min(width*.207,height*.293);
  ctx.save();
  ctx.translate(midX,midY);
  ctx.rotate(-.28);
  ctx.setLineDash([3,7]);ctx.lineWidth=.7;ctx.strokeStyle="rgba(146,170,116,.5)";
  ctx.beginPath();ctx.ellipse(0,0,scale*2.07,scale*.96,0,0,tau);ctx.stroke();
  ctx.setLineDash([]);ctx.restore();
  const spin=angle*.45-.36, cx=Math.cos(.90+currentTilt), sx=Math.sin(.90+currentTilt);
  const ca=Math.cos(spin), sa=Math.sin(spin), sl=Math.sin(-.36),cl=Math.cos(-.36);
  for (let i=0;i<mesh.length;i++) {
    const [x,y,z]=mesh[i], rx=x*ca-y*sa, ry=x*sa+y*ca;
    const up=ry*cx-z*sx,depth=ry*sx+z*cx;
    const perspective=6.8/(6.8-depth*.38);
    const p=projection[i];p[0]=midX+(rx*cl-up*sl)*scale*perspective;p[1]=midY+(rx*sl+up*cl)*scale*perspective;p[2]=depth;
  }
  faces.forEach(f=>{f.depth=projection[f.a][2]+projection[f.c][2]});
  faces.sort((a,b)=>a.depth-b.depth);
  ctx.lineWidth=Math.max(.58,Math.min(1,width/780));
  for (const f of faces) {
    const a=projection[f.a],b=projection[f.b],c=projection[f.c],d=projection[f.d];
    const near=Math.max(0,Math.min(1,(f.depth+3.4)/7));
    const shine=.18+.79*near;
    ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.lineTo(c[0],c[1]);ctx.lineTo(d[0],d[1]);ctx.closePath();
    ctx.fillStyle="rgb("+Math.round(19+18*near)+","+Math.round(28+23*near)+","+Math.round(18+13*near)+")";
    ctx.fill();
    ctx.strokeStyle="rgba(210,236,145,"+shine+")";ctx.stroke();
  }
  for(const ring of [5,43,82]){
    const p=projection[ring*sides+4];
    ctx.fillStyle="#ffca70";ctx.beginPath();ctx.arc(p[0],p[1],3.1,0,tau);ctx.fill();
    ctx.strokeStyle="#ffe0a388";ctx.lineWidth=.8;ctx.beginPath();ctx.arc(p[0],p[1],7.1,0,tau);ctx.stroke();
  }
}
function sizeOrbit(){
  const bounds=orbitCanvas.getBoundingClientRect();width=bounds.width;height=bounds.height;
  const ratio=Math.min(window.devicePixelRatio||1,1.6);
  orbitCanvas.width=Math.round(width*ratio);orbitCanvas.height=Math.round(height*ratio);
  if(ctx)ctx.setTransform(ratio,0,0,ratio,0,0);
  drawOrbit();
}
function tick(now){
  raf=0;
  if(userPaused||!inView||document.hidden)return;
  if(now-lastPaint>=40){
    const dt=lastPaint?Math.min(now-lastPaint,70):40;lastPaint=now;
    angle+=dt*.00011;currentTilt+=(targetTilt-currentTilt)*.095;drawOrbit();
  }
  raf=requestAnimationFrame(tick);
}
function schedule(){
  if(raf)cancelAnimationFrame(raf);
  raf=0;lastPaint=0;
  if(!userPaused&&inView&&!document.hidden)raf=requestAnimationFrame(tick);
}
function updateMotionButton(){
  motionButton.setAttribute("aria-pressed",String(userPaused));
  const title=userPaused?"Animar a trilha":"Pausar animação";
  motionButton.setAttribute("aria-label",title);
  motionButton.title=title;
  motionButton.querySelector("path").setAttribute("d",userPaused?"M8 4.5 19 12 8 19.5z":"M8 5v14m8-14v14");
}
orbitStage.addEventListener("pointermove",event=>{
  if(event.pointerType!=="mouse" || userPaused)return;
  const box=orbitStage.getBoundingClientRect();targetTilt=((event.clientY-box.top)/box.height-.5)*.34;
});
orbitStage.addEventListener("pointerleave",()=>{targetTilt=0});
motionButton.addEventListener("click",()=>{userPaused=!userPaused;updateMotionButton();schedule()});
window.bestMotion.addEventListener("change",event=>{userPaused=event.matches;updateMotionButton();schedule()});
if("ResizeObserver" in window)new ResizeObserver(sizeOrbit).observe(orbitStage);
else window.addEventListener("resize",sizeOrbit);
if("IntersectionObserver" in window)new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;schedule()}).observe(orbitStage);
document.addEventListener("visibilitychange",schedule);
sizeOrbit();updateMotionButton();schedule();
