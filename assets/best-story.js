// The document scroll moves the comic one pixel per pixel. Both the reader and
// the following section stay in normal reading order and share the same view.
(() => {
  'use strict';
  const sequence = document.querySelector('.story-sequence');
  if (!sequence) return;
  const intro = sequence.querySelector('.story-intro');
  const section = sequence.querySelector('.best-story');
  const reader = section.querySelector('best-story-reader');
  let shadow = reader.shadowRoot;
  if (!shadow) {
    const template = reader.querySelector('template');
    if (!template || !reader.attachShadow) return;
    shadow = reader.attachShadow({ mode: 'open' });
    shadow.append(template.content.cloneNode(true));
  }

  const stylesheet = shadow.querySelector('link[data-href]');
  const revealReader = () => reader.setAttribute('data-ready', '');
  stylesheet.addEventListener('load', revealReader, { once: true });
  stylesheet.addEventListener('error', revealReader, { once: true });
  stylesheet.href = stylesheet.dataset.href;
  const viewport = shadow.querySelector('.edition-scroll');
  const edition = shadow.querySelector('.edition-page');
  const summary = shadow.querySelector('.toc > summary');
  const next = document.querySelector('#percurso');
  const nextTitle = next.querySelector('h2');
  const features = document.getElementById('desbloqueios');
  let distance = 0;
  let frame = 0;
  let measureFrame = 0;
  let writtenOffset = 0;
  const start = () => window.scrollY + intro.getBoundingClientRect().bottom;
  const flow = () => reader.hasAttribute('data-page-scroll');
  const bounded = (value,max) => Math.max(0,Math.min(max,value));
  const menuInset = () => summary.getBoundingClientRect().bottom - viewport.getBoundingClientRect().top + 8;

  function followPage() {
    frame = 0;
    const offset = -intro.getBoundingClientRect().bottom;
    sequence.toggleAttribute('data-reading', flow() && offset >= -1 && offset <= distance + 1);
    if (!flow()) return;
    writtenOffset = Math.round(bounded(offset, distance));
    if (Math.abs(viewport.scrollTop - writtenOffset) > 1) viewport.scrollTop = writtenOffset;
  }
  function requestScroll() {
    if (!frame) frame = requestAnimationFrame(followPage);
  }
  function measure() {
    measureFrame = 0;
    const oldY = window.scrollY;
    const top = start();
    const oldLoopOffset = distance + section.offsetHeight;
    // If the reader mounts late, a visitor can already be looking at the loop
    // while the last few pixels of the unexpanded story are still on screen.
    const lookingPastStory = oldY + (distance === 0 ? innerHeight / 2 : 0) >= top + oldLoopOffset - 1;
    // The loop's grid and type change with the viewport. Reserve exactly the
    // space above its heading plus the upper half of the first line.
    const headingInset = nextTitle.getBoundingClientRect().top - next.getBoundingClientRect().top;
    const lineHeight = parseFloat(getComputedStyle(nextTitle).lineHeight);
    if(next.offsetHeight) section.style.setProperty('--story-loop-peek', (headingInset + lineHeight / 2) + 'px');
    const height = viewport.clientHeight;
    if (!height) return;
    reader.style.setProperty('--story-window-height', height + 'px');
    const usable = height >= 165 && getComputedStyle(viewport).overflowY !== 'visible';
    distance = usable ? Math.max(0,viewport.scrollHeight - height) : 0;
    sequence.style.setProperty('--story-distance', distance + 'px');
    sequence.toggleAttribute('data-flow', distance > 0);
    reader.toggleAttribute('data-page-scroll', distance > 0);
    // Keep later sections anchored if fonts, image dimensions, or a rotation
    // change the amount of story above them.
    const delta = distance + section.offsetHeight - oldLoopOffset;
    if (delta && lookingPastStory && !document.documentElement.hasAttribute('data-orbit-locked')) {
      window.scrollTo({ top: oldY + delta, behavior: 'instant' });
    }
    followPage();
  }
  function requestMeasure() {
    if (!measureFrame) measureFrame = requestAnimationFrame(measure);
  }
  function goToReadingOffset(offset) {
    const top = bounded(offset, viewport.scrollHeight - viewport.clientHeight);
    if (flow()) {
      window.scrollTo({ top: start() + top, behavior: 'instant' });
      followPage();
    } else {
      viewport.scrollTop = top;
    }
  }
  function continueToLoop(fromLink) {
    window.scrollTo({ top: start() + distance + section.offsetHeight, behavior: 'instant' });
    if (!fromLink) return;
    nextTitle.focus({ preventScroll: true });
    if (location.hash !== '#percurso') history.pushState(null,'','#percurso');
  }
  function alignSectionLink() {
    if (location.hash === '#percurso' || location.hash === '#loop-do-professor') continueToLoop(false);
    else if (location.hash === '#desbloqueios') features.scrollIntoView({ block: 'start', behavior: 'instant' });
    else if (location.hash === '#historia-da-best') sequence.scrollIntoView({ block: 'start', behavior: 'instant' });
  }
  shadow.addEventListener('click', event => {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    const target = shadow.getElementById(link.hash.slice(1));
    if (!target) return;
    event.preventDefault();
    const inset = target.id === 'capa' ? 0 : menuInset();
    const offset = target.getBoundingClientRect().top - viewport.getBoundingClientRect().top + viewport.scrollTop - inset;
    goToReadingOffset(offset);
    const focus = target.querySelector('.voice-opening p, .voice-turn, h3') || target;
    focus.tabIndex = -1;
    focus.focus({ preventScroll: true });
  });
  // A second click on the same fragment does not fire hashchange.
  for (const link of document.querySelectorAll('.story-skip, .mast-nav a[href="#percurso"]')) {
    link.addEventListener('click', event => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      continueToLoop(true);
    });
  }
  // A keyboard user can read a screenful at a time without skipping the
  // visible comic. Interactive controls retain their native key behavior.
  document.addEventListener('keydown', event => {
    if (!flow() || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    const path = event.composedPath();
    const target = path[0];
    if (!(target instanceof Element) || target.closest('button, a, summary, input, select, textarea, [contenteditable]')) return;
    const top = start();
    const y = window.scrollY;
    if (!path.includes(viewport)) {
      const pageHasFocus = target === document.body || target === document.documentElement || section.contains(target);
      const pageKey = ['PageDown', 'PageUp', ' '].includes(event.key);
      if (!pageHasFocus || !pageKey || y < top - 1 || y > top + distance + 1) return;
    }
    const step = Math.max(80, viewport.clientHeight - menuInset() - 16);
    const offsets = { ArrowDown:48, ArrowUp:-48, PageDown:step, PageUp:-step, ' ':event.shiftKey ? -step : step };
    if (!Object.hasOwn(offsets,event.key)) return;
    event.preventDefault();
    if (y < top - 1 || y > top + distance + 1 || (viewport.scrollTop >= distance-1 && offsets[event.key]>0)
        || (viewport.scrollTop <= 1 && offsets[event.key]<0)) {
      window.scrollBy({ top:offsets[event.key], behavior:'instant' });
    } else {
      goToReadingOffset(viewport.scrollTop + offsets[event.key]);
    }
  });
  viewport.addEventListener('scroll', () => {
    // Tab navigation and browser Find can move the reading window themselves.
    if (!flow() || !shadow.activeElement || Math.abs(viewport.scrollTop-writtenOffset) < 2) return;
    const top = start();
    if (window.scrollY >= top-1 && window.scrollY <= top+distance+1)
      goToReadingOffset(viewport.scrollTop);
  }, { passive:true });

  if ('ResizeObserver' in window) {
    const sizes = new ResizeObserver(requestMeasure);
    sizes.observe(intro);
    sizes.observe(reader);
    sizes.observe(edition);
    sizes.observe(next);
    sizes.observe(nextTitle);
    shadow.querySelector('link[rel="stylesheet"]').addEventListener('load',requestMeasure,{once:true});
    window.addEventListener('resize',requestMeasure,{passive:true});
    window.addEventListener('scroll',requestScroll,{passive:true});
    window.addEventListener('pageshow', event => {
      if (event.persisted || !location.hash) return requestMeasure();
      requestAnimationFrame(() => {
        measure();
        alignSectionLink();
      });
    });
    document.fonts.ready.then(requestMeasure);
    window.addEventListener('hashchange', alignSectionLink);
    requestMeasure();
  }
})();
