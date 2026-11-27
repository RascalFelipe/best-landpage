(() => {
  'use strict';

  const grid = document.querySelector('.review-grid');
  const buttons = Array.from(document.querySelectorAll('[data-view][aria-pressed]'));
  const wide = window.matchMedia('(min-width:66rem)');
  const topics = new Set(['agenda','trilhas','turmas','acompanhamento','feedback','conquistas']);
  const query = new URLSearchParams(location.search);
  let topic = topics.has(query.get('recurso')) ? query.get('recurso') : 'agenda';
  let chosenView = buttons.some(button => button.dataset.view === query.get('visao')) ? query.get('visao') : null;
  const panels = Array.from(grid.querySelectorAll('[data-version]')).map(section => ({
    section, version:section.dataset.version, frame:section.querySelector('iframe'),
    screen:section.querySelector('.version-screen'), link:section.querySelector('a'),
    demo:null, resize:null, selection:null
  }));

  function saveLocation() {
    const url = new URL(location.href);
    if (chosenView) url.searchParams.set('visao',chosenView);
    else url.searchParams.delete('visao');
    if (topic !== 'agenda') url.searchParams.set('recurso',topic);
    else url.searchParams.delete('recurso');
    if (url.href !== location.href) history.replaceState(null,'',url);
    for (const panel of panels) {
      const full = new URL(panel.frame.dataset.src,location.origin);
      full.searchParams.set('recurso',topic);
      full.hash = 'aula-com-best';
      panel.link.href = full.href;
    }
  }

  function selectIn(panel) {
    const tab = panel.demo?.querySelector('[data-topic="' + topic + '"]');
    if (tab && tab.getAttribute('aria-selected') !== 'true') tab.click();
  }

  function pause(panel) {
    const play = panel.demo?.querySelector('[data-do="play"]');
    if (play?.querySelector('use')?.getAttribute('href') === '#fh-i-pause') play.click();
  }

  function fit(panel) {
    if (panel.section.hidden || !panel.demo) return;
    const height = Math.ceil(panel.demo.closest('.fh-shell').getBoundingClientRect().height);
    if (height > 0 && Math.abs(panel.frame.getBoundingClientRect().height - height) >= 1) {
      panel.frame.style.height = height + 'px';
    }
  }

  function mount(panel) {
    const doc = panel.frame.contentDocument;
    const demo = doc?.querySelector('.fh-demo');
    if (!demo) {
      if (doc?.URL === 'about:blank') return;
      panel.screen.setAttribute('aria-busy','false');
      if (!panel.screen.querySelector('.load-message')) {
        const message = document.createElement('p');
        message.className = 'load-message';
        message.textContent = 'Use “Abrir página completa” para ver esta versão.';
        panel.screen.append(message);
      }
      return;
    }
    panel.selection?.disconnect();
    panel.resize?.disconnect();
    panel.demo = demo;
    const styling = doc.createElement('link');
    styling.rel = 'stylesheet';
    styling.href = '/assets/demo-compare-frame.css';
    const show = () => {
      selectIn(panel);
      pause(panel);
      panel.frame.hidden = false;
      panel.screen.setAttribute('aria-busy','false');
      doc.defaultView.scrollTo(0,0);
      fit(panel);
      panel.resize = new ResizeObserver(() => fit(panel));
      panel.resize.observe(demo.closest('.fh-shell'));
      panel.selection = new MutationObserver(() => {
        const next = demo.querySelector('[data-topic][aria-selected="true"]')?.dataset.topic;
        if (!topics.has(next) || next === topic) return;
        topic = next;
        for (const other of panels) if (other !== panel) selectIn(other);
        saveLocation();
      });
      panel.selection.observe(demo.querySelector('[role="tablist"]'), {
        subtree:true, attributes:true, attributeFilter:['aria-selected']
      });
    };
    styling.addEventListener('load',show,{once:true});
    styling.addEventListener('error',show,{once:true});
    doc.head.append(styling);
  }

  function display() {
    const view = chosenView || (wide.matches ? 'ambas' : 'anterior');
    grid.dataset.view = view;
    for (const button of buttons) button.setAttribute('aria-pressed',String(button.dataset.view === view));
    for (const panel of panels) {
      const visible = view === 'ambas' || view === panel.version;
      if (!visible) pause(panel);
      panel.section.hidden = !visible;
      if (!visible) continue;
      if (!panel.frame.hasAttribute('src')) {
        const src = new URL(panel.frame.dataset.src,location.origin);
        src.searchParams.set('recurso',topic);
        panel.frame.src = src.href;
      } else {
        selectIn(panel);
        fit(panel);
      }
    }
    saveLocation();
  }

  for (const panel of panels) panel.frame.addEventListener('load',() => mount(panel));
  for (const button of buttons) button.addEventListener('click',() => {
    chosenView = button.dataset.view;
    display();
  });
  wide.addEventListener('change',() => { if (!chosenView) display(); });
  display();
})();
