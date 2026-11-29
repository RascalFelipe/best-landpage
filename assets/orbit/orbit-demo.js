import { createOrbitMap, mountOfferModals } from './orbit-map.js';
import { startOrbitArrival } from './orbit-arrival.js';
import { createLoopOrbits } from './professor-loop.js';
const map=createOrbitMap();
const offers=mountOfferModals();
startOrbitArrival(map, createLoopOrbits(), offers);
