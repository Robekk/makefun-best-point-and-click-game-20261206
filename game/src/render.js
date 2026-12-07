// render.js — every painted pixel of the night: four rooms, two keepers,
// one storm. All art is drawn here in code, in one voice: deep harbour
// blues, lamplight amber, and Mira's red scarf as the focal point of every
// scene she stands in.

import { stormShare, wrenCables, GUST_BUDGET } from './state.js';
import { wrapText } from './dialogue.js';
import { drawInventory, STRIP_Y } from './inventory.js';

const W = 1280;
const H = 800;

function rnd(seed) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function mix(a, b, t) {
  return a + (b - a) * t;
}

function grad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  return g;
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// ---------------------------------------------------------------- characters
// Mira, drawn from her feet up, about 118 tall: a silhouette first — dark
// dress, dark hair — and then the red scarf the wind worries at.
export function drawMira(ctx, x, y, scale, phase, dir, walking) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * dir, scale);
  const swing = walking ? Math.sin(phase) * 11 : 0;
  const bob = walking ? Math.abs(Math.sin(phase)) * 2.4 : Math.sin(phase * 0.4) * 0.8;
  ctx.translate(0, -bob);
  ctx.lineCap = 'round';
  // legs under the dress hem
  ctx.strokeStyle = '#20242e';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(-4, -52); ctx.lineTo(-4 + swing, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(5, -52); ctx.lineTo(5 - swing, 0); ctx.stroke();
  // dress
  ctx.fillStyle = '#175263';
  ctx.beginPath();
  ctx.moveTo(-13, -92); ctx.lineTo(13, -92); ctx.lineTo(21, -46); ctx.lineTo(-21, -46);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#0f3d4a';
  ctx.beginPath();
  ctx.moveTo(0, -92); ctx.lineTo(13, -92); ctx.lineTo(21, -46); ctx.lineTo(0, -46);
  ctx.closePath(); ctx.fill();
  // arm, swinging against the stride
  ctx.strokeStyle = '#175263';
  ctx.lineWidth = 6.5;
  ctx.beginPath(); ctx.moveTo(8, -88); ctx.lineTo(14, -62 + (walking ? -swing * 0.7 : 2)); ctx.stroke();
  // head and hair
  ctx.fillStyle = '#e9ba8d';
  ctx.beginPath(); ctx.arc(0, -103, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2c1c12';
  ctx.beginPath(); ctx.arc(-1, -106, 11.5, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  ctx.fillRect(-12, -108, 5, 20);
  // the red scarf, flying behind her against the wind
  ctx.fillStyle = '#c52d28';
  ctx.beginPath();
  ctx.moveTo(-4, -93);
  ctx.quadraticCurveTo(-22, -96 - Math.sin(phase * 0.9) * 3, -34, -88 + Math.sin(phase * 1.3) * 4);
  ctx.quadraticCurveTo(-20, -84, -5, -84);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(-9, -95, 18, 7);
  ctx.restore();
}

// Old Tam in his chair: a hunched silhouette, flat cap, white beard, and a
// pipe whose smoke remembers every conversation in the room.
export function drawTam(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y);
  // the chair: a high back and a cushion, worn shiny by fifty winters
  ctx.fillStyle = '#6b4a26';
  rr(ctx, -54, -142, 108, 152, 10); ctx.fill();
  ctx.fillStyle = '#7d5a30';
  rr(ctx, -54, -142, 108, 16, 8); ctx.fill();
  ctx.fillStyle = '#8a3b2e';
  rr(ctx, -44, -58, 88, 30, 7); ctx.fill();
  ctx.fillStyle = '#54381e';
  ctx.fillRect(-52, -96, 10, 96);
  ctx.fillRect(38, -96, 10, 96);
  // legs, planted like fence posts
  ctx.strokeStyle = '#2e2a33';
  ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(-16, -44); ctx.lineTo(-20, -6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(18, -44); ctx.lineTo(26, -6); ctx.stroke();
  // coat and belly
  ctx.fillStyle = '#6e6250';
  ctx.beginPath();
  ctx.moveTo(-30, -108); ctx.lineTo(30, -108); ctx.lineTo(36, -40); ctx.lineTo(-36, -40);
  ctx.closePath(); ctx.fill();
  // arm to the pipe
  ctx.strokeStyle = '#6e6250';
  ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(24, -100); ctx.lineTo(40, -74); ctx.stroke();
  // head, cap, beard
  ctx.fillStyle = '#d9a878';
  ctx.beginPath(); ctx.arc(0, -122, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8e4da';
  ctx.beginPath();
  ctx.moveTo(-13, -114); ctx.quadraticCurveTo(0, -84, 13, -114);
  ctx.quadraticCurveTo(0, -104, -13, -114);
  ctx.fill();
  ctx.fillStyle = '#5d5648';
  ctx.fillRect(-17, -136, 34, 7);
  ctx.fillRect(8, -133, 16, 5);
  // pipe and its smoke
  ctx.strokeStyle = '#241a10';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(38, -74); ctx.lineTo(30, -104); ctx.stroke();
  ctx.fillStyle = '#c96f2e';
  ctx.beginPath(); ctx.arc(29, -106, 3, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(230, 228, 220, 0.4)';
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 3; i += 1) {
    const yy = -112 - i * 14 - ((t * 9) % 14);
    ctx.beginPath();
    ctx.arc(29 + Math.sin(t * 1.4 + i * 2.1) * 5 + i * 3, yy, 5 + i * 2.4, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
  }
  ctx.restore();
}

// ------------------------------------------------------------------- weather
function drawRain(ctx, share, t) {
  const count = Math.floor(40 + share * 150);
  ctx.strokeStyle = 'rgba(190, 210, 235, 0.35)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (let i = 0; i < count; i += 1) {
    const x = (rnd(i * 3 + 1) * (W + 200) + t * 260) % (W + 200) - 100;
    const y = (rnd(i * 7 + 2) * H + t * 620) % H;
    ctx.moveTo(x, y);
    ctx.lineTo(x - 7, y + 15);
  }
  ctx.stroke();
}

function drawLightning(ctx, share, t) {
  if (share < 0.25) return;
  const cycle = Math.floor(t / 6.5);
  const flash = rnd(cycle * 13.7);
  const phase = t - cycle * 6.5;
  if (flash > 0.45 && phase < 0.22) {
    ctx.fillStyle = `rgba(230, 238, 255, ${0.20 * (1 - phase / 0.22)})`;
    ctx.fillRect(0, 0, W, H);
  }
}

// ------------------------------------------------------------------- harbour
function paintHarbour(ctx, s, t) {
  const storm = stormShare(s);
  ctx.fillStyle = grad(ctx, 0, 0, 0, 460, [
    [0, storm > 0.5 ? '#0a1224' : '#16263f'],
    [0.7, storm > 0.5 ? '#1a2a44' : '#33507a'],
    [1, '#8a5638'],
  ]);
  ctx.fillRect(0, 0, W, 460);
  // the sea, standing up as the storm comes on
  ctx.fillStyle = grad(ctx, 0, 430, 0, 700, [[0, '#1d4258'], [1, '#0a1c2c']]);
  ctx.fillRect(0, 430, W, 322);
  ctx.strokeStyle = 'rgba(220, 235, 245, 0.28)';
  ctx.lineWidth = 1.6;
  for (let row = 0; row < 7; row += 1) {
    const y = 452 + row * 34;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 32) {
      const yy = y + Math.sin(x * 0.02 + t * (1 + storm) + row * 1.7) * (2 + storm * 4);
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // the Wren, running for home: her distance is the storm clock made visible
  const cables = wrenCables(s);
  const shipX = 210 + (9 - cables) * 62;
  const shipY = 468 + Math.sin(t * 1.3) * 3;
  ctx.save();
  ctx.translate(shipX, shipY);
  ctx.fillStyle = '#0c1420';
  ctx.beginPath();
  ctx.moveTo(-52, 0); ctx.lineTo(52, 0); ctx.lineTo(38, 14); ctx.lineTo(-38, 14);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(-30, -16, 52, 16);
  ctx.fillRect(8, -34, 7, 34);
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath(); ctx.arc(-6, -22, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // the cliff and the lighthouse, right hand, lamp dark until it must not be
  ctx.fillStyle = '#131c2b';
  ctx.beginPath();
  ctx.moveTo(950, 752); ctx.lineTo(1010, 420); ctx.lineTo(1064, 260); ctx.lineTo(1096, 130);
  ctx.lineTo(1280, 110); ctx.lineTo(1280, 752); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#1d2c42';
  ctx.beginPath();
  ctx.moveTo(950, 752); ctx.lineTo(1010, 420); ctx.lineTo(1030, 340); ctx.lineTo(990, 560); ctx.lineTo(1010, 752);
  ctx.closePath(); ctx.fill();
  // tower
  ctx.fillStyle = '#c8c2b2';
  ctx.fillRect(1122, 148, 62, 190);
  ctx.fillStyle = '#a33c34';
  ctx.fillRect(1122, 196, 62, 26);
  ctx.fillStyle = '#22293a';
  ctx.fillRect(1114, 116, 78, 34);
  if (s.lampStage >= 3) {
    const glow = ctx.createRadialGradient(1153, 133, 2, 1153, 133, 60);
    glow.addColorStop(0, 'rgba(255, 214, 130, 0.95)');
    glow.addColorStop(1, 'rgba(255, 214, 130, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(1090, 70, 130, 130);
    ctx.fillStyle = '#ffd98a';
  } else ctx.fillStyle = '#39445c';
  ctx.fillRect(1142, 122, 22, 22);
  // the quay and its furniture
  ctx.fillStyle = '#232d3d';
  ctx.fillRect(0, 692, W, 60);
  ctx.fillStyle = 'rgba(200, 220, 240, 0.07)';
  ctx.fillRect(0, 692, W, 5);
  // mailbox on its post
  ctx.fillStyle = '#31435f';
  ctx.fillRect(186, 540, 12, 152);
  ctx.fillStyle = '#7a2f28';
  rr(ctx, 150, 466, 92, 84, 8); ctx.fill();
  ctx.fillStyle = '#5d231e';
  rr(ctx, 150, 466, 92, 20, 8); ctx.fill();
  ctx.fillStyle = '#d8b25c';
  ctx.fillRect(188, 512, 16, 10);
  // harbour pump
  ctx.fillStyle = '#2c3e55';
  ctx.fillRect(448, 560, 16, 132);
  ctx.beginPath(); ctx.arc(456, 552, 20, Math.PI, 0); ctx.fill();
  ctx.strokeStyle = '#2c3e55'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(456, 540); ctx.lineTo(492, 512); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(470, 560); ctx.lineTo(500, 586); ctx.stroke();
  // the bell in its A-frame
  ctx.strokeStyle = '#3a2c1c'; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(884, 450); ctx.lineTo(932, 300); ctx.lineTo(980, 450); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(872, 306); ctx.lineTo(992, 306); ctx.stroke();
  ctx.fillStyle = '#a8842f';
  ctx.beginPath();
  ctx.moveTo(932, 318);
  ctx.quadraticCurveTo(958, 356, 956, 398);
  ctx.lineTo(966, 414); ctx.lineTo(898, 414); ctx.lineTo(908, 398);
  ctx.quadraticCurveTo(906, 356, 932, 318);
  ctx.fill();
  ctx.fillStyle = '#6e5518';
  ctx.beginPath(); ctx.arc(932, 420, 7, 0, Math.PI * 2); ctx.fill();
  // telescope on its plinth, watching the strait
  ctx.fillStyle = '#2c3e55';
  ctx.fillRect(1096, 540, 44, 152);
  ctx.save();
  ctx.translate(1118, 512);
  ctx.rotate(-0.32);
  ctx.fillStyle = '#8a6f35';
  ctx.fillRect(-52, -9, 96, 18);
  ctx.fillStyle = '#d8b25c';
  ctx.fillRect(38, -11, 12, 22);
  ctx.restore();
  // gulls, gone quiet, riding the wind high up
  ctx.strokeStyle = 'rgba(230, 236, 244, 0.6)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i += 1) {
    const gx = 180 + i * 150 + Math.sin(t * 0.4 + i * 2) * 26;
    const gy = 90 + i * 34 + Math.cos(t * 0.55 + i) * 8;
    const flap = Math.sin(t * 6 + i * 1.8) * 5;
    ctx.beginPath();
    ctx.moveTo(gx - 13, gy + flap); ctx.quadraticCurveTo(gx, gy - 6, gx, gy);
    ctx.quadraticCurveTo(gx, gy - 6, gx + 13, gy + flap);
    ctx.stroke();
  }
}

// ------------------------------------------------------------------- cottage
function paintCottage(ctx, s, t) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, H, [[0, '#4b3520'], [1, '#2e2015']]);
  ctx.fillRect(0, 0, W, H);
  // beams
  ctx.fillStyle = '#241708';
  ctx.fillRect(0, 84, W, 18);
  ctx.fillRect(210, 0, 20, 102);
  ctx.fillRect(760, 0, 20, 102);
  // floorboards
  ctx.fillStyle = '#3d2b18';
  ctx.fillRect(0, 640, W, 160);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i += 1) {
    ctx.beginPath(); ctx.moveTo(0, 668 + i * 22); ctx.lineTo(W, 668 + i * 22); ctx.stroke();
  }
  // window, with the storm at it
  ctx.fillStyle = '#16263f';
  ctx.fillRect(430, 130, 200, 220);
  ctx.strokeStyle = '#241708'; ctx.lineWidth = 10; ctx.strokeRect(430, 130, 200, 220);
  ctx.beginPath(); ctx.moveTo(530, 130); ctx.lineTo(530, 350); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(430, 240); ctx.lineTo(630, 240); ctx.stroke();
  ctx.strokeStyle = 'rgba(190, 210, 235, 0.4)'; ctx.lineWidth = 1.4;
  for (let i = 0; i < 12; i += 1) {
    const x = 440 + rnd(i * 3 + 9) * 180;
    const y = 140 + ((rnd(i * 7 + 4) * 200 + t * 190) % 200);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 12); ctx.stroke();
  }
  // stair doorway, left, going up into the dark
  ctx.fillStyle = '#0d0906';
  ctx.fillRect(44, 116, 142, 300);
  ctx.strokeStyle = '#241708'; ctx.lineWidth = 8; ctx.strokeRect(44, 116, 142, 300);
  ctx.fillStyle = '#1c130a';
  for (let i = 0; i < 4; i += 1) ctx.fillRect(58 + i * 6, 380 - i * 62, 118, 12);
  // the storm lantern on its hook
  ctx.strokeStyle = '#191008'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(256, 240); ctx.lineTo(256, 296); ctx.stroke();
  ctx.fillStyle = '#2c2c34';
  rr(ctx, 236, 296, 40, 58, 5); ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath(); ctx.arc(256, 326, 7 + Math.sin(t * 7) * 1.2, 0, Math.PI * 2); ctx.fill();
  // the sea-chest, brass-bound
  ctx.fillStyle = '#5d3d1e';
  rr(ctx, 330, 486, 224, 130, 10); ctx.fill();
  ctx.fillStyle = '#6e4a26';
  ctx.beginPath();
  ctx.moveTo(330, 486); ctx.quadraticCurveTo(442, 440, 554, 486); ctx.lineTo(554, 506); ctx.lineTo(330, 506);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8a6f35';
  ctx.fillRect(352, 452, 14, 164); ctx.fillRect(518, 452, 14, 164); ctx.fillRect(330, 540, 224, 12);
  ctx.beginPath(); ctx.arc(442, 546, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a2a10';
  ctx.beginPath(); ctx.arc(442, 546, 5, 0, Math.PI * 2); ctx.fill();
  // trapdoor in the floor
  ctx.fillStyle = '#2c1e10';
  ctx.fillRect(596, 648, 176, 46);
  ctx.strokeStyle = '#191008'; ctx.lineWidth = 3; ctx.strokeRect(596, 648, 176, 46);
  ctx.strokeStyle = '#8a8f99'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(684, 672, 12, Math.PI, 0); ctx.stroke();
  // doormat
  ctx.fillStyle = '#6b4a2f';
  rr(ctx, 806, 654, 176, 34, 6); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 2;
  for (let i = 1; i < 5; i += 1) { ctx.beginPath(); ctx.moveTo(806 + i * 35, 654); ctx.lineTo(806 + i * 35, 688); ctx.stroke(); }
  // the stove, right, with its embers and — if she hasn't taken it — the kettle
  ctx.fillStyle = '#1d1d22';
  rr(ctx, 1096, 442, 184, 178, 10); ctx.fill();
  ctx.fillRect(1180, 300, 26, 142);
  const ember = 0.6 + Math.sin(t * 9) * 0.18 + Math.sin(t * 23) * 0.1;
  ctx.fillStyle = `rgba(255, ${Math.floor(120 + ember * 60)}, 40, ${0.55 + ember * 0.3})`;
  rr(ctx, 1140, 540, 96, 52, 6); ctx.fill();
  ctx.fillStyle = '#0c0c10';
  rr(ctx, 1146, 546, 84, 40, 5); ctx.fill();
  ctx.fillStyle = `rgba(255, 150, 50, ${ember})`;
  ctx.beginPath(); ctx.ellipse(1188, 572, 26, 9, 0, 0, Math.PI * 2); ctx.fill();
  if (!s.inventory.includes('kettle')) {
    ctx.fillStyle = '#3c4453';
    ctx.beginPath(); ctx.arc(1189, 428, 26, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#9aa7b8'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.arc(1189, 420, 24, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
    if (s.kettleHot) {
      ctx.strokeStyle = 'rgba(240, 240, 235, 0.55)'; ctx.lineWidth = 2.4;
      for (let i = 0; i < 3; i += 1) {
        const yy = 396 - i * 12 - ((t * 16) % 12);
        ctx.beginPath(); ctx.arc(1182 + i * 7, yy, 4 + i * 1.6, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
      }
    }
  }
  // the cottage door, right of the window's far side — out to the harbour
  ctx.fillStyle = '#3a2716';
  ctx.fillRect(1150, 120, 110, 230);
  ctx.strokeStyle = '#241708'; ctx.lineWidth = 6; ctx.strokeRect(1150, 120, 110, 230);
  ctx.fillStyle = '#d8b25c';
  ctx.beginPath(); ctx.arc(1172, 240, 5, 0, Math.PI * 2); ctx.fill();
  // the stove's warmth pools on the wall behind the old man's chair
  const warmth = ctx.createRadialGradient(1100, 540, 30, 1100, 540, 320);
  warmth.addColorStop(0, 'rgba(255, 166, 66, 0.16)');
  warmth.addColorStop(1, 'rgba(255, 166, 66, 0)');
  ctx.fillStyle = warmth;
  ctx.fillRect(760, 220, 520, 532);
  // Old Tam, in his chair by the stove's warmth (drawn after the room)
  drawTam(ctx, 1050, 700, t);
}

// -------------------------------------------------------------------- cellar
function paintCellar(ctx, s, t, miraX, miraY) {
  ctx.fillStyle = '#05080f';
  ctx.fillRect(0, 0, W, H);
  // what the lantern shows, and no more
  const glow = ctx.createRadialGradient(miraX, miraY - 60, 30, miraX, miraY - 60, 360);
  glow.addColorStop(0, 'rgba(255, 205, 120, 0.34)');
  glow.addColorStop(0.55, 'rgba(180, 140, 80, 0.13)');
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  // stone walls inside the light
  ctx.save();
  ctx.beginPath(); ctx.arc(miraX, miraY - 60, 360, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = '#141c28';
  ctx.fillRect(0, 0, W, 640);
  ctx.strokeStyle = 'rgba(120, 140, 165, 0.16)'; ctx.lineWidth = 3;
  for (let y = 90; y < 620; y += 76) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    for (let x = ((y / 76) % 2) * 90; x < W; x += 180) {
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 76); ctx.stroke();
    }
  }
  // the ladder, up into a blade of light from the trapdoor
  ctx.fillStyle = 'rgba(255, 220, 150, 0.13)';
  ctx.beginPath();
  ctx.moveTo(1158, 60); ctx.lineTo(1250, 60); ctx.lineTo(1270, 640); ctx.lineTo(1130, 640);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#4a3a20'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(1168, 620); ctx.lineTo(1168, 190); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(1244, 620); ctx.lineTo(1244, 190); ctx.stroke();
  ctx.lineWidth = 7;
  for (let i = 0; i < 6; i += 1) { ctx.beginPath(); ctx.moveTo(1168, 570 - i * 66); ctx.lineTo(1244, 570 - i * 66); ctx.stroke(); }
  // the boat hook on its nails
  if (!s.inventory.includes('hook')) {
    ctx.strokeStyle = '#c8b28a'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(132, 500); ctx.lineTo(168, 330); ctx.stroke();
    ctx.strokeStyle = '#d8b25c';
    ctx.beginPath(); ctx.arc(176, 322, 13, Math.PI * 0.9, Math.PI * 2.2); ctx.stroke();
  }
  // the drowned locker
  ctx.fillStyle = '#233527';
  rr(ctx, 404, 462, 176, 138, 6); ctx.fill();
  ctx.strokeStyle = '#121f16'; ctx.lineWidth = 5; ctx.strokeRect(404, 462, 176, 138);
  ctx.beginPath(); ctx.moveTo(404, 531); ctx.lineTo(580, 531); ctx.stroke();
  ctx.fillStyle = s.lockerOpen ? '#0c130d' : '#8a6f35';
  ctx.beginPath(); ctx.arc(492, 531, 11, 0, Math.PI * 2); ctx.fill();
  // barrels
  for (const bx of [676, 764]) {
    ctx.fillStyle = '#4a341e';
    ctx.beginPath(); ctx.ellipse(bx, 512, 42, 88, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#2c1e10'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(bx - 42, 470); ctx.lineTo(bx + 42, 470); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(bx - 42, 552); ctx.lineTo(bx + 42, 552); ctx.stroke();
  }
  // the flood, and the cask riding it
  ctx.fillStyle = 'rgba(16, 42, 62, 0.92)';
  ctx.fillRect(0, 600, W, 152);
  ctx.strokeStyle = 'rgba(170, 205, 235, 0.3)'; ctx.lineWidth = 1.6;
  for (let row = 0; row < 4; row += 1) {
    const y = 618 + row * 32;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 40) {
      const yy = y + Math.sin(x * 0.03 + t * 1.6 + row * 2.2) * 2.4;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  if (!s.caskTaken) {
    const bobY = 574 + Math.sin(t * 1.5) * 5;
    ctx.save();
    ctx.translate(1006, bobY);
    ctx.rotate(Math.sin(t * 1.1) * 0.05);
    ctx.fillStyle = '#7a5a34';
    ctx.beginPath(); ctx.ellipse(0, 0, 62, 40, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#54391d'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-60, -14); ctx.lineTo(60, -14); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-60, 14); ctx.lineTo(60, 14); ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);
}

// ----------------------------------------------------------------- lamp room
function paintLampRoom(ctx, s, t) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, H, [[0, '#1a2233'], [1, '#0d1220']]);
  ctx.fillRect(0, 0, W, H);
  // curved wall panels, suggesting the round room
  ctx.strokeStyle = 'rgba(150, 170, 200, 0.10)'; ctx.lineWidth = 3;
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath(); ctx.arc(640, 900, 420 + i * 130, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  }
  // floor grating
  ctx.fillStyle = '#141a28';
  ctx.fillRect(0, 640, W, 160);
  ctx.strokeStyle = 'rgba(160, 180, 210, 0.13)'; ctx.lineWidth = 2;
  for (let x = 0; x < W; x += 46) { ctx.beginPath(); ctx.moveTo(x, 640); ctx.lineTo(x - 30, 800); ctx.stroke(); }
  // the great window onto the strait
  ctx.fillStyle = '#0e2036';
  ctx.fillRect(948, 140, 228, 268);
  ctx.strokeStyle = '#39445c'; ctx.lineWidth = 8; ctx.strokeRect(948, 140, 228, 268);
  ctx.beginPath(); ctx.moveTo(1062, 140); ctx.lineTo(1062, 408); ctx.stroke();
  ctx.strokeStyle = 'rgba(220, 235, 245, 0.3)'; ctx.lineWidth = 1.5;
  for (let row = 0; row < 4; row += 1) {
    const y = 330 + row * 18;
    ctx.beginPath();
    for (let x = 956; x <= 1168; x += 26) {
      const yy = y + Math.sin(x * 0.05 + t * 2 + row) * 2;
      if (x === 956) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  const cables = wrenCables(s);
  const wx = 1150 - (9 - cables) * 20;
  ctx.fillStyle = '#060b14';
  ctx.beginPath();
  ctx.moveTo(wx - 26, 322); ctx.lineTo(wx + 26, 322); ctx.lineTo(wx + 18, 332); ctx.lineTo(wx - 18, 332);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath(); ctx.arc(wx, 316, 2.6, 0, Math.PI * 2); ctx.fill();
  // stair doorway down
  ctx.fillStyle = '#070a12';
  ctx.fillRect(52, 420, 112, 190);
  ctx.strokeStyle = '#39445c'; ctx.lineWidth = 6; ctx.strokeRect(52, 420, 112, 190);
  // the logbook table
  ctx.fillStyle = '#3a2a16';
  ctx.fillRect(190, 560, 128, 14);
  ctx.fillRect(202, 574, 10, 66); ctx.fillRect(296, 574, 10, 66);
  ctx.fillStyle = '#e8e2cf';
  ctx.save();
  ctx.translate(254, 548); ctx.rotate(-0.06);
  ctx.fillRect(-34, -8, 68, 18);
  ctx.strokeStyle = '#8a2f28'; ctx.lineWidth = 3; ctx.strokeRect(-34, -8, 68, 18);
  ctx.restore();
  // the lamp itself, centre stage
  const cx = 640;
  ctx.fillStyle = '#232c40';
  ctx.fillRect(cx - 90, 470, 180, 26);
  ctx.fillRect(cx - 60, 496, 120, 144);
  ctx.fillStyle = '#39445c';
  ctx.fillRect(cx - 96, 458, 192, 14);
  // oil reservoir: amber when filled
  ctx.fillStyle = s.lampStage >= 1 ? '#b57708' : '#1a2233';
  rr(ctx, cx - 46, 400, 92, 60, 8); ctx.fill();
  ctx.strokeStyle = '#59637c'; ctx.lineWidth = 3; ctx.strokeRect(cx - 46, 400, 92, 60);
  // the flame, when there is one
  if (s.lampStage >= 3) {
    const flick = Math.sin(t * 13) * 3 + Math.sin(t * 29) * 1.6;
    const glow = ctx.createRadialGradient(cx, 372, 4, cx, 372, 190);
    glow.addColorStop(0, 'rgba(255, 216, 130, 0.55)');
    glow.addColorStop(1, 'rgba(255, 216, 130, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 200, 170, 400, 400);
    ctx.fillStyle = '#ffca55';
    ctx.beginPath();
    ctx.moveTo(cx - 10, 396);
    ctx.quadraticCurveTo(cx - 12, 360 + flick, cx, 336 + flick);
    ctx.quadraticCurveTo(cx + 12, 360 + flick, cx + 10, 396);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff3c8';
    ctx.beginPath(); ctx.ellipse(cx, 382, 4.6, 10, 0, 0, Math.PI * 2); ctx.fill();
  }
  // the great lens: prism rings in a brass frame, filmed until polished
  ctx.strokeStyle = '#8a6f35'; ctx.lineWidth = 7;
  ctx.strokeRect(cx - 58, 196, 116, 150);
  for (let i = 0; i < 5; i += 1) {
    const y = 210 + i * 26;
    ctx.fillStyle = s.lampStage >= 2
      ? `rgba(190, 225, 250, ${0.20 + (s.lampStage >= 3 ? 0.22 : 0)})`
      : 'rgba(200, 205, 195, 0.30)';
    ctx.beginPath();
    ctx.moveTo(cx - 52, y + 22);
    ctx.quadraticCurveTo(cx, y - 8, cx + 52, y + 22);
    ctx.lineTo(cx + 52, y + 26); ctx.lineTo(cx - 52, y + 26);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#232c40';
  ctx.beginPath();
  ctx.moveTo(cx - 70, 196); ctx.lineTo(cx + 70, 196); ctx.lineTo(cx + 44, 164); ctx.lineTo(cx - 44, 164);
  ctx.closePath(); ctx.fill();
  // the beam, once aimed: a slow sweep of light across the room and out
  if (s.lampStage >= 4) {
    const ang = Math.sin(t * 0.45) * 0.5 - 0.15;
    ctx.save();
    ctx.translate(cx, 270);
    ctx.rotate(ang);
    const beam = ctx.createLinearGradient(0, 0, 900, 0);
    beam.addColorStop(0, 'rgba(255, 224, 150, 0.5)');
    beam.addColorStop(1, 'rgba(255, 224, 150, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(40, -14); ctx.lineTo(920, -120); ctx.lineTo(920, 120); ctx.lineTo(40, 14);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
}

// ------------------------------------------------------------------ overlays
function paintTelescope(ctx, s, t) {
  ctx.fillStyle = 'rgba(4, 6, 12, 0.92)';
  ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.beginPath(); ctx.arc(640, 376, 265, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = grad(ctx, 0, 110, 0, 640, [[0, '#274a6b'], [0.6, '#1d4258'], [1, '#0d2438']]);
  ctx.fillRect(375, 110, 530, 530);
  ctx.strokeStyle = 'rgba(220, 235, 245, 0.4)'; ctx.lineWidth = 2;
  for (let row = 0; row < 6; row += 1) {
    const y = 420 + row * 30;
    ctx.beginPath();
    for (let x = 380; x <= 900; x += 30) {
      const yy = y + Math.sin(x * 0.03 + t * 2 + row * 1.6) * 3;
      if (x === 380) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // the Wren, large now: hull, funnel, one brave lantern
  const bob = Math.sin(t * 1.4) * 5;
  ctx.save();
  ctx.translate(640, 408 + bob);
  ctx.fillStyle = '#0a1220';
  ctx.beginPath();
  ctx.moveTo(-170, 0); ctx.lineTo(170, 0); ctx.lineTo(130, 42); ctx.lineTo(-130, 42);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(-105, -52, 170, 52);
  ctx.fillRect(30, -96, 26, 96);
  ctx.fillStyle = '#ffd98a';
  for (const [lx, ly] of [[-70, -30], [-30, -30], [10, -30], [-50, -64]]) {
    ctx.beginPath(); ctx.arc(lx, ly, 5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  ctx.restore();
  ctx.strokeStyle = '#8a6f35'; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.arc(640, 376, 265, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#f6f1e3';
  ctx.font = 'italic 21px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(`The Wren — ${wrenCables(s)} cables out, and the sea standing up in her road.`, 640, 700);
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = 'rgba(246, 241, 227, 0.6)';
  ctx.fillText('Click to lower the telescope', 640, 730);
}

function paintChest(ctx, s) {
  ctx.fillStyle = 'rgba(6, 5, 10, 0.9)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#5d3d1e';
  rr(ctx, 340, 210, 600, 380, 16); ctx.fill();
  ctx.fillStyle = '#6e4a26';
  ctx.beginPath();
  ctx.moveTo(340, 226); ctx.quadraticCurveTo(640, 130, 940, 226); ctx.lineTo(940, 262); ctx.lineTo(340, 262);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8a6f35';
  ctx.fillRect(392, 150, 22, 440); ctx.fillRect(866, 150, 22, 440);
  ctx.fillStyle = '#f6f1e3';
  ctx.font = 'italic 22px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Four brass drums. "The year she first shone." Click a drum to turn it.', 640, 300);
  // the drums
  for (let i = 0; i < 4; i += 1) {
    const x = 452 + i * 104;
    ctx.fillStyle = '#2c2012';
    rr(ctx, x, 356, 84, 128, 10); ctx.fill();
    ctx.strokeStyle = '#8a6f35'; ctx.lineWidth = 3; ctx.strokeRect(x, 356, 84, 128);
    ctx.fillStyle = '#3d2c14';
    ctx.fillRect(x + 6, 356 + 44, 72, 40);
    ctx.fillStyle = '#ffd98a';
    ctx.font = '700 44px Georgia, serif';
    ctx.fillText(String(s.chestDrums[i]), x + 42, 436);
    ctx.fillStyle = 'rgba(255, 217, 138, 0.5)';
    ctx.font = '700 26px Georgia, serif';
    ctx.fillText(String((s.chestDrums[i] + 9) % 10), x + 42, 392);
    ctx.fillText(String((s.chestDrums[i] + 1) % 10), x + 42, 472);
  }
  ctx.fillStyle = 'rgba(246, 241, 227, 0.6)';
  ctx.font = '16px Georgia, serif';
  ctx.fillText('Click elsewhere to step back', 640, 556);
}

export function chestDrumAt(x, y) {
  if (y < 356 || y > 484) return -1;
  for (let i = 0; i < 4; i += 1) {
    const dx = 452 + i * 104;
    if (x >= dx && x <= dx + 84) return i;
  }
  return -1;
}

// ----------------------------------------------------------------------- UI
function paintStormMeter(ctx, s) {
  ctx.save();
  ctx.fillStyle = 'rgba(8, 10, 20, 0.72)';
  rr(ctx, 16, 14, 348, 40, 20); ctx.fill();
  ctx.strokeStyle = 'rgba(246, 241, 227, 0.25)'; ctx.lineWidth = 1.5; ctx.stroke();
  // little storm cloud
  ctx.fillStyle = '#aebdd2';
  ctx.beginPath();
  ctx.arc(42, 38, 9, 0, Math.PI * 2); ctx.arc(56, 34, 12, 0, Math.PI * 2); ctx.arc(70, 39, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.moveTo(58, 42); ctx.lineTo(50, 54); ctx.lineTo(57, 54); ctx.lineTo(52, 64); ctx.lineTo(64, 50); ctx.lineTo(57, 50);
  ctx.closePath(); ctx.fill();
  // the bar: gusts spent against the budget
  ctx.fillStyle = 'rgba(246, 241, 227, 0.18)';
  rr(ctx, 84, 26, 130, 10, 5); ctx.fill();
  const share = stormShare(s);
  ctx.fillStyle = share > 0.75 ? '#c52d28' : share > 0.45 ? '#d88a2e' : '#7fb069';
  if (share > 0) { rr(ctx, 84, 26, Math.max(10, 130 * share), 10, 5); ctx.fill(); }
  ctx.fillStyle = '#f6f1e3';
  ctx.font = '600 15.5px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`The Wren: ${wrenCables(s)} cables out`, 226, 35);
  ctx.restore();
}

function paintDialogue(ctx, dialogue, t, choiceHover) {
  const boxY = 592;
  ctx.save();
  ctx.fillStyle = 'rgba(10, 13, 26, 0.92)';
  rr(ctx, 26, boxY, 1228, STRIP_Y - boxY - 8, 12); ctx.fill();
  ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 2; ctx.stroke();

  if (dialogue.choosing) {
    ctx.fillStyle = '#ffd98a';
    ctx.font = '700 16px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('MIRA — say:', 52, boxY + 30);
    dialogue.choices.forEach((choice, i) => {
      const y = boxY + 58 + i * 25;
      if (i === choiceHover) {
        ctx.fillStyle = 'rgba(201, 168, 106, 0.25)';
        ctx.fillRect(44, y - 14, 1150, 23);
      }
      ctx.fillStyle = i === choiceHover ? '#ffe9b0' : '#f6f1e3';
      ctx.font = '19px Georgia, serif';
      ctx.fillText(`— ${choice.text}`, 58, y);
    });
    ctx.restore();
    return;
  }

  const line = dialogue.current();
  if (!line) { ctx.restore(); return; }
  if (line.who) {
    ctx.fillStyle = line.who === 'MIRA' ? '#7d2a26' : '#274b73';
    rr(ctx, 46, boxY + 14, ctx.measureText(line.who).width + 66, 26, 6);
    ctx.fill();
    ctx.fillStyle = '#f6f1e3';
    ctx.font = '700 15px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(line.who, 60, boxY + 32);
  }
  ctx.font = '21px Georgia, serif';
  ctx.fillStyle = '#f6f1e3';
  ctx.textAlign = 'left';
  const wrapped = wrapText(ctx, line.text, 1140);
  wrapped.slice(0, 4).forEach((text, i) => ctx.fillText(text, 58, boxY + 74 + i * 27));
  if (dialogue.isLineComplete()) {
    ctx.fillStyle = `rgba(255, 217, 138, ${0.55 + Math.sin(t * 5) * 0.35})`;
    ctx.font = '15px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('click ▾', 1224, boxY + 138);
  }
  ctx.restore();
}

function paintCursor(ctx, env) {
  const { x, y } = env.mouse;
  ctx.save();
  if (env.label) {
    ctx.strokeStyle = '#ffd98a';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath(); ctx.arc(x, y, 2.4, 0, Math.PI * 2); ctx.fill();
    ctx.font = '600 16.5px Georgia, serif';
    const w = ctx.measureText(env.label).width + 22;
    const lx = Math.min(x + 16, W - w - 6);
    const ly = y > 70 ? y - 40 : y + 18;
    ctx.fillStyle = 'rgba(8, 10, 20, 0.88)';
    rr(ctx, lx, ly, w, 27, 13); ctx.fill();
    ctx.strokeStyle = 'rgba(255, 217, 138, 0.6)'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.fillStyle = '#f6f1e3';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(env.label, lx + 11, ly + 14.5);
  } else {
    ctx.strokeStyle = 'rgba(246, 241, 227, 0.85)';
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(x, y, 6.5, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = 'rgba(246, 241, 227, 0.9)';
    ctx.beginPath(); ctx.arc(x, y, 1.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function paintGlints(ctx, scene, s, t) {
  ctx.save();
  scene.hotspots.forEach((h, i) => {
    if (!h.visible(s)) return;
    const cx = h.rect[0] + h.rect[2] / 2;
    const cy = h.rect[1] + 12;
    const a = 0.35 + 0.3 * Math.sin(t * 2.2 + i * 1.35);
    ctx.strokeStyle = `rgba(255, 224, 150, ${a})`;
    ctx.lineWidth = 1.6;
    const r = 6 + Math.sin(t * 2.2 + i * 1.35) * 1.6;
    ctx.beginPath();
    ctx.moveTo(cx - r, cy); ctx.lineTo(cx + r, cy);
    ctx.moveTo(cx, cy - r); ctx.lineTo(cx, cy + r);
    ctx.stroke();
  });
  ctx.restore();
}

// -------------------------------------------------------------------- screens
function paintTitle(ctx, s, t) {
  paintHarbour(ctx, { ...s, gusts: 10, lampStage: 0 }, t);
  ctx.fillStyle = 'rgba(6, 8, 16, 0.45)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f6f1e3';
  ctx.font = '700 64px Georgia, serif';
  ctx.fillText('THE LAST LIGHT', 640, 250);
  ctx.fillText('OF GULL ROCK', 640, 326);
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillText('a point and click adventure in one storm', 640, 376);
  ctx.fillStyle = `rgba(246, 241, 227, ${0.6 + Math.sin(t * 2.4) * 0.3})`;
  ctx.font = '600 21px Georgia, serif';
  ctx.fillText('Click to begin the night', 640, 470);
  drawMira(ctx, 330, 692, 1.15, t, 1, false);
}

function paintEnd(ctx, s, t, kind) {
  if (kind === 'win') {
    paintLampRoom(ctx, s, t);
    ctx.fillStyle = 'rgba(10, 14, 10, 0.35)';
    ctx.fillRect(0, 0, W, H);
  } else {
    paintHarbour(ctx, { ...s, gusts: GUST_BUDGET, lampStage: 0 }, t);
    ctx.fillStyle = 'rgba(2, 3, 8, 0.62)';
    ctx.fillRect(0, 0, W, H);
  }
  ctx.save();
  ctx.fillStyle = 'rgba(8, 10, 20, 0.88)';
  rr(ctx, 290, 216, 700, 330, 16); ctx.fill();
  ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = kind === 'win' ? '#ffd98a' : '#c8d4e4';
  ctx.font = '700 44px Georgia, serif';
  ctx.fillText(kind === 'win' ? 'ALL WELL' : 'THE SEA KEEPS THE WREN', 640, 292);
  ctx.fillStyle = '#f6f1e3';
  ctx.font = 'italic 20px Georgia, serif';
  const lines = kind === 'win'
    ? [s.winLine,
      `The lamp was lit with ${s.gusts} of ${GUST_BUDGET} gusts to spare her — ` +
      `${Math.max(0, GUST_BUDGET - s.gusts)} still in hand when the beam went out.`]
    : ['The Wren struck the reef in the dark, within sight of an unlit lamp.',
      'Some nights are lost. The keepers light the next one better.'];
  lines.forEach((text, i) => {
    wrapText(ctx, text, 620).forEach((wrapped, j) => {
      ctx.fillText(wrapped, 640, 344 + i * 56 + j * 26);
    });
  });
  ctx.fillStyle = `rgba(255, 217, 138, ${0.6 + Math.sin(t * 2.4) * 0.3})`;
  ctx.font = '600 19px Georgia, serif';
  ctx.fillText('Click — or press R — to play the night again', 640, 512);
  ctx.restore();
}

// ------------------------------------------------------------------ the draw
export function draw(ctx, env) {
  const { s, t, walker } = env;
  ctx.clearRect(0, 0, W, H);
  if (s.screen === 'title') { paintTitle(ctx, s, t); paintCursor(ctx, env); return; }
  if (s.screen === 'win' || s.screen === 'lose') {
    paintEnd(ctx, s, t, s.screen);
    paintCursor(ctx, env);
    return;
  }
  if (s.scene === 'harbour') paintHarbour(ctx, s, t);
  else if (s.scene === 'cottage') paintCottage(ctx, s, t);
  else if (s.scene === 'cellar') paintCellar(ctx, s, t, walker.x, walker.y);
  else if (s.scene === 'lamp') paintLampRoom(ctx, s, t);

  drawMira(ctx, walker.x, walker.y, env.sceneDef.miraScale, walker.phase, walker.dir, walker.walking);
  if (s.scene === 'cellar') {    // the lantern in her hand: a small brave country of light
    const glow = ctx.createRadialGradient(walker.x + 16, walker.y - 62, 4, walker.x + 16, walker.y - 62, 90);
    glow.addColorStop(0, 'rgba(255, 214, 130, 0.5)');
    glow.addColorStop(1, 'rgba(255, 214, 130, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(walker.x - 90, walker.y - 160, 200, 200);
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath(); ctx.arc(walker.x + 16 * walker.dir, walker.y - 62, 4.4, 0, Math.PI * 2); ctx.fill();
  }

  // weather belongs outdoors: the harbour takes the rain, the rooms do not
  if (s.scene === 'harbour') {
    drawRain(ctx, stormShare(s), t);
    drawLightning(ctx, stormShare(s), t);
  }

  if (!env.dialogue.active && !s.overlay) paintGlints(ctx, env.sceneDef, s, t);
  if (s.overlay === 'telescope') paintTelescope(ctx, s, t);
  if (s.overlay === 'chest') paintChest(ctx, s);

  paintStormMeter(ctx, s);
  ctx.fillStyle = 'rgba(246, 241, 227, 0.55)';
  ctx.font = '14.5px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(env.muted ? 'M — sound off' : 'M — sound on', 1264, 34);

  if (env.dialogue.active) paintDialogue(ctx, env.dialogue, t, env.choiceHover);
  drawInventory(ctx, s, env.hoverSlot, t);
  paintCursor(ctx, env);
}

export { paintDialogue };
