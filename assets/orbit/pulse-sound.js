// Sound follows the CSS pulse itself, so it cannot drift from the animation.
export function mountPulseSound() {
  const experience = document.querySelector('.best-orbit-experience');
  const disc = experience.querySelector('.launch-disc');
  let context, buffer, source;
  const stop = () => { if (source) { source.stop(); source = null; } };
  async function unlock() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    context ||= new AudioContext();
    try {
      await context.resume();
      if (!buffer) {
        const response = await fetch('/assets/orbit/audio/best-pulse.mp3');
        if (!response.ok) return;
        buffer = await context.decodeAudioData(await response.arrayBuffer());
      }
    } catch { /* Keep the visual experience available if audio is blocked. */ }
  }
  document.addEventListener('pointerdown', unlock, {once:true, passive:true});
  document.addEventListener('keydown', unlock, {once:true});
  function pulse(event) {
    if (event.target !== disc || event.animationName !== 'launch-breathe' || event.pseudoElement) return;
    if (experience.dataset.phase !== 'awaiting' || document.hidden || !buffer || context?.state !== 'running') return;
    const rect = disc.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > innerHeight) return;
    stop();
    source = context.createBufferSource();
    const gain = context.createGain();
    gain.gain.value = .08;
    source.buffer = buffer;
    source.connect(gain).connect(context.destination);
    const playing = source;
    source.onended = () => { playing.disconnect(); gain.disconnect(); if (source === playing) source = null; };
    source.start();
  }
  disc.addEventListener('animationstart', pulse);
  disc.addEventListener('animationiteration', pulse);
  new MutationObserver(() => { if (experience.dataset.phase !== 'awaiting') stop(); })
    .observe(experience, {attributes:true, attributeFilter:['data-phase']});
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
}
