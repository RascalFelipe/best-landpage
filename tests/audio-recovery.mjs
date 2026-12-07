import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

// Exercise browser-denied activation, failed downloads, and tab suspension.
const experience = new EventTarget(), disc = new EventTarget(), skip = new EventTarget();
const document = new EventTarget(), window = new EventTarget();
experience.dataset = { phase: 'awaiting' };
experience.querySelector = selector => selector === '.launch-disc' ? disc : skip;
disc.getBoundingClientRect = () => ({ top: 10, bottom: 60 });
document.querySelector = () => experience;
document.hidden = false;
let soundButton;
document.createElement = () => { const el = new EventTarget(); return el; };
experience.append = el => { soundButton = el; };
let setVisible;
globalThis.IntersectionObserver = class {
  constructor(callback) { setVisible = visible => callback([{isIntersecting:visible}]); }
  observe() { setVisible(false); }
};
Object.assign(globalThis, { document, window, innerHeight: 800 });
globalThis.MutationObserver = class { observe() {} };
let audio, allowed = false, plays = 0, stops = 0, attempts = 0;
window.AudioContext = class {
  state = 'suspended';
  destination = {};
  constructor() { audio = this; }
  async resume() { if (!allowed) throw Error('Autoplay denied'); this.state = 'running'; }
  async decodeAudioData() { return {}; }
  createBufferSource() {
    return { connect() { return this; }, disconnect() {}, start() { plays++; }, stop() { stops++; } };
  }
  createGain() { return { gain: {}, connect() { return this; }, disconnect() {} }; }
};
const requests = new Map();
globalThis.fetch = async url => {
  requests.set(url, (requests.get(url) || 0) + 1);
  if (url.includes('arrival') && ++attempts === 1) throw Error('Temporary network failure');
  return { ok: true, arrayBuffer: async () => new ArrayBuffer(1) };
};
const flush = () => new Promise(resolve => setImmediate(resolve));
const code = await readFile(new URL('../assets/orbit/pulse-sound.js', import.meta.url), 'utf8');
const { mountPulseSound } = await import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'));
mountPulseSound();
await flush();
document.dispatchEvent(new Event('pointerdown'));
await flush();
assert.equal(requests.size, 0, 'The hero and unrelated gestures do not download explorer audio');
setVisible(true);
await flush();
assert.equal(soundButton.hidden, false, 'Blocked refresh offers an audio activation button');
assert.equal(requests.size, 2, 'Assets load even when autoplay is denied');
document.dispatchEvent(new Event('pointerdown'));
await flush();
allowed = true;
soundButton.dispatchEvent(new Event('click'));
await flush();
assert.equal(audio.state, 'running', 'Activation button recovers audio after a blocked refresh');
assert.equal(soundButton.hidden, true, 'Activation control hides once both sounds are ready');
experience.dispatchEvent(new Event('orbit:reveal'));
assert.equal(plays, 1, 'Failed arrival download was retried');
assert.equal(requests.get('/assets/orbit/audio/best-pulse.mp3'), 1, 'Successful assets are reused');
audio.state = 'suspended';
document.dispatchEvent(new Event('click'));
await flush();
assert.equal(audio.state, 'running', 'Later clicks recover suspended audio');
const pulse = new Event('animationiteration');
Object.assign(pulse, { animationName: 'launch-breathe', pseudoElement: '' });
disc.dispatchEvent(pulse);
assert.equal(plays, 2, 'Pulse audio remains functional');
document.hidden = true;
document.dispatchEvent(new Event('visibilitychange'));
assert.equal(stops, 2, 'Both sounds stop when the tab is hidden');
experience.dispatchEvent(new Event('orbit:reveal'));
assert.equal(plays, 2, 'Hidden tabs stay silent');
document.hidden = false;
audio.state = 'suspended';
window.dispatchEvent(new Event('pageshow'));
await flush();
assert.equal(audio.state, 'running', 'Page restoration recovers audio');
console.log('PASS: audio activation, download retry, pulse, visibility, and page restoration');
