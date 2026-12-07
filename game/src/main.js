// Main loop for The Lamp at Gullrock.
// Boots the painted scene, walks Wren to whatever was clicked, runs the
// hotspot actions from story-puzzles, and keeps the dialogue, inventory
// and goal line in step. Clicks answer at once: Wren sets off the moment
// a place is clicked, and the verb label at the cursor says what will
// happen before the click lands.

import { STAGE_W, STAGE_H, PIER_Y, paintSky, paintSea, paintRockAndLighthouse, paintPier, paintBoathouse, paintHarbourProps, paintFog } from './scene-painting.js';
import { drawWren, drawKeeperBram, drawMiso } from './characters.js';
import { Dialogue } from './dialogue.js';
import { Inventory, ITEMS } from './inventory.js';
import { hotspotAt, drawHotspotOutline, VerbLabel } from './hotspots.js';
import { freshFlags, openingLines, actOnHotspot, goalText, endingText } from './story-puzzles.js';
import { HarbourAudio } from './audio-synth.js';
import { shotNameFromUrl, stageShot } from './shot-modes.js';

const canvas = document.getElementById('scene');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const goalEl = document.getElementById('goal');
const endingCard = document.getElementById('ending-card');
const endingTextEl = document.getElementById('ending-text');
const verbLabel = new VerbLabel(document.getElementById('verb-label'));

const audio = new HarbourAudio();

const state = {
  flags: freshFlags(),
  player: { x: 560, facing: 1, walkPhase: 0, walking: false, targetX: null, pendingHotspot: null },
  catApproach: 0,
  gullScatter: 0,
  beamAngle: 0.6,
  shotMode: null,
  frozenTime: null,
  endedShown: false,
};

const dialogue = new Dialogue(
  document.getElementById('dialogue-line'),
  document.getElementById('speaker'),
  document.getElementById('dialogue-hint'),
  statusEl,
);

const inventory = new Inventory(document.getElementById('inventory'), () => {});
state.inventory = inventory;
state.inventoryName = (id) => ITEMS[id].name;
inventory.add('lantern');

// Side effects the story module asks for, kept in one place so every flag
// change also moves the inventory, the sound and the goal line together.
const apply = {
  meetKeeper() {
    state.flags.metKeeper = true;
  },
  takeSardines() {
    state.flags.tookSardines = true;
    inventory.add('sardines');
  },
  feedCat() {
    state.flags.fedCat = true;
    state.flags.hasKey = true;
    inventory.remove('sardines');
    inventory.add('brassKey');
    audio.meow();
    audio.keyJingle();
  },
  openBoathouse() {
    state.flags.boathouseOpen = true;
    audio.keyJingle();
  },
  takeOil() {
    state.flags.hasOil = true;
    inventory.add('oilCan');
  },
  giveMatches() {
    state.flags.hasMatches = true;
    inventory.add('matches');
  },
  fillLamp() {
    state.flags.lampFilled = true;
    inventory.remove('oilCan');
  },
  lightLamp() {
    state.flags.lampLit = true;
    audio.lampWhoosh();
    setTimeout(() => audio.ferryHorn(), 1400);
    dialogue.say([], () => showEnding());
  },
  ringBell() {
    if (!state.flags.bellRung) {
      state.flags.bellRung = true;
      state.gullScatter = 1;
      audio.bell();
    }
  },
};

function showEnding() {
  if (state.endedShown || state.shotMode) return;
  state.endedShown = true;
  state.flags.ended = true;
  endingTextEl.textContent = endingText();
  endingCard.hidden = false;
}

function restartGame() {
  state.flags = freshFlags();
  state.player.x = 560;
  state.player.facing = 1;
  state.player.targetX = null;
  state.player.pendingHotspot = null;
  state.catApproach = 0;
  state.gullScatter = 0;
  state.endedShown = false;
  endingCard.hidden = true;
  inventory.held = [];
  inventory.selected = null;
  inventory.add('lantern');
  dialogue.queue = [];
  dialogue.current = null;
  dialogue.say(openingLines());
  refreshGoal();
}

function refreshGoal() {
  goalEl.textContent = goalText(state);
}

function walkTo(x, pendingHotspot = null) {
  const clamped = Math.max(70, Math.min(1200, x));
  state.player.targetX = clamped;
  state.player.pendingHotspot = pendingHotspot;
  state.player.facing = clamped >= state.player.x ? 1 : -1;
}

function runHotspot(spot) {
  const lines = actOnHotspot(spot.id, state, apply);
  dialogue.say(lines);
  refreshGoal();
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) / rect.width * STAGE_W,
    y: (event.clientY - rect.top) / rect.height * STAGE_H,
  };
}

let hoverSpot = null;

canvas.addEventListener('mousemove', (event) => {
  const point = canvasPoint(event);
  hoverSpot = hotspotAt(point.x, point.y);
  if (dialogue.active) {
    verbLabel.show('Continue', event.clientX, event.clientY);
  } else if (hoverSpot) {
    const verb = hoverSpot.verb(state);
    const selected = inventory.selected;
    verbLabel.show(selected ? `Use the ${ITEMS[selected].name} — ${verb}` : verb, event.clientX, event.clientY);
  } else if (point.y > 440) {
    verbLabel.show('Walk here', event.clientX, event.clientY);
  } else {
    verbLabel.hide();
  }
});

canvas.addEventListener('mouseleave', () => {
  hoverSpot = null;
  verbLabel.hide();
});

canvas.addEventListener('click', (event) => {
  audio.ensureStarted();
  if (state.endedShown) return;
  if (dialogue.click()) return;
  const point = canvasPoint(event);
  const spot = hotspotAt(point.x, point.y);
  if (spot) {
    if (spot.walkTo === null || Math.abs(state.player.x - spot.walkTo) < 14) {
      runHotspot(spot);
    } else {
      walkTo(spot.walkTo, spot);
    }
  } else if (point.y > 440) {
    walkTo(point.x);
  }
});

document.getElementById('dialogue-wrap').addEventListener('click', () => {
  audio.ensureStarted();
  dialogue.click();
});

endingCard.addEventListener('click', () => restartGame());

const keysDown = new Set();
window.addEventListener('keydown', (event) => {
  if (event.key === 'r' || event.key === 'R') {
    restartGame();
    return;
  }
  if (event.key === 'm' || event.key === 'M') {
    audio.ensureStarted();
    audio.toggleMute();
    return;
  }
  if (event.key === ' ' || event.key === 'Enter') {
    audio.ensureStarted();
    dialogue.click();
    event.preventDefault();
    return;
  }
  keysDown.add(event.key);
});
window.addEventListener('keyup', (event) => keysDown.delete(event.key));

// Boot: either a staged screenshot moment or the opening of the tale.
const shotName = shotNameFromUrl();
if (shotName && stageShot(shotName, state, dialogue, goalEl)) {
  // staged; goal line already set by the shot
} else {
  dialogue.say(openingLines());
  refreshGoal();
}

let lastTimestamp = performance.now();
let elapsed = 0;
let shotReadyFrames = 0;

function frame(timestamp) {
  const dt = Math.min(0.05, (timestamp - lastTimestamp) / 1000);
  lastTimestamp = timestamp;
  elapsed += dt;
  const t = state.frozenTime !== null ? state.frozenTime : elapsed;

  // Keyboard walking cancels any click-walk target.
  const player = state.player;
  let keyMove = 0;
  if (keysDown.has('ArrowLeft') || keysDown.has('a') || keysDown.has('A')) keyMove -= 1;
  if (keysDown.has('ArrowRight') || keysDown.has('d') || keysDown.has('D')) keyMove += 1;
  if (keyMove !== 0 && !dialogue.active) {
    player.targetX = null;
    player.pendingHotspot = null;
    player.x = Math.max(70, Math.min(1200, player.x + keyMove * 230 * dt));
    player.facing = keyMove;
    player.walking = true;
    player.walkPhase += dt * 11;
  } else if (player.targetX !== null) {
    const dx = player.targetX - player.x;
    const step = 260 * dt;
    if (Math.abs(dx) <= step) {
      player.x = player.targetX;
      player.targetX = null;
      player.walking = false;
      if (player.pendingHotspot) {
        const spot = player.pendingHotspot;
        player.pendingHotspot = null;
        runHotspot(spot);
      }
    } else {
      player.x += Math.sign(dx) * step;
      player.facing = Math.sign(dx);
      player.walking = true;
      player.walkPhase += dt * 11;
    }
  } else {
    player.walking = false;
    player.walkPhase += dt * 1.4; // idle sway
  }

  if (state.flags.fedCat && state.catApproach < 1) {
    state.catApproach = Math.min(1, state.catApproach + dt * 0.5);
  }
  if (state.gullScatter > 0) state.gullScatter = Math.max(0, state.gullScatter - dt * 0.25);
  if (state.flags.lampLit) state.beamAngle += dt * 0.35;

  dialogue.update(dt);

  // Paint the scene back to front.
  paintSky(ctx, t);
  paintSea(ctx, t, state.flags.lampLit);
  paintRockAndLighthouse(ctx, t, state.flags.lampLit, state.beamAngle);
  paintBoathouse(ctx, state.flags.boathouseOpen, state.flags.hasOil);
  paintPier(ctx);
  paintHarbourProps(ctx, t, state.gullScatter);
  if (!state.flags.tookSardines) {
    // The sardine tin waiting on the pier crate.
    ctx.fillStyle = '#b8c4cc';
    ctx.fillRect(772, 436, 24, 16);
    ctx.fillStyle = '#8a3b2e';
    ctx.fillRect(772, 442, 24, 4);
  }
  drawKeeperBram(ctx, 455, PIER_Y, t);
  const catX = 700 - state.catApproach * 46;
  drawMiso(ctx, catX, PIER_Y, t, state.catApproach);
  drawWren(ctx, player.x, PIER_Y, player.walkPhase, player.facing, player.walking);
  paintFog(ctx, t, state.flags.lampLit ? 0.35 : 1);
  if (hoverSpot && !dialogue.active) drawHotspotOutline(ctx, hoverSpot, t);

  if (state.shotMode && shotReadyFrames < 3) {
    shotReadyFrames++;
    if (shotReadyFrames === 3) window.__shotReady = true;
  }

  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// A small handle for the maker's playtests: the same state the game runs on.
window.__game = {
  get screen() { return state.flags.ended ? 'end' : 'play'; },
  get flags() { return state.flags; },
  get player() { return state.player; },
  get inventory() { return inventory.held.slice(); },
  get dialogueActive() { return dialogue.active; },
  walkTo,
  act(id) {
    const spot = { id, walkTo: null };
    runHotspot(spot);
  },
  restart: restartGame,
};
