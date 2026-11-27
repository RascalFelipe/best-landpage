"use strict";

(() => {
  const video=document.getElementById("deck-video");
  const strip=document.querySelector("[data-filmstrip]");
  const buttons=[...strip.querySelectorAll("[data-cut]")];
  const play=document.querySelector("[data-deck-play]");
  const time=document.querySelector("[data-deck-time]");
  let drag=null,blockedUntil=0,pendingSeek=null;
  const length=()=>Number.isFinite(video.duration)?video.duration:10.25;
  const clock=seconds=>"00:"+String(Math.floor(seconds)).padStart(2,"0");
  function update(){
    const here=pendingSeek??video.currentTime;
    time.value=clock(here)+" / "+clock(length());
    strip.style.setProperty("--play",Math.max(0,Math.min(100,here/length()*100))+"%");
    let active=0;
    buttons.forEach((button,i)=>{if(here+.02>=Number(button.dataset.cut)) active=i;});
    buttons.forEach((button,i)=>{
      if(i===active) button.setAttribute("aria-current","step");
      else button.removeAttribute("aria-current");
    });
    const playing=!video.paused&&!video.ended;
    play.querySelector("span").textContent=playing?"Pausar":"Reproduzir";
    play.querySelector("path").setAttribute("d",playing?"M8 5v14m8-14v14":"M8 4.5 19 12 8 19.5z");
  }
  function seek(seconds){
    const target=Math.max(0,Math.min(length()-.01,seconds));
    if(video.readyState>0){pendingSeek=null;video.currentTime=target;}
    else pendingSeek=target;
    update();
  }
  function seekAt(clientX){
    const box=strip.getBoundingClientRect();
    seek((clientX-box.left)/box.width*length());
  }
  play.addEventListener("click",()=>{
    if(video.paused||video.ended) {if(video.ended)seek(0);video.play().catch(update);}
    else video.pause();
  });
  video.addEventListener("loadedmetadata",()=>{if(pendingSeek!==null)seek(pendingSeek);update();});
  for(const name of ["timeupdate","play","pause","ended","seeked"]) video.addEventListener(name,update);
  buttons.forEach(button=>button.addEventListener("click",event=>{
    if(performance.now()<blockedUntil){event.preventDefault();return;}
    video.pause();seek(Number(button.dataset.cut));
  }));
  strip.addEventListener("pointerdown",event=>{
    if(!event.isPrimary||event.button!==0)return;
    drag={id:event.pointerId,x:event.clientX,y:event.clientY,moved:false};
  });
  window.addEventListener("pointermove",event=>{
    if(!drag||event.pointerId!==drag.id)return;
    const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
    if(!drag.moved){
      if(Math.abs(dy)>Math.abs(dx)+5){drag=null;return;}
      if(Math.abs(dx)<5)return;
      drag.moved=true;video.pause();strip.classList.add("dragging");
      strip.setPointerCapture(event.pointerId);
    }
    seekAt(event.clientX);
  });
  function finish(event){
    if(!drag||event.pointerId!==drag.id)return;
    if(drag.moved){
      if(event.type==="pointerup")seekAt(event.clientX);
      blockedUntil=performance.now()+400;
    }
    drag=null;strip.classList.remove("dragging");
  }
  window.addEventListener("pointerup",finish);
  window.addEventListener("pointercancel",finish);
  strip.addEventListener("keydown",event=>{
    const values={ArrowLeft:video.currentTime-.5,ArrowRight:video.currentTime+.5,Home:0,End:length()};
    if(Object.hasOwn(values,event.key)){event.preventDefault();video.pause();seek(values[event.key]);}
  });
  document.addEventListener("visibilitychange",()=>{if(document.hidden)video.pause();});
  document.addEventListener("click",event=>{if(event.target.closest("[data-book],[data-film],[data-proof]"))video.pause();});
  update();
})();
