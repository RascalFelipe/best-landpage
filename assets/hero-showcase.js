(() => {
  const hero = document.querySelector('.hs-hero');
  if (!hero) return;
  const dialog = document.querySelector('.hs-demo-dialog');
  const opener = hero.querySelector('[data-open-demo]');
  const awards = new Map();
  let visible = true;
  let motionModule;
  let scrollBeforeOpen = 0;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = matchMedia('(max-width:1000px)');
  const gallery = hero.querySelector('.hs-gallery');
  const floats = Array.from(gallery.querySelectorAll('.hs-float'));
  let canvasFrame = 0, lastTime = 0, travel = 0;
  let canvasHeight = 0, canvasWidth = 0;
  let sizes = [];

  function positionCards() {
    if (compact.matches) return;
    floats.forEach((card, index) => {
      const baseY = Number(card.dataset.y) / 100 * canvasHeight;
      const height = sizes[index] || 400;
      const loop = canvasHeight + height + 120;
      // Wrap only after the entire card has left the scene. No content resets.
      const y = ((baseY + height + 60 - travel) % loop + loop) % loop - height - 60;
      const drift = Math.min(160, canvasWidth * .1);
      const phase = index * 1.4;
      const x = drift * (Math.sin(travel / 330 + phase) - Math.sin(phase));
      card.style.transform = `translate3d(${x}px, ${y - baseY}px, 0)`;
    });
  }
  function moveCanvas(time) {
    canvasFrame = 0;
    if (isPaused() || reduced.matches || compact.matches) { lastTime = 0; return; }
    if (lastTime) travel += Math.min(time - lastTime, 50) * .007;
    lastTime = time;
    positionCards();
    canvasFrame = requestAnimationFrame(moveCanvas);
  }
  function syncCanvas() {
    cancelAnimationFrame(canvasFrame);
    canvasFrame = 0; lastTime = 0;
    if (!isPaused() && !reduced.matches && !compact.matches) canvasFrame = requestAnimationFrame(moveCanvas);
  }
  const resizeCanvas = new ResizeObserver(() => {
    canvasHeight = gallery.clientHeight; canvasWidth = gallery.clientWidth;
    sizes = floats.map(card => card.offsetHeight);
    positionCards();
  });
  resizeCanvas.observe(gallery);
  floats.forEach(card => resizeCanvas.observe(card));
  reduced.addEventListener('change', updateMotion);
  compact.addEventListener('change', updateMotion);

  function isPaused() {
    return hero.classList.contains('hs-intro-active') || !visible || document.hidden || dialog?.open === true;
  }
  function updateMotion() {
    hero.classList.toggle('hs-paused', isPaused());
    syncCanvas();
    for (const state of awards.values()) state.controller?.setPaused(isPaused());
  }
  // The existing BEST badge renderer owns its light field, shine and particles.
  // Keep its state for the whole visible pass; dispose only beyond the viewport.
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const art = entry.target;
      if (entry.isIntersecting && !awards.has(art)) {
        const state = { controller: null };
        awards.set(art, state);
        motionModule ||= import('./hero-award-motion.js');
        motionModule.then(({ createAwardMotion }) => {
          if (awards.get(art) === state) {
            state.controller = createAwardMotion(art, art.dataset.fxId, isPaused(), 'ambient');
          }
        });
      } else if (!entry.isIntersecting) {
        awards.get(art)?.controller?.dispose();
        awards.delete(art);
      }
    }
  });
  hero.querySelectorAll('.award-celebration-art').forEach(art => observer.observe(art));
  new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    updateMotion();
  }).observe(hero);
  document.addEventListener('visibilitychange', updateMotion);
  hero.addEventListener('best-intro-complete', updateMotion);

  if (!opener || !dialog) return;
  const mount = dialog.querySelector('.hs-demo-mount');
  opener.addEventListener('click', () => {
    scrollBeforeOpen = window.scrollY;
    const frame = document.createElement('iframe');
    frame.title = 'Sistema BEST interativo com dados de exemplo';
    frame.src = '/demo-interativo.html';
    mount.replaceChildren(frame);
    dialog.showModal();
    dialog.querySelector('[data-close-demo]').focus();
    updateMotion();
  });
  dialog.querySelector('[data-close-demo]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    mount.replaceChildren();
    updateMotion();
    opener.focus({ preventScroll: true });
    window.scrollTo({ top: scrollBeforeOpen, behavior: 'instant' });
  });
  window.addEventListener('message', event => {
    if (event.origin === location.origin && event.source === mount.querySelector('iframe')?.contentWindow && event.data?.type === 'best-demo-close') dialog.close();
  });
})();
