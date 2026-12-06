// The painter: every pixel of Gull Rock is drawn here in canvas code — dusk skies,
// stone and brass, a girl in a yellow oilskin and a red scarf, an old keeper by his stove.
// No image files anywhere; the painted look comes from layered gradients and shapes.

import { VIEW_WIDTH, VIEW_HEIGHT, SCENE_HEIGHT, FLOOR_Y, hotspotsForScene } from './world.js';
import { INVENTORY_Y, INVENTORY_HEIGHT, SLOTS_X, SLOT_SIZE, slotRect } from './inventory.js';
import { DIALOGUE_BOX, visibleDialogueText } from './dialogue.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WIN = 'win';

/** Deterministic speckles: the same grain every frame, so the paint never flickers. */
function mulberry32(seed) {
  let value = seed >>> 0;
  return () => {
    value = (value + 0x6d2b79f5) >>> 0;
    let t = value;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const grainRandom = mulberry32(20261206);
const GRAIN = [];
for (let i = 0; i < 260; i += 1) {
  GRAIN.push({ x: grainRandom() * VIEW_WIDTH, y: grainRandom() * SCENE_HEIGHT, r: 0.6 + grainRandom() * 1.8, a: 0.03 + grainRandom() * 0.06 });
}

/** Rounded rectangle path. */
function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** A vertical gradient fill for a rectangle. */
function verticalGradient(ctx, x, y, w, h, top, bottom) {
  const gradient = ctx.createLinearGradient(x, y, x, y + h);
  gradient.addColorStop(0, top);
  gradient.addColorStop(1, bottom);
  return gradient;
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function paintGrain() {
    ctx.save();
    for (const speck of GRAIN) {
      ctx.globalAlpha = speck.a;
      ctx.fillStyle = '#fff2cf';
      ctx.beginPath();
      ctx.arc(speck.x, speck.y, speck.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  /** The dusk sky over the sea, with a low sun-band and drifting cloud bars. */
  function paintDuskSky(x, y, w, h, time) {
    ctx.fillStyle = verticalGradient(ctx, x, y, w, h, '#2b2350', '#c96a3b');
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#e8a34c';
    ctx.globalAlpha = 0.55;
    ctx.fillRect(x, y + h * 0.62, w, 10);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#3a2f66';
    for (let i = 0; i < 4; i += 1) {
      const cloudY = y + 30 + i * 46;
      const drift = ((time * 6 + i * 190) % (w + 320)) - 160;
      ctx.globalAlpha = 0.5;
      ctx.beginPath();
      ctx.ellipse(drift, cloudY, 150, 14, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  /** The sea: dark bands with pale wave lines that crawl with time. */
  function paintSea(x, y, w, h, time) {
    ctx.fillStyle = verticalGradient(ctx, x, y, w, h, '#1d2f4d', '#0c1626');
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = 'rgba(214, 226, 240, 0.35)';
    ctx.lineWidth = 2;
    for (let row = 0; row < 5; row += 1) {
      const waveY = y + 12 + row * ((h - 20) / 4);
      ctx.beginPath();
      for (let px = x; px <= x + w; px += 16) {
        const wave = Math.sin((px + time * 40 + row * 70) / 46) * 4;
        if (px === x) ctx.moveTo(px, waveY + wave);
        else ctx.lineTo(px, waveY + wave);
      }
      ctx.stroke();
    }
  }

  /** Rain streaks falling past the window. */
  function paintRain(x, y, w, h, time) {
    ctx.strokeStyle = 'rgba(200, 215, 235, 0.4)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 26; i += 1) {
      const rx = x + ((i * 97 + time * 160) % w);
      const ry = y + ((i * 53 + time * 420) % h);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 6, ry + 18);
      ctx.stroke();
    }
  }

  /** Mira: yellow oilskin coat, red scarf, dark hair — readable by silhouette alone. */
  function paintMira(x, y, facing, step, walking) {
    const bob = walking ? Math.sin(step * 10) * 3 : 0;
    const legSwing = walking ? Math.sin(step * 10) * 7 : 0;
    ctx.save();
    ctx.translate(x, y + bob);
    ctx.scale(facing, 1);
    // Legs and boots.
    ctx.fillStyle = '#2c2620';
    ctx.fillRect(-14 + legSwing, -34, 11, 34);
    ctx.fillRect(3 - legSwing, -34, 11, 34);
    ctx.fillStyle = '#1c1712';
    ctx.fillRect(-16 + legSwing, -6, 15, 7);
    ctx.fillRect(1 - legSwing, -6, 15, 7);
    // Oilskin coat.
    ctx.fillStyle = '#d9a521';
    ctx.beginPath();
    ctx.moveTo(-24, -88);
    ctx.quadraticCurveTo(-30, -50, -22, -30);
    ctx.lineTo(22, -30);
    ctx.quadraticCurveTo(30, -50, 24, -88);
    ctx.quadraticCurveTo(0, -96, -24, -88);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#b8891a';
    ctx.fillRect(-2, -88, 4, 56);
    // Arms.
    ctx.fillStyle = '#c9971c';
    ctx.fillRect(-30, -84, 10, 44);
    ctx.fillRect(20, -84, 10, 44);
    // Red scarf, flying a little in the draught.
    ctx.fillStyle = '#c0392b';
    ctx.fillRect(-13, -96, 26, 10);
    ctx.beginPath();
    ctx.moveTo(10, -92);
    ctx.quadraticCurveTo(30 + Math.sin(step * 6) * 3, -88, 34, -78);
    ctx.lineTo(26, -74);
    ctx.quadraticCurveTo(16, -84, 10, -86);
    ctx.closePath();
    ctx.fill();
    // Head and hair.
    ctx.fillStyle = '#e8b98a';
    ctx.beginPath();
    ctx.arc(0, -108, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a2a1c';
    ctx.beginPath();
    ctx.arc(0, -112, 13, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-13, -112, 5, 22);
    ctx.fillRect(8, -112, 5, 22);
    ctx.restore();
  }

  /** Old Tam: hunched, white beard, flat cap, blanket over his knees, by the stove. */
  function paintOldTam(x, y) {
    ctx.save();
    ctx.translate(x, y);
    // Chair and blanket.
    ctx.fillStyle = '#4a3220';
    ctx.fillRect(-26, -52, 10, 52);
    ctx.fillRect(16, -52, 10, 52);
    ctx.fillStyle = '#6b4a2f';
    ctx.fillRect(-30, -58, 60, 10);
    // Body, hunched.
    ctx.fillStyle = '#5d4a68';
    ctx.beginPath();
    ctx.moveTo(-24, 0);
    ctx.quadraticCurveTo(-28, -58, -8, -66);
    ctx.quadraticCurveTo(14, -70, 22, -52);
    ctx.lineTo(26, 0);
    ctx.closePath();
    ctx.fill();
    // White beard.
    ctx.fillStyle = '#e8e4da';
    ctx.beginPath();
    ctx.moveTo(-12, -96);
    ctx.quadraticCurveTo(0, -70, 12, -96);
    ctx.quadraticCurveTo(8, -78, 0, -76);
    ctx.quadraticCurveTo(-8, -78, -12, -96);
    ctx.closePath();
    ctx.fill();
    // Face and flat cap.
    ctx.fillStyle = '#d9a67e';
    ctx.beginPath();
    ctx.arc(0, -100, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#37474f';
    ctx.beginPath();
    ctx.ellipse(0, -110, 15, 6, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-15, -112, 30, 5);
    // Pipe smoke curl.
    ctx.strokeStyle = 'rgba(220, 220, 220, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(10, -92);
    ctx.quadraticCurveTo(18, -104, 12, -114);
    ctx.quadraticCurveTo(20, -124, 14, -132);
    ctx.stroke();
    ctx.restore();
  }

  /** The brass telescope on its tripod, by the round window. */
  function paintTelescope(x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = '#7a5a22';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-26, 74);
    ctx.moveTo(0, 0);
    ctx.lineTo(26, 74);
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 76);
    ctx.stroke();
    ctx.rotate(-0.5);
    ctx.fillStyle = '#b08a2e';
    roundRectPath(ctx, -14, -88, 150, 26, 12);
    ctx.fill();
    ctx.fillStyle = '#8a6a1e';
    ctx.fillRect(96, -92, 14, 34);
    ctx.fillStyle = '#d9b45a';
    ctx.fillRect(110, -90, 26, 30);
    ctx.fillStyle = '#2b4a66';
    ctx.beginPath();
    ctx.arc(138, -75, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c9a13a';
    ctx.fillRect(-16, -90, 10, 30);
    ctx.restore();
  }

  /** The locked sea-chest, brass-banded, with its heavy padlock. */
  function paintSeaChest(x, y, unlocked) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = '#5a3a22';
    roundRectPath(ctx, 0, 0, 170, 86, 8);
    ctx.fill();
    ctx.fillStyle = '#6e4a2c';
    roundRectPath(ctx, 0, -26, 170, 30, 10);
    ctx.fill();
    ctx.fillStyle = '#c9a13a';
    ctx.fillRect(14, -26, 10, 112);
    ctx.fillRect(146, -26, 10, 112);
    ctx.fillRect(0, 38, 170, 8);
    if (unlocked) {
      ctx.save();
      ctx.translate(0, -34);
      ctx.rotate(-0.35);
      ctx.fillStyle = '#6e4a2c';
      roundRectPath(ctx, 0, 0, 170, 30, 10);
      ctx.fill();
      ctx.fillStyle = '#c9a13a';
      ctx.fillRect(14, 0, 10, 30);
      ctx.fillRect(146, 0, 10, 30);
      ctx.restore();
      ctx.fillStyle = '#2c1e12';
      ctx.fillRect(20, -8, 130, 10);
    } else {
      ctx.fillStyle = '#8a6a1e';
      ctx.beginPath();
      ctx.arc(85, 34, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3a2a12';
      ctx.beginPath();
      ctx.arc(85, 34, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#8a6a1e';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(85, 26, 10, Math.PI, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  /** The great lamp: pedestal, brass cage, Fresnel lens — the room's focal point. */
  function paintGreatLamp(x, y, state) {
    const lit = state.flags.lampLit;
    const prism = state.flags.prismFitted;
    ctx.save();
    ctx.translate(x, y);
    if (lit) {
      const glow = ctx.createRadialGradient(0, -150, 10, 0, -150, 260);
      glow.addColorStop(0, prism ? 'rgba(255, 240, 180, 0.75)' : 'rgba(255, 210, 120, 0.55)');
      glow.addColorStop(1, 'rgba(255, 210, 120, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, -150, 260, 0, Math.PI * 2);
      ctx.fill();
    }
    // Pedestal.
    ctx.fillStyle = '#3d2f22';
    ctx.fillRect(-52, -58, 104, 58);
    ctx.fillStyle = '#54402a';
    ctx.fillRect(-64, -70, 128, 14);
    ctx.fillStyle = '#2c2118';
    ctx.fillRect(-44, 0, 88, 8);
    // Brass cage and glass.
    ctx.fillStyle = lit ? '#ffe9a8' : '#9fb2c4';
    ctx.beginPath();
    ctx.ellipse(0, -150, 58, 78, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8a6a1e';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(0, -150, 58, 78, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 3;
    for (let i = -2; i <= 2; i += 1) {
      ctx.beginPath();
      ctx.ellipse(0, -150, 58 - Math.abs(i) * 8, 78, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(-58, -150);
    ctx.lineTo(58, -150);
    ctx.stroke();
    // Prism in its cradle.
    if (prism) {
      ctx.fillStyle = 'rgba(190, 225, 255, 0.9)';
      ctx.beginPath();
      ctx.moveTo(0, -236);
      ctx.lineTo(26, -196);
      ctx.lineTo(-26, -196);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#d9b45a';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    // Cap and finial.
    ctx.fillStyle = '#8a6a1e';
    ctx.beginPath();
    ctx.moveTo(-40, -228);
    ctx.lineTo(40, -228);
    ctx.lineTo(22, -252);
    ctx.lineTo(-22, -252);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, -260, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // The beam, when the prism throws it: a slow-sweeping road of light.
    if (lit && prism) {
      const angle = Math.sin(state.time * 0.35) * 0.16 - 0.1;
      ctx.save();
      ctx.translate(x, y - 150);
      ctx.rotate(angle);
      const beam = ctx.createLinearGradient(0, 0, 560, 0);
      beam.addColorStop(0, 'rgba(255, 244, 190, 0.5)');
      beam.addColorStop(1, 'rgba(255, 244, 190, 0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(0, -26);
      ctx.lineTo(560, -150);
      ctx.lineTo(560, 150);
      ctx.lineTo(0, 26);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  /** The round window, the storm outside it, and the sea beyond. */
  function paintRoundWindow(x, y, r, time) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.clip();
    paintDuskSky(x - r, y - r, r * 2, r * 2, time);
    paintSea(x - r, y + r * 0.28, r * 2, r * 0.72, time);
    // The storm ship, small on the horizon.
    ctx.fillStyle = '#14101e';
    ctx.fillRect(x - r * 0.42, y + r * 0.3, 52, 10);
    ctx.fillRect(x - r * 0.42 + 22, y + r * 0.02, 4, 30);
    ctx.fillStyle = '#d8cdb4';
    ctx.beginPath();
    ctx.moveTo(x - r * 0.42 + 26, y + r * 0.04);
    ctx.lineTo(x - r * 0.42 + 44, y + r * 0.14);
    ctx.lineTo(x - r * 0.42 + 26, y + r * 0.16);
    ctx.closePath();
    ctx.fill();
    paintRain(x - r, y - r, r * 2, r * 2, time);
    ctx.restore();
    ctx.strokeStyle = '#6b4a2f';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x - r, y);
    ctx.lineTo(x + r, y);
    ctx.moveTo(x, y - r);
    ctx.lineTo(x, y + r);
    ctx.stroke();
  }

  /** A wooden door with a brass handle and a storm shutter. */
  function paintDoor(x, y, w, h) {
    ctx.fillStyle = '#4a3220';
    roundRectPath(ctx, x, y, w, h, 6);
    ctx.fill();
    ctx.strokeStyle = '#2c1e12';
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 10, y + 12, w - 20, h / 2 - 20);
    ctx.strokeRect(x + 10, y + h / 2 + 8, w - 20, h / 2 - 20);
    ctx.fillStyle = '#c9a13a';
    ctx.beginPath();
    ctx.arc(x + w - 22, y + h / 2, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6b4a2f';
    ctx.fillRect(x - 8, y - 10, w + 16, 12);
  }

  /** The little stove by Old Tam, its kettle steaming. */
  function paintStove(x, y) {
    ctx.fillStyle = '#2e2a28';
    roundRectPath(ctx, x, y, 84, 110, 8);
    ctx.fill();
    ctx.fillStyle = '#e07b39';
    ctx.beginPath();
    ctx.arc(x + 42, y + 78, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f2a541';
    ctx.beginPath();
    ctx.arc(x + 42, y + 78, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a3632';
    ctx.fillRect(x - 6, y - 8, 96, 10);
    ctx.fillStyle = '#5a5148';
    ctx.beginPath();
    ctx.arc(x + 42, y - 22, 14, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(x + 28, y - 22, 28, 8);
  }

  /** A small pulsing gold ring over a hotspot, with its name beneath — it must look usable. */
  function paintHotspotMarker(hotspot, state, isHovered, isFocused) {
    const a = hotspot.area;
    const cx = a.x + a.w / 2;
    const cy = a.y + a.h / 2;
    const pulse = 1 + Math.sin(state.time * 3) * 0.08;
    ctx.save();
    ctx.globalAlpha = isHovered || isFocused ? 0.95 : 0.6;
    ctx.strokeStyle = isHovered || isFocused ? '#ffd766' : '#e8c25a';
    ctx.lineWidth = isHovered || isFocused ? 3.5 : 2.5;
    ctx.beginPath();
    ctx.arc(cx, cy, 26 * pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#ffd766';
    ctx.fill();
    ctx.restore();
    // Name chip above the ring, so it never collides with the dialogue box below.
    ctx.font = '600 15px Georgia, serif';
    const label = hotspot.id === 'chest' && state.flags.chestUnlocked ? 'Open sea-chest' : hotspot.label;
    const textWidth = ctx.measureText(label).width;
    const chipX = Math.max(8, Math.min(VIEW_WIDTH - textWidth - 28, cx - textWidth / 2 - 10));
    const chipY = a.y - 30;
    ctx.fillStyle = 'rgba(12, 10, 24, 0.78)';
    roundRectPath(ctx, chipX, chipY, textWidth + 20, 24, 12);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.fillText(label, chipX + 10, chipY + 17);
  }

  function paintLampRoom(state) {
    // Stone walls and wooden floor.
    ctx.fillStyle = verticalGradient(ctx, 0, 0, VIEW_WIDTH, SCENE_HEIGHT, '#3a2f4d', '#241c33');
    ctx.fillRect(0, 0, VIEW_WIDTH, SCENE_HEIGHT);
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.lineWidth = 2;
    for (let row = 0; row < 5; row += 1) {
      ctx.beginPath();
      ctx.moveTo(0, 60 + row * 90);
      ctx.lineTo(VIEW_WIDTH, 60 + row * 90);
      ctx.stroke();
    }
    ctx.fillStyle = verticalGradient(ctx, 0, FLOOR_Y, VIEW_WIDTH, SCENE_HEIGHT - FLOOR_Y, '#6b4a2f', '#4a3220');
    ctx.fillRect(0, FLOOR_Y, VIEW_WIDTH, SCENE_HEIGHT - FLOOR_Y);
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
    for (let px = 0; px < VIEW_WIDTH; px += 90) {
      ctx.beginPath();
      ctx.moveTo(px, FLOOR_Y);
      ctx.lineTo(px, SCENE_HEIGHT);
      ctx.stroke();
    }
    // The round window and the storm beyond it.
    paintRoundWindow(230, 250, 118, state.time);
    // The great lamp, centre stage.
    paintGreatLamp(640, FLOOR_Y, state);
    // Telescope, chest, stove, Tam, door.
    paintTelescope(210, 424);
    paintStove(300, 390);
    paintOldTam(430, FLOOR_Y);
    paintSeaChest(910, 414, state.flags.chestUnlocked);
    paintDoor(1140, 170, 118, 330);
    // Mira walks the floor.
    const mira = state.mira;
    paintMira(mira.x, FLOOR_Y, mira.facing, mira.step, mira.walking);
    paintGrain();
  }

  /** The hotspot markers, painted last over the scene and the dialogue box, so the usable
   * things always read at a glance — even mid-conversation. */
  function paintHotspotMarkers(state) {
    const hotspots = hotspotsForScene(state.scene);
    hotspots.forEach((hotspot, index) => {
      paintHotspotMarker(hotspot, state, state.hoveredHotspot === hotspot, state.focusedHotspot === index);
    });
  }

  function paintCliffPath(state) {
    paintDuskSky(0, 0, VIEW_WIDTH, 340, state.time);
    paintSea(0, 340, VIEW_WIDTH, 200, state.time);
    // The lighthouse tower behind, Gull Rock's own silhouette — set left of the door so
    // the door never hides it.
    ctx.fillStyle = '#241c33';
    ctx.beginPath();
    ctx.moveTo(980, 500);
    ctx.lineTo(1010, 180);
    ctx.lineTo(1070, 180);
    ctx.lineTo(1100, 500);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = state.flags.lampLit ? '#ffe9a8' : '#3a2f4d';
    ctx.fillRect(1006, 150, 68, 34);
    if (state.flags.lampLit && state.flags.prismFitted) {
      const beam = ctx.createLinearGradient(1010, 167, 300, 120);
      beam.addColorStop(0, 'rgba(255, 244, 190, 0.5)');
      beam.addColorStop(1, 'rgba(255, 244, 190, 0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(1010, 150);
      ctx.lineTo(300, 60);
      ctx.lineTo(300, 220);
      ctx.lineTo(1010, 184);
      ctx.closePath();
      ctx.fill();
    }
    // The storm ship on the horizon.
    ctx.fillStyle = '#14101e';
    ctx.fillRect(760, 290, 150, 26);
    ctx.fillRect(820, 200, 8, 96);
    ctx.fillRect(880, 230, 6, 66);
    ctx.fillStyle = '#d8cdb4';
    ctx.beginPath();
    ctx.moveTo(828, 206);
    ctx.lineTo(872, 250);
    ctx.lineTo(828, 252);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(886, 236);
    ctx.lineTo(918, 266);
    ctx.lineTo(886, 268);
    ctx.closePath();
    ctx.fill();
    // Rocks and the path.
    ctx.fillStyle = '#2c2620';
    ctx.beginPath();
    ctx.moveTo(0, 504);
    ctx.lineTo(0, 440);
    ctx.quadraticCurveTo(300, 400, 640, 460);
    ctx.quadraticCurveTo(1000, 510, VIEW_WIDTH, 440);
    ctx.lineTo(VIEW_WIDTH, 504);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#4a3a28';
    ctx.beginPath();
    ctx.moveTo(0, SCENE_HEIGHT);
    ctx.lineTo(0, 504);
    ctx.quadraticCurveTo(640, 470, VIEW_WIDTH, 504);
    ctx.lineTo(VIEW_WIDTH, SCENE_HEIGHT);
    ctx.closePath();
    ctx.fill();
    // Gulls.
    ctx.strokeStyle = '#e8e4da';
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 3; i += 1) {
      const gx = 340 + i * 60 + Math.sin(state.time * 0.8 + i * 2) * 12;
      const gy = 130 + i * 26;
      const flap = Math.sin(state.time * 5 + i * 2.2) * 6;
      ctx.beginPath();
      ctx.moveTo(gx - 12, gy + flap);
      ctx.quadraticCurveTo(gx, gy - 6, gx, gy);
      ctx.quadraticCurveTo(gx, gy - 6, gx + 12, gy + flap);
      ctx.stroke();
    }
    // Storm lantern post.
    ctx.fillStyle = '#3a2f22';
    ctx.fillRect(150, 340, 12, 160);
    ctx.fillStyle = '#c9a13a';
    ctx.fillRect(132, 300, 48, 44);
    ctx.fillStyle = '#ffe9a8';
    ctx.fillRect(140, 308, 32, 28);
    paintRain(0, 0, VIEW_WIDTH, SCENE_HEIGHT, state.time);
    paintDoor(1146, 190, 112, 310);
    const mira = state.mira;
    paintMira(mira.x, FLOOR_Y, mira.facing, mira.step, mira.walking);
    paintGrain();
  }

  /** One inventory icon, painted in the slot: key, tinderbox, oil can, prism. */
  function paintInventoryIcon(ctx2, item, x, y, size) {
    ctx2.save();
    ctx2.translate(x, y);
    if (item.id === 'key') {
      ctx2.strokeStyle = '#d9b45a';
      ctx2.lineWidth = 6;
      ctx2.beginPath();
      ctx2.arc(-12, -12, 12, 0, Math.PI * 2);
      ctx2.stroke();
      ctx2.beginPath();
      ctx2.moveTo(-2, -4);
      ctx2.lineTo(26, 22);
      ctx2.stroke();
      ctx2.beginPath();
      ctx2.moveTo(14, 10);
      ctx2.lineTo(22, 18);
      ctx2.moveTo(20, 4);
      ctx2.lineTo(28, 12);
      ctx2.stroke();
    } else if (item.id === 'tinderbox') {
      ctx2.fillStyle = '#8a6a3e';
      roundRectPath(ctx2, -26, -18, 52, 36, 6);
      ctx2.fill();
      ctx2.fillStyle = '#c9a13a';
      ctx2.fillRect(-26, -4, 52, 5);
      ctx2.fillStyle = '#e8e4da';
      ctx2.beginPath();
      ctx2.arc(0, -26, 7, 0, Math.PI * 2);
      ctx2.fill();
      ctx2.fillStyle = '#f2a541';
      ctx2.beginPath();
      ctx2.arc(0, -26, 3.5, 0, Math.PI * 2);
      ctx2.fill();
    } else if (item.id === 'oilCan') {
      ctx2.fillStyle = '#7a8a99';
      roundRectPath(ctx2, -24, -10, 40, 34, 6);
      ctx2.fill();
      ctx2.fillStyle = '#5a6a79';
      ctx2.beginPath();
      ctx2.moveTo(16, -2);
      ctx2.lineTo(30, -22);
      ctx2.lineTo(36, -18);
      ctx2.lineTo(24, 4);
      ctx2.closePath();
      ctx2.fill();
      ctx2.fillStyle = '#3a4a59';
      ctx2.fillRect(-18, -20, 16, 10);
      ctx2.fillStyle = '#c9a13a';
      ctx2.font = 'bold 13px Georgia, serif';
      ctx2.fillText('OIL', -14, 14);
    } else if (item.id === 'prism') {
      ctx2.fillStyle = 'rgba(190, 225, 255, 0.95)';
      ctx2.beginPath();
      ctx2.moveTo(0, -26);
      ctx2.lineTo(24, 20);
      ctx2.lineTo(-24, 20);
      ctx2.closePath();
      ctx2.fill();
      ctx2.strokeStyle = '#d9b45a';
      ctx2.lineWidth = 3;
      ctx2.stroke();
      ctx2.strokeStyle = 'rgba(255, 255, 255, 0.9)';
      ctx2.lineWidth = 2;
      ctx2.beginPath();
      ctx2.moveTo(-12, 8);
      ctx2.lineTo(12, 8);
      ctx2.stroke();
    }
    ctx2.restore();
  }

  /** The current objective, in plain words, at the right of the inventory strip. */
  function objectiveLine(state) {
    const flags = state.flags;
    if (flags.won) return 'The ship is saved. Gull Rock shines again.';
    if (!flags.chestUnlocked) return 'Objective: open the sea-chest — the brass key should fit.';
    if (!flags.lampOiled) return 'Objective: oil the great lamp with the oil can.';
    if (!flags.lampLit) return 'Objective: strike the tinderbox and light the lamp.';
    if (!flags.prismFitted) return 'Objective: fit the lens-prism into the lamp.';
    if (!flags.shipSeen) return 'Objective: look through the telescope — find the ship.';
    return 'Objective: hold the light. The ship is coming home.';
  }

  function paintInventoryStrip(state) {
    ctx.fillStyle = '#171226';
    ctx.fillRect(0, INVENTORY_Y, VIEW_WIDTH, INVENTORY_HEIGHT);
    ctx.fillStyle = '#2c2340';
    ctx.fillRect(0, INVENTORY_Y, VIEW_WIDTH, 4);
    ctx.fillStyle = '#e8c25a';
    ctx.font = '700 13px Georgia, serif';
    ctx.fillText('INVENTORY', SLOTS_X, INVENTORY_Y + 14);
    state.inventory.forEach((item, index) => {
      const r = slotRect(index);
      const selected = state.selectedItem === item.id;
      const focused = state.inventoryFocus === index;
      ctx.fillStyle = selected ? '#4a3a1a' : '#241c33';
      roundRectPath(ctx, r.x, r.y, r.w, r.h, 8);
      ctx.fill();
      ctx.strokeStyle = selected ? '#ffd766' : focused ? '#e8c25a' : '#5a4a72';
      ctx.lineWidth = selected || focused ? 3 : 2;
      ctx.stroke();
      paintInventoryIcon(ctx, item, r.x + r.w / 2, r.y + r.h / 2 + 8, SLOT_SIZE);
      ctx.fillStyle = '#ffe9a8';
      ctx.font = '600 12px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(item.name, r.x + r.w / 2, r.y + r.h - 8);
      ctx.textAlign = 'left';
    });
    ctx.fillStyle = '#cfc4e8';
    ctx.font = 'italic 16px Georgia, serif';
    ctx.fillText(objectiveLine(state), 560, INVENTORY_Y + 78);
    ctx.fillStyle = '#8a7fb0';
    ctx.font = '13px Georgia, serif';
    ctx.fillText('Click a hotspot to walk to it · Tab cycles · Enter uses · I inventory · Esc closes', 560, INVENTORY_Y + 104);
  }

  function paintDialogueBox(state) {
    if (!state.dialogue) return;
    const box = DIALOGUE_BOX;
    ctx.fillStyle = 'rgba(14, 10, 26, 0.92)';
    roundRectPath(ctx, box.x, box.y, box.w, box.h, 12);
    ctx.fill();
    ctx.strokeStyle = '#c9a13a';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#e8c25a';
    ctx.font = '700 16px Georgia, serif';
    ctx.fillText(state.dialogue.speaker, box.x + 24, box.y + 30);
    ctx.fillStyle = '#f2ead8';
    ctx.font = '17px Georgia, serif';
    const text = visibleDialogueText(state);
    const words = text.split(' ');
    let line = '';
    let lineY = box.y + 58;
    for (const word of words) {
      const trial = line ? `${line} ${word}` : word;
      if (ctx.measureText(trial).width > box.w - 48 && line) {
        ctx.fillText(line, box.x + 24, lineY);
        line = word;
        lineY += 26;
      } else {
        line = trial;
      }
    }
    if (line) ctx.fillText(line, box.x + 24, lineY);
    ctx.fillStyle = '#8a7fb0';
    ctx.font = '13px Georgia, serif';
    ctx.fillText(state.dialogue.done ? 'Click or press Enter to continue ▼' : 'Click to see the whole line ▶', box.x + 24, box.y + box.h - 12);
  }

  function paintTitle(state) {
    paintLampRoom(state);
    ctx.fillStyle = 'rgba(10, 8, 20, 0.55)';
    ctx.fillRect(0, 0, VIEW_WIDTH, SCENE_HEIGHT);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe9a8';
    ctx.font = '700 64px Georgia, serif';
    ctx.fillText('THE LAST LIGHT', VIEW_WIDTH / 2, 250);
    ctx.fillText('OF GULL ROCK', VIEW_WIDTH / 2, 330);
    ctx.fillStyle = '#e8c25a';
    ctx.font = 'italic 24px Georgia, serif';
    ctx.fillText('A point-and-click tale of one lamp, one ship, and one long night', VIEW_WIDTH / 2, 385);
    ctx.fillStyle = '#f2ead8';
    ctx.font = '20px Georgia, serif';
    ctx.fillText('Click a hotspot to walk to it · Talk to Old Tam · Relight the lamp before the ship is lost', VIEW_WIDTH / 2, 450);
    ctx.fillStyle = '#ffd766';
    ctx.font = '700 22px Georgia, serif';
    ctx.fillText('Click anywhere, or press Enter, to begin', VIEW_WIDTH / 2, 510);
    ctx.textAlign = 'left';
  }

  function paintWinBanner(state) {
    ctx.fillStyle = 'rgba(10, 8, 20, 0.72)';
    roundRectPath(ctx, 240, 60, 800, 108, 14);
    ctx.fill();
    ctx.strokeStyle = '#ffd766';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd766';
    ctx.font = '700 34px Georgia, serif';
    ctx.fillText('THE LIGHT IS LIT — THE SHIP IS SAVED', VIEW_WIDTH / 2, 106);
    ctx.fillStyle = '#f2ead8';
    ctx.font = 'italic 20px Georgia, serif';
    ctx.fillText('Gull Rock shines again, and the storm ship follows her beam home.', VIEW_WIDTH / 2, 142);
    ctx.textAlign = 'left';
  }

  /** The cursor label: what the hovered hotspot answers back, beside the mouse. */
  function paintCursorLabel(state) {
    if (!state.mouse.inside) return;
    let label = null;
    if (state.hoveredHotspot) {
      const itemName = state.selectedItem
        ? state.inventory.find((item) => item.id === state.selectedItem)?.name
        : null;
      label = itemName ? `Use ${itemName} on ${state.hoveredHotspot.label}` : state.hoveredHotspot.verb;
    } else if (state.selectedItem) {
      label = `Holding: ${state.inventory.find((item) => item.id === state.selectedItem)?.name ?? ''}`;
    }
    if (!label) return;
    ctx.font = '600 15px Georgia, serif';
    const width = ctx.measureText(label).width;
    const x = Math.max(8, Math.min(VIEW_WIDTH - width - 24, state.mouse.x + 18));
    const y = Math.max(8, state.mouse.y - 34);
    ctx.fillStyle = 'rgba(12, 10, 24, 0.85)';
    roundRectPath(ctx, x, y, width + 20, 26, 13);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.fillText(label, x + 10, y + 18);
  }

  /** Paint one frame of the game. */
  function draw(state, screen) {
    ctx.clearRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    if (screen === SCREEN_TITLE) {
      paintTitle(state);
    } else if (state.scene === 'cliffPath') {
      paintCliffPath(state);
    } else {
      paintLampRoom(state);
    }
    paintInventoryStrip(state);
    paintDialogueBox(state);
    paintHotspotMarkers(state);
    if (state.flags.won) paintWinBanner(state);
    paintCursorLabel(state);
  }

  return { draw };
}
