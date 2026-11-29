"use strict";

(() => {
  if (!document.body.classList.contains("circuito")) return;
  const selectors = ".feature-hero,.savings,.story-intro,.teacher-loop,.ul-intro,.ul-rail,.ul-inspector,.feature-roadmap,.cyber-end,.foot-centered";
  const layers = new Map();
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const pointer = matchMedia("(hover: hover) and (pointer: fine)");
  const palette = ["#ffbd59", "#e8aa4b", "#ffd28a"];
  const size = 28;
  let active = null;
  let frame = 0;
  let pending = null;

  for (const host of document.querySelectorAll(selectors)) {
    if (host.closest('.best-orbit-experience')) continue;
    if (getComputedStyle(host).position === "static") host.classList.add("best-grid-static");
    host.classList.add("best-grid-host");
    const layer = document.createElement("div");
    layer.className = "best-grid-layer";
    layer.setAttribute("aria-hidden", "true");
    host.prepend(layer);
    layers.set(host, {layer, squares: [], next: 0});
  }

  function fadeActive() {
    if (!active) return;
    const square = active.square;
    square.animate([{opacity: .12}, {opacity: 0}], {duration: 550, easing: "ease-out"});
    square.style.opacity = "0";
    active = null;
  }

  function clear() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    pending = null;
    active = null;
    for (const state of layers.values()) for (const square of state.squares) {
      square.getAnimations().forEach(animation => animation.cancel());
      square.style.opacity = "0";
    }
  }

  function paint() {
    frame = 0;
    const point = pending;
    pending = null;
    if (!point) return;
    const host = point.target.closest(selectors);
    const state = layers.get(host);
    if (!state || point.target.closest("img,video,iframe,canvas,dialog")) { fadeActive(); return; }
    const rect = state.layer.getBoundingClientRect();
    const x = Math.floor((point.x - rect.left) / size);
    const y = Math.floor((point.y - rect.top) / size);
    if (x < 0 || y < 0 || point.x >= rect.right || point.y >= rect.bottom) { fadeActive(); return; }
    if (active?.host === host && active.x === x && active.y === y) return;
    fadeActive();
    // A small reusable pool keeps fast mouse movements bounded; no per-cell DOM.
    let square = state.squares[state.next];
    if (!square) {
      square = document.createElement("span");
      square.className = "best-grid-square";
      state.layer.append(square);
      state.squares[state.next] = square;
    }
    state.next = (state.next + 1) % 8;
    square.getAnimations().forEach(animation => animation.cancel());
    square.style.transform = `translate(${x * size}px,${y * size}px)`;
    square.style.setProperty("--square-color", palette[(x + y) % palette.length]);
    square.style.opacity = ".12";
    active = {host, square, x, y};
  }

  document.addEventListener("pointermove", event => {
    if (motion.matches || !pointer.matches || event.pointerType === "touch") return;
    pending = {x: event.clientX, y: event.clientY, target: event.target};
    if (!frame) frame = requestAnimationFrame(paint);
  }, {passive: true});
  document.documentElement.addEventListener("pointerleave", clear);
  window.addEventListener("blur", clear);
  window.addEventListener("scroll", clear, {passive: true});
  document.addEventListener("visibilitychange", clear);
  motion.addEventListener("change", clear);
  pointer.addEventListener("change", clear);
})();
