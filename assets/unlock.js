"use strict";

(() => {
  const root = document.querySelector(".unlock");
  if (!root) return;
  const tour = root.querySelector(".ul-tour");
  const intro = root.querySelector(".ul-intro");
  const pin = root.querySelector(".ul-pin");
  const keybar = root.querySelector(".ul-keybar");
  const tabs = [...keybar.querySelectorAll("[data-group]")];
  const items = [...root.querySelectorAll("[data-item]")];
  const proofImages = items.map(item => [...item.querySelectorAll(".ul-frame img")]);
  const lists = [...root.querySelectorAll("[data-list]")];
  const picks = [...root.querySelectorAll("[data-pick]")];
  const tooltip = root.querySelector(".ul-tooltip");
  const marks = [...root.querySelectorAll("[data-mark]")];
  const counters = [...root.querySelectorAll("[data-count]")];
  const artwork = root.querySelector(".ul-bay-art");
  const announce = root.querySelector("[data-announcement]");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const openKeys = new Set();
  const transitions = new Map();
  const remembered = new Map();
  let current = 0;
  let completed = false;
  let layout = "";
  let unit = 420;
  let headerHeight = 0;
  let railHeight = 0;
  let ignoreY = null;
  let manualAnchor = null;
  let scrollFrame = 0;
  let measureFrame = 0;
  let tooltipButton = null;
  let dismissedButton = null;
  let previousY = window.scrollY;
  let scrollReveal = null;

  const keyOf = index => items[index].dataset.item;
  const groupOf = index => items[index].dataset.letter;
  const titleOf = index => items[index].getAttribute("aria-label");
  const picksFor = key => picks.filter(button => button.dataset.pick === key);
  const indexFor = key => items.findIndex(el => el.dataset.item === key);
  const firstOf = group => items.findIndex(el => el.dataset.letter === group);
  const tourStart = () => window.scrollY + tour.getBoundingClientRect().top - headerHeight;

  function syncButtons(index) {
    const selected = index === current;
    const expanded = items[index].dataset.view === "after" && (layout !== "pinned" || selected);
    for (const button of picksFor(keyOf(index))) {
      button.setAttribute("aria-expanded", String(expanded));
    }
  }

  function setFace(index, face) {
    const item = items[index];
    item.dataset.view = face;
    for (const side of item.querySelectorAll("[data-side]")) {
      const present = side.dataset.side === face;
      side.inert = !present;
      side.setAttribute("aria-hidden", String(!present));
    }
    syncButtons(index);
  }

  function updateCount() {
    const count = openKeys.size;
    for (const counter of counters) counter.textContent = count + " de " + items.length + " desbloqueios";
    for (const mark of marks) mark.classList.toggle("lit", openKeys.has(mark.dataset.mark));
  }

  function clearAnimation(key) {
    const active = transitions.get(key);
    if (!active) return;
    clearTimeout(active.swap);
    clearTimeout(active.done);
    transitions.delete(key);
    picksFor(key).forEach(el => el.classList.remove("is-opening"));
    items[indexFor(key)].classList.remove("is-entering");
  }

  function select(index) {
    current = index;
    const group = groupOf(index);
    remembered.set(group, index);
    for (const img of proofImages[index]) {
      if (img.loading === "lazy") img.loading = "eager";
    }
    const source = "/assets/media/unlock-" + group + ".webp";
    if (artwork.getAttribute("src") !== source) artwork.src = source;
    for (const tab of tabs) {
      const active = tab.dataset.group === group;
      if (layout === "pinned") {
        tab.setAttribute("role", "tab");
        tab.setAttribute("aria-selected", String(active));
        tab.setAttribute("aria-controls", "ul-group-" + tab.dataset.group);
        tab.removeAttribute("aria-current");
        tab.tabIndex = active ? 0 : -1;
      } else {
        tab.removeAttribute("role");
        tab.removeAttribute("aria-selected");
        tab.removeAttribute("aria-controls");
        if (active) tab.setAttribute("aria-current", "true"); else tab.removeAttribute("aria-current");
        tab.tabIndex = 0;
      }
    }
    for (const list of lists) {
      const active = list.dataset.list === group;
      list.classList.toggle("is-current",active);
      list.inert = !active;
      list.setAttribute("aria-hidden",String(!active));
      list.setAttribute("role", "tabpanel");
      list.setAttribute("aria-labelledby", "ul-tab-" + list.dataset.list);
    }
    items.forEach((item, i) => {
      const hidden = layout === "pinned" && i !== index;
      item.classList.toggle("is-current", i === index);
      item.inert = hidden;
      if (hidden) item.setAttribute("aria-hidden", "true"); else item.removeAttribute("aria-hidden");
      syncButtons(i);
    });
  }

  function finishTour() {
    if (completed || openKeys.size !== items.length) return;
    // Collapse the scroll runway without moving the board under the reader.
    const previousTop = pin.getBoundingClientRect().top;
    completed = true;
    root.setAttribute("data-completed", "");
    measure();
    if (layout === "pinned") {
      window.scrollBy({top: pin.getBoundingClientRect().top - previousTop, behavior: "instant"});
    }
    ignoreY = manualAnchor = window.scrollY;
    announce.textContent = "Todos os recursos desbloqueados. Continue explorando pelas abas ou role a página.";
  }

  function release(index) {
    const item = items[index], key = keyOf(index);
    if (item.dataset.view === "after" || transitions.has(key)) return;
    openKeys.add(key);
    if (tooltipButton?.dataset.pick === key) hideTooltip();
    for (const plaque of picksFor(key)) {
      plaque.classList.add("is-open");
      if (!motion.matches) plaque.classList.add("is-opening");
      plaque.setAttribute("aria-label", titleOf(index) + ". Recurso desbloqueado.");
    }
    updateCount();
    const swap = () => {
      setFace(index, "after");
      if (!motion.matches) item.classList.add("is-entering");
      if (current === index) {
        announce.textContent = titleOf(index) + ". Comparação desbloqueada.";
      }
      finishTour();
    };
    if (motion.matches) { swap(); return; }
    transitions.set(key, {
      swap: setTimeout(swap, 320),
      done: setTimeout(() => clearAnimation(key), 930)
    });
  }

  function jump(index) {
    if (index < 0 || index >= items.length) return;
    scrollReveal = null;
    manualAnchor = window.scrollY;
    select(index);
    if (completed && layout === "pinned") return;
    let destination;
    if (layout === "pinned") {
      const start = tourStart();
      if (index === 0 && window.scrollY < start) return;
      destination = start + (index + .2) * unit;
    } else {
      destination = window.scrollY + items[index].getBoundingClientRect().top - headerHeight - railHeight - 10;
    }
    window.scrollTo({top:Math.max(0,destination),behavior:"instant"});
    ignoreY = window.scrollY;
    previousY = window.scrollY;
    manualAnchor = window.scrollY;
  }

  tabs.forEach((tab, i) => {
    tab.id = "ul-tab-" + tab.dataset.group;
    const choose = () => jump(remembered.get(tab.dataset.group) ?? firstOf(tab.dataset.group));
    tab.addEventListener("click", choose);
    tab.addEventListener("keydown", event => {
      const positions = {ArrowRight:(i+1)%tabs.length, ArrowLeft:(i+tabs.length-1)%tabs.length, Home:0, End:tabs.length-1};
      if (!Object.hasOwn(positions,event.key)) return;
      event.preventDefault();
      const next = tabs[positions[event.key]];
      next.focus({preventScroll:true});
      next.click();
    });
  });
  function hideTooltip() {
    if (!tooltipButton) return;
    tooltipButton.removeAttribute("aria-describedby");
    tooltipButton = null;
    tooltip.hidden = true;
  }

  function positionTooltip(x, y) {
    const gap = 14;
    const maxX = document.documentElement.clientWidth - tooltip.offsetWidth - 6;
    const left = Math.max(6, Math.min(x + gap, maxX));
    const top = y + gap + tooltip.offsetHeight <= innerHeight - 6
      ? y + gap : Math.max(6, y - gap - tooltip.offsetHeight);
    tooltip.style.transform = 'translate(' + Math.round(left) + 'px,' + Math.round(top) + 'px)';
  }

  function showTooltip(button, x, y, keyboard = false) {
    if (button === dismissedButton || button.getAttribute("aria-expanded") === "true" || button.classList.contains("is-opening")) {
      hideTooltip();
      return;
    }
    const label = openKeys.has(button.dataset.pick) ? "Ver recurso"
      : keyboard ? "Pressione Enter ou espaço para desbloquear" : "Clique para desbloquear";
    if (tooltipButton !== button) {
      hideTooltip();
      tooltipButton = button;
      button.setAttribute("aria-describedby", tooltip.id);
      tooltip.hidden = false;
    }
    if (tooltip.textContent !== label) tooltip.textContent = label;
    positionTooltip(x, y);
  }

  function followPointer(event) {
    if (event.pointerType !== "touch") showTooltip(event.currentTarget, event.clientX, event.clientY);
  }

  for (const button of picks) {
    button.disabled = false;
    button.addEventListener("click", () => {
      hideTooltip();
      const index = indexFor(button.dataset.pick);
      const expanded = button.getAttribute("aria-expanded") === "true";
      jump(index);
      if (expanded) {
        clearAnimation(keyOf(index));
        setFace(index, "before");
      } else {
        release(index);
      }
    });
    button.addEventListener("pointerenter", followPointer);
    button.addEventListener("pointermove", followPointer);
    button.addEventListener("pointerleave", () => {
      if (dismissedButton === button) dismissedButton = null;
      if (tooltipButton === button) hideTooltip();
    });
    button.addEventListener("focus", () => {
      if (!button.matches(":focus-visible")) return;
      dismissedButton = null;
      const rect = button.getBoundingClientRect();
      showTooltip(button, rect.left, rect.bottom, true);
    });
    button.addEventListener("blur", () => {
      if (tooltipButton === button) hideTooltip();
    });
  }

  function skipTour(event) {
    const skip = event.currentTarget;
    const target = document.getElementById(skip.hash.slice(1));
    if (!target) return;
    event.preventDefault();
    target.setAttribute("tabindex","-1");
    target.focus({preventScroll:true});
    target.scrollIntoView({behavior:"instant",block:"start"});
    ignoreY = manualAnchor = window.scrollY;
    if (window.location.hash !== skip.hash) window.history.pushState(null,"",skip.hash);
  }
  root.querySelectorAll("[data-skip]").forEach(link => link.addEventListener("click",skipTour));

  function selectFrame(item, index) {
    item.querySelectorAll("[data-frame]").forEach((frame, i) => { frame.hidden = i !== index; });
    item.querySelectorAll("[data-frame-pick]").forEach((button, i) => {
      button.setAttribute("aria-pressed", String(i === index));
    });
  }

  items.forEach(item => {
    item.querySelectorAll("[data-frame-pick]").forEach((button, i) => {
      button.addEventListener("click", () => selectFrame(item, i));
    });
  });

  function revealOnScroll(index, forward) {
    if (!forward) {
      scrollReveal = null;
      if (current !== index) select(index);
      return;
    }
    // Give a newly revealed comparison its whole reading interval. Only skip
    // previously opened comparisons when entering their interval again.
    if (index === scrollReveal) return;
    const initial = index;
    while (index < items.length && openKeys.has(keyOf(index))) index++;
    if (index === items.length) {
      const destination = layout === "pinned"
        ? tourStart() + unit * items.length
        : window.scrollY + tour.getBoundingClientRect().bottom;
      window.scrollTo({top: destination, behavior: "instant"});
      ignoreY = previousY = window.scrollY;
      return;
    }
    select(index);
    scrollReveal = index;
    if (index !== initial) {
      const destination = layout === "pinned"
        ? tourStart() + (index + .05) * unit
        : window.scrollY + items[index].getBoundingClientRect().top - headerHeight - railHeight - 10;
      window.scrollTo({top: Math.max(0, destination), behavior: "instant"});
      ignoreY = previousY = window.scrollY;
    }
    release(index);
  }

  function onScroll() {
    scrollFrame = 0;
    const y = window.scrollY;
    const forward = y > previousY;
    previousY = y;
    if (completed && layout === "pinned") return;
    if (ignoreY !== null && Math.abs(y-ignoreY) < 2) return;
    ignoreY = null;
    if (document.querySelector("dialog[open]")) return;
    if (manualAnchor !== null && Math.abs(y-manualAnchor) < innerHeight*.55) return;
    manualAnchor = null;
    if (layout === "pinned") {
      const time = (y-tourStart())/unit;
      if (time < -.01 || time > items.length+.25) return;
      const index = Math.max(0, Math.min(items.length-1,Math.floor(time)));
      revealOnScroll(index, forward);
    } else {
      const rect = tour.getBoundingClientRect();
      if (rect.top > innerHeight || rect.bottom <= 0) return;
      const readingTop = headerHeight + railHeight;
      const readingHeight = Math.max(0,innerHeight - readingTop);
      const center = readingTop + Math.min(readingHeight * .44, 260);
      let index = 0;
      for (let n=0;n<items.length;n++) {
        if (items[n].getBoundingClientRect().top > center) break;
        index = n;
      }
      if (items[index].getBoundingClientRect().top > center) return;
      revealOnScroll(index, forward);
    }
  }

  function measure() {
    measureFrame = 0;
    headerHeight = intro.offsetHeight;
    let next = "stack";
    if (innerWidth >= 850 && !motion.matches) {
      tour.dataset.layout = "pinned";
      const required = Math.ceil(pin.getBoundingClientRect().height);
      if (required + 12 <= innerHeight) {
        next = "pinned";
        // Let the heading scroll past when the viewport only fits the board and its footer.
        if (headerHeight + required + 12 > innerHeight) headerHeight = 0;
        unit = Math.min(590,Math.max(350,innerHeight*.59));
        tour.style.setProperty("--ul-pin-height",required+"px");
        tour.style.setProperty("--ul-distance",unit*items.length+"px");
      }
    }
    if (completed) headerHeight = 0;
    layout = next;
    tour.dataset.layout = next;
    intro.toggleAttribute("data-scroll-away", headerHeight === 0);
    root.style.setProperty("--ul-header-height", headerHeight + "px");
    railHeight = next === "stack" ? keybar.parentElement.offsetHeight : 0;
    root.style.setProperty("--ul-rail-height", railHeight + "px");
    keybar.setAttribute("role", next === "pinned" ? "tablist" : "navigation");
    select(current);
  }
  function queueMeasure() {
    if (!measureFrame) measureFrame = requestAnimationFrame(measure);
  }
  function startVisit() {
    // A document restored from browser history retains both its DOM and its timers.
    for (const key of transitions.keys()) clearAnimation(key);
    completed = false;
    root.removeAttribute("data-completed");
    openKeys.clear();
    remembered.clear();
    ignoreY = null;
    manualAnchor = null;
    previousY = window.scrollY;
    scrollReveal = null;
    dismissedButton = null;
    hideTooltip();
    announce.textContent = "";
    current = 0;
    for (const button of picks) {
      button.classList.remove("is-open");
      button.removeAttribute("aria-label");
    }
    items.forEach((item, index) => {
      setFace(index, "before");
      selectFrame(item, 0);
    });
    updateCount();
    measure();
  }
  root.classList.add("is-enhanced");
  startVisit();
  // Keep a chosen example in place through focus changes and gallery reflows.
  // The next deliberate page scroll hands control back to the scroll tour.
  root.addEventListener("focusin", event => {
    if (event.target.closest("button,a")) manualAnchor = window.scrollY;
  });
  function resumeScrolling() { manualAnchor = null; }
  window.addEventListener("wheel", resumeScrolling, {passive:true});
  window.addEventListener("touchmove", resumeScrolling, {passive:true});
  window.addEventListener("pointerdown", event => {
    if (event.button === 1 || event.clientX >= document.documentElement.clientWidth) resumeScrolling();
  });
  window.addEventListener("keydown", event => {
    if (event.key === "Escape" && tooltipButton) {
      dismissedButton = tooltipButton;
      hideTooltip();
    }
    if (event.defaultPrevented) return;
    const pageKeys = ["PageDown","PageUp","End","Home","ArrowDown","ArrowUp"];
    const pageSpace = event.code === "Space" && !event.target.closest("button,a,input,select,textarea");
    if (pageSpace || pageKeys.includes(event.key)) resumeScrolling();
  });
  window.addEventListener("popstate",resumeScrolling);
  window.addEventListener("scroll",() => {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(() => {
      onScroll();
      if (tooltipButton && !tooltipButton.matches(":hover")) hideTooltip();
    });
  },{passive:true});
  window.addEventListener("blur",hideTooltip);
  window.addEventListener("resize",queueMeasure);
  // History restoration keeps completed comparisons unlocked.
  window.addEventListener("pageshow", queueMeasure);
  if ("ResizeObserver" in window) new ResizeObserver(queueMeasure).observe(intro);
  motion.addEventListener("change",queueMeasure);
  document.fonts?.ready.then(queueMeasure);
})();
