"use strict";

(() => {
  const navigation = performance.getEntriesByType("navigation")[0];
  if (navigation?.type !== "reload") return;

  // Run in the head before the browser restores a section or scroll position.
  const previousRestoration = history.scrollRestoration;
  history.scrollRestoration = "manual";
  if (location.hash) {
    history.replaceState(history.state, "", location.pathname + location.search);
  }
  window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  window.addEventListener("pageshow", () => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    });
  }, { once: true });
  window.addEventListener("pagehide", () => {
    history.scrollRestoration = previousRestoration;
  }, { once: true });
})();
