// Sound follows the CSS pulse itself, so it cannot drift from the animation.
export function mountPulseSound() {
  const experience = document.querySelector('.best-orbit-experience');
  const disc = experience.querySelector('.launch-disc');
  let context, buffer, source, arrivalBuffer, arrivalSource, loading;
  const enableSound = document.createElement('button');
  enableSound.type = 'button';
  enableSound.className = 'experience-enable-sound';
  enableSound.textContent = 'Ativar som';
  enableSound.title = 'Ativar os efeitos sonoros desta seção';
  enableSound.hidden = true;
  experience.append(enableSound);
  let inView = false;
  function syncControl() {
    enableSound.hidden = !inView || Boolean(context?.state === 'running' && buffer && arrivalBuffer);
  }
  new IntersectionObserver(entries => {
    inView = entries[0].isIntersecting;
    syncControl();
  }, {threshold:0}).observe(experience);
  enableSound.addEventListener('click', unlock);
  const stop = () => { if (source) { source.stop(); source = null; } };
  function loadSounds() {
    if (loading) return loading;
    // Keep successful buffers and retry only failed requests on the next gesture.
    loading = Promise.all([
      ['/assets/orbit/audio/best-pulse.mp3', () => buffer, decoded => { buffer = decoded; }],
      ['/assets/orbit/audio/best-arrival.mp3?v=7d92eb3afced', () => arrivalBuffer, decoded => { arrivalBuffer = decoded; }]
    ].map(async ([url, current, save]) => {
      if (current()) return;
      try {
        const response = await fetch(url);
        if (response.ok) save(await context.decodeAudioData(await response.arrayBuffer()));
      } catch { /* A later interaction can retry this asset. */ }
    })).finally(() => { loading = null; syncControl(); });
    return loading;
  }
  function unlock() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext || document.hidden) return;
    try {
      if (!context) {
        context = new AudioContext();
        context.onstatechange = syncControl;
      }
      // Resume inside every eligible gesture, including touch release/click.
      // A blocked first attempt must not consume the only chance to enable sound.
      if (context.state !== 'running') context.resume().then(syncControl).catch(syncControl);
      // Do not wait for autoplay permission before fetching and decoding.
      void loadSounds();
    } catch { /* Keep the visual experience available if audio is unavailable. */ }
  }
  for (const type of ['pointerdown', 'pointerup', 'click', 'keydown']) {
    document.addEventListener(type, unlock, {capture:true, passive:true});
  }
  // Prepare assets immediately after refresh; playback still respects autoplay.
  unlock();
  window.addEventListener('pageshow', unlock);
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
  document.addEventListener('visibilitychange', () => { if (document.hidden) { stop(); stopArrival(); } else unlock(); });
  window.addEventListener('pagehide', () => { stop(); stopArrival(); });
}
