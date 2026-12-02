// Emberleaf Seasons entry point: wires state, rendering and input together.
import { newGame, seedDemoGarden } from './state.js';
import { drawGame } from './render.js';
import { handleClick, handleKey } from './input.js';

const canvas = document.getElementById('garden');
const ctx = canvas.getContext('2d');
const state = newGame();
if (new URLSearchParams(location.search).has('demo')) seedDemoGarden(state);
const mouse = { x: 480, y: 300 };

function frame() {
  drawGame(ctx, state, mouse);
  requestAnimationFrame(frame);
}
canvas.addEventListener('mousemove', function (event) {
  const rect = canvas.getBoundingClientRect();
  mouse.x = event.clientX - rect.left;
  mouse.y = event.clientY - rect.top;
});
canvas.addEventListener('click', function (event) {
  const rect = canvas.getBoundingClientRect();
  handleClick(state, event.clientX - rect.left, event.clientY - rect.top);
});
window.addEventListener('keydown', function (event) {
  handleKey(state, event.key);
});
frame();
