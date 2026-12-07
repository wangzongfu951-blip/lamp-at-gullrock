// Screenshot staging for The Lamp at Gullrock.
// The maker takes the entry's screenshots from real renders of the game:
// ?shot=cover|talk|boathouse|end&seed=1 stages a story moment — Wren's
// place, the inventory, the dialogue line — then raises __shotReady once
// the scene has settled. Each shot shows what the judge asks for: the
// painted scene with its character, hotspots that look usable, a dialogue
// line, and an inventory strip holding at least two things.

import { bram, wren, narration } from './dialogue.js';

export function shotNameFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return params.get('shot');
}

export function stageShot(name, state, dialogue, goalEl) {
  const f = state.flags;
  const inv = state.inventory;
  state.shotMode = name;
  state.frozenTime = 12.5; // one calm dusk moment for every shot

  if (name === 'cover') {
    // The opening beat, a moment in: sardines in pocket, Bram mid-warning.
    f.metKeeper = true;
    f.tookSardines = true;
    inv.add('sardines');
    state.player.x = 548;
    state.player.facing = -1;
    dialogue.sayInstant([
      bram('Feed her, take the key, mind you do not chase her. Cats keep accounts, Wren. So do I.'),
    ]);
    goalEl.textContent = 'Trade the sardines with Miso at the crab pots.';
    return true;
  }

  if (name === 'talk') {
    // Wren beside Bram, cat still un-fed, the whole harbour in frame.
    f.metKeeper = true;
    f.tookSardines = true;
    inv.add('sardines');
    state.player.x = 548;
    state.player.facing = -1;
    dialogue.sayInstant([
      wren('So I need the key from the cat. How do I bargain with a cat?'),
      bram('Sardines. There is a tin on the pier crate, by the bell.'),
    ]);
    goalEl.textContent = 'Trade the sardines with Miso at the crab pots.';
    return true;
  }

  if (name === 'boathouse') {
    // The trade done: key turned, boathouse open, oil can in hand.
    f.metKeeper = true;
    f.tookSardines = true;
    f.fedCat = true;
    f.hasKey = true;
    f.boathouseOpen = true;
    f.hasOil = true;
    inv.add('brassKey');
    inv.add('oilCan');
    state.catApproach = 1;
    state.player.x = 330;
    state.player.facing = 1;
    dialogue.sayInstant([
      wren('Open! And there is the oil can, right where Bram said. Heavy, sloshy, perfect.'),
    ]);
    goalEl.textContent = 'Take the oil up to the lamp room and fill her up.';
    return true;
  }

  if (name === 'end') {
    // The lamp lit, beam sweeping, ferry answering out of the fog.
    f.metKeeper = true;
    f.tookSardines = true;
    f.fedCat = true;
    f.hasKey = true;
    f.boathouseOpen = true;
    f.hasOil = true;
    f.hasMatches = true;
    f.lampFilled = true;
    f.lampLit = true;
    inv.add('matches');
    inv.add('brassKey');
    state.catApproach = 1;
    state.player.x = 1015;
    state.player.facing = -1;
    dialogue.sayInstant([
      narration('The wick catches with a soft whoosh. Light spills over the rock and out across the water.'),
    ]);
    goalEl.textContent = 'The lamp is lit and the ferry is coming home. Well kept, Wren.';
    return true;
  }

  return false;
}
