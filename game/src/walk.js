// walk.js — Mira's legs: she walks to what you clicked, at a keeper's pace,
// and only then uses it. Walking and using answer together, never in turns.

const SPEED = 360; // pixels a second, brisk even in a gale

export class Walker {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.targetX = x;
    this.targetY = y;
    this.pending = null;
    this.moving = false;
    this.phase = 0;   // the swing of her stride
    this.dir = 1;     // 1 faces right, -1 left
  }

  place(x, y) {
    this.x = x;
    this.y = y;
    this.targetX = x;
    this.targetY = y;
    this.moving = false;
    this.pending = null;
  }

  walkTo(x, y, after) {
    this.targetX = x;
    this.targetY = y;
    this.pending = after || null;
    this.moving = true;
    if (x !== this.x) this.dir = x > this.x ? 1 : -1;
  }

  get walking() {
    return this.moving;
  }

  update(dt) {
    if (!this.moving) { this.phase = 0; return; }
    const dx = this.targetX - this.x;
    const dy = this.targetY - this.y;
    const dist = Math.hypot(dx, dy);
    const step = SPEED * dt;
    if (dist <= step || dist < 2) {
      this.x = this.targetX;
      this.y = this.targetY;
      this.moving = false;
      const run = this.pending;
      this.pending = null;
      if (run) run();
      return;
    }
    this.x += (dx / dist) * step;
    this.y += (dy / dist) * step;
    this.phase += dt * 11;
  }
}
