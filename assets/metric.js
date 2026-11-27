"use strict";

for (const panel of document.querySelectorAll("[data-auto-metric]")) {
  const before = Number(panel.dataset.before);
  const after = Number(panel.dataset.after);
  const result = Math.round((before - after) / before * 100);
  const text = panel.querySelector("[data-count]");
  const bars = panel.querySelectorAll(".metric-bar i");
  const counter = {value: result};
  function showResult() {
    if (!window.gsap || window.bestMotion.matches) {
      text.textContent = String(result);
      return;
    }
    gsap.fromTo(counter, {value: 0}, {
      value: result, duration: 1.15, ease: "power2.out",
      onUpdate() { text.textContent = String(Math.round(counter.value)); }
    });
    gsap.fromTo(bars, {scaleX: 0}, {scaleX: 1, duration: .95, stagger: .11, ease: "power2.out"});
  }
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        observer.disconnect();
        showResult();
      }
    }, {threshold: .24});
    observer.observe(panel);
  } else {
    showResult();
  }
}
