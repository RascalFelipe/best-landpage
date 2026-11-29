// The orbit, its drawn ring and the inward flight use the same projected plane.
export const ORBIT_PLANE = { tilt: 22 * Math.PI / 180, flatten: .52 };
export function projectOrbit(radius, angle) {
  const x = Math.cos(angle) * radius, y = Math.sin(angle) * radius * ORBIT_PLANE.flatten;
  const c = Math.cos(ORBIT_PLANE.tilt), s = Math.sin(ORBIT_PLANE.tilt);
  return { x: x * c - y * s, y: x * s + y * c };
}
export function captureOrbit(x, y) {
  const c = Math.cos(ORBIT_PLANE.tilt), s = Math.sin(ORBIT_PLANE.tilt);
  const u = x * c + y * s, v = (-x * s + y * c) / ORBIT_PLANE.flatten;
  return { radius: Math.hypot(u, v), angle: Math.atan2(v, u) };
}

export function createLoopOrbits() {
  const section = document.querySelector('.teacher-loop');
  const diagram = section.querySelector('.loop-diagram');
  const rings = [...diagram.querySelectorAll('[data-ring]')];
  const keys = [...section.querySelectorAll('[data-ring-key]')];
  const launch = diagram.querySelector('.best-launch');
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const radii = [.22, .295, .37, .445, .52];
  const nodes = rings.flatMap((ring, index) => {
    const radius = radii[index];
    ring.style.setProperty('--projected-radius', radius * 100 + 'cqi');
    ring.style.setProperty('--projected-height', radius * 200 * ORBIT_PLANE.flatten + 'cqi');
    return [...ring.querySelectorAll('.loop-node')].map((el, i) => ({
      el, radius, period: 48 + index * 12,
      angle: parseFloat(el.style.getPropertyValue('--angle')) * Math.PI / 180 - Math.PI / 2,
      tilt: (i % 3 - 1) * 5
    }));
  });
  const invitation = { angle: -1.2, radius: .37, period: 32 };
  const single = diagram.querySelector('.single-orbit');
  single.style.setProperty('--projected-radius', '37cqi');
  single.style.setProperty('--projected-height', 74 * ORBIT_PLANE.flatten + 'cqi');
  let width = diagram.clientWidth, phase = 'idle', visible = true;
  let frame = 0, last = 0, selected = null, preview = null;

  function showRing() {
    const highlighted = preview || selected;
    for (const ring of rings) {
      ring.toggleAttribute('data-muted', Boolean(highlighted && ring.dataset.ring !== highlighted));
      ring.toggleAttribute('data-highlight', ring.dataset.ring === highlighted);
    }
  }
  for (const button of keys) {
    const key = button.dataset.ringKey;
    button.disabled = false;
    button.addEventListener('pointerenter', event => {
      if (event.pointerType === 'touch') return;
      preview = key; showRing();
    });
    button.addEventListener('pointerleave', () => { preview = null; showRing(); });
    button.addEventListener('click', () => {
      selected = selected === key ? null : key; preview = null;
      for (const other of keys) other.setAttribute('aria-pressed', String(other.dataset.ringKey === selected));
      showRing();
    });
  }
  function paintNode(node) {
    const p = projectOrbit(width * node.radius, node.angle);
    const depth = (Math.sin(node.angle) + 1) / 2;
    const scale = .8 + depth * .28;
    node.el.style.transform = `translate(${p.x}px,${p.y}px) translate(-50%,-50%) scale(${scale})`;
    node.el.style.zIndex = depth > .5 ? '12' : '3';
    node.el.style.opacity = .8 + depth * .2;
    node.el.style.setProperty('--icon-tilt', node.tilt + Math.sin(node.angle) * 7 + 'deg');
  }
  function paintInvitation() {
    const p = projectOrbit(width * invitation.radius, invitation.angle);
    launch.style.transform = `translate(${p.x}px,${p.y}px) translate(-50%,-50%)`;
  }
  function paint() {
    if (phase === 'idle') nodes.forEach(paintNode);
    paintInvitation();
  }
  function tick(now) {
    const delta = last ? Math.min((now - last) / 1000, .05) : 0;
    last = now;
    if (phase === 'idle') {
      for (const node of nodes) { node.angle += delta * Math.PI * 2 / node.period; paintNode(node); }
    } else if (phase === 'awaiting') {
      invitation.angle += delta * Math.PI * 2 / invitation.period; paintInvitation();
    }
    frame = requestAnimationFrame(tick);
  }
  function syncMotion() {
    cancelAnimationFrame(frame); frame = 0; last = 0;
    const playing = visible && !document.hidden && !preference.matches && ['idle', 'awaiting'].includes(phase);
    diagram.dataset.orbitMotion = playing ? 'running' : 'paused';
    if (playing) frame = requestAnimationFrame(tick);
  }
  new ResizeObserver(() => { width = diagram.clientWidth; paint(); }).observe(diagram);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; syncMotion(); }).observe(diagram);
  preference.addEventListener('change', syncMotion);
  document.addEventListener('visibilitychange', syncMotion);
  window.addEventListener('pagehide', () => { cancelAnimationFrame(frame); frame = 0; });
  paint(); syncMotion();
  return {
    setPhase(next) {
      phase = next;
      if (next === 'idle') { selected = preview = null; showRing(); keys.forEach(key => key.setAttribute('aria-pressed', 'false')); }
      if (next === 'swirl') { invitation.angle = -1.2; paintInvitation(); }
      syncMotion();
    }
  };
}
