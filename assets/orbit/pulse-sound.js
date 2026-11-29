// Sound follows the CSS pulse itself, so it cannot drift from the animation.
export function mountPulseSound() {
  const experience = document.querySelector('.best-orbit-experience');
  const disc = experience.querySelector('.launch-disc');
  let context, buffer, source, arrivalBuffer, arrivalSource, loading;
  const stop = () => { if (source) { source.stop(); source = null; } };
  async function unlock() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    context ||= new AudioContext();
    try {
      await context.resume();
      loading ||= Promise.all([
        ['/assets/orbit/audio/best-pulse.mp3', decoded => { buffer = decoded; }],
        ['/assets/orbit/audio/best-arrival.mp3', decoded => { arrivalBuffer = decoded; }]
      ].map(async ([url, save]) => {
        const response = await fetch(url);
        if (response.ok) save(await context.decodeAudioData(await response.arrayBuffer()));
      }));
      await loading;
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
  const stopArrival = () => { if (arrivalSource) { arrivalSource.stop(); arrivalSource = null; } };
  experience.addEventListener('orbit:reveal', () => {
    if (document.hidden || !arrivalBuffer || context?.state !== 'running') return;
    stopArrival();
    const playing = context.createBufferSource(), gain = context.createGain();
    arrivalSource = playing;
    playing.buffer = arrivalBuffer;
    gain.gain.value = .08;
    playing.connect(gain).connect(context.destination);
    playing.onended = () => { playing.disconnect(); gain.disconnect(); if (arrivalSource === playing) arrivalSource = null; };
    playing.start();
  });
  experience.querySelector('[data-skip-experience]').addEventListener('click', stopArrival);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { stop(); stopArrival(); } });
  window.addEventListener('pagehide', () => { stop(); stopArrival(); });
}
