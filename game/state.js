// Game state: beds, inventory, calendar and the day cycle.
import { CROPS, SEASON_DAYS, sellPrice } from './crops.js';

export function newGame() {
  const beds = [];
  for (let i = 0; i < 12; i++) beds.push({ crop: null, growth: 0, moisture: 0.4 });
  return {
    beds,
    day: 1,
    coins: 60,
    seeds: { carrot: 4, berry: 2, pumpkin: 1, frost: 2 },
    harvest: { carrot: 0, berry: 0, pumpkin: 0, frost: 0 },
    tool: 'plant',
    seedChoice: 'carrot',
    message: 'Pick a seed, plant it, water it, end the day.',
    weather: 'Sunny',
    goal: 300,
  };
}
export function seasonOf(state) {
  return Math.floor(((state.day - 1) % (SEASON_DAYS * 4)) / SEASON_DAYS);
}
export function dayInSeason(state) {
  return ((state.day - 1) % SEASON_DAYS) + 1;
}
export function plantBed(state, index) {
  const bed = state.beds[index];
  const key = state.seedChoice;
  if (bed.crop) { state.message = 'That bed is already planted.'; return; }
  if (state.seeds[key] <= 0) { state.message = 'No ' + CROPS[key].name + ' seeds left — buy more below.'; return; }
  state.seeds[key] -= 1;
  bed.crop = key;
  bed.growth = 0;
  state.message = 'Planted ' + CROPS[key].name + '. Water it to help it grow.';
}
export function waterBed(state, index) {
  const bed = state.beds[index];
  bed.moisture = Math.min(1, bed.moisture + 0.55);
  state.message = bed.crop ? 'Watered. Moist soil grows crops faster.' : 'Watered the empty bed.';
}
export function harvestBed(state, index) {
  const bed = state.beds[index];
  if (!bed.crop) { state.message = 'Nothing to harvest there.'; return; }
  const crop = CROPS[bed.crop];
  if (bed.growth < crop.days) { state.message = crop.name + ' is not ripe yet.'; return; }
  const price = sellPrice(bed.crop, seasonOf(state));
  state.harvest[bed.crop] += 1;
  state.coins += price;
  state.message = 'Harvested ' + crop.name + ' for ' + price + ' coins.';
  bed.crop = null;
  bed.growth = 0;
}
export function clearBed(state, index) {
  const bed = state.beds[index];
  bed.crop = null;
  bed.growth = 0;
  state.message = 'Bed cleared.';
}
export function buySeed(state, key) {
  const crop = CROPS[key];
  if (state.coins < crop.seedCost) { state.message = 'Not enough coins for ' + crop.name + ' seed.'; return; }
  state.coins -= crop.seedCost;
  state.seeds[key] += 1;
  state.seedChoice = key;
  state.message = 'Bought a ' + crop.name + ' seed.';
}
export function endDay(state) {
  const season = seasonOf(state);
  const roll = Math.random();
  state.weather = roll < 0.3 ? 'Rain' : roll < 0.45 ? 'Cloudy' : 'Sunny';
  for (const bed of state.beds) {
    if (state.weather === 'Rain') bed.moisture = Math.min(1, bed.moisture + 0.4);
    if (bed.crop) {
      const crop = CROPS[bed.crop];
      const moistureBoost = bed.moisture <= 0.8
        ? bed.moisture * 0.85
        : 0.68 - (bed.moisture - 0.8) * 0.25;
      let rate = 0.35 + moistureBoost;
      const seasonGap = Math.abs(season - crop.bonusSeason);
      if (seasonGap === 0) rate *= 1.3;
      else if (seasonGap === 2) rate *= 0.92;
      bed.growth = Math.min(crop.days, bed.growth + rate);
    }
    bed.moisture = Math.max(0, bed.moisture - (state.weather === 'Sunny' ? 0.3 : 0.15));
  }
  state.day += 1;
  state.message = state.coins >= state.goal
    ? 'Goal reached — a thriving Emberleaf garden!'
    : 'Day ' + state.day + ' begins. Weather: ' + state.weather + '.';
}
export function seedDemoGarden(state) {
  const demo = [
    ['carrot', 3], ['berry', 2.2], ['pumpkin', 4.5], ['frost', 1],
    ['carrot', 0.4], ['berry', 5], ['pumpkin', 8], [null, 0],
    ['frost', 3.4], ['carrot', 1.8], ['berry', 0.8], ['pumpkin', 2.5],
  ];
  demo.forEach(function (entry, i) {
    state.beds[i].crop = entry[0];
    state.beds[i].growth = entry[1];
    state.beds[i].moisture = 0.3 + (i % 4) * 0.18;
  });
  state.day = 10;
  state.coins = 148;
  state.seeds = { carrot: 3, berry: 2, pumpkin: 1, frost: 2 };
  state.harvest = { carrot: 5, berry: 2, pumpkin: 1, frost: 3 };
  state.tool = 'water';
  state.message = 'Summer day 3 — berries ripen fast this season.';
  state.weather = 'Sunny';
  return state;
}
