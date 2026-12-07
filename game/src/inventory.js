// inventory.js — the strip along the foot of the screen: what Mira carries,
// drawn as little painted icons, one clear shape each, readable at a glance.

import { ITEMS } from './state.js';

export const STRIP_Y = 752;
const SLOT = 58;
const GAP = 8;
const FIRST_X = 18;

export function slotRect(state, i) {
  return [FIRST_X + i * (SLOT + GAP), STRIP_Y + 7, SLOT, 40];
}

export function slotAt(state, x, y) {
  if (y < STRIP_Y) return null;
  for (let i = 0; i < state.inventory.length; i += 1) {
    const [sx, sy, sw, sh] = slotRect(state, i);
    if (x >= sx && x <= sx + sw && y >= sy && y <= sy + sh) return state.inventory[i];
  }
  return null;
}

export function drawInventory(ctx, state, hoverId, pulse) {
  ctx.save();
  ctx.fillStyle = 'rgba(8, 10, 20, 0.88)';
  ctx.fillRect(0, STRIP_Y, 1280, 800 - STRIP_Y);
  ctx.fillStyle = '#c9a86a';
  ctx.fillRect(0, STRIP_Y, 1280, 2);

  state.inventory.forEach((id, i) => {
    const [sx, sy, sw, sh] = slotRect(state, i);
    const selected = state.selected === id;
    ctx.fillStyle = selected ? 'rgba(201, 168, 106, 0.30)' : 'rgba(255, 248, 233, 0.07)';
    ctx.fillRect(sx, sy, sw, sh);
    ctx.strokeStyle = selected ? '#ffd98a' : 'rgba(246, 241, 227, 0.35)';
    ctx.lineWidth = selected ? 2.5 : 1.5;
    ctx.strokeRect(sx, sy, sw, sh);
    drawItemIcon(ctx, id, sx + sw / 2, sy + sh / 2, 15 + (selected ? Math.sin(pulse * 5) * 1.2 : 0));
  });

  const named = hoverId || state.selected;
  ctx.font = '600 17px Georgia, serif';
  ctx.textBaseline = 'middle';
  if (named && ITEMS[named]) {
    ctx.fillStyle = '#f6f1e3';
    ctx.textAlign = 'left';
    const x = FIRST_X + state.inventory.length * (SLOT + GAP) + 14;
    ctx.fillText(ITEMS[named].name, x, STRIP_Y + 27);
  } else {
    ctx.fillStyle = 'rgba(246, 241, 227, 0.55)';
    ctx.textAlign = 'right';
    ctx.fillText(state.inventory.length ? 'Click an object, then where it belongs' : 'Mira carries nothing yet', 1262, STRIP_Y + 27);
  }
  ctx.restore();
}

// One painted icon per object, drawn inside a box of half-size r at (cx, cy).
export function drawItemIcon(ctx, id, cx, cy, r) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const brass = '#d8b25c';
  const iron = '#9aa7b8';
  switch (id) {
    case 'whistle':
      ctx.strokeStyle = brass; ctx.fillStyle = brass;
      ctx.beginPath(); ctx.arc(-2, 2, r * 0.55, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(-2, -r * 0.75, r * 0.95, r * 0.5);
      ctx.beginPath(); ctx.arc(r * 0.72, -r * 0.5, r * 0.22, 0, Math.PI * 2); ctx.stroke();
      break;
    case 'kettle':
      ctx.strokeStyle = iron; ctx.fillStyle = '#3c4453';
      ctx.beginPath(); ctx.arc(0, r * 0.15, r * 0.62, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-r * 0.6, -r * 0.1); ctx.quadraticCurveTo(0, -r * 1.05, r * 0.6, -r * 0.1); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(r * 0.55, 0); ctx.lineTo(r * 0.95, -r * 0.25); ctx.stroke();
      break;
    case 'cloth':
      ctx.fillStyle = '#e8e2cf'; ctx.strokeStyle = '#b8ad8d';
      ctx.beginPath();
      ctx.moveTo(-r * 0.8, -r * 0.5); ctx.lineTo(r * 0.7, -r * 0.7); ctx.lineTo(r * 0.8, r * 0.5); ctx.lineTo(-r * 0.6, r * 0.7);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-r * 0.8, -r * 0.5); ctx.lineTo(r * 0.75, r * 0.1); ctx.stroke();
      break;
    case 'ironkey':
    case 'smallkey': {
      const s = id === 'smallkey' ? 0.72 : 1;
      ctx.strokeStyle = brass; ctx.fillStyle = brass;
      ctx.beginPath(); ctx.arc(-r * 0.45 * s, 0, r * 0.34 * s, 0, Math.PI * 2); ctx.stroke();
      ctx.fillRect(-r * 0.15 * s, -1.5, r * 0.95 * s, 3);
      ctx.fillRect(r * 0.45 * s, 0, 3.4, r * 0.4 * s);
      ctx.fillRect(r * 0.68 * s, 0, 3.4, r * 0.3 * s);
      break;
    }
    case 'hook':
      ctx.strokeStyle = '#c8b28a';
      ctx.beginPath(); ctx.moveTo(-r * 0.5, r * 0.85); ctx.lineTo(r * 0.28, -r * 0.55); ctx.stroke();
      ctx.strokeStyle = brass;
      ctx.beginPath(); ctx.arc(r * 0.42, -r * 0.62, r * 0.3, Math.PI * 0.9, Math.PI * 2.15); ctx.stroke();
      break;
    case 'oilcask':
      ctx.fillStyle = '#7a5a34'; ctx.strokeStyle = '#54391d';
      ctx.beginPath(); ctx.ellipse(0, 0, r * 0.62, r * 0.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-r * 0.62, -r * 0.3); ctx.lineTo(r * 0.62, -r * 0.3); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-r * 0.62, r * 0.32); ctx.lineTo(r * 0.62, r * 0.32); ctx.stroke();
      break;
    case 'tinderbox':
      ctx.fillStyle = '#8a4f2c'; ctx.strokeStyle = '#5d3319';
      ctx.fillRect(-r * 0.8, -r * 0.45, r * 1.6, r * 0.9); ctx.strokeRect(-r * 0.8, -r * 0.45, r * 1.6, r * 0.9);
      ctx.fillStyle = '#d8b25c';
      ctx.beginPath(); ctx.moveTo(0, -r * 0.28); ctx.lineTo(r * 0.22, r * 0.1); ctx.lineTo(0, r * 0.3); ctx.lineTo(-r * 0.22, r * 0.1); ctx.closePath(); ctx.fill();
      break;
    case 'crank':
      ctx.strokeStyle = iron;
      ctx.beginPath(); ctx.moveTo(-r * 0.7, r * 0.6); ctx.lineTo(-r * 0.7, -r * 0.2); ctx.lineTo(r * 0.25, -r * 0.2); ctx.stroke();
      ctx.fillStyle = '#7a5a34';
      ctx.fillRect(r * 0.25, -r * 0.62, r * 0.5, r * 0.42);
      ctx.strokeStyle = brass;
      ctx.beginPath(); ctx.arc(-r * 0.7, r * 0.72, r * 0.16, 0, Math.PI * 2); ctx.stroke();
      break;
    case 'trimmer':
      ctx.strokeStyle = iron;
      ctx.beginPath(); ctx.moveTo(-r * 0.7, -r * 0.6); ctx.lineTo(r * 0.6, r * 0.5); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-r * 0.7, r * 0.6); ctx.lineTo(r * 0.6, -r * 0.5); ctx.stroke();
      ctx.fillStyle = brass;
      ctx.fillRect(-r * 0.25, -r * 0.85, r * 0.55, r * 0.3);
      break;
    default:
      ctx.fillStyle = brass;
      ctx.beginPath(); ctx.arc(0, 0, r * 0.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
