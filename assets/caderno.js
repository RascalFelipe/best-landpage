"use strict";

const chapterData = [
  {file:"agenda", name:"Agenda da escola", alt:"Calendário da escola com turmas e horários"},
  {file:"mapa", name:"Organização das atividades na trilha", alt:"Mapa de autoria de uma trilha do BEST, com nós conectados em sequência"},
  {file:"revisao-do-baralho", name:"Revisão de flashcards", alt:"Professor revisando o baralho sobre negociação de prazos"},
  {file:"atividade", name:"Atividade-modelo para a formação", alt:"Exercício sobre negociação de prazos usado como exemplo de formação docente"}
];
const chapters = Array.from(document.querySelectorAll(".chapter"));
const chapterImage = document.getElementById("chapter-image");
const chapterLetter = document.getElementById("chapter-letter");
const chapterCaption = document.getElementById("chapter-caption");
const desktopChapter = window.matchMedia("(min-width: 751px)");
const chapterFigure = document.querySelector(".sticky-capture");
const caseGrid = document.querySelector(".case-grid");
let activeChapter = 0;
let scrollFrame = 0;
let lastSelectionY = null;
function placeCapture() {
  if (desktopChapter.matches) {
    if (chapterFigure.parentElement !== caseGrid) caseGrid.prepend(chapterFigure);
  } else {
    chapters[activeChapter].after(chapterFigure);
  }
}

function switchChapter(index, userSelected = false) {
  if (userSelected) lastSelectionY = window.scrollY;
  if (index === activeChapter) return;
  activeChapter = index;
  placeCapture();
  chapters.forEach((button, i) => {
    button.classList.toggle("is-active", i === index);
    button.setAttribute("aria-pressed", String(i === index));
  });
  const data = chapterData[index];
  window.showCapture(chapterImage, data.file, data.alt);
  chapterLetter.textContent = chapters[index].querySelector(".initial").textContent;
  chapterCaption.textContent = data.name;
}
chapters.forEach((button, index) => {
  button.addEventListener("pointerenter", event => {
    if (event.pointerType === "mouse") switchChapter(index, true);
  });
  button.addEventListener("focus", () => switchChapter(index, true));
  button.addEventListener("click", () => switchChapter(index, true));
});
function chapterAtReadingLine() {
  scrollFrame = 0;
  if (!desktopChapter.matches) return;
  if (lastSelectionY !== null && Math.abs(window.scrollY - lastSelectionY) < 28) return;
  lastSelectionY = null;
  const target = Math.min(window.innerHeight * .53, 470);
  const index = chapters.findIndex(button => {
    const bounds = button.getBoundingClientRect();
    return bounds.top <= target && bounds.bottom >= target;
  });
  if (index >= 0) switchChapter(index);
}
window.addEventListener("scroll", () => {
  if (!scrollFrame) scrollFrame = requestAnimationFrame(chapterAtReadingLine);
}, {passive:true});
desktopChapter.addEventListener("change", placeCapture);
placeCapture();

const reducedChapterMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const initials = chapters.map(row => row.querySelector(".initial"));
if (window.gsap && !reducedChapterMotion.matches && "IntersectionObserver" in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const mark = entry.target;
      gsap.fromTo(mark, {y:8, opacity:.35}, {y:0, opacity:1, duration:.42, ease:"power2.out"});
      const word = mark.parentElement.querySelector("strong");
      gsap.fromTo(word, {clipPath:"inset(0 100% 0 0)"}, {clipPath:"inset(0 0% 0 0)", duration:.64, delay:.08, ease:"power1.out"});
      observer.unobserve(mark);
    }
  }, {threshold:.45});
  initials.forEach(el => observer.observe(el));
}
