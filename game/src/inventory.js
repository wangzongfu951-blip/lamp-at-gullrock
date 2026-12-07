// Inventory for The Lamp at Gullrock.
// The strip along the bottom of the screen: each thing Wren carries gets
// an icon tile and a name. Clicking a tile selects it ("use this on...");
// clicking a hotspot then tries that thing on it. Clicking the tile again
// puts it away. Icons are tiny canvas drawings in the game's palette, so
// no image files are needed and they render the same in every browser.

export const ITEMS = {
  lantern: { name: 'Lantern', look: 'My lantern. Lit, warm, and entirely too small to guide a ferry.' },
  sardines: { name: 'Sardine tin', look: 'A tin of sardines with a pull-tab lid. Miso would sell her soul for these. She may already have.' },
  brassKey: { name: 'Brass key', look: 'The boathouse key, brass and slightly fishy. Miso had it under the crab pots.' },
  oilCan: { name: 'Oil can', look: 'Lamp oil, full to the brim. It sloshes like it means it.' },
  matches: { name: 'Matches', look: "Bram's dry matches, in a waxed box. 'Prime the wick twice,' he said." },
};

// One small drawing per thing, 48x48, in the scene's colours.
export function drawItemIcon(canvas, id) {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 48, 48);
  if (id === 'lantern') {
    ctx.strokeStyle = '#3c2a18';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(24, 10, 6, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = '#f4b84f';
    ctx.fillRect(15, 12, 18, 24);
    ctx.strokeRect(15, 12, 18, 24);
    ctx.fillStyle = '#8a3b2e';
    ctx.fillRect(13, 36, 22, 4);
    ctx.fillStyle = '#fff3cf';
    ctx.beginPath();
    ctx.ellipse(24, 24, 4, 7, 0, 0, 6.2832);
    ctx.fill();
  } else if (id === 'sardines') {
    ctx.fillStyle = '#b8c4cc';
    ctx.fillRect(8, 16, 32, 18);
    ctx.fillStyle = '#8a3b2e';
    ctx.fillRect(8, 22, 32, 6);
    ctx.strokeStyle = '#5b6d7a';
    ctx.lineWidth = 2;
    ctx.strokeRect(8, 16, 32, 18);
    ctx.beginPath();
    ctx.arc(34, 14, 4, 0, 6.2832);
    ctx.stroke();
    ctx.fillStyle = '#33506b';
    ctx.beginPath();
    ctx.ellipse(20, 25, 7, 3, 0, 0, 6.2832);
    ctx.fill();
  } else if (id === 'brassKey') {
    ctx.strokeStyle = '#c9a227';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(16, 24, 8, 0, 6.2832);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(23, 24);
    ctx.lineTo(40, 24);
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(34, 24);
    ctx.lineTo(34, 32);
    ctx.moveTo(40, 24);
    ctx.lineTo(40, 30);
    ctx.stroke();
  } else if (id === 'oilCan') {
    ctx.fillStyle = '#c46a2b';
    ctx.fillRect(14, 18, 20, 22);
    ctx.fillRect(21, 8, 6, 10);
    ctx.fillStyle = '#7a3f16';
    ctx.fillRect(14, 27, 20, 4);
    ctx.fillStyle = '#f4b84f';
    ctx.beginPath();
    ctx.arc(36, 12, 3, 0, 6.2832);
    ctx.fill();
  } else if (id === 'matches') {
    ctx.fillStyle = '#8a3b2e';
    ctx.fillRect(10, 26, 28, 12);
    ctx.fillStyle = '#f3e9d2';
    ctx.fillRect(10, 30, 28, 3);
    ctx.strokeStyle = '#d9b06a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(24, 26);
    ctx.lineTo(30, 12);
    ctx.stroke();
    ctx.fillStyle = '#f4b84f';
    ctx.beginPath();
    ctx.ellipse(31, 9, 4, 6, 0.4, 0, 6.2832);
    ctx.fill();
  }
}

export class Inventory {
  constructor(stripEl, onSelect) {
    this.stripEl = stripEl;
    this.onSelect = onSelect;
    this.held = [];
    this.selected = null;
  }

  has(id) {
    return this.held.includes(id);
  }

  add(id) {
    if (!this.has(id)) this.held.push(id);
    this.render();
  }

  remove(id) {
    this.held = this.held.filter((held) => held !== id);
    if (this.selected === id) this.selected = null;
    this.render();
  }

  select(id) {
    this.selected = this.selected === id ? null : id;
    this.render();
    if (this.onSelect) this.onSelect(this.selected);
  }

  clearSelection() {
    this.selected = null;
    this.render();
  }

  render() {
    this.stripEl.textContent = '';
    if (!this.held.length) {
      const empty = document.createElement('div');
      empty.className = 'inv-empty';
      empty.textContent = 'Empty pockets.';
      this.stripEl.appendChild(empty);
      return;
    }
    for (const id of this.held) {
      const item = ITEMS[id];
      const tile = document.createElement('div');
      tile.className = 'inv-item' + (this.selected === id ? ' selected' : '');
      tile.dataset.item = id;
      const icon = document.createElement('canvas');
      icon.className = 'inv-icon';
      icon.width = 48;
      icon.height = 48;
      drawItemIcon(icon, id);
      const name = document.createElement('div');
      name.className = 'inv-name';
      name.textContent = item.name;
      tile.appendChild(icon);
      tile.appendChild(name);
      tile.addEventListener('click', (event) => {
        event.stopPropagation();
        this.select(id);
      });
      this.stripEl.appendChild(tile);
    }
  }
}
