import { mountPulseSound } from './pulse-sound.js?v=1e2344ed718c';
import { createOrbitMap, mountOfferModals } from './orbit-map.js?v=1e2344ed718c';
import { startOrbitArrival } from './orbit-arrival.js?v=1e2344ed718c';
import { createLoopOrbits } from './professor-loop.js?v=1e2344ed718c';
const map=createOrbitMap();
const offers=mountOfferModals();
startOrbitArrival(map, createLoopOrbits(), offers);

mountPulseSound();
