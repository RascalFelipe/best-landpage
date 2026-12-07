"use strict";

(() => {
  const proofLabels = {
    biblioteca: "Banco de atividades no Exercises Lab",
    atividade: "Edição da atividade sobre negociação de prazos",
    previa: "Prévia do exercício na visão do aluno",
    mapa: "Mapa de uma trilha no Track Forge",
    equipes: "Distribuição de turmas e professores",
    agenda: "Calendário de aulas da escola",
    conquista: "Apresentação de uma conquista ao aluno"
  };
  window.openBestProof = (file, label = proofLabels[file]) => {
    if (!label) return;
    const enlarged = document.getElementById("light-img");
    enlarged.src = "/assets/media/" + file + ".webp";
    enlarged.alt = label;
    document.getElementById("light-title").textContent = label;
    openDialog(document.getElementById("lightbox"));
  };
  document.addEventListener("click", event => {
    const button = event.target.closest("[data-proof]");
    if (button) window.openBestProof(button.dataset.proof,button.dataset.proofLabel);
  });

  for (const panel of document.querySelectorAll(".word-panel")) {
    const rotateWords = panel.hasAttribute("data-rotate-words");
    const cells = [...panel.querySelectorAll(".word-cell")];
    const suffixes = cells.map(cell => cell.querySelector("[data-suffix]"));
    const examples = cells.map(cell => JSON.parse(cell.dataset.examples));
    const toggle = panel.querySelector(".word-motion");
    const boards = [];
    if (rotateWords) {
      panel.classList.add("word-flap-panel");
      const columns = Math.max(...examples.flat().map(([word]) => [...word].length));
      panel.style.setProperty("--flap-columns", columns);
      cells.forEach((cell, row) => {
        const name = cell.querySelector(".word-name");
        name.replaceChildren();
        const tiles = Array.from({length: columns}, (_, column) => {
          const tile = document.createElement("span");
          tile.className = "flap-tile";
          tile.dataset.character = " ";
          for (const half of ["top", "bottom"]) {
            const face = document.createElement("span");
            face.className = "flap-half flap-" + half;
            const glyph = document.createElement("span");
            glyph.textContent = tile.dataset.character;
            face.append(glyph);
            tile.append(face);
          }
          name.append(tile);
          return {tile, target: null, step: 0, start: 0, steps: 0};
        });
        boards.push(tiles);
      });
    }

    const flapCharacters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!?&+";

    function paintTile(tile, character, immediate, accent = "") {
      const top = tile.querySelector(".flap-top");
      const bottom = tile.querySelector(".flap-bottom");
      const previousCharacter = tile.dataset.character;
      const previousAccent = tile.style.getPropertyValue("--flap-accent");
      tile.getAnimations({subtree: true}).forEach(animation => animation.cancel());
      tile.querySelectorAll(".flap-moving").forEach(face => face.remove());
      tile.style.setProperty("--flap-accent", accent);
      top.style.color = bottom.style.color = accent ? "#1b191a" : "";
      tile.dataset.character = character;
      top.firstChild.textContent = character;
      bottom.firstChild.textContent = character;
      if (immediate) return;

      const outgoing = top.cloneNode(true);
      outgoing.firstChild.textContent = previousCharacter;
      outgoing.style.setProperty("--flap-accent", previousAccent);
      outgoing.style.color = previousAccent ? "#1b191a" : "";
      const incoming = bottom.cloneNode(true);
      outgoing.classList.add("flap-moving");
      incoming.classList.add("flap-moving");
      tile.append(outgoing, incoming);
      const upper = outgoing.animate(
        [{transform: "rotateX(0deg)"}, {transform: "rotateX(-100deg)"}],
        {duration: 350, easing: "cubic-bezier(.55,.055,.675,.19)", fill: "both"}
      );
      const lower = incoming.animate(
        [{transform: "rotateX(90deg)"}, {transform: "rotateX(0deg)"}],
        {duration: 297.5, delay: 175, easing: "cubic-bezier(.33,1.55,.64,1)", fill: "both"}
      );
      upper.onfinish = () => outgoing.remove();
      lower.onfinish = () => incoming.remove();
    }

    function flipWord(row, word, immediate) {
      const characters = [...word.toLocaleUpperCase("pt-BR")];
      boards[row].forEach((state, column) => {
        const next = characters[column] || " ";
        if (state.target !== next) {
          state.target = next;
          state.start = clock + column * 30;
          state.step = 0;
          state.steps = next === " " ? 8 + Math.floor(Math.random() * 8) : 25 + Math.floor(Math.random() * 15);
          if (state.tile.dataset.character === next) state.step = state.steps;
        }
        if (immediate) {
          state.step = state.steps;
          paintTile(state.tile, next, true);
          return;
        }
        if (state.step >= state.steps || clock < state.start) return;
        const step = Math.min(state.steps, 1 + Math.floor((clock - state.start) / 55));
        if (step <= state.step) return;
        state.step = step;
        const settled = step === state.steps;
        const character = settled ? next : flapCharacters[Math.floor(Math.random() * flapCharacters.length)];
        const accent = !settled && Math.random() < .2
          ? "#ffbd59" : "";
        paintTile(state.tile, character, false, accent);
      });
    }

    function settleBoard() {
      boards.flat().forEach(state => {
        state.step = state.steps;
        paintTile(state.tile, state.target ?? state.tile.dataset.character, true);
      });
    }
    const cycle = 5600;
    let visible = false, paused = false, clock = 0, previous = 0, frame = 0, lastPaint = 0;
    const grid = panel.querySelector(".word-grid");
    let hovering = false;
    const reading = () => hovering || grid.contains(document.activeElement);

    function draw(complete = false) {
      cells.forEach((cell, row) => {
        const local = Math.max(0, clock - row * (rotateWords ? 20 : 135));
        const time = local % cycle;
        const phase = Math.floor(local / cycle) + (rotateWords || time < 2750 ? 0 : 1);
        const [word,file,alt = proofLabels[file]] = examples[row][phase % examples[row].length];
        let count = word.length;
        if (time >= 2100 && time < 2750) count = Math.ceil(word.length * (2750 - time) / 650);
        if (time >= 2750 && time < 3680) count = 1 + Math.floor((word.length - 1) * (time - 2750) / 930);
        const suffix = word.slice(rotateWords ? 1 : 0,complete ? word.length : count);
        if (rotateWords) flipWord(row, word, complete);
        else if (suffixes[row].textContent !== suffix) suffixes[row].textContent = suffix;
        const label = rotateWords ? "Ver " + word : cell.dataset.pillar + " · " + word + ". Ver a tela.";
        if (cell.getAttribute("aria-label") !== label) cell.setAttribute("aria-label",label);
        if (cell.dataset.proof !== file) {
          cell.dataset.proof = file;
          const glimpse = cell.querySelector(".word-glimpse");
          if (glimpse) glimpse.src = "/assets/media/" + file + ".webp";
        }
        if (cell.dataset.proofLabel !== alt) cell.dataset.proofLabel = alt;
      });
    }
    function animate(now) {
      frame = 0;
      if (!visible || document.hidden || paused || reading() || window.bestMotion.matches) return;
      if (previous) clock += Math.min(now - previous,90);
      previous = now;
      if (now - lastPaint > 45) { draw(); lastPaint = now; }
      frame = requestAnimationFrame(animate);
    }
    function sync() {
      if (frame) cancelAnimationFrame(frame);
      frame = 0; previous = 0;
      const staticWords = paused || reading() || window.bestMotion.matches;
      if (rotateWords && (!visible || document.hidden || staticWords)) {
        settleBoard();
      }
      const subject = rotateWords ? "ciclo de palavras" : "exemplos";
      const label = (paused ? "Retomar " : "Pausar ") + subject;
      if (toggle) {
        toggle.hidden = window.bestMotion.matches;
        toggle.setAttribute("aria-label",label);
        toggle.title = label;
        toggle.querySelector("path").setAttribute("d",paused ? "M8 4.5 19 12 8 19.5z" : "M8 5v14m8-14v14");
      }
      if (staticWords) {
        draw(true);
      }
      if (visible && !document.hidden && !staticWords) frame = requestAnimationFrame(animate);
    }
    toggle?.addEventListener("click",() => { paused = !paused; sync(); });
    grid.addEventListener("pointerenter",event => { hovering = event.pointerType !== "touch"; sync(); });
    grid.addEventListener("pointerleave",() => { hovering = false; sync(); });
    grid.addEventListener("focusin",sync);
    grid.addEventListener("focusout",() => queueMicrotask(sync));
    document.addEventListener("visibilitychange",sync);
    window.bestMotion.addEventListener("change",sync);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(entries => { visible = entries[0].isIntersecting; sync(); }).observe(panel);
    } else { visible = true; }
    sync();
  }
})();
