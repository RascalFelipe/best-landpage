// Interactions from the original reading edition, scoped to the landing-page reader.
(() => {
  'use strict';
  const reader = document.querySelector('best-story-reader');
  const shadow = reader?.shadowRoot;
  if (!shadow) return;
  const root = shadow.querySelector('.edition-scroll');
  root.classList.add('reader-js');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const contents = shadow.querySelector('.toc');
  const summary = contents.querySelector('summary');
  const chapterLinks = [...contents.querySelectorAll('li a')];
  const chapters = [...shadow.querySelectorAll('.chapter')];
  const progress = shadow.querySelector('.progress');

  function closeContents(restoreFocus) {
    if (!contents.open) return;
    contents.open = false;
    if (restoreFocus) summary.focus({ preventScroll: true });
  }
  contents.querySelector('button').addEventListener('click', () => closeContents(true));
  document.addEventListener('pointerdown', event => {
    if (!event.composedPath().includes(contents)) closeContents(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeContents(true);
  });
  chapterLinks.forEach(link => link.addEventListener('click', () => closeContents(false)));

  const flip = shadow.querySelector('.review-card');
  const flipControl = shadow.querySelector('.flip-control');
  const cardStatus = shadow.querySelector('#card-status');
  let manual = false;
  let sawCardAt = null;
  let autoFlipped = false;
  function showCard(back) {
    flip.classList.toggle('is-flipped', back);
    flip.setAttribute('aria-pressed', String(back));
    flip.setAttribute('aria-label', back ? 'Ver a frente do cartão de revisão' : 'Ver a resposta do cartão de revisão');
    flip.querySelector('.face-front').setAttribute('aria-hidden', String(back));
    flip.querySelector('.face-back').setAttribute('aria-hidden', String(!back));
    flipControl.querySelector('span').textContent = back ? 'Ver a frente' : 'Ver a resposta';
    cardStatus.textContent = (back ? flip.querySelector('.face-back img') : flip.querySelector('.face-front img')).alt;
  }
  for (const control of [flip, flipControl]) {
    control.addEventListener('click', () => {
      manual = true;
      showCard(flip.getAttribute('aria-pressed') !== 'true');
    });
  }
  showCard(false);

  const bridge = shadow.querySelector('.sketch-bridge');
  const paper = bridge.querySelector('.paper-art');
  const canvas = bridge.querySelector('.canvas-art');
  const wire = bridge.querySelector('.sketch-wire');
  const routePath = wire.querySelector('#notebook-route');
  const goldLine = wire.querySelector('.wire-gold');
  const narrow = matchMedia('(max-width:700px)');
  const paperPoint = {x:1300/1536, y:390/1024};
  const mapEntrance = {
    landscape:{x:0, y:522/1120, portX:316/1600, portY:522/1120, tangent:[1,0]},
    portrait:{x:540/864, y:0, portX:540/864, portY:268/1412, tangent:[0,1]}
  };

  function drawBridge() {
    const rect = bridge.getBoundingClientRect();
    const p = paper.getBoundingClientRect();
    const c = canvas.getBoundingClientRect();
    if (!p.height || !c.height || !rect.width) return;
    const startX = p.left - rect.left + p.width * paperPoint.x;
    const startY = p.top - rect.top + p.height * paperPoint.y;
    const entry = narrow.matches ? mapEntrance.portrait : mapEntrance.landscape;
    const endX = c.left - rect.left + c.width * entry.x;
    const endY = c.top - rect.top + c.height * entry.y;
    const portX = c.left - rect.left + c.width * entry.portX;
    const portY = c.top - rect.top + c.height * entry.portY;
    const approach = Math.min(22, c.width * .047);
    const ctrlX = endX - entry.tangent[0] * approach;
    const ctrlY = endY - entry.tangent[1] * approach;
    let route;
    if (narrow.matches) {
      const topPanel = paper.closest('article').getBoundingClientRect();
      const lowerPanel = canvas.closest('article').getBoundingClientRect();
      const outside = Math.min(rect.width - 2, topPanel.right - rect.left + 10);
      const gutter = (topPanel.bottom + lowerPanel.top) / 2 - rect.top;
      const radius = 13;
      const bend = Math.min(outside - radius, endX + 30);
      route = `M ${startX} ${startY}
        C ${startX+19} ${startY-5} ${outside} ${startY-13} ${outside} ${startY+20}
        L ${outside} ${gutter-radius} Q ${outside} ${gutter} ${outside-radius} ${gutter}
        L ${bend} ${gutter} C ${bend-15} ${gutter} ${ctrlX} ${ctrlY} ${endX} ${endY}`;
    } else {
      const reach = Math.min(88, (endX - startX) * .55);
      route = `M ${startX} ${startY} C ${startX+reach} ${startY-8} ${ctrlX} ${ctrlY} ${endX} ${endY}`;
    }
    wire.setAttribute('viewBox', `0 0 ${rect.width} ${rect.height}`);
    routePath.setAttribute('d', `${route} L ${portX} ${portY}`);
  }
  if ('ResizeObserver' in window) {
    const sizeObserver = new ResizeObserver(drawBridge);
    [bridge,paper,canvas].forEach(element=>sizeObserver.observe(element));
  }
  narrow.addEventListener('change',drawBridge);
  window.addEventListener('resize',drawBridge,{passive:true});
  canvas.addEventListener('load',drawBridge);
  paper.addEventListener('load',drawBridge);
  document.fonts.ready.then(drawBridge);
  drawBridge();

  const gallery = shadow.querySelector('.gallery-scroll');
  const galleryFrame = gallery.querySelector('.gallery-window');
  const galleryPlane = gallery.querySelector('.gallery-plane');
  const startZoom = Number(gallery.dataset.startZoom);
  let previousCamera = -1;
  let queued = false;
  let previousSection = -1;
  const clamp = n => Math.max(0, Math.min(1, n));
  const ease = t => (1 - Math.cos(Math.PI * clamp(t))) / 2;

  function moveGallery(windowTop) {
    const bounds = gallery.getBoundingClientRect();
    const travel = bounds.height - galleryFrame.offsetHeight;
    const pin = parseFloat(getComputedStyle(galleryFrame).top) || 0;
    const position = motion.matches || travel <= 0 ? 1 : clamp((windowTop + pin - bounds.top) / travel);
    if (position === previousCamera) return;
    previousCamera = position;
    // Dissolve the two registered drawings while their crops are identical,
    // then move the camera. The edges of the close-up never enter the scene.
    const detail = 1 - ease((position - .035) / .15);
    const dolly = ease((position - .20) / .76);
    const daylight = ease((position - .095) / .76);
    galleryPlane.style.setProperty('--zoom', Math.pow(startZoom, 1 - dolly).toFixed(6));
    galleryPlane.style.setProperty('--detail', detail.toFixed(4));
    galleryPlane.style.setProperty('--light', (.23 + .77 * daylight).toFixed(4));
    galleryPlane.style.setProperty('--saturation', (.4 + .6 * daylight).toFixed(4));
    galleryPlane.style.setProperty('--tint', (.4 * (1 - daylight)).toFixed(4));
  }
  function update() {
    queued = false;
    const vh = root.clientHeight;
    const windowTop = root.getBoundingClientRect().top;
    const scroll = root.scrollTop;
    const fullHeight = Math.max(1, root.scrollHeight - vh);
    const fraction = clamp(scroll / fullHeight);
    progress.style.setProperty('--read', fraction.toFixed(4));
    const percent = String(Math.round(fraction * 100));
    if (progress.getAttribute('aria-valuenow') !== percent) progress.setAttribute('aria-valuenow', percent);
    let current = 0;
    chapters.forEach((chapter, i) => {
      if (chapter.getBoundingClientRect().top - windowTop <= vh * .42) current = i;
    });
    if (current !== previousSection) {
      chapterLinks.forEach((a, i) => {
        if (i === current) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
      previousSection = current;
    }
    moveGallery(windowTop);
    if (!manual && !motion.matches) {
      const bounds = flip.getBoundingClientRect();
      if (bounds.bottom <= windowTop || bounds.top >= windowTop + vh) {
        if (autoFlipped) showCard(false);
        autoFlipped = false;
        sawCardAt = null;
      } else if (!autoFlipped && bounds.top < windowTop + vh * .87 && bounds.bottom > windowTop + vh * .28) {
        if (sawCardAt === null) sawCardAt = scroll;
        if (Math.abs(scroll - sawCardAt) > Math.min(140, vh * .17) && bounds.top < windowTop + vh * .50) {
          showCard(true);
          autoFlipped = true;
        }
      }
    }
  }
  function requestUpdate() {
    if (!queued) {
      queued = true;
      requestAnimationFrame(update);
    }
  }
  root.addEventListener('scroll', requestUpdate, {passive:true});
  window.addEventListener('resize', requestUpdate, {passive:true});
  window.addEventListener('pageshow', requestUpdate);
  window.addEventListener('load', requestUpdate, {once:true});
  motion.addEventListener('change', requestUpdate);
  document.addEventListener('visibilitychange', () => {
    root.classList.toggle('reader-hidden', document.hidden);
    if (!document.hidden) {
      drawBridge();
      requestUpdate();
    }
  });
  if ('IntersectionObserver' in window) {
    root.classList.add('watch-panels');
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.target === goldLine) {
          wire.classList.toggle('on-screen', entry.isIntersecting);
        } else {
          entry.target.classList.toggle('in-view', entry.isIntersecting);
          entry.target.classList.toggle('arrive', entry.isIntersecting && !motion.matches);
        }
      }
    }, {root});
    shadow.querySelectorAll('.panel:not(.q15,.q16), .sketch-bridge, .training-cuts figure, .pickup, .epilogue').forEach(e => observer.observe(e));
    observer.observe(goldLine);
  }
  shadow.querySelector('link[rel="stylesheet"]').addEventListener('load', requestUpdate, {once:true});
  update();
})();
