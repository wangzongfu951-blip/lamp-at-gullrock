// Hotspots for The Lamp at Gullrock.
// Every usable thing in the painted scene is a named rectangle with a
// verb the cursor can say out loud ("Talk to Keeper Bram", "Open the
// boathouse"). Hovering shows the verb label at the cursor and a soft
// outline on the thing itself, so what answers back is never a guess.
// Clicking walks Wren to the hotspot's standing spot, then acts.

export const HOTSPOTS = [
  {
    id: 'lampRoom',
    rect: { x: 995, y: 70, w: 110, h: 120 },
    walkTo: 1015,
    verb: () => 'Look at the lamp room',
  },
  {
    id: 'lighthouseDoor',
    rect: { x: 1012, y: 300, w: 70, h: 70 },
    walkTo: 1015,
    verb: () => 'Climb to the lamp',
  },
  {
    id: 'boathouseDoor',
    rect: { x: 248, y: 376, w: 72, h: 120 },
    walkTo: 300,
    verb: (state) => (state.flags.boathouseOpen ? 'Look in the boathouse' : 'Open the boathouse'),
  },
  {
    id: 'keeper',
    rect: { x: 405, y: 385, w: 115, h: 120 },
    walkTo: 470,
    verb: () => 'Talk to Keeper Bram',
  },
  {
    id: 'crabPots',
    rect: { x: 558, y: 405, w: 150, h: 75 },
    walkTo: 640,
    verb: () => 'Look under the crab pots',
  },
  {
    id: 'cat',
    rect: { x: 672, y: 455, w: 70, h: 55 },
    walkTo: 665,
    verb: () => 'Talk to Miso the cat',
  },
  {
    id: 'pierCrate',
    rect: { x: 735, y: 445, w: 100, h: 65 },
    walkTo: 780,
    verb: (state) => (state.flags.tookSardines ? 'Look in the pier crate' : 'Take the sardine tin'),
  },
  {
    id: 'signalBell',
    rect: { x: 858, y: 365, w: 62, h: 135 },
    walkTo: 890,
    verb: () => 'Ring the signal bell',
  },
  {
    id: 'sea',
    rect: { x: 60, y: 325, w: 760, h: 60 },
    walkTo: null,
    verb: () => 'Look at the fog on the water',
  },
];

export function hotspotAt(x, y) {
  // Later entries win overlaps: the cat sits in front of the crab pots,
  // the lamp room in front of the sea.
  for (let i = HOTSPOTS.length - 1; i >= 0; i--) {
    const spot = HOTSPOTS[i];
    const r = spot.rect;
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return spot;
  }
  return null;
}

export function drawHotspotOutline(ctx, spot, t) {
  const r = spot.rect;
  const pulse = 0.55 + 0.3 * Math.sin(t * 4);
  ctx.save();
  ctx.strokeStyle = `rgba(244,184,79,${pulse.toFixed(3)})`;
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 7]);
  ctx.lineDashOffset = -t * 24;
  ctx.beginPath();
  ctx.roundRect(r.x, r.y, r.w, r.h, 10);
  ctx.stroke();
  ctx.restore();
}

// The verb label that follows the cursor. It says the verb and the thing,
// or "Walk here" over open pier, so the cursor always answers first.
export class VerbLabel {
  constructor(el) {
    this.el = el;
  }

  show(text, clientX, clientY) {
    this.el.hidden = false;
    this.el.textContent = text;
    this.el.style.left = `${clientX + 16}px`;
    this.el.style.top = `${clientY + 14}px`;
  }

  hide() {
    this.el.hidden = true;
  }
}
