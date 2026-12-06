"use strict";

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
  const plan = ["Plano Pro", "Plano School"].includes(interest) ? interest : null;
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
  const name = requestedPlan === "pro" ? "Plano Pro" : "Plano School";
  const trigger = document.querySelector(`[data-book="${name}"]`);
  if (trigger) {
    planUrl.searchParams.delete("plano");
    history.replaceState(history.state, "", planUrl);
    trigger.click();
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


const backToTop = document.querySelector('.back-to-top');
if (backToTop) {
  let visibilityFrame = 0;
  const updateBackToTop = () => {
    visibilityFrame = 0;
    backToTop.hidden = window.scrollY < Math.max(400, window.innerHeight * .6);
  };
  const scheduleVisibility = () => {
    if (!visibilityFrame) visibilityFrame = requestAnimationFrame(updateBackToTop);
  };
  window.addEventListener('scroll', scheduleVisibility, { passive: true });
  window.addEventListener('resize', scheduleVisibility);
  window.addEventListener('pageshow', updateBackToTop);
  backToTop.addEventListener('click', () => {
    document.querySelector('.mast .brand')?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: window.bestMotion.matches ? 'instant' : 'smooth' });
  });
  updateBackToTop();
}
