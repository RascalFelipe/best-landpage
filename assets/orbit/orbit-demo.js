import { mountPulseSound } from './pulse-sound.js?v=4fe77213518b';
import { createOrbitMap, mountOfferModals } from './orbit-map.js?v=4fe77213518b';
import { startOrbitArrival } from './orbit-arrival.js?v=4fe77213518b';
import { createLoopOrbits } from './professor-loop.js?v=4fe77213518b';
const map=createOrbitMap();
const offers=mountOfferModals();
startOrbitArrival(map, createLoopOrbits(), offers);

mountPulseSound();
