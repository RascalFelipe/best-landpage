// Reuse the GSAP instance already loaded by the BEST landing page.
var gsap = window.gsap;

// BEST modules/badges/award-celebration-geometry
var rad = (d) => d * Math.PI / 180;
var tiltX = rad(-34);
var tiltY = rad(29);
var roll = rad(-19);
var cosX = Math.cos(tiltX);
var sinX = Math.sin(tiltX);
var cosY = Math.cos(tiltY);
var sinY = Math.sin(tiltY);
var cosRoll = Math.cos(roll);
var sinRoll = Math.sin(roll);
function project(radius, angle, lift = 0) {
  const a = rad(angle), x = radius * Math.cos(a), y = radius * Math.sin(a);
  const y1 = y * cosX, z1 = y * sinX;
  const x2 = x * cosY + z1 * sinY;
  const z2 = -x * sinY + z1 * cosY - 95 + lift;
  const depth = 560 / (560 - z2);
  return {
    x: (x2 * cosRoll - y1 * sinRoll) * depth - 8,
    y: (x2 * sinRoll + y1 * cosRoll) * depth - 10,
    depth
  };
}

// BEST modules/badges/award-celebration-motion
function createAwardMotion(root, id, initiallyPaused = false, presentation = "reveal") {
  const q = (selector) => {
    const element = root.querySelector(selector);
    if (!element) throw new Error(`Missing celebration layer: ${selector}`);
    return element;
  };
  const qa = (selector) => Array.from(root.querySelectorAll(selector));
  const generated = [];
  let ctx = null;
  let master = null;
  let observer = null;
  let disposed = false, paused = initiallyPaused, onScreen = true;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const ns = "http://www.w3.org/2000/svg";
  function svg(tag, attrs, parent) {
    const el = document.createElementNS(ns, tag);
    Object.entries(attrs).forEach(([key, value]) => el.setAttribute(key, String(value)));
    parent.appendChild(el);
    generated.push(el);
    return el;
  }
  const light = { turn: 0, travel: 0 };
  const xy = (p) => `${p.x.toFixed(2)} ${p.y.toFixed(2)}`;
  const shafts = [];
  const lines = [];
  const bursts = [];
  const dust = [];
  const stars = [];
  function addShaft(angle, width, length, soft, index) {
    const gradientId = `${id}-depth-beam-${soft ? "soft" : "sharp"}-${index}`;
    const gradient = svg("linearGradient", { id: gradientId, gradientUnits: "userSpaceOnUse", x1: -8, y1: -10 }, q(".br-fx defs"));
    const stops = soft ? [[0, "#fff8cf", 1], [0.2, "#fff8cf", 1], [0.3, "#ffdc38", 1], [0.42, "#ffcf00", 1], [0.54, "#ffcf00", 1], [0.64, "#ffb13e", 1]] : [[0, "#fffff2", 1], [0.2, "#fffff2", 1], [0.3, "#ffe75a", 1], [0.42, "#ffdc12", 1], [0.54, "#ffdc12", 1], [0.64, "#ffb53f", 1]];
    const fadeColor = soft ? "#ffb13e" : "#ffb53f";
    [[0.7, 0.9], [0.77, 0.65], [0.84, 0.35], [0.91, 0.12], [0.97, 0.02], [1, 0]].forEach(([offset, opacity]) => stops.push([offset, fadeColor, opacity]));
    stops.forEach(([offset, color, opacity]) => {
      svg("stop", { offset, "stop-color": color, "stop-opacity": opacity }, gradient);
    });
    shafts.push({ el: svg("path", { fill: `url(#${gradientId})` }, q(soft ? ".br-soft-rays" : ".br-wide-rays")), gradient, angle, width, length, soft });
  }
  function createLayers() {
    const angles = [-13, 19, 57, 81, 124, 163, 194, 226, 259, 292, 323, 344];
    angles.forEach((angle, i) => {
      addShaft(angle, [1.4, 3.1, 0.8, 1.8, 4.2, 0.9][i % 6] * 0.78, [390, 315, 280, 365][i % 4], false, i);
      addShaft(angle + 9, [5.5, 3, 7][i % 3] * 0.8, 265 + i % 3 * 25, true, i);
    });
    for (let i = 0; i < 42; i++) lines.push({
      el: svg("path", { "stroke-dasharray": i % 3 === 0 ? "22 5 7 4" : "none" }, q(".br-line-rays")),
      angle: i * 360 / 42 + Math.sin(i * 3.7) * 3,
      start: 66 + i % 4 * 9,
      end: 180 + i * 37 % 116,
      weight: i % 6 === 0 ? 1.5 : 0.8
    });
    for (let i = 0; i < 24; i++) bursts.push({ el: svg("path", {}, q(".br-burst-lines")), angle: i * 15 + 7, length: 30 + i * 17 % 50 });
    for (let i = 0; i < 20; i++) dust.push({ el: svg("circle", {}, q(".br-dust")), angle: i * 137.5, radius: 128 + i * 29 % 115, size: i % 5 === 0 ? 1.8 : 1 });
    for (let i = 0; i < 10; i++) {
      const star = document.createElement("div");
      star.className = "br-glint";
      star.dataset.size = String(0.45 + i % 3 * 0.15);
      const core = document.createElement("div");
      core.className = "br-glint-core";
      star.appendChild(core);
      q(".br-glints").appendChild(star);
      generated.push(star);
      stars.push({ el: star, angle: i * 137.5 + 14, radius: 154 + i * 19 % 58, lift: (i % 3 - 1) * 60 });
    }
  }
  function drawLight() {
    shafts.forEach((ray) => {
      const a = ray.angle + light.turn * (ray.soft ? -0.5 : 1), half = ray.width;
      const p0 = project(30, a - half * 0.15), p1 = project(ray.length, a - half), p2 = project(ray.length, a + half), p3 = project(30, a + half * 0.15);
      ray.el.setAttribute("d", `M ${xy(p0)} L ${xy(p1)} L ${xy(p2)} L ${xy(p3)} Z`);
      ray.gradient.setAttribute("x2", String((p1.x + p2.x) / 2));
      ray.gradient.setAttribute("y2", String((p1.y + p2.y) / 2));
      ray.el.setAttribute("opacity", Math.min(1, (ray.soft ? 0.38 : 1.2) * p1.depth).toFixed(3));
      ray.el.dataset.depth = p1.depth.toFixed(3);
    });
    lines.forEach((line) => {
      const a = line.angle + light.turn * 0.75, p0 = project(line.start, a), p1 = project(line.end, a);
      line.el.setAttribute("d", `M ${xy(p0)} L ${xy(p1)}`);
      line.el.setAttribute("stroke-width", (line.weight * p1.depth).toFixed(2));
      line.el.setAttribute("opacity", Math.min(1, 0.94 * p1.depth).toFixed(3));
    });
    bursts.forEach((line, i) => {
      const a = line.angle + light.turn * 0.75, r = 70 + light.travel * 155, z = -90 + light.travel * 210;
      const tail = project(r, a, z), head = project(r + line.length * (0.6 + light.travel * 0.8), a, z);
      line.el.setAttribute("d", `M ${xy(tail)} L ${xy(head)}`);
      line.el.setAttribute("stroke-width", ((i % 4 === 0 ? 1.5 : 0.8) * head.depth).toFixed(2));
    });
    dust.forEach((dot) => {
      const p = project(dot.radius, dot.angle + light.turn * 0.5, 25);
      dot.el.setAttribute("cx", p.x.toFixed(2));
      dot.el.setAttribute("cy", p.y.toFixed(2));
      dot.el.setAttribute("r", (dot.size * p.depth).toFixed(2));
    });
    const ratio = 600 / 640;
    stars.forEach((star) => {
      const p = project(star.radius, star.angle + light.turn * 0.25, star.lift);
      star.el.style.marginLeft = p.x * ratio + "px";
      star.el.style.marginTop = p.y * ratio + "px";
    });
  }
  const e = { haze: q(".br-haze"), wide: q(".br-wide-rays"), soft: q(".br-soft-rays"), lines: q(".br-line-rays"), orb: q(".br-orb"), wave: q(".br-wave"), burst: q(".br-burst-lines"), dust: q(".br-dust"), badge: q(".br-badge-float"), body: q(".br-badge-body"), face: q(".br-face"), edge: qa(".br-reveal-edge"), shine: q(".br-shine"), flash: qa(".br-flash"), glints: q(".br-glints") };
  function updatePlayback() {
    if (disposed) return;
    const reason = paused ? "requested" : reduced.matches ? "reduced-motion" : document.hidden ? "document-hidden" : !onScreen ? "offscreen" : "none";
    const suspended = reason !== "none";
    master?.paused(suspended);
    root.dataset.playback = suspended ? "paused" : "playing";
    root.dataset.pauseReason = reason;
    root.dataset.suspended = String(suspended);
  }
  function build(ambientOnly = false) {
    ctx?.revert();
    ctx = null;
    master = null;
    root.dataset.phase = "static";
    if (reduced.matches) {
      updatePlayback();
      return;
    }
    const ambient = presentation === "ambient" || ambientOnly;
    root.dataset.phase = ambient ? "celebration" : "silhouette";
    light.turn = 0;
    light.travel = 0;
    drawLight();
    try {
      ctx = gsap.context(() => {
      }, root);
      ctx.add(() => {
        const g = gsap;
        const svgGroups = [e.wide, e.soft, e.lines, e.orb, e.wave, e.burst, ...e.flash, e.haze, e.dust];
        g.set(svgGroups, { svgOrigin: "0 0" });
        g.set(e.face, { clipPath: ambient ? "inset(0%)" : "inset(100% 0% 0% 0%)" });
        g.set(e.badge, { scale: 0.88, y: 9 });
        g.set(e.body, { rotation: 0 });
        g.set([e.wide, e.soft, e.lines, e.dust, e.glints], { opacity: 0 });
        g.set(e.wide, { scale: 0.5 });
        g.set(e.soft, { scale: 0.6 });
        g.set(e.haze, { scale: 0.55, opacity: 0.23 });
        g.set(e.orb, { scale: 0.88, opacity: 0.15 });
        g.set([e.wave, e.burst, ...e.flash], { scale: 0.5, opacity: 0 });
        if (e.edge.length) g.set(e.edge, { opacity: 0, y: 0 });
        g.set(e.shine, { x: 0, xPercent: -100, autoAlpha: 0 });
        master = g.timeline({ onUpdate: drawLight });
        if (!ambient) master.call(() => {
          root.dataset.phase = "silhouette";
        }, [], 0).to(e.haze, { scale: 0.8, opacity: 0.65, duration: 0.8, ease: "power2.in" }, 0).to(e.orb, { scale: 0.95, opacity: 0.55, duration: 0.8 }, 0).to(e.wide, { opacity: 0.4, scale: 0.7, duration: 0.8, ease: "power2.in" }, 0).to(e.badge, { y: 0, scale: 0.95, duration: 0.8, ease: "power2.inOut" }, 0).call(() => {
          root.dataset.phase = "reveal";
        }, [], 0.9).to(e.wide, { scale: 1.05, opacity: 1, duration: 0.45, ease: "power3.out" }, 0.9).to(e.soft, { scale: 1, opacity: 0.8, duration: 0.6, ease: "power3.out" }, 0.9).to(e.lines, { opacity: 0.88, duration: 0.24 }, 0.94).to(e.haze, { scale: 1.08, opacity: 1, duration: 0.35 }, 0.9).to(e.orb, { scale: 1.08, opacity: 0.7, duration: 0.35 }, 0.9).to(e.flash, { opacity: 0.9, scale: 0.9, duration: 0.12, ease: "power2.out" }, 0.91).to(e.flash, { opacity: 0, scale: 1.5, duration: 0.68, ease: "power3.out" }, 1.03).to(e.face, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.55, ease: "power2.inOut" }, 1.02).to(e.edge, { opacity: 0.9, duration: 0.08 }, 1.02).to(e.edge, { y: -184, duration: 0.55, ease: "power2.inOut" }, 1.02).to(e.edge, { opacity: 0, duration: 0.12 }, 1.5).to(e.badge, { scale: 1.12, y: -3, duration: 0.36, ease: "power3.out" }, 0.96).to(e.badge, { scale: 1, y: 0, duration: 0.5, ease: "back.out(1.2)" }, 1.32).to(e.wide, { scale: 1, duration: 0.7, ease: "sine.out" }, 1.35).to(e.haze, { scale: 1, opacity: 0.85, duration: 0.9 }, 1.3).to(e.orb, { scale: 1, opacity: 0.48, duration: 0.9 }, 1.3).to([e.dust, e.glints], { opacity: 1, duration: 0.5 }, 1.3).call(() => {
          root.dataset.phase = "celebration";
        }, [], 2.1);
        if (ambient) {
          g.set(e.badge, { scale: 1, y: 0 });
          g.set(e.wide, { scale: 1, opacity: 1 });
          g.set(e.soft, { scale: 1, opacity: 0.8 });
          g.set(e.lines, { opacity: 0.88 });
          g.set([e.dust, e.glints], { opacity: 1 });
          g.set(e.haze, { scale: 1, opacity: 0.85 });
          g.set(e.orb, { scale: 1, opacity: 0.48 });
        }
        master.to(light, { turn: 1440, duration: 360, repeat: -1, ease: "none" }, 0).to(e.badge, { y: -5, duration: 2.2, ease: "sine.inOut", yoyo: true, repeat: -1 }, 2.2).to(e.haze, { opacity: 0.6, scale: 1.06, duration: 1.9, ease: "sine.inOut", yoyo: true, repeat: -1 }, 2.2).to(e.orb, { opacity: 0.62, scale: 1.05, duration: 2.2, ease: "sine.inOut", yoyo: true, repeat: -1 }, 2.2);
        const wave = g.timeline({ repeat: -1, repeatDelay: 2.8 });
        wave.fromTo(e.wave, { scale: 0.65, opacity: 0 }, { scale: 0.85, opacity: 0.4, duration: 0.15 }).to(e.wave, { scale: 1.9, opacity: 0, duration: 1.25, ease: "power2.out" });
        master.add(wave, 0.93);
        const burst = g.timeline({ repeat: -1, repeatDelay: 2.8 });
        burst.fromTo(light, { travel: 0 }, { travel: 1, duration: 1.44, ease: "power1.in" }, 0).fromTo(e.burst, { scale: 1, opacity: 0 }, { scale: 1, opacity: 0.95, duration: 0.14 }, 0).to(e.burst, { opacity: 0, duration: 1.3, ease: "power2.in" }, 0.14);
        master.add(burst, 0.94);
        const sweep = g.timeline({ repeat: -1, repeatDelay: 5.4 });
        sweep.fromTo(e.shine, { x: 0, xPercent: -100 }, { x: 0, xPercent: 100, duration: 1.3, ease: "power2.inOut", immediateRender: false }, 0).fromTo(e.shine, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.12, immediateRender: false }, 0).to(e.shine, { autoAlpha: 0, duration: 0.12 }, 1.18);
        master.add(sweep, 1.4);
        qa(".br-glint").forEach((star, i) => {
          const size = Number(star.dataset.size);
          const twinkle = g.timeline({ repeat: -1, repeatDelay: 0.8 + i % 3 * 0.4 });
          twinkle.fromTo(star, { opacity: 0, scale: 0, rotation: -12 }, { opacity: 0.95, scale: size, rotation: 0, duration: 0.65 + i % 3 * 0.1, ease: "sine.out" }).to(star, { opacity: 0, scale: 0.1, rotation: 15, duration: 1.1, ease: "sine.in" });
          master.add(twinkle, 1.2 + i * 0.23);
        });
        qa(".br-dust circle").forEach((dot, i) => {
          master.fromTo(dot, { opacity: 0.08, y: 3 }, { opacity: 0.65, y: -9, duration: 1.8 + i % 4 * 0.3, repeat: -1, yoyo: true, ease: "sine.inOut" }, 1.4 + i * 0.11);
        });
      });
      const timeline = master;
      if (ambient || paused) {
        timeline?.seek(3, true);
        root.dataset.phase = "celebration";
      }
      drawLight();
      updatePlayback();
    } catch {
      ctx?.revert();
      ctx = null;
      master = null;
      root.dataset.phase = "static";
    }
  }
  function preferenceChanged() {
    build(true);
  }
  const dispose = () => {
    if (disposed) return;
    disposed = true;
    observer?.disconnect();
    document.removeEventListener("visibilitychange", updatePlayback);
    reduced.removeEventListener("change", preferenceChanged);
    ctx?.revert();
    ctx = null;
    master = null;
    generated.forEach((node) => node.remove());
    root.dataset.phase = "static";
    delete root.dataset.playback;
    delete root.dataset.suspended;
    delete root.dataset.pauseReason;
  };
  try {
    createLayers();
    drawLight();
    build();
    document.addEventListener("visibilitychange", updatePlayback);
    reduced.addEventListener("change", preferenceChanged);
    if ("IntersectionObserver" in window) {
      observer = new IntersectionObserver((entries) => {
        for (const entry of entries) if (entry.target === root) onScreen = entry.isIntersecting;
        updatePlayback();
      }, { threshold: 0.1 });
      observer.observe(root);
    }
  } catch {
    dispose();
  }
  return {
    setPaused(value) {
      paused = value;
      if (paused && master && master.time() < 2.1) {
        master.seek(3, true);
        root.dataset.phase = "celebration";
      }
      updatePlayback();
    },
    dispose
  };
}
export {
  createAwardMotion
};
