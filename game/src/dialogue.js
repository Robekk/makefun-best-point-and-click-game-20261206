// dialogue.js — the box at the foot of the scene where the night speaks.
// A fast typewriter (a click completes the line, the next click moves on),
// and, when Old Tam is waiting on an answer, a list of things Mira may say.

const CHARS_PER_SECOND = 140;

export class Dialogue {
  constructor() {
    this.active = false;
    this.lines = [];
    this.index = 0;
    this.shown = 0;
    this.after = null;
    this.choices = null;
    this.pendingChoices = null;
  }

  say(lines, after) {
    this.lines = (lines || []).slice();
    this.index = 0;
    this.shown = 0;
    this.after = after || null;
    this.choices = null;
    this.pendingChoices = null;
    this.active = this.lines.length > 0;
    if (!this.active && this.after) { const a = this.after; this.after = null; a(); }
  }

  talk(lines, choices) {
    this.say(lines, null);
    this.pendingChoices = choices && choices.length ? choices : null;
    if (!this.active && this.pendingChoices) this.showChoices();
  }

  showChoices() {
    this.choices = this.pendingChoices;
    this.pendingChoices = null;
    this.active = true;
  }

  get choosing() {
    return this.active && !!this.choices;
  }

  current() {
    if (!this.active || this.choices) return null;
    const line = this.lines[this.index];
    if (!line) return null;
    return { who: line.who, text: line.text.slice(0, Math.floor(this.shown)), full: line.text };
  }

  isLineComplete() {
    const line = this.lines[this.index];
    return !line || this.shown >= line.text.length;
  }

  update(dt) {
    if (!this.active || this.choices) return;
    const line = this.lines[this.index];
    if (line && this.shown < line.text.length) {
      this.shown = Math.min(line.text.length, this.shown + CHARS_PER_SECOND * dt);
    }
  }

  advance() {
    if (!this.active) return;
    if (this.choices) return; // choices are picked, not advanced past
    const line = this.lines[this.index];
    if (line && this.shown < line.text.length) { this.shown = line.text.length; return; }
    this.index += 1;
    this.shown = 0;
    if (this.index >= this.lines.length) {
      this.lines = [];
      this.index = 0;
      if (this.pendingChoices) { this.showChoices(); return; }
      this.active = false;
      const a = this.after;
      this.after = null;
      if (a) a();
    }
  }

  pick(i) {
    if (!this.choices || !this.choices[i]) return;
    const choice = this.choices[i];
    this.choices = null;
    this.active = false;
    choice.run();
  }

  close() {
    this.active = false;
    this.lines = [];
    this.choices = null;
    this.pendingChoices = null;
    this.after = null;
  }
}

// Word-wrap a line of dialogue to the box's width, in the box's font.
export function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = trial;
  }
  if (line) lines.push(line);
  return lines;
}
