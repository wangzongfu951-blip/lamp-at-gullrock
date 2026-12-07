// Dialogue for The Lamp at Gullrock.
// A queue of lines shown in the dialogue bar with a typewriter reveal.
// Clicking completes the current line, then advances to the next. The
// status line mirrors each line for screen readers. Shot modes can ask
// for a line to appear whole at once so screenshots read clearly.

const SPEAKER_COLORS = {
  Wren: '#f4b84f',
  'Keeper Bram': '#9fd8cb',
  Miso: '#f0a35e',
  '': '#f3e9d2',
};

export class Dialogue {
  constructor(lineEl, speakerEl, hintEl, statusEl) {
    this.lineEl = lineEl;
    this.speakerEl = speakerEl;
    this.hintEl = hintEl;
    this.statusEl = statusEl;
    this.queue = [];
    this.current = null;
    this.shownChars = 0;
    this.charTimer = 0;
    this.onDrained = null;
  }

  say(lines, onDrained = null) {
    for (const line of lines) this.queue.push(line);
    if (onDrained) this.onDrained = onDrained;
    if (!this.current) this.nextLine();
  }

  sayInstant(lines) {
    // Shot staging: show the first line whole, keep the rest queued.
    this.queue = lines.slice();
    this.nextLine();
    this.completeLine();
  }

  get active() {
    return this.current !== null;
  }

  nextLine() {
    this.current = this.queue.shift() || null;
    this.shownChars = 0;
    this.charTimer = 0;
    if (!this.current) {
      this.hintEl.style.visibility = 'hidden';
      if (this.onDrained) {
        const done = this.onDrained;
        this.onDrained = null;
        done();
      }
      return;
    }
    this.speakerEl.textContent = this.current.speaker || '';
    this.speakerEl.style.color = SPEAKER_COLORS[this.current.speaker] || SPEAKER_COLORS[''];
    this.lineEl.textContent = '';
    this.statusEl.textContent = `${this.current.speaker ? this.current.speaker + ': ' : ''}${this.current.text}`;
    this.hintEl.style.visibility = 'hidden';
  }

  completeLine() {
    if (!this.current) return;
    this.shownChars = this.current.text.length;
    this.lineEl.textContent = this.current.text;
    this.hintEl.style.visibility = this.queue.length || this.onDrained ? 'visible' : 'hidden';
  }

  // Returns true when the click was consumed by the dialogue.
  click() {
    if (!this.current) return false;
    if (this.shownChars < this.current.text.length) {
      this.completeLine();
      return true;
    }
    this.nextLine();
    return true;
  }

  update(dt) {
    if (!this.current || this.shownChars >= this.current.text.length) return;
    this.charTimer += dt;
    const step = 0.016; // seconds per character
    while (this.charTimer >= step && this.shownChars < this.current.text.length) {
      this.charTimer -= step;
      this.shownChars++;
    }
    this.lineEl.textContent = this.current.text.slice(0, this.shownChars);
    if (this.shownChars >= this.current.text.length) {
      this.hintEl.style.visibility = this.queue.length || this.onDrained ? 'visible' : 'hidden';
    }
  }
}

export function wren(text) {
  return { speaker: 'Wren', text };
}

export function bram(text) {
  return { speaker: 'Keeper Bram', text };
}

export function miso(text) {
  return { speaker: 'Miso', text };
}

export function narration(text) {
  return { speaker: '', text };
}
