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
  const night = scene.querySelector('.hs-opening-night');
  const lens = scene.querySelector('.hs-opening-lens');
  const wordmark = scene.querySelector('.hs-opening-wordmark');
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
      delay: 110 + ((index * 7) % logos.length) * 108,
      duration: 2380 + (index % 3) * 160,
      turn: Math.PI * (1.32 + (index % 4) * .19)
    };
  });

  const releaseAt = 4670, revealAt = 7100, endAt = 8000;
  const tilt = -.229;
  const cosTilt = Math.cos(tilt), sinTilt = Math.sin(tilt);
  const gas = Array.from(hole.children);
  let width = 0, height = 0, baseRadius = 0, compact = false;
  let markWidth, markHeight, markStyle, typePixels;

  function measure() {
    width = stage.clientWidth;
    height = stage.clientHeight;
    if (!width || !height) return;
    compact = width <= 650 && matchMedia('(orientation: portrait)').matches;
    baseRadius = Math.min(width * (compact ? .119 : .079), height * .155);
    hole.style.width = (12 * baseRadius) + 'px';
    markWidth = wordmark.offsetWidth;
    markHeight = wordmark.offsetHeight;
    markStyle = getComputedStyle(wordmark);
    typePixels = null;
    for (const tile of tiles) {
      tile.entry = camera(tile.delay);
      tile.startX = compact ? tile.x * width * .31 : width * .218 + tile.x * Math.min(width * .128, 195);
      tile.startY = compact ? height * .165 + tile.y * Math.min(height * .17, 122) : tile.y * Math.min(height * .315, 180);
    }
  }

  // The camera accelerates through a point just above the near edge of the tilted disk.
  function camera(time) {
    const travel = progress(time, 0, releaseAt);
    const dive = progress(time, 2700, releaseAt - 2700);
    const zoom = .90 / Math.max(.025, 1 - .51 * travel - .48 * dive * dive);
    const radius = baseRadius * zoom;
    return {
      zoom, radius,
      x: -.055 * width * (1 - ramp(time, 400, 3500)) - .06 * radius,
      y: height * .042 * (1 - travel) + .42 * radius
    };
  }

  function drawDisk(time, view) {
    night.style.opacity = ramp(time, -240, 620);
    hole.style.opacity = ramp(time, -140, 840) * (1 - ramp(time, 4430, 220));
    hole.style.transform = `translate(${view.x}px, ${view.y}px) rotate(${tilt}rad) scale(${view.zoom})`;
    // Crossfade adjacent positions on the periodic 4 × 4 sheet of moving emissive gas.
    const phase = Math.max(0, time) * 16 / 2260;
    const frame = Math.floor(phase);
    for (let i = 0; i < gas.length; i++) {
      const cell = (frame + i) % 16;
      gas[i].style.backgroundPosition = ((cell % 4) * 100 / 3) + '% ' + (Math.floor(cell / 4) * 100 / 3) + '%';
      gas[i].style.opacity = (i ? phase - frame : 1 - (phase - frame)) * .83;
    }
  }

  function fitToStage(position, extent, margin) {
    const limit = extent / 2 - margin;
    const knee = Math.max(8, limit * .19);
    const excess = Math.abs(position) - (limit - knee);
    return excess <= 0 ? position : Math.sign(position) * (limit - knee + knee * Math.tanh(excess / knee));
  }

  function drawTiles(time, elapsed, view) {
    for (const tile of tiles) {
      const t = progress(elapsed, tile.delay, tile.duration);
      if (t >= 1) {
        tile.image.style.opacity = 0;
        continue;
      }
      const floatTime = Math.min(time, suctionAt + tile.delay);
      const phase = (floatTime / (2400 + (tile.index % 4) * 230) + tile.index * .137) % 1;
      const hop = Math.sin(Math.PI * Math.min(phase / .62, 1)) ** 2;
      const y = tile.startY - (compact ? 5 : 8) * (1 + (tile.index % 3) * .14) * hop;
      if (t === 0) {
        tile.image.style.transform = `translate(-50%, -50%) translate(${tile.startX}px, ${y}px) rotate(${tile.tilt}deg) scale(${tile.size})`;
        tile.image.style.opacity = 1;
        continue;
      }

      const entry = tile.entry;
      const dx = tile.startX - entry.x, dy = y - entry.y;
      const localX = dx * cosTilt + dy * sinTilt;
      const localY = (dy * cosTilt - dx * sinTilt) / .82;
      const angle = Math.atan2(localY, localX) + tile.turn * (.15 * t + .85 * t * t);
      const distance = Math.hypot(localX, localY);
      const ellipse = .82 - .56 * ease(t);
      const radius = distance * (1 - t ** 1.64) * (view.zoom / entry.zoom) ** .65
        + baseRadius * (.65 * Math.sin(Math.PI * t) + .19 * t);
      const ox = radius * Math.cos(angle), oy = radius * Math.sin(angle) * ellipse;
      const margin = Math.min(compact ? width * .072 : width * .037, 50) * (1 - .65 * t);
      const x = fitToStage(view.x + ox * cosTilt - oy * sinTilt, width, margin);
      const yy = fitToStage(view.y + ox * sinTilt + oy * cosTilt, height, margin);
      const tangent = Math.atan2(ellipse * Math.cos(angle), -Math.sin(angle)) + tilt;
      const tide = ramp(t, .30, .65);
      const scale = tile.size * (1 - .89 * t ** 1.65);
      // Stretch along the local velocity. The second rotation preserves the icon's early orientation.
      const rotation = tile.tilt * Math.PI / 180 + .64 * Math.sin(Math.PI * t) + t;
      tile.image.style.transform = `translate(-50%, -50%) translate(${x}px, ${yy}px) rotate(${tangent}rad) scale(${scale * (1 + 1.65 * tide)}, ${scale * (1 - .70 * tide)}) rotate(${rotation - tangent}rad)`;
      // The far side is veiled by the disk. Material disappears as it crosses the apparent horizon.
      const depth = .5 + .5 * Math.sin(angle);
      const rim = Math.hypot(ox, oy) / view.radius;
      const occultation = ramp(t, .42, .38) * (1 - ramp(rim, .69, .42));
      tile.image.style.opacity = (1 - occultation) * (1 - .34 * (1 - depth) * tide) * (1 - ramp(t, .91, .09));
    }
  }

  // Refract the actual brand lettering. Only the pixels under the moving circular lens are sampled.
  // A radial lookup table keeps the per-pixel work to a small patch even on a large desktop.
  const lensContext = lens.getContext('2d', { alpha: true });
  let patch, rings, lensSize;
  const samples = 768;
  const scaleByRing = new Float32Array(samples);
  const twistByRing = new Float32Array(samples);
  const edgeByRing = new Float32Array(samples);
  const lightByRing = new Float32Array(samples);
  const fringeByRing = new Float32Array(samples);

  function prepareLens() {
    if (!lensContext || !markWidth || !markHeight) return false;
    const size = Math.min(400, Math.max(160, Math.ceil(markWidth * .48 * Math.min(devicePixelRatio || 1, 1.5))));
    if (lensSize !== size) {
      lensSize = lens.width = lens.height = size;
      patch = lensContext.createImageData(size, size);
      rings = new Uint16Array(size * size);
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const radius = Math.hypot((x + .5) * 2 / size - 1, (y + .5) * 2 / size - 1);
          const index = y * size + x;
          rings[index] = Math.min(samples, Math.round(radius * (samples - 1)));
          patch.data[index * 4 + 3] = 255 * clamp((1 - radius) * size * .5);
        }
      }
    }
    if (typePixels) return true;
    const atlas = document.createElement('canvas');
    const unit = 210 / markHeight;
    atlas.width = Math.ceil(markWidth * unit);
    atlas.height = 210;
    const ctx = atlas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return false;
    ctx.font = markStyle.fontWeight + ' ' + (parseFloat(markStyle.fontSize) * unit) + 'px ' + markStyle.fontFamily;
    const tracking = parseFloat(markStyle.letterSpacing) * unit;
    const metrics = ctx.measureText('BEST');
    const ascent = metrics.fontBoundingBoxAscent ?? metrics.actualBoundingBoxAscent;
    const descent = metrics.fontBoundingBoxDescent ?? metrics.actualBoundingBoxDescent;
    const baseline = (atlas.height + ascent - descent) / 2;
    const colors = [getComputedStyle(wordmark.firstElementChild).color, markStyle.color];
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, atlas.width, atlas.height);
    let x = 0;
    for (const [i, letter] of Array.from(wordmark.textContent).entries()) {
      ctx.fillStyle = colors[i ? 1 : 0];
      ctx.fillText(letter, x, baseline);
      x += ctx.measureText(letter).width + tracking;
    }
    typePixels = ctx.getImageData(0, 0, atlas.width, atlas.height);
    return true;
  }

  function refract(radius, offsetX, offsetY, scale, strength, opacity) {
    const size = lensSize;
    const { data: ink, width: iw, height: ih } = typePixels;
    const unit = iw / (markWidth * scale);
    for (let i = 0; i < samples; i++) {
      const r = i / (samples - 1);
      const curve = 1 - r * r;
      // A folded inner image and a grazing outer image meet the undistorted lettering at the rim.
      const magnification = 1 - strength * curve * (2.7 + 1.18 * Math.cos(12.4 * r));
      const twist = strength * curve * (.72 + .22 * Math.sin(r * Math.PI * 3));
      scaleByRing[i] = Math.cos(twist) * magnification * radius * unit;
      twistByRing[i] = Math.sin(twist) * magnification * radius * unit;
      lightByRing[i] = strength * (.17 + .69 * (Math.cos(3.4 * Math.PI * r - .45) * .5 + .5) ** 2);
      fringeByRing[i] = strength * (.22 + .95 * r ** 2) * Math.sin(r * Math.PI);
      edgeByRing[i] = strength * (15 * Math.exp(-((r - .964) ** 2) * 4300) + 3.5 * r ** 5);
    }
    const originX = iw / 2 + offsetX * unit, originY = ih / 2 + offsetY * unit;
    const out = patch.data;
    for (let y = 0; y < size; y++) {
      const ny = (y + .5) * 2 / size - 1;
      for (let x = 0; x < size; x++) {
        const index = y * size + x, ring = rings[index];
        if (ring === samples) continue;
        const nx = (x + .5) * 2 / size - 1;
        const c = scaleByRing[ring], s = twistByRing[ring];
        const u = originX + nx * c - ny * s, v = originY + ny * c + nx * s;
        const sx = Math.floor(u), sy = Math.floor(v);
        const shine = edgeByRing[ring] * (.54 - .33 * nx + .23 * ny);
        const transmission = 1 - lightByRing[ring] * (.45 + .24 * nx - .17 * ny);
        const dest = index * 4;
        let red = 0, green = 0, blue = 0;
        if (sx >= 0 && sx < iw - 1 && sy >= 0 && sy < ih - 1) {
          const fx = u - sx, fy = v - sy;
          const a = (1 - fx) * (1 - fy), b = fx * (1 - fy), d = fx * fy, e = (1 - fx) * fy;
          const top = (sy * iw + sx) * 4, bottom = top + iw * 4;
          red = ink[top] * a + ink[top + 4] * b + ink[bottom] * e + ink[bottom + 4] * d;
          green = ink[top + 1] * a + ink[top + 5] * b + ink[bottom + 1] * e + ink[bottom + 5] * d;
          blue = ink[top + 2] * a + ink[top + 6] * b + ink[bottom + 2] * e + ink[bottom + 6] * d;
          // Slight dispersion at ink edges gives the curved surface a different finish from the flat type.
          const fringe = fringeByRing[ring];
          red += fringe * (nx * (ink[top + 4] - ink[top]) + ny * (ink[bottom] - ink[top]));
          blue -= fringe * (nx * (ink[top + 6] - ink[top + 2]) + ny * (ink[bottom + 2] - ink[top + 2]));
        }
        out[dest] = red * transmission + shine * 1.10;
        out[dest + 1] = green * transmission + shine;
        out[dest + 2] = blue * transmission + shine * .92;
      }
    }
    lensContext.putImageData(patch, 0, 0);
    lens.style.width = (2 * radius) + 'px';
    lens.style.transform = `translate(${offsetX}px, ${offsetY}px)`;
    lens.style.opacity = opacity;
  }

  function drawRelease(time) {
    const p = progress(time, releaseAt, 1700);
    const emerge = ease(progress(p, 0, .82));
    const settle = ramp(p, .71, .29);
    const scale = .085 + .974 * emerge - .059 * settle;
    const opacity = ramp(p, 0, .12);
    wordmark.style.transform = `scale(${scale})`;
    wordmark.style.opacity = opacity;
    if (p < 1 && prepareLens()) {
      const pass = ramp(p, .24, .76);
      const radius = markWidth * (.042 + .218 * ramp(p, 0, .36)) * (1 - pass ** 1.5);
      if (radius > 1) {
        const dx = -.082 * markWidth * Math.sin(Math.PI * p);
        const dy = .025 * markWidth * Math.sin(Math.PI * 2 * p);
        refract(radius, dx, dy, scale, 1 - pass * .72, opacity * (1 - ramp(p, .88, .12)));
        return;
      }
    }
    lens.style.opacity = 0;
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
  layout.observe(wordmark);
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
    if (!width || !height) return;
    const view = camera(Math.max(0, elapsed));
    if (elapsed < releaseAt) {
      drawTiles(clock, elapsed, view);
      if (elapsed >= -240) drawDisk(elapsed, view);
    } else {
      if (!field.hidden) {
        field.hidden = hole.hidden = true;
        night.style.opacity = 1;
      }
      drawRelease(elapsed);
    }
    if (elapsed >= revealAt) {
      const reveal = ramp(elapsed, revealAt, endAt - revealAt);
      hero.style.setProperty('--intro-reveal', reveal);
      scene.style.opacity = 1 - reveal;
    }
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
  document.fonts?.ready.then(() => { if (!done) measure(); });
  scene.querySelector('button').addEventListener('click', finish, { signal: listeners.signal });
  document.addEventListener('visibilitychange', syncPlayback, { signal: listeners.signal });
  reduced.addEventListener('change', () => { if (reduced.matches) finish(); }, { signal: listeners.signal });
  window.addEventListener('hashchange', finish, { signal: listeners.signal });
  draw();
  visibility.observe(stage);
})();
