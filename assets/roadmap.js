"use strict";

(() => {
  const viewport = document.getElementById("roadmap-scroll");
  if (!viewport) return;
  const milestone = viewport.querySelector("li");
  let drag = null;

  function updateTabStop() {
    const overflow = viewport.scrollWidth > viewport.clientWidth + 1;
    viewport.tabIndex = overflow ? 0 : -1;
    viewport.toggleAttribute("data-draggable", overflow);
  }

  function scrollToMilestone(position) {
    viewport.scrollTo({
      left: position,
      behavior: window.bestMotion.matches ? "instant" : "smooth"
    });
  }

  function step(direction) {
    scrollToMilestone(viewport.scrollLeft + direction * milestone.getBoundingClientRect().width);
  }

  function finishDrag(event) {
    if (!drag || (event?.pointerId !== undefined && event.pointerId !== drag.pointerId)) return;
    const pointerId = drag.pointerId;
    drag = null;
    viewport.removeAttribute("data-dragging");
    if (viewport.hasPointerCapture(pointerId)) viewport.releasePointerCapture(pointerId);
  }

  viewport.addEventListener("pointerdown", event => {
    // Touch keeps native swipe scrolling and vertical page navigation.
    if (event.pointerType === "touch" || !event.isPrimary || event.button !== 0 ||
        !viewport.hasAttribute("data-draggable") ||
        event.target.closest("a,button,input,select,textarea")) return;
    drag = {pointerId: event.pointerId, x: event.clientX, scrollLeft: viewport.scrollLeft};
    viewport.focus({preventScroll: true});
    viewport.setPointerCapture(event.pointerId);
  });
  viewport.addEventListener("pointermove", event => {
    if (!drag || event.pointerId !== drag.pointerId) return;
    const distance = event.clientX - drag.x;
    if (!viewport.hasAttribute("data-dragging") && Math.abs(distance) < 5) return;
    viewport.setAttribute("data-dragging", "");
    event.preventDefault();
    viewport.scrollLeft = drag.scrollLeft - distance;
  });
  viewport.addEventListener("pointerup", finishDrag);
  viewport.addEventListener("pointercancel", finishDrag);
  viewport.addEventListener("lostpointercapture", finishDrag);
  window.addEventListener("blur", () => finishDrag());
  viewport.addEventListener("dragstart", event => event.preventDefault());

  viewport.addEventListener("keydown", event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    switch (event.key) {
      case "ArrowLeft": step(-1); break;
      case "ArrowRight": step(1); break;
      case "Home": scrollToMilestone(0); break;
      case "End": scrollToMilestone(viewport.scrollWidth); break;
      default: return;
    }
    event.preventDefault();
  });
  if ("ResizeObserver" in window) new ResizeObserver(updateTabStop).observe(viewport);
  else window.addEventListener("resize", updateTabStop);
  updateTabStop();
})();
