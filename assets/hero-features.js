window.createHeroFeatures = function (demo, pause) {
  'use strict';
  const all = (scope, selector) => Array.from(scope.querySelectorAll(selector));
  const gallery = demo.querySelector('.fx-gallery');
  const medals = all(gallery, '[data-medal]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const interactiveOnly = demo.hasAttribute('data-interactive');
  let badgeIndex = 1;
  let activeFrame = null;
  const revealSeen = new Set();
  const earnedBadges = new Set(['3']);
  const badgeDeck = demo.querySelector('[data-deck="conquistas"]');
  const badgeFrames = all(badgeDeck, '.fh-frame');
  const reason = badgeDeck.querySelector('[data-award-reason]');
  const defaultReason = reason.value;
  const streakCaptions = badgeFrames.map(frame => frame.dataset.caption);
  const customCaptions = [
    'Felipe reconhece o projeto de Lívia com uma conquista criada por ele.',
    'Felipe concede a conquista pelo projeto apresentado.',
    'Lívia vê a conquista e o motivo que Felipe registrou.',
    'A coleção guarda as conquistas de presença e as concedidas pelo professor.'
  ];
  let badgePath = 'streak';
  let selected = false, registered = false, studentUpdated = false;
  let activeArt = null;
  let controller = null;
  let motionPaused = false;
  let motionModule;

  function stopArt() {
    activeArt = null;
    controller?.dispose();
    controller = null;
  }

  function displayArt(art, presentation) {
    if (activeArt === art) return;
    stopArt();
    if (!art) return;
    activeArt = art;
    art.dataset.presentation = presentation;
    if (reduced.matches) return;
    motionModule ||= import('./hero-award-motion.js');
    motionModule.then(({createAwardMotion}) => {
      if (activeArt === art && !controller && !reduced.matches) {
        controller = createAwardMotion(art, art.dataset.fxId, motionPaused, presentation);
      }
    }).catch(() => { /* Static product artwork is always present. */ });
  }

  function setMark(art, badge) {
    art.querySelector('.streak-badge-mark use').setAttribute('href', '#fh-i-' + badge.glyph);
    art.querySelector('.streak-badge-mark b').textContent = badge.medal === 'projeto' ? '' : badge.medal;
  }

  function updateCollection() {
    const prototype = medals[0].querySelector('.streak-badge-mark');
    for (const button of medals) {
      const {medal, title, glyph} = button.dataset;
      const earned = earnedBadges.has(medal);
      const origin = medal === 'projeto' ? 'Conquista de Felipe' : medal + ' aulas seguidas';
      button.setAttribute('aria-label', title + ' · ' + origin + ' · ' + (earned ? 'Conquistada' : 'Bloqueada'));
      if (earned && !button.querySelector('.streak-badge-mark')) {
        const mark = prototype.cloneNode(true);
        mark.querySelector('use').setAttribute('href', '#fh-i-' + glyph);
        mark.querySelector('b').textContent = medal === 'projeto' ? '' : medal;
        button.replaceChildren(mark);
      } else if (!earned && button.querySelector('.streak-badge-mark')) {
        const mystery = document.createElement('span');
        mystery.setAttribute('aria-hidden', 'true'); mystery.textContent = '?';
        button.replaceChildren(mystery);
      }
    }
    gallery.querySelector('[data-gallery-total]').textContent = earnedBadges.size + ' de ' + medals.length + ' conquistadas';
  }

  function updateRegister() {
    const custom = badgePath === 'teacher';
    for (const tab of all(badgeDeck, '[data-badge-path]')) tab.setAttribute('aria-pressed', String(tab.dataset.badgePath === badgePath));
    for (const path of all(badgeDeck, '[data-badge-example]')) path.hidden = path.dataset.badgeExample !== badgePath;
    const hasCustom = earnedBadges.has('projeto');
    badgeFrames[0].querySelector('h2').textContent = custom ? 'Conceder conquista' : 'Registrar presença';
    badgeFrames[0].querySelector('.fh-context').textContent = custom ? 'Conquistas de Felipe' : 'Agenda de Felipe';
    badgeDeck.querySelector('[data-do="select-class"]').setAttribute('aria-pressed',String(selected));
    [badgeFrames[0],badgeFrames[1]].forEach((frame,i)=>{
      const done=i===0?registered:studentUpdated;
      const last=frame.querySelector('[data-today]');
      last.setAttribute('aria-label',done?'18/11, presença registrada':'18/11, presença pendente');
      last.classList.toggle('fx-today',!done);last.classList.toggle('fx-complete',done);
      last.querySelector('use').setAttribute('href','#fh-i-'+(done?'check':'clock'));
      frame.querySelector('[data-run-length]').textContent=(done?5:4)+' aulas seguidas';
    });
    badgeFrames[1].querySelector('[data-student-status]').textContent=studentUpdated?'Presença confirmada na quinta aula seguida.':'Última aula aguardando registro.';
    badgeDeck.querySelector('[data-run-note]').textContent=registered?'Presença de Lívia registrada.':interactiveOnly?'Registre a aula de quarta-feira para atualizar o portal de Lívia.':'Selecione a aula de quarta-feira para registrar a presença.';
    const attendance = badgeDeck.querySelector('[data-badge-example="streak"] .fh-action');
    const manual = badgeDeck.querySelector('[data-badge-example="teacher"] .fh-action');
    attendance.disabled=interactiveOnly?registered:!selected;
    attendance.firstChild.textContent = registered ? 'Presença registrada' : 'Registrar aula dada';
    attendance.classList.toggle('fh-saved',registered);
    manual.firstChild.textContent = hasCustom ? 'Ver a conquista' : 'Conceder conquista';
    manual.disabled = !reason.value.trim();
    reason.readOnly = hasCustom;
    badgeFrames.forEach((frame, i) => { frame.dataset.caption = (custom ? customCaptions : streakCaptions)[i]; });
    if (activeFrame === badgeFrames[0]) demo.querySelector('[data-caption-line]').textContent = badgeFrames[0].dataset.caption;
  }

  function showBadge(index) {
    badgeIndex = (index + medals.length) % medals.length;
    const badge = medals[badgeIndex].dataset;
    const earned = earnedBadges.has(badge.medal);
    const custom = badge.medal === 'projeto';
    const art = gallery.querySelector('.award-celebration-art');
    gallery.querySelector('[data-gallery-index]').textContent = (badgeIndex + 1) + ' / ' + medals.length;
    gallery.querySelector('[data-gallery-state]').textContent = earned ? 'Conquistada' : 'Como conquistar';
    gallery.querySelector('[data-gallery-title]').textContent = badge.title;
    gallery.querySelector('[data-gallery-criteria]').textContent = custom ? 'Apresente seu projeto e responda às perguntas da turma.' : 'Participe de ' + badge.medal + ' aulas seguidas.';
    const evidence = gallery.querySelector('[data-gallery-reason]');
    evidence.hidden = !(custom && earned);
    evidence.textContent = evidence.hidden ? '' : 'Felipe registrou: ' + reason.value.trim();
    art.hidden = !earned;
    gallery.querySelector('[data-locked-face]').hidden = earned;
    for (const [i, button] of medals.entries()) button.setAttribute('aria-pressed', String(badgeIndex === i));
    if (earned) setMark(art, badge);
    if (activeFrame?.contains(gallery)) displayArt(earned ? art : null, 'ambient');
  }

  function enter(frame) {
    if (frame === activeFrame) return;
    stopArt();
    activeFrame = frame;
    if (frame === badgeFrames[0]) updateRegister();
    else if (frame === badgeFrames[1]) {
      if (!interactiveOnly) { registered=true; selected=true; studentUpdated=false; }
      updateRegister();
    }
    else if (frame === badgeFrames[2] || frame === badgeFrames[3]) {
      const custom = badgePath === 'teacher';
      const key = custom ? 'projeto' : '5';
      if (custom && !reason.value.trim()) reason.value = defaultReason;
      earnedBadges.add(key);
      updateCollection();
      const index = medals.findIndex(button => button.dataset.medal === key);
      if (frame.contains(gallery)) showBadge(index);
      else {
        const art = frame.querySelector('.award-celebration-art');
        const badge = medals[index].dataset;
        setMark(art, badge);
        frame.querySelector('[data-award-title]').textContent = badge.title;
        frame.querySelector('[data-award-source]').textContent = custom ? 'Concedida por Felipe' : '5 aulas seguidas';
        frame.querySelector('[data-award-copy]').textContent = custom ? reason.value.trim() : 'Lívia, você esteve presente em cinco aulas seguidas.';
        displayArt(art, revealSeen.has(key) ? 'ambient' : 'reveal');
        revealSeen.add(key);
      }
    }
  }

  demo.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.matches('[data-badge-path]')) { pause(); badgePath = button.dataset.badgePath; updateRegister(); }
    else if (button.matches('[data-medal], [data-badge-step]')) {
      pause(); showBadge(button.matches('[data-medal]') ? medals.indexOf(button) : badgeIndex + Number(button.dataset.badgeStep));
    }
  });

  reason.addEventListener('input', () => { pause(); updateRegister(); });
  gallery.addEventListener('keydown', event => {
    if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
    event.preventDefault(); pause();
    const next = {ArrowLeft:badgeIndex-1, ArrowRight:badgeIndex+1, Home:0, End:medals.length-1}[event.key];
    showBadge(next);
    if (medals.includes(event.target)) medals[badgeIndex].focus({preventScroll:true});
  });
  const swipe = gallery.querySelector('[data-gallery-swipe]');
  let touch;
  swipe.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.target.closest('button')) return;
    touch = {id:event.pointerId, x:event.clientX, y:event.clientY};
    swipe.setPointerCapture(event.pointerId);
  });
  swipe.addEventListener('pointerup', event => {
    if (!touch || event.pointerId !== touch.id) return;
    const dx = event.clientX - touch.x, dy = event.clientY - touch.y;
    touch = null;
    if (Math.abs(dx) > 32 && Math.abs(dx) > 1.5 * Math.abs(dy)) { pause(); showBadge(badgeIndex + (dx < 0 ? 1 : -1)); }
  });
  swipe.addEventListener('pointercancel', () => { touch = null; });
  reduced.addEventListener('change', () => {
    const art = activeArt; stopArt(); if (art) displayArt(art, 'ambient');
  });

  return {
    enter,
    custom: () => badgePath === 'teacher',
    selectClass() { selected=true; updateRegister(); },
    hasResult: () => earnedBadges.has(badgePath === 'teacher' ? 'projeto' : '5'),
    register() {
      if (badgePath !== 'teacher' || !interactiveOnly) { selected=true; registered=true; }
      if (interactiveOnly) {
        if (badgePath === 'streak') studentUpdated=true;
        earnedBadges.add(badgePath === 'teacher' ? 'projeto' : '5');
        updateCollection();
      }
      updateRegister();
    },
    complete() { studentUpdated=true; earnedBadges.add('5'); updateRegister(); updateCollection(); },
    reset() {
      stopArt(); activeFrame=null; badgePath='streak'; selected=false; registered=false; studentUpdated=false;
      revealSeen.clear(); earnedBadges.clear(); earnedBadges.add('3'); reason.value=defaultReason;
      updateCollection(); updateRegister();
    },
    setPaused(value) {
      if (motionPaused === value) return;
      motionPaused = value;
      controller?.setPaused(value);
    }
  };
};
