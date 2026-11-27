// Escape works while focus is inside either embedded document.
function closeDemo(event) {
  if (event.key === 'Escape') parent.postMessage({ type: 'best-demo-close' }, location.origin);
}
document.addEventListener('keydown', closeDemo);
const product = document.querySelector('.fh-product');
product.addEventListener('load', () => {
  product.contentDocument?.addEventListener('keydown', closeDemo);
});

// Keep portal navigation beside the identity it changes.
const demo = document.querySelector('.fh-demo');
const chrome = demo.querySelector('.fh-chrome');
const portal = demo.querySelector('.fh-portal');
const portalControls = document.createElement('div');
portalControls.className = 'mini-portal-controls';
portal.before(portalControls);
portalControls.append(portal);
const portalChoices = document.createElement('div');
portalChoices.className = 'mini-portal-choices';
portalChoices.setAttribute('role', 'group');
portalChoices.setAttribute('aria-label', 'Escolher portal');
for (const [role, label] of [['Escola', 'Portal da escola'], ['Professor', 'Portal do professor'], ['Aluno', 'Portal do aluno']]) {
  const button = document.createElement('button');
  button.type = 'button';
  button.dataset.portalTarget = role;
  button.textContent = role;
  button.setAttribute('aria-label', label);
  button.setAttribute('aria-pressed', String(portal.textContent.trim() === label));
  portalChoices.append(button);
}
portalControls.append(portalChoices);
const resultPrompt = document.createElement('p');
resultPrompt.className = 'mini-result-prompt';
resultPrompt.dataset.resultPrompt = '';
resultPrompt.setAttribute('role', 'status');
resultPrompt.hidden = true;
chrome.append(resultPrompt);
