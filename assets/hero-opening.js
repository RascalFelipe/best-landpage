(() => {
  const hero = document.querySelector('.hs-hero');
  const scene = hero?.querySelector('.hs-opening');
  if (!scene || scene.dataset.initialized) return;
  scene.dataset.initialized = 'true';

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches || (location.hash && location.hash !== '#aula')) return;

  const stage = scene.querySelector('.hs-opening-stage');
  const headline = scene.querySelector('.hs-opening-headline');
  const hole = scene.querySelector('.hs-opening-hole');
  const flash = scene.querySelector('.hs-opening-flash');
  const wave = scene.querySelector('.hs-opening-wave');
  const wordmark = scene.querySelector('.hs-opening-wordmark');
  const canvas = scene.querySelector('.hs-opening-trails');
  const trails = canvas.getContext('2d');
  const copy = hero.querySelector('.hs-copy');
  const gallery = hero.querySelector('.hs-gallery');
  hero.classList.add('hs-intro-active');
  scene.hidden = false;
  copy.inert = gallery.inert = true;

  const clamp = value => Math.max(0, Math.min(1, value));
  const progress = (time, start, duration) => clamp((time - start) / duration);
  const ease = value => value * value * (3 - 2 * value);
  const ramp = (time, start, duration) => ease(progress(time, start, duration));

  // Each cue waits for the previous one to finish typing or backspacing.
  const backspaceMs = 85, clearKeyMs = 20;
  let previousEnd = 0;
  const runs = Array.from(headline.querySelectorAll('[data-type-delay]'), element => {
    const text = element.textContent;
    const start = previousEnd + Number(element.dataset.typeDelay);
    const keyMs = Number(element.dataset.keyMs) || 38;
    const typedAt = start + (text.length - 1) * keyMs;
    const eraseAt = element.hasAttribute('data-erase-after') ? typedAt + Number(element.dataset.eraseAfter) : Infinity;
    previousEnd = Number.isFinite(eraseAt) ? eraseAt + (text.length - 1) * backspaceMs : typedAt;
    element.textContent = '';
    element.setAttribute('aria-hidden', 'true');
    const node = element.appendChild(document.createTextNode(''));
    return { element, node, text, start, keyMs, typedAt, eraseAt };
  });
  const backwards = runs.slice().reverse();
  const correctionBlinks = runs.filter(run => Number.isFinite(run.eraseAt)).map(run => run.typedAt);
  const clearAt = previousEnd + 750;
  const visibleLetters = runs.reduce((sum, run) => sum + (run.eraseAt === Infinity ? run.text.length : 0), 0);
  const resolutionAt = clearAt + visibleLetters * clearKeyMs + 50;
  const suctionAt = resolutionAt + 2800;
  const cursor = document.createElement('i');
  cursor.className = 'hs-typing-cursor';
  cursor.setAttribute('aria-hidden', 'true');
  const blinkOff = elapsed => elapsed >= 0 && elapsed < 960 && elapsed % 480 >= 240;

  function drawTyping(time) {
    const resolutionTime = time - resolutionAt;
    let active = runs[0].element;
    if (resolutionTime < 0) {
      let remaining = Math.max(0, Math.floor((time - clearAt) / clearKeyMs));
      for (const run of backwards) {
        const typed = time >= run.eraseAt
          ? run.text.length - Math.floor((time - run.eraseAt) / backspaceMs) - 1
          : Math.floor((time - run.start) / run.keyMs) + 1;
        const count = Math.min(run.text.length, Math.max(0, typed));
        const value = run.text.slice(0, Math.max(0, count - remaining));
        if (run.node.data !== value) run.node.data = value;
        remaining = Math.max(0, remaining - count);
      }
      const current = backwards.find(run => time >= clearAt ? run.node.data.length : time >= run.start);
      if (current) active = current.element;
    } else {
      if (!headline.classList.contains('hs-opening-resolution')) {
        headline.classList.add('hs-opening-resolution');
        headline.setAttribute('aria-label', 'Não perca mais tempo. Nem alunos.');
        runs.forEach(run => { run.node.data = ''; });
      }
      const first = 'Não perca mais tempo'.slice(0, Math.floor(resolutionTime / 45) + 1);
      const second = 'Nem alunos.'.slice(0, Math.max(0, Math.floor((resolutionTime - 1050) / 55) + 1));
      if (runs[0].node.data !== first) runs[0].node.data = first;
      if (runs[1].node.data !== second) runs[1].node.data = second;
      active = runs[resolutionTime < 1050 ? 0 : 1].element;
    }
    if (cursor.parentElement !== active) active.append(cursor);
    cursor.style.opacity = correctionBlinks.some(start => blinkOff(time - start)) ||
      blinkOff(resolutionTime - 1655) || resolutionTime > 2650 ? '0' : '1';
    headline.style.opacity = 1 - ramp(resolutionTime, 2660, 460);
  }

  const logos = [
    ['notion', -.83, -.61, -16, .93], ['google-calendar', -.15, -.89, 10, .90],
    ['canva', .57, -.63, 17, 1.04], ['google-classroom', 1, -.13, -10, .79],
    ['moodle', -.88, .08, 9, .80], ['obsidian', -.18, -.21, -9, .94],
    ['trello', .42, .10, 12, 1.04], ['outlook', -.48, .42, -12, 1.04],
    ['google-slides', .02, .83, 14, .82], ['powerpoint', .91, .49, -12, .84],
    ['calendly', .49, .85, 10, .74], ['canvas-lms', -1, .72, -8, .66]
  ];
  const field = scene.querySelector('.hs-opening-logos');
  const tiles = logos.map(([name, x, y, tilt, size], index) => {
    const image = document.createElement('img');
    image.src = '/assets/opening/' + name + '.webp';
    image.alt = '';
    image.className = 'hs-opening-tile';
    field.append(image);
    return {
      image, x, y, tilt, size, index,
      delay: 390 + ((index * 7) % logos.length) * 105,
      duration: 2750 + (index % 3) * 120,
      turns: .80 + (index % 4) * .055
    };
  });

  let width, height, aspect, compact;
  function measure() {
    width = stage.clientWidth;
    height = stage.clientHeight;
    if (!width || !height) return;
    compact = width <= 650 && matchMedia('(orientation: portrait)').matches;
    aspect = Math.min(1.45, height / width * .92);
    for (const tile of tiles) {
      tile.startX = compact ? tile.x * width * .31 : width * .218 + tile.x * Math.min(width * .128, 195);
      tile.startY = compact ? height * .165 + tile.y * Math.min(height * .17, 122) : tile.y * Math.min(height * .315, 180);
    }
    if (trails) {
      const density = Math.min(devicePixelRatio || 1, 1.5, 1600 / width);
      canvas.width = Math.round(width * density);
      canvas.height = Math.round(height * density);
      trails.setTransform(canvas.width / width, 0, 0, canvas.height / height, canvas.width / 2, canvas.height / 2);
    }
  }

  // Work in a projected orbit, starting at the actual position of each floating logo.
  function orbit(x, y, turns, fraction) {
    const angle = 2 * Math.PI * turns * (.16 * fraction + .84 * fraction * fraction);
    const radius = 1 - fraction ** 1.65;
    const cos = Math.cos(angle), sin = Math.sin(angle);
    return {
      x: radius * (x * cos - y / aspect * sin),
      y: radius * (x * aspect * sin + y * cos)
    };
  }

  function drawTrail(tile, y, fraction, tip) {
    const tail = fraction * .84;
    const start = orbit(tile.startX, y, tile.turns, tail);
    const gradient = trails.createLinearGradient(start.x, start.y, tip.x, tip.y);
    gradient.addColorStop(0, 'rgba(255,189,89,0)');
    gradient.addColorStop(1, 'rgba(255,211,148,' + (.12 + .4 * fraction) + ')');
    trails.strokeStyle = gradient;
    trails.lineWidth = .65 + .7 * fraction;
    trails.beginPath();
    trails.moveTo(start.x, start.y);
    for (let step = 1; step <= 10; step++) {
      const point = orbit(tile.startX, y, tile.turns, tail + (fraction - tail) * step / 10);
      trails.lineTo(point.x, point.y);
    }
    trails.stroke();
  }

  function drawTiles(time, elapsed) {
    if (trails && elapsed > 0) trails.clearRect(-width / 2, -height / 2, width, height);
    for (const tile of tiles) {
      const fraction = progress(elapsed, tile.delay, tile.duration);
      if (fraction === 1) {
        tile.image.style.opacity = 0;
        continue;
      }
      const floatTime = Math.min(time, suctionAt + tile.delay);
      const phase = (floatTime / (2400 + (tile.index % 4) * 230) + tile.index * .137) % 1;
      const hop = Math.sin(Math.PI * Math.min(phase / .62, 1)) ** 2;
      const y = tile.startY - (compact ? 5 : 8) * (1 + (tile.index % 3) * .14) * hop;
      const point = orbit(tile.startX, y, tile.turns, fraction);
      if (trails && fraction > .02) drawTrail(tile, y, fraction, point);
      const angle = tile.tilt + 210 * fraction * fraction;
      const size = tile.size * (1 - .97 * fraction ** 1.45);
      tile.image.style.transform = `translate(-50%, -50%) translate(${point.x}px, ${point.y}px) rotate(${angle}deg) scale(${size})`;
      tile.image.style.opacity = 1 - ramp(fraction, .90, .10);
    }
  }

  // The last logo lands before the disk pinches shut. The punch and wave share that same center.
  const collapseAt = 4570, releaseAt = 5220, revealAt = 6970, endAt = 8000;
  function drawBlackHole(elapsed) {
    const formed = ramp(elapsed, 0, 1350);
    const fed = ramp(elapsed, 1250, collapseAt - 1250);
    const collapse = ramp(elapsed, collapseAt, 515);
    const scale = (.12 + .88 * formed + .09 * fed) * (1 - collapse) + .014 * collapse;
    hole.style.opacity = ramp(elapsed, 0, 570) * (1 - ramp(collapse, .93, .07));
    hole.style.transform = `rotate(${-6 + 8 * fed - 5 * collapse}deg) scale(${scale})`;

    const launch = progress(elapsed, releaseAt, 800);
    const kick = 1 - (1 - launch) ** 4;
    const settle = ramp(elapsed, releaseAt + 260, 510);
    flash.style.opacity = ramp(collapse, .78, .22) * (1 - ramp(elapsed, releaseAt, 250));
    flash.style.transform = `scale(${.35 + .65 * collapse + 1.5 * kick})`;
    wave.style.opacity = ramp(elapsed, releaseAt, 65) * (1 - ramp(elapsed, releaseAt + 65, 770)) * .48;
    wave.style.transform = `scale(${.025 + 1.08 * kick}, ${.025 + .79 * kick})`;
    wordmark.style.opacity = ramp(elapsed, releaseAt, 160);
    wordmark.style.transform = `scale(${.025 + 1.095 * kick - .12 * settle}, ${.015 + 1.075 * kick - .09 * settle})`;

    const reveal = ramp(elapsed, revealAt, endAt - revealAt);
    hero.style.setProperty('--intro-reveal', reveal);
    scene.style.opacity = 1 - reveal;
  }

  const listeners = new AbortController();
  const header = document.querySelector('.mast');
  function fitHeader() {
    scene.style.setProperty('--opening-header-height', (header?.offsetHeight || 0) + 'px');
  }
  fitHeader();
  measure();
  const layout = new ResizeObserver(() => { fitHeader(); measure(); });
  layout.observe(stage);
  if (header) layout.observe(header);

  let clock = 0, previous = null, frame = 0, done = false, visible = false;
  function finish() {
    if (done) return;
    done = true;
    cancelAnimationFrame(frame);
    layout.disconnect();
    visibility.disconnect();
    listeners.abort();
    const focused = scene.contains(document.activeElement);
    hero.classList.remove('hs-intro-active');
    hero.style.removeProperty('--intro-reveal');
    scene.remove();
    copy.inert = gallery.inert = false;
    if (focused) {
      const title = copy.querySelector('h1');
      title.tabIndex = -1;
      title.focus({ preventScroll: true });
    }
    hero.dispatchEvent(new Event('best-intro-complete'));
  }

  function draw() {
    const elapsed = clock - suctionAt;
    if (elapsed < 320) drawTyping(clock);
    else if (!headline.hidden) headline.hidden = true;
    if (elapsed < collapseAt) {
      if (width && height) drawTiles(clock, elapsed);
    } else if (!field.hidden) {
      field.hidden = canvas.hidden = true;
    }
    if (elapsed >= 0) drawBlackHole(elapsed);
  }
  function tick(now) {
    if (previous !== null) clock += now - previous;
    previous = now;
    if (clock >= suctionAt + endAt) { finish(); return; }
    draw();
    frame = requestAnimationFrame(tick);
  }
  function syncPlayback() {
    cancelAnimationFrame(frame);
    previous = null;
    if (!done && visible && !document.hidden) frame = requestAnimationFrame(tick);
  }
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncPlayback();
  });
  scene.querySelector('button').addEventListener('click', finish, { signal: listeners.signal });
  document.addEventListener('visibilitychange', syncPlayback, { signal: listeners.signal });
  reduced.addEventListener('change', () => { if (reduced.matches) finish(); }, { signal: listeners.signal });
  window.addEventListener('hashchange', finish, { signal: listeners.signal });
  draw();
  visibility.observe(stage);
})();
