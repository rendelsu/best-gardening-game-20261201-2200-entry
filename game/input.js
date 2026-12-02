// Input: mouse clicks on beds, tools and seed cards; keyboard shortcuts.
import { CROPS } from './crops.js';
import { bedRect } from './render.js';
import { plantBed, waterBed, harvestBed, clearBed, buySeed, endDay } from './state.js';

export function bedAt(x, y) {
  for (let i = 0; i < 12; i++) {
    const r = bedRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
  }
  return -1;
}
export function handleClick(state, x, y) {
  if (x >= 800 && x <= 920 && y >= 470 && y <= 504) { endDay(state); return; }
  const tools = ['plant', 'water', 'harvest', 'clear'];
  for (let i = 0; i < 4; i++) {
    const tx = 56 + i * 150;
    if (x >= tx && x <= tx + 140 && y >= 54 && y <= 94) { state.tool = tools[i]; return; }
  }
  const keys = Object.keys(CROPS);
  for (let i = 0; i < keys.length; i++) {
    const sx = 56 + i * 118;
    if (x >= sx && x <= sx + 108 && y >= 546 && y <= 612) {
      if (state.seedChoice === keys[i] && state.seeds[keys[i]] === 0) buySeed(state, keys[i]);
      else if (state.seedChoice === keys[i]) buySeed(state, keys[i]);
      else state.seedChoice = keys[i];
      state.tool = 'plant';
      return;
    }
  }
  const index = bedAt(x, y);
  if (index < 0) return;
  if (state.tool === 'plant') plantBed(state, index);
  else if (state.tool === 'water') waterBed(state, index);
  else if (state.tool === 'harvest') harvestBed(state, index);
  else clearBed(state, index);
}
export function handleKey(state, key) {
  if (key === '1') state.tool = 'plant';
  else if (key === '2') state.tool = 'water';
  else if (key === '3') state.tool = 'harvest';
  else if (key === '4') state.tool = 'clear';
  else if (key === ' ') endDay(state);
}
