import { mountPulseSound } from './pulse-sound.js?v=54f08f21bf02';
import { createOrbitMap, mountOfferModals } from './orbit-map.js?v=54f08f21bf02';
import { startOrbitArrival } from './orbit-arrival.js?v=54f08f21bf02';
import { createLoopOrbits } from './professor-loop.js?v=54f08f21bf02';
const map=createOrbitMap();
const offers=mountOfferModals();
startOrbitArrival(map, createLoopOrbits(), offers);

mountPulseSound();
