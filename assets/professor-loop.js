(() => {
  "use strict";
  const section = document.querySelector(".teacher-loop");
  if (!section) return;
  const diagram = section.querySelector(".loop-diagram");
  const rings = [...diagram.querySelectorAll("[data-ring]")];
  const keys = [...section.querySelectorAll("[data-ring-key]")];
  const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
  let visible = !("IntersectionObserver" in window);
  let selected = null;
  let preview = null;

  function showRing() {
    const highlighted = preview || selected;
    for (const ring of rings) {
      ring.toggleAttribute("data-muted", Boolean(highlighted && ring.dataset.ring !== highlighted));
      ring.toggleAttribute("data-highlight", ring.dataset.ring === highlighted);
    }
  }
  for (const button of keys) {
    const key = button.dataset.ringKey;
    button.disabled = false;
    button.addEventListener("pointerenter", event => {
      if (event.pointerType === "touch") return;
      preview = key;
      showRing();
    });
    button.addEventListener("pointerleave", () => {
      preview = null;
      showRing();
    });
    button.addEventListener("click", () => {
      selected = selected === key ? null : key;
      preview = null;
      for (const other of keys) other.setAttribute("aria-pressed", String(other.dataset.ringKey === selected));
      showRing();
    });
  }

  function syncMotion() {
    const playing = visible && !document.hidden && !preference.matches;
    diagram.style.setProperty("--orbit-state", playing ? "running" : "paused");
  }
  preference.addEventListener("change", syncMotion);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncMotion();
    }).observe(diagram);
  }
  document.addEventListener("visibilitychange", syncMotion);
  syncMotion();
})();
