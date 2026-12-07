"use strict";

const mastMenu = document.querySelector(".mast-menu");
if (mastMenu) {
  document.addEventListener("click", event => {
    if (!mastMenu.contains(event.target) || event.target.closest("a")) mastMenu.open = false;
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && mastMenu.open) {
      mastMenu.open = false;
      mastMenu.querySelector("summary").focus();
    }
  });
  mastMenu.addEventListener("focusout", event => {
    if (event.relatedTarget && !mastMenu.contains(event.relatedTarget)) mastMenu.open = false;
  });
  window.matchMedia("(max-width: 768px)").addEventListener("change", () => { mastMenu.open = false; });
}

const booking = document.getElementById("booking");
const film = document.getElementById("film");
const video = document.getElementById("prep-film");
const lightbox = document.getElementById("lightbox");
function openDialog(dialog) {
  dialog.showModal();
  dialog.querySelector("[data-close]").focus({preventScroll:true});
}
document.addEventListener("click", event => {
  const action = event.target.closest("[data-book],[data-film],[data-close],[data-zoom]");
  if (!action) return;
  if (action.hasAttribute("data-close")) {
    action.closest("dialog").close();
  } else if (action.hasAttribute("data-book")) {
    if (action.dataset.book) {
      const topic = [...booking.querySelectorAll("input[name=interest]")].find(input => input.value === action.dataset.book);
      if (topic) { topic.checked = true; setInterest(); }
    }
    openDialog(booking);
  } else if (action.hasAttribute("data-film")) {
    openDialog(film);
    video.currentTime = 0;
    video.play().catch(() => {});
  } else {
    const source = document.querySelector(action.dataset.zoom);
    const enlarged = document.getElementById("light-img");
    enlarged.src = source.dataset.fullSrc || source.currentSrc || source.src;
    enlarged.alt = source.alt;
    document.getElementById("light-title").textContent = source.alt;
    openDialog(lightbox);
  }
});
film.addEventListener("close", () => video.pause());
document.querySelectorAll("dialog").forEach(dialog => {
  dialog.addEventListener("click", event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
});
const contactLink = document.getElementById("contact-link");
const trainingInterests = {
  "formação de professores": {
    purpose: "Formação da BEST",
    title: "Vamos falar sobre a sua equipe?",
    detail: "Converse com Felipe sobre o que os novos professores da sua escola precisam praticar.",
    message: "Olá, Felipe! Quero conversar sobre a formação da BEST para novos professores."
  },
  "treinamentos corporativos": {
    purpose: "Treinamentos corporativos",
    title: "Como você quer treinar sua equipe?",
    detail: "Conte ao Felipe o que sua equipe precisa aprender para planejar uma trilha de onboarding ou treinamento.",
    message: "Olá, Felipe! Quero treinar minha equipe com o sistema BEST. Podemos conversar sobre uma trilha de onboarding ou treinamento para a minha empresa?"
  }
};
function setInterest() {
  const interest = booking.querySelector("input:checked").value;
  const plan = ["Plano Professor Solo", "Plano Escola"].includes(interest) ? interest : null;
  const copy = plan ? {
    purpose: plan,
    title: `Converse sobre o ${plan}`,
    detail: "Consulte o valor e combine a ativação do seu espaço com a BEST.",
    message: `Olá, Felipe! Quero saber o valor e como ativar o ${plan} do BEST.`
  } : trainingInterests[interest] || {
    purpose: "Demonstração do BEST",
    title: "O que você quer ver?",
    detail: "Escolha o assunto para combinar um horário com Felipe pelo WhatsApp.",
    message: "Olá, Felipe! Quero agendar uma demonstração do BEST Sistema. Meu foco é " + interest + "."
  };
  booking.querySelector("[data-contact-purpose]").textContent = copy.purpose;
  document.getElementById("booking-title").textContent = copy.title;
  booking.querySelector("[data-contact-detail]").textContent = copy.detail;
  contactLink.href = "https://wa.me/5511999324853?text=" + encodeURIComponent(copy.message);
}
booking.addEventListener("change", setInterest);
setInterest();
const planUrl = new URL(window.location.href);
const requestedPlan = planUrl.searchParams.get("plano");
if (requestedPlan === "pro" || requestedPlan === "school") {
  const planLink = document.querySelector(`.plan-action[data-plan="${requestedPlan}"]`);
  if (planLink) {
    planUrl.searchParams.delete("plano");
    history.replaceState(history.state, "", planUrl);
    window.location.assign(planLink.href);
  }
}
window.bestMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
window.showCapture = function (img, file, alt) {
  img.src = "/assets/media/" + file + ".webp";
  img.alt = alt;
  if (window.gsap && !window.bestMotion.matches) {
    gsap.fromTo(img, {opacity:.55}, {opacity:1, duration:.25, overwrite:true, ease:"power1.out"});
  }
};


const planJumps = document.querySelector('.plan-jumps');
const backToTop = document.querySelector('.back-to-top');
if (planJumps || backToTop) {
  const plans = Array.from(planJumps?.querySelectorAll('a') || [], link => ({
    link,
    card: document.getElementById(link.hash.slice(1))
  }));
  const actions = Array.from(document.querySelectorAll('.plan-card .plan-action'));
  let currentPlan;
  function updatePlanSelector() {
    if (!plans.length || !planJumps.getClientRects().length) return;
    const readingLine = Math.max(planJumps.offsetHeight + 48, window.innerHeight / 3);
    let visiblePlan = plans[0];
    for (const plan of plans) {
      if (plan.card.getBoundingClientRect().top > readingLine) break;
      visiblePlan = plan;
    }
    if (currentPlan === visiblePlan) return;
    currentPlan?.link.removeAttribute('aria-current');
    visiblePlan.link.setAttribute('aria-current', 'location');
    currentPlan = visiblePlan;
  }
  function updateBackToTop() {
    if (!backToTop) return;
    backToTop.hidden = window.scrollY < Math.max(400, window.innerHeight * .6);
    if (backToTop.hidden) return;
    const button = backToTop.getBoundingClientRect();
    const overlaps = actions.some(action => {
      const rect = action.getBoundingClientRect();
      return rect.left < button.right && rect.right > button.left &&
        rect.top < button.bottom && rect.bottom > button.top;
    });
    backToTop.classList.toggle('overlaps-plan-action', overlaps);
  }
  let frame = 0;
  function updateNavigation() {
    frame = 0;
    updatePlanSelector();
    updateBackToTop();
  }
  function scheduleUpdate() {
    if (!frame) frame = requestAnimationFrame(updateNavigation);
  }
  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate);
  window.addEventListener('pageshow', scheduleUpdate);
  updateNavigation();
}
if (backToTop) {
  backToTop.addEventListener('click', () => {
    document.querySelector('.mast .brand')?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: window.bestMotion.matches ? 'instant' : 'smooth' });
  });
}
