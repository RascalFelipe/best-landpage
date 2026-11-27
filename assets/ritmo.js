"use strict";

const splitter = document.getElementById("split-range");
const stage = document.getElementById("split-stage");
function splitAt(percent) {
  stage.style.setProperty("--split", percent + "%");
  splitter.setAttribute("aria-valuetext", percent + "% da visão do professor");
  stage.querySelector(".teacher-label").style.opacity = percent < 12 ? "0" : "1";
  stage.querySelector(".student-label").style.opacity = percent > 88 ? "0" : "1";
}
splitter.addEventListener("input", () => splitAt(Number(splitter.value)));
splitAt(Number(splitter.value));
