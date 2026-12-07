import { mountPulseSound } from './pulse-sound.js?v=f05ae8732b89';
import { createOrbitMap, mountOfferModals } from './orbit-map.js?v=f05ae8732b89';
import { startOrbitArrival } from './orbit-arrival.js?v=f05ae8732b89';
import { createLoopOrbits } from './professor-loop.js?v=f05ae8732b89';
const map=createOrbitMap();
const offers=mountOfferModals();
export const openExplorer=startOrbitArrival(map, createLoopOrbits(), offers);

mountPulseSound();
