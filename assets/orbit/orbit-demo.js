import { mountPulseSound } from './pulse-sound.js?v=dc360f5baf9f';
import { createOrbitMap, mountOfferModals } from './orbit-map.js?v=dc360f5baf9f';
import { startOrbitArrival } from './orbit-arrival.js?v=dc360f5baf9f';
import { createLoopOrbits } from './professor-loop.js?v=dc360f5baf9f';
const map=createOrbitMap();
const offers=mountOfferModals();
startOrbitArrival(map, createLoopOrbits(), offers);

mountPulseSound();
