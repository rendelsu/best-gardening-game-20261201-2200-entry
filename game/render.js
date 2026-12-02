// Rendering: garden beds, crops at each growth stage, calendar and inventory.
import { CROPS, SEASONS, SEASON_DAYS, stageOf, sellPrice } from './crops.js';
import { seasonOf, dayInSeason } from './state.js';

export const LAYOUT = { bedX: 40, bedY: 120, bedW: 150, bedH: 110, gap: 14, cols: 4 };
const SKY = ['#bfe3ff', '#aee6ff', '#ffd9a8', '#dfe9f5'];
const GRASS = ['#7cb95c', '#6db04f', '#b5a04e', '#c9d4cf'];

export function bedRect(index) {
  const col = index % LAYOUT.cols;
  const row = Math.floor(index / LAYOUT.cols);
  return {
    x: LAYOUT.bedX + col * (LAYOUT.bedW + LAYOUT.gap),
    y: LAYOUT.bedY + row * (LAYOUT.bedH + LAYOUT.gap),
    w: LAYOUT.bedW,
    h: LAYOUT.bedH,
  };
}
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function drawCrop(ctx, bed, rect) {
  const crop = CROPS[bed.crop];
  const stage = stageOf(bed);
  const cx = rect.x + rect.w / 2;
  const base = rect.y + rect.h - 22;
  ctx.fillStyle = crop.leaf;
  if (stage === 'seed') {
    ctx.fillStyle = '#5b4326';
    ctx.beginPath(); ctx.arc(cx, base - 4, 4, 0, 7); ctx.fill();
    return;
  }
  const tall = stage === 'sprout' ? 16 : stage === 'growing' ? 34 : 44;
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx, base); ctx.lineTo(cx, base - tall); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx - 12, base - tall + 6, 9, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(cx + 12, base - tall + 4, 10, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(cx, base - tall - 4, 11, 0, 7); ctx.fill();
  if (stage === 'growing' || stage === 'mature') {
    ctx.fillStyle = crop.color;
    const r = stage === 'mature' ? 13 : 8;
    ctx.beginPath(); ctx.arc(cx - 8, base - 12, r, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 9, base - 10, r - 2, 0, 7); ctx.fill();
  }
  if (stage === 'mature') {
    ctx.fillStyle = '#fff3b0';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('RIPE', cx, rect.y + 16);
  }
}
function drawBed(ctx, bed, index, state) {
  const rect = bedRect(index);
  ctx.fillStyle = '#6b4a2b';
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 10); ctx.fill();
  ctx.fillStyle = bed.moisture > 0.55 ? '#4e3421' : '#7a5836';
  roundRect(ctx, rect.x + 6, rect.y + 6, rect.w - 12, rect.h - 12, 8); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,.25)';
  for (let i = 1; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(rect.x + 10, rect.y + 8 + i * 24);
    ctx.lineTo(rect.x + rect.w - 10, rect.y + 8 + i * 24);
    ctx.stroke();
  }
  if (bed.crop) drawCrop(ctx, bed, rect);
  ctx.fillStyle = '#9fd8ff';
  ctx.fillRect(rect.x + 10, rect.y + rect.h - 12, (rect.w - 20) * bed.moisture, 4);
}
function drawCalendar(ctx, state) {
  const season = seasonOf(state);
  const x = 700, y = 14;
  ctx.fillStyle = 'rgba(255,255,255,.9)';
  roundRect(ctx, x, y, 246, 96, 10); ctx.fill();
  ctx.fillStyle = '#274018';
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(SEASONS[season] + ' — Day ' + state.day, x + 12, y + 24);
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('Weather: ' + state.weather + '   Coins: ' + state.coins + ' / ' + state.goal, x + 12, y + 44);
  for (let i = 0; i < SEASON_DAYS; i++) {
    ctx.fillStyle = i < dayInSeason(state) ? '#e67e22' : '#d8e6cf';
    roundRect(ctx, x + 12 + i * 32, y + 56, 26, 22, 5); ctx.fill();
    ctx.fillStyle = '#274018';
    ctx.textAlign = 'center';
    ctx.fillText(String(i + 1), x + 25 + i * 32, y + 71);
  }
  ctx.textAlign = 'left';
  ctx.fillText(SEASONS.map(function (s, i) { return i === season ? '[' + s + ']' : s; }).join('  '), x + 12, y + 92);
}
function drawInventory(ctx, state) {
  const y = 512;
  ctx.fillStyle = 'rgba(255,255,255,.92)';
  roundRect(ctx, 40, y, 880, 116, 10); ctx.fill();
  ctx.fillStyle = '#274018';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('Seeds (click to choose / buy)', 56, y + 24);
  ctx.fillText('Harvest basket', 540, y + 24);
  Object.keys(CROPS).forEach(function (key, i) {
    const crop = CROPS[key];
    const x = 56 + i * 118;
    ctx.fillStyle = state.seedChoice === key ? '#ffe9b8' : '#eef6e6';
    roundRect(ctx, x, y + 34, 108, 66, 8); ctx.fill();
    ctx.fillStyle = crop.color;
    ctx.beginPath(); ctx.arc(x + 16, y + 52, 9, 0, 7); ctx.fill();
    ctx.fillStyle = '#274018';
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillText(crop.name, x + 30, y + 56);
    ctx.fillText('x' + state.seeds[key] + '  · ' + crop.days + 'd · ' + crop.seedCost + 'c', x + 8, y + 76);
    ctx.fillText('sells ' + sellPrice(key, seasonOf(state)) + 'c', x + 8, y + 92);
    ctx.fillText(crop.name + ': ' + state.harvest[key], 540, y + 48 + i * 18);
  });
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText(state.message, 56, y + 112);
}
function drawWateringCan(ctx, x, y) {
  ctx.fillStyle = '#3f7fbf';
  roundRect(ctx, x, y, 34, 24, 5); ctx.fill();
  ctx.fillRect(x + 30, y + 4, 18, 5);
  ctx.beginPath(); ctx.arc(x + 17, y - 2, 11, Math.PI, 0); ctx.strokeStyle = '#2c5f91'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#9fd8ff';
  ctx.fillRect(x + 44, y + 12, 3, 9);
  ctx.fillRect(x + 50, y + 15, 3, 7);
}
function drawTools(ctx, state, mouse) {
  const tools = [['plant', 'Plant'], ['water', 'Watering can'], ['harvest', 'Harvest'], ['clear', 'Clear']];
  ctx.fillStyle = 'rgba(255,255,255,.92)';
  roundRect(ctx, 40, 14, 640, 96, 10); ctx.fill();
  ctx.fillStyle = '#274018';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Emberleaf Seasons', 56, 40);
  tools.forEach(function (tool, i) {
    const x = 56 + i * 150;
    ctx.fillStyle = state.tool === tool[0] ? '#ffd98a' : '#eef6e6';
    roundRect(ctx, x, 54, 140, 40, 8); ctx.fill();
    ctx.fillStyle = '#274018';
    ctx.font = '14px system-ui, sans-serif';
    ctx.fillText((i + 1) + ' ' + tool[1], x + 10, 79);
  });
  ctx.fillStyle = '#e67e22';
  roundRect(ctx, 800, 470, 120, 34, 8); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('End Day', 860, 492);
  ctx.textAlign = 'left';
  if (state.tool === 'water') drawWateringCan(ctx, mouse.x + 8, mouse.y - 6);
}
export function drawGame(ctx, state, mouse) {
  ctx.textAlign = 'left';
  const season = seasonOf(state);
  ctx.fillStyle = SKY[season];
  ctx.fillRect(0, 0, 960, 640);
  ctx.fillStyle = GRASS[season];
  ctx.fillRect(0, 110, 960, 530);
  state.beds.forEach(function (bed, i) { drawBed(ctx, bed, i, state); });
  drawTools(ctx, state, mouse);
  drawCalendar(ctx, state);
  drawInventory(ctx, state);
}
