(() => {
  const topic = new URLSearchParams(location.search).get('recurso');
  if (!topic) return;
  const tabs = document.querySelectorAll('.fh-demo [role="tab"][data-topic]');
  const selected = Array.from(tabs).find(tab => tab.dataset.topic === topic);
  if (selected && selected.getAttribute('aria-selected') !== 'true') selected.click();
})();
