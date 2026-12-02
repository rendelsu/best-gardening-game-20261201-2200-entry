// Crop catalogue: growth schedules, prices and season bonuses.
export const CROPS = {
  carrot:  { name: 'Ember Carrot', days: 3, seedCost: 4,  sell: 11, bonusSeason: 0, color: '#e67e22', leaf: '#3f9e4d' },
  berry:   { name: 'Moon Berry',   days: 5, seedCost: 7,  sell: 22, bonusSeason: 1, color: '#7d5ba6', leaf: '#2e7d5b' },
  pumpkin: { name: 'Sun Pumpkin',  days: 8, seedCost: 12, sell: 44, bonusSeason: 2, color: '#e8a13a', leaf: '#4c8c3f' },
  frost:   { name: 'Frost Pea',    days: 4, seedCost: 6,  sell: 19, bonusSeason: 3, color: '#a8d8e8', leaf: '#5aa469' },
};
export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const SEASON_DAYS = 7;
export function stageOf(bed) {
  if (!bed.crop) return 'empty';
  const ratio = bed.growth / CROPS[bed.crop].days;
  if (ratio >= 1) return 'mature';
  if (ratio >= 0.55) return 'growing';
  if (ratio >= 0.2) return 'sprout';
  return 'seed';
}
export function sellPrice(cropKey, season) {
  const crop = CROPS[cropKey];
  return season === crop.bonusSeason ? Math.round(crop.sell * 1.5) : crop.sell;
}
