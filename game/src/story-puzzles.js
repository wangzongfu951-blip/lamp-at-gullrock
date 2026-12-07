// Story and puzzles for The Lamp at Gullrock.
// One chain, solved from the story rather than by rubbing every object
// on every other object:
//   the lamp is dry -> Bram explains Miso stole the boathouse key ->
//   sardines from the pier crate -> feed Miso at the crab pots -> brass
//   key -> boathouse -> oil can -> Bram remembers the fed cat and gives
//   his matches -> fill the lamp -> light it -> the ferry comes home.
// Keeper Bram's lines read the flags, so he remembers what Wren did.

import { wren, bram, miso, narration } from './dialogue.js';

export function freshFlags() {
  return {
    metKeeper: false,
    tookSardines: false,
    fedCat: false,
    hasKey: false,
    boathouseOpen: false,
    hasOil: false,
    hasMatches: false,
    lampFilled: false,
    lampLit: false,
    bellRung: false,
    ended: false,
  };
}

export function openingLines() {
  return [
    narration('Dusk at Gullrock. The lamp is dark, the fog is coming in, and the evening ferry is due across it.'),
    wren('Right. One lamp, one ferry, no excuses. Let me see why she went out.'),
  ];
}

function lampLines(state) {
  const f = state.flags;
  if (f.lampLit) return [wren('She burns steady and bright. The fog can do its worst now.')];
  if (f.lampFilled && f.hasMatches) {
    return [
      wren('Oil in, wick primed twice, just like Bram said. One match...'),
      narration('The wick catches with a soft whoosh. Light spills over the rock and out across the water.'),
    ];
  }
  if (f.lampFilled) return [wren('Full of oil and ready. All she wants is a light. Bram will have matches — keepers always do.')];
  if (f.hasOil) return [wren('In you go. Easy does it... there. She drinks like she was thirsty. Which she was.')];
  return [
    wren('The reservoir is bone dry. Not a drop. No wonder she went out.'),
    wren('Lamp oil lives in the boathouse. The boathouse key lives... somewhere. Bram will know.'),
  ];
}

function keeperLines(state) {
  const f = state.flags;
  if (f.lampLit) {
    return [
      bram('There she is. Bright as the day she was cast.'),
      bram('You fed my cat, minded my wick, and lit my lamp, Wren. The ferry will find her way home tonight.'),
      wren('We make a fair crew, Bram. You, me, and one very full cat.'),
    ];
  }
  if (!f.metKeeper) {
    return [
      wren('Evening, Bram. The lamp is dry as a biscuit. Where is the oil kept?'),
      bram('Boathouse, same as always. And before you ask — no, I have not got the key.'),
      bram('Miso took it. Shiny brass, she cannot resist. She is under the crab pots with it, probably sitting on it.'),
      wren('So I need the key from the cat. How do I bargain with a cat?'),
      bram('Sardines. There is a tin on the pier crate, by the bell. She hears that lid and she forgets every crime she ever did.'),
      bram('Feed her, take the key, mind you do not chase her. Cats keep accounts, Wren. So do I.'),
    ];
  }
  if (f.fedCat && !f.hasMatches) {
    return [
      bram('Well now. Miso is purring loud enough to shake the pots. You fed her, then.'),
      wren('Sardines, as ordered. She gave up the key like a tiny smuggler.'),
      bram('Then you have earned these. My dry matches — and listen: prime the wick twice, or she will smoke like a chimney.'),
      wren('Prime twice. Got it. Thank you, Bram.'),
      bram('Thank the cat. I only keep the matches. She keeps the keys.'),
    ];
  }
  if (f.hasOil && !f.lampFilled) {
    return [
      bram('Oil in hand and the lamp still dark? Up the tower with you, before the fog eats the pier.'),
      wren('Going, going. One keeper, no patience.'),
    ];
  }
  if (f.boathouseOpen && !f.hasOil) {
    return [
      bram('Boathouse open and you come back empty-handed? The oil can is right inside the door, Wren.'),
      wren('Right. Fetching it now.'),
    ];
  }
  if (f.bellRung) {
    return [
      bram('Ring that bell again and every gull on the coast will file a complaint.'),
      wren('It was for morale, Bram.'),
      bram('Morale is lit lamps. Off you go.'),
    ];
  }
  if (!f.fedCat) {
    return [
      bram('Sardines, Wren. Pier crate, by the bell. The cat does the rest.'),
      wren('On it. One tin, one cat, one key.'),
    ];
  }
  return [
    bram('Lamp first, gossip after. The ferry will not wait for either of us.'),
    wren('Nearly there, Bram. Nearly there.'),
  ];
}

function catLines(state) {
  const f = state.flags;
  if (f.fedCat) {
    return [
      miso('Mrrp. (Miso is full of sardines and entirely without remorse.)'),
      wren('You are welcome, tiny key thief.'),
    ];
  }
  if (state.inventory.has('sardines')) {
    return [
      wren('Here, Miso. Sardines. The good tin, pull-tab and all.'),
      miso('Mrrrow!'),
      narration('Miso abandons the crab pots at speed. Something brass glints where she was sitting: the boathouse key.'),
      wren('Ha! Trade accepted. One key, slightly fishy, exactly as promised.'),
    ];
  }
  return [
    wren('Miso. I do not suppose you would just... hand it over?'),
    miso('Mrrp. (She would not. She is sitting on something shiny and she knows its worth.)'),
    wren('Bram said sardines. Pier crate. Fine — a fair trade is a fair trade.'),
  ];
}

function boathouseLines(state) {
  const f = state.flags;
  if (f.boathouseOpen && !f.hasOil) {
    return [
      narration('Inside the boathouse: rope, tar, and one full can of lamp oil by the door.'),
      wren('There you are. Heavy, sloshy, perfect.'),
    ];
  }
  if (f.boathouseOpen) {
    return [wren('Rope, tar, and the smell of a hundred winters. Nothing else I need in here.')];
  }
  if (f.hasKey) {
    return [
      narration('The brass key turns with a fishy click. The boathouse door swings wide.'),
      wren('Open! And there is the oil can, right where Bram said.'),
    ];
  }
  return [
    wren('Locked. Padlock the size of a plum, and the key is... with the cat, apparently.'),
    wren('Bram first, then. He keeps the cat; the cat keeps the key.'),
  ];
}

function crateLines(state) {
  const f = state.flags;
  if (!f.tookSardines) {
    return [
      narration('On the pier crate: a tin of sardines, pull-tab lid, still sealed.'),
      wren('Sardines. Cat currency. Into the pocket you go.'),
    ];
  }
  return [wren('Just the crate now, and a smell the gulls are still arguing about.')];
}

function bellLines(state) {
  if (state.flags.bellRung) return [wren('Once was enough. The gulls have unionised.')];
  return [
    narration('CLANG. Every gull on Gullrock leaves at once, complaining loudly.'),
    wren('...That was for morale.'),
  ];
}

function seaLines(state) {
  if (state.flags.lampLit) {
    return [narration('Out in the fog, the ferry answers the lamp with two long blasts of her horn. She has seen it. She is coming home.')];
  }
  return [
    narration('Fog, thickening by the minute. Somewhere out there, the evening ferry is feeling her way toward a dark rock.'),
    wren('She needs that light. So do I. Back to work.'),
  ];
}

const LOOK_LINES = {
  crabPots: () => [
    wren('Crab pots, stacked three high. Something under there is very pleased with itself.'),
    miso('Mrrp.'),
  ],
};

// The one place that decides what a hotspot does, given the flags, the
// selected inventory item and the sounds to play. Returns dialogue lines;
// side effects (flags, items, sounds) are applied through `apply`.
// Lines are always chosen from the state BEFORE the side effect lands:
// the trade lines describe the trade, the unlock lines describe the
// unlocking. Choosing them afterwards would narrate the wrong moment.
export function actOnHotspot(id, state, apply) {
  const f = state.flags;
  const selected = state.inventory.selected;

  // Using a selected thing on a hotspot, first: the story trades.
  if (selected === 'sardines' && (id === 'cat' || id === 'crabPots') && !f.fedCat) {
    const lines = catLines(state);
    apply.feedCat();
    return lines;
  }
  if (selected === 'brassKey' && id === 'boathouseDoor' && !f.boathouseOpen) {
    const lines = boathouseLines(state);
    apply.openBoathouse();
    return lines;
  }
  if (selected === 'oilCan' && (id === 'lampRoom' || id === 'lighthouseDoor') && !f.lampFilled && !f.lampLit) {
    const lines = lampLines(state);
    apply.fillLamp();
    return lines;
  }
  if (selected === 'matches' && (id === 'lampRoom' || id === 'lighthouseDoor') && f.lampFilled && !f.lampLit) {
    const lines = lampLines(state);
    apply.lightLamp();
    return lines;
  }
  if (selected) {
    const itemName = state.inventoryName(selected);
    return [wren(`The ${itemName} does not belong there. Story first, Wren. Story first.`)];
  }

  // Plain clicks: the sensible verb for where the story stands.
  switch (id) {
    case 'lampRoom':
    case 'lighthouseDoor': {
      const lines = lampLines(state);
      if (f.lampFilled && f.hasMatches && !f.lampLit) apply.lightLamp();
      else if (f.hasOil && !f.lampFilled && !f.lampLit) apply.fillLamp();
      return lines;
    }
    case 'keeper': {
      const lines = keeperLines(state);
      if (!f.metKeeper) apply.meetKeeper();
      else if (f.fedCat && !f.hasMatches) apply.giveMatches();
      return lines;
    }
    case 'cat': {
      const lines = catLines(state);
      if (state.inventory.has('sardines') && !f.fedCat) apply.feedCat();
      return lines;
    }
    case 'crabPots': {
      if (state.inventory.has('sardines') && !f.fedCat) {
        const lines = catLines(state);
        apply.feedCat();
        return lines;
      }
      return LOOK_LINES.crabPots();
    }
    case 'boathouseDoor': {
      const lines = boathouseLines(state);
      if (f.boathouseOpen && !f.hasOil) apply.takeOil();
      else if (!f.boathouseOpen && f.hasKey) apply.openBoathouse();
      return lines;
    }
    case 'pierCrate': {
      const lines = crateLines(state);
      if (!f.tookSardines) apply.takeSardines();
      return lines;
    }
    case 'signalBell': {
      const lines = bellLines(state);
      apply.ringBell();
      return lines;
    }
    case 'sea':
      return seaLines(state);
    default:
      return [wren('Nothing there but dusk and good intentions.')];
  }
}

export function goalText(state) {
  const f = state.flags;
  if (f.lampLit) return 'The lamp is lit and the ferry is coming home. Well kept, Wren.';
  if (f.lampFilled && f.hasMatches) return 'Light the lamp: click the lamp room at the top of the tower.';
  if (f.lampFilled) return 'The lamp is full. Ask Keeper Bram for a light.';
  if (f.hasOil) return 'Take the oil up to the lamp room and fill her up.';
  if (f.boathouseOpen) return 'Fetch the oil can from inside the boathouse.';
  if (f.hasKey) return 'Unlock the boathouse with the brass key.';
  if (f.fedCat) return 'Miso gave up the key. The boathouse is next.';
  if (state.inventory.has('sardines')) return 'Trade the sardines with Miso at the crab pots.';
  if (f.metKeeper) return 'Fetch the sardine tin from the pier crate, by the bell.';
  return 'Relight the Gullrock lamp before the ferry crosses the fog.';
}

export function endingText() {
  return 'The beam turns over Gullrock, steady and bright, and out in the fog the ferry answers with two long blasts. Bram nods once, the way keepers do when a job is done properly. Miso, full of sardines, sleeps through all of it. The lamp is lit, and so is the way home.';
}
