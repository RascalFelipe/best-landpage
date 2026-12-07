(() => {
  const assets = document.currentScript.dataset;
  const story = document.querySelector('#historia-da-best');
  const experience = document.querySelector('.best-orbit-experience');
  const exploreLinks = '[data-explore], a[href="#recursos"], a[href="#desbloqueios"]';
  let storyLoad;
  function loadStory() {
    return storyLoad ||= import(assets.story).then(() => import(assets.reader));
  }
  function loadExplorer() {
    if (!experience.hasAttribute('data-loading')) {
      experience.setAttribute('data-loading', '');
      for (const image of experience.querySelectorAll('image[data-href]')) {
        image.setAttribute('href', image.dataset.href);
      }
    }
    return import(assets.explorer);
  }

  const near = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      near.unobserve(entry.target);
      if (entry.target === story) loadStory();
      else loadExplorer();
    }
  }, { rootMargin: '0px 0px 480px' });
  near.observe(story);
  near.observe(experience);

  let navigation = 0;
  document.addEventListener('click', event => {
    const link = event.target.closest('a, [data-explore]');
    if (!link || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const request = ++navigation;
    if (link.hash === '#historia-da-best') loadStory();
    if (!link.matches(exploreLinks)) return;
    event.preventDefault();
    loadExplorer().then(module => {
      if (request === navigation) module.openExplorer();
    });
  });
})();
