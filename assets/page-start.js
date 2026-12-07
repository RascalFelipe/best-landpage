"use strict";

(() => {
  const navigation = performance.getEntriesByType("navigation")[0];
  if (navigation?.type !== "reload") return;
  const fragment = location.hash;
  if (fragment && !/^#(?:planos|plano-(?:free|pro|school))$/.test(fragment)) return;

  // Run in the head before the browser restores a section or scroll position.
  const previousRestoration = history.scrollRestoration;
  history.scrollRestoration = "manual";
  function restoreDestination() {
    if (location.hash !== fragment) return;
    if (fragment) {
      document.getElementById(fragment.slice(1))?.scrollIntoView({ block: "start", behavior: "instant" });
    } else {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }
  }
  restoreDestination();
  window.addEventListener("pageshow", () => {
    restoreDestination();
    requestAnimationFrame(restoreDestination);
  }, { once: true });
  window.addEventListener("pagehide", () => {
    history.scrollRestoration = previousRestoration;
  }, { once: true });
})();
