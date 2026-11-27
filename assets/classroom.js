"use strict";

(() => {
  const story = document.querySelector(".teacher-story");
  if (!story) return;

  const pin = story.querySelector(".teacher-pin");
  const stage = story.querySelector("[data-image-stage]");
  const beforeImage = story.querySelector("[data-before-image]");
  const afterArt = story.querySelector("[data-after-art]");
  const afterImage = story.querySelector("[data-after-image]");
  const heading = story.querySelector("[data-heading]");
  const modifier = heading.querySelector("[data-modifier]");
  const brand = heading.querySelector("[data-brand]");
  const beforeLine = story.querySelector("[data-before-line]");
  const afterLine = story.querySelector("[data-after-line]");
  const cue = story.querySelector(".room-scroll");
  const book = story.querySelector("[data-hero-book]");
  const proofLink = story.querySelector("[data-hero-proof]");
  const positions = [...story.querySelectorAll(".room-pages a")];
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const boardDialog = document.getElementById("weekly-board");
  const boardSheet = boardDialog.querySelector(".schedule-sheet");
  const wallBoard = story.querySelector(".schedule-hit");
  const scheduleLink = story.querySelector("[data-schedule-link]");
  const scheduleLabel = scheduleLink.querySelector(".enlarge-full");
  const scheduleShortLabel = scheduleLink.querySelector(".enlarge-short");
  let target = false;
  let stateReady = false;
  let generation = 0;
  let typeFrame = 0;
  let revealTimer = 0;
  let scrollFrame = 0;
  let measureFrame = 0;
  let start = 0;
  let lead = 0;
  let distance = 1;
  let moveFocus = false;

  // The captured product screen is part of the warm photograph.
  const artReady = Promise.resolve(afterImage.decode?.()).catch(() => {});

  function writePhrase(phrase, cursor) {
    const [word, name = ""] = phrase.split(" ");
    modifier.textContent = word;
    brand.textContent = name;
    modifier.toggleAttribute("data-cursor", cursor && !phrase.includes(" "));
    brand.toggleAttribute("data-cursor", cursor && phrase.includes(" "));
  }

  function showControls(after) {
    const handoff = after && moveFocus && (document.activeElement === cue || document.activeElement === document.body);
    book.hidden = !after;
    proofLink.hidden = !after;
    cue.hidden = after;
    afterArt.inert = !after;
    if (handoff) book.focus({preventScroll:true});
    moveFocus = false;
  }

  function selectScene(after, immediate = false) {
    if (stateReady && target === after && !immediate) return;
    const current = ++generation;
    stateReady = true;
    target = after;
    cancelAnimationFrame(typeFrame);
    clearTimeout(revealTimer);
    const destination = after ? "with BEST" : "without BEST";
    const origin = (modifier.textContent + " " + brand.textContent).trim();
    const animate = !immediate && !motion.matches;
    if (!after) {
      const handoff = document.activeElement === book || document.activeElement === proofLink || afterArt.contains(document.activeElement);
      showControls(false);
      if (handoff) cue.focus({preventScroll:true});
    }
    function reveal() {
      if (current !== generation) return;
      const state = after ? "after" : "before";
      const changed = story.dataset.art !== state;
      story.dataset.art = state;
      beforeImage.setAttribute("aria-hidden",String(after));
      afterArt.setAttribute("aria-hidden",String(!after));
      if (after && document.activeElement === wallBoard) scheduleLink.focus({preventScroll:true});
      wallBoard.hidden = after;
      scheduleLink.hidden = false;
      scheduleLabel.textContent = after ? "Agenda da semana" : "Quadro de horários";
      scheduleShortLabel.textContent = after ? "Agenda" : "Horários";
      scheduleLink.setAttribute("aria-label",after ? "Abrir agenda da semana" : "Ampliar quadro de horários");
      positions.forEach(link => {
        if (link.hasAttribute("data-show-after") === after) link.setAttribute("aria-current","step");
        else link.removeAttribute("aria-current");
      });
      if (after && animate && changed) {
        revealTimer = window.setTimeout(() => { if (current === generation) showControls(true); }, 390);
      } else showControls(after);
    }
    function finishType() {
      writePhrase(destination,false);
      story.classList.remove("is-typing");
      story.dataset.scene = after ? "after" : "before";
      heading.setAttribute("aria-label","Teacher " + destination);
      beforeLine.setAttribute("aria-hidden",String(after));
      afterLine.setAttribute("aria-hidden",String(!after));
      if (after) artReady.then(reveal);
      else reveal();
    }
    if (!animate || origin === destination) { finishType(); return; }
    story.classList.add("is-typing");
    const begin = performance.now();
    const eraseMs = Math.min(150, origin.length * 13);
    const typeMs = destination.length * 24;
    function type(now) {
      if (current !== generation) return;
      const elapsed = now - begin;
      if (elapsed >= eraseMs + typeMs) { finishType(); return; }
      const phrase = elapsed < eraseMs
        ? origin.slice(0,Math.ceil(origin.length * (1-elapsed/eraseMs)))
        : destination.slice(0,Math.floor((elapsed-eraseMs)/24));
      writePhrase(phrase,true);
      typeFrame = requestAnimationFrame(type);
    }
    typeFrame = requestAnimationFrame(type);
  }

  function checkScroll() {
    scrollFrame = 0;
    if (document.querySelector("dialog[open]")) return;
    const progress = (window.scrollY - start - lead) / distance;
    if (progress >= .37 && !target) selectScene(true,progress > 1.6);
    else if (progress <= .23 && target) selectScene(false,progress < -1);
  }
  function queueScroll() {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(checkScroll);
  }
  function measure() {
    measureFrame = 0;
    start = window.scrollY + story.getBoundingClientRect().top;
    lead = Math.max(0,pin.offsetHeight - document.documentElement.clientHeight);
    distance = Math.max(1,story.offsetHeight - pin.offsetHeight);
    story.style.setProperty("--room-pin-top",-lead + "px");
    story.style.setProperty("--room-target",(lead + distance*.71) + "px");
    queueScroll();
  }
  function queueMeasure() {
    if (!measureFrame) measureFrame = requestAnimationFrame(measure);
  }
  function navigate(event) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const link = event.currentTarget;
    const after = link.hasAttribute("data-show-after");
    moveFocus = after && link === cue && document.activeElement === cue;
    if (location.hash !== link.hash) history.pushState(null,"",link.hash);
    const y = after ? start + lead + distance*.71 : Math.max(0, start - document.querySelector(".mast").offsetHeight);
    window.scrollTo({top:y,behavior:"instant"});
    selectScene(after);
  }
  story.querySelectorAll("[data-show-before],[data-show-after]").forEach(link => link.addEventListener("click",navigate));

  for (const dialog of document.querySelectorAll("#classroom-proof, #classroom-shelf")) {
    const tabs = dialog.querySelectorAll("[data-screen]");
    const views = dialog.querySelectorAll("[data-screen-view]");
    const originalFile = dialog.querySelector("[data-screen-file]");
    function selectView(name) {
      for (const tab of tabs) tab.setAttribute("aria-pressed",String(tab.dataset.screen === name));
      for (const view of views) {
        view.hidden = view.dataset.screenView !== name;
        if (!view.hidden && originalFile) originalFile.href = view.querySelector("img").src;
      }
    }
    for (const tab of tabs) tab.addEventListener("click",() => selectView(tab.dataset.screen));
    for (const opener of story.querySelectorAll(`[aria-controls="${dialog.id}"][data-open-view]`)) {
      opener.addEventListener("click",() => {
        selectView(opener.dataset.openView);
        openDialog(dialog);
      });
    }
  }

  for (const opener of story.querySelectorAll("[data-read-board]")) {
    opener.addEventListener("click", () => {
      const scene = story.dataset.art === "after" ? "after" : "before";
      boardDialog.querySelector("[data-schedule-title]").textContent = scheduleLabel.textContent;
      boardDialog.querySelector("[data-board-state]").textContent = scene === "after" ? "Com a BEST" : "Sem a BEST";
      for (const view of boardDialog.querySelectorAll("[data-board-view]")) {
        view.hidden = view.dataset.boardView !== scene;
      }
      openDialog(boardDialog);
      boardSheet.scrollTo(0, 0);
    });
  }

  story.classList.add("is-live");
  afterLine.hidden = false;
  measure();
  const initialProgress = (window.scrollY - start - lead) / distance;
  selectScene(initialProgress >= .37 || location.hash === "#aula-com-best",true);
  window.addEventListener("scroll",queueScroll,{passive:true});
  window.addEventListener("resize",queueMeasure);
  window.addEventListener("pageshow",queueMeasure);
  window.addEventListener("popstate",queueScroll);
  document.addEventListener("close",queueScroll,true);
  motion.addEventListener("change",() => selectScene(target,true));
  document.fonts?.ready.then(queueMeasure);
  if ("ResizeObserver" in window) {
    const observer = new ResizeObserver(queueMeasure);
    observer.observe(pin);
    observer.observe(stage);
    observer.observe(document.querySelector(".mast"));
  }
})();
