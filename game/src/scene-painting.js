// Scene painting for The Lamp at Gullrock.
// Draws the whole painted backdrop on the canvas: dusk sky, sea, the rock
// point with the lighthouse, the pier, the boathouse and the harbour props.
// Everything is drawn with canvas shapes in the game's own palette; there
// are no image files, so the game loads offline with no network request.

export const STAGE_W = 1280;
export const STAGE_H = 720;
export const PIER_Y = 522; // the boardwalk line Wren walks along

const SKY_TOP = '#16283e';
const SKY_MID = '#33506b';
const HORIZON = '#d98a4a';
const SEA = '#27655e';
const SEA_DARK = '#1b4a45';
const ROCK = '#3c4a55';
const ROCK_LIGHT = '#5b6d7a';
const PIER_WOOD = '#6d5138';
const PIER_DARK = '#4e3826';
const LAMP_AMBER = '#f4b84f';
const PAPER = '#f3e9d2';

function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// Static decoration (stars, plank nails, rock cracks) is generated once from
// a fixed seed so every run paints the same scene.
const decor = (() => {
  const rnd = seededRandom(20261206);
  const stars = [];
  for (let i = 0; i < 90; i++) stars.push({ x: rnd() * STAGE_W, y: rnd() * 190, r: 0.6 + rnd() * 1.4, tw: rnd() * 6.28 });
  const cracks = [];
  for (let i = 0; i < 14; i++) cracks.push({ x: 930 + rnd() * 300, y: 380 + rnd() * 120, len: 14 + rnd() * 30, lean: (rnd() - 0.5) * 18 });
  const planks = [];
  for (let x = 40; x < 1240; x += 46) planks.push({ x, shade: rnd() * 0.16 });
  return { stars, cracks, planks };
})();

export function paintSky(ctx, t) {
  const grad = ctx.createLinearGradient(0, 0, 0, 330);
  grad.addColorStop(0, SKY_TOP);
  grad.addColorStop(0.55, SKY_MID);
  grad.addColorStop(0.85, '#8a6a58');
  grad.addColorStop(1, HORIZON);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, STAGE_W, 330);

  // Early stars, fading near the horizon glow.
  for (const star of decor.stars) {
    const alpha = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(t * 0.7 + star.tw));
    ctx.fillStyle = `rgba(243,233,210,${alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, 6.2832);
    ctx.fill();
  }

  // A low moon, left of the lighthouse, clear of the title card.
  ctx.fillStyle = '#e8dcc3';
  ctx.beginPath();
  ctx.arc(150, 92, 26, 0, 6.2832);
  ctx.fill();
  ctx.fillStyle = SKY_TOP;
  ctx.beginPath();
  ctx.arc(162, 84, 22, 0, 6.2832);
  ctx.fill();

  // Slow dusk clouds: layered soft ellipses drifting right.
  ctx.fillStyle = 'rgba(27,47,71,0.55)';
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 310 + t * 6) % (STAGE_W + 320)) - 160;
    const cy = 60 + i * 34;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 150, 20, 0, 0, 6.2832);
    ctx.ellipse(cx + 70, cy + 8, 110, 15, 0, 0, 6.2832);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(217,138,74,0.20)';
  for (let i = 0; i < 3; i++) {
    const cx = ((i * 430 + 120 + t * 4) % (STAGE_W + 320)) - 160;
    ctx.beginPath();
    ctx.ellipse(cx, 268 + i * 18, 190, 13, 0, 0, 6.2832);
    ctx.fill();
  }
}

export function paintSea(ctx, t, ferryVisible) {
  const grad = ctx.createLinearGradient(0, 322, 0, 500);
  grad.addColorStop(0, '#3d7d74');
  grad.addColorStop(0.4, SEA);
  grad.addColorStop(1, SEA_DARK);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 322, STAGE_W, 185);

  // Sunset path on the water under the horizon glow.
  ctx.fillStyle = 'rgba(244,184,79,0.16)';
  ctx.beginPath();
  ctx.moveTo(430, 324);
  ctx.lineTo(700, 324);
  ctx.lineTo(760, 500);
  ctx.lineTo(380, 500);
  ctx.closePath();
  ctx.fill();

  // Moving wave strokes, two rows of short dashes.
  ctx.strokeStyle = 'rgba(220,240,230,0.35)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 4; row++) {
    const y = 350 + row * 36;
    for (let i = 0; i < 16; i++) {
      const x = ((i * 97 + row * 41 + t * (10 + row * 4)) % (STAGE_W + 80)) - 40;
      ctx.beginPath();
      ctx.moveTo(x, y + Math.sin(t * 1.3 + i) * 2);
      ctx.lineTo(x + 26, y + Math.sin(t * 1.3 + i) * 2);
      ctx.stroke();
    }
  }

  if (ferryVisible) paintFerry(ctx, t);
}

function paintFerry(ctx, t) {
  // The evening ferry on the horizon: a dark hull, lit windows, a slow bob.
  // Placed mid-harbour, clear of the boathouse roof, where the lamp beam
  // finds her in the ending.
  const bob = Math.sin(t * 0.8) * 2;
  const x = 505;
  const y = 306 + bob;
  ctx.fillStyle = '#22384d';
  ctx.beginPath();
  ctx.moveTo(x, y + 16);
  ctx.lineTo(x + 150, y + 16);
  ctx.lineTo(x + 136, y + 28);
  ctx.lineTo(x + 14, y + 28);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(x + 22, y + 2, 96, 15);
  ctx.fillRect(x + 92, y - 8, 12, 12); // funnel
  ctx.fillStyle = LAMP_AMBER;
  for (let i = 0; i < 6; i++) ctx.fillRect(x + 28 + i * 15, y + 6, 8, 6);
  ctx.fillStyle = 'rgba(244,184,79,0.25)';
  ctx.fillRect(x + 20, y + 32, 120, 4);
}

export function paintRockAndLighthouse(ctx, t, lampLit, beamAngle) {
  // The rock point the lighthouse stands on.
  ctx.fillStyle = ROCK;
  ctx.beginPath();
  ctx.moveTo(900, 520);
  ctx.lineTo(950, 400);
  ctx.lineTo(1010, 360);
  ctx.lineTo(1120, 360);
  ctx.lineTo(1200, 420);
  ctx.lineTo(1245, 520);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = ROCK_LIGHT;
  ctx.beginPath();
  ctx.moveTo(950, 400);
  ctx.lineTo(1010, 360);
  ctx.lineTo(1060, 360);
  ctx.lineTo(1000, 430);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(20,32,44,0.5)';
  ctx.lineWidth = 2;
  for (const crack of decor.cracks) {
    ctx.beginPath();
    ctx.moveTo(crack.x, crack.y);
    ctx.lineTo(crack.x + crack.lean, crack.y + crack.len);
    ctx.stroke();
  }

  // Tower: white with teal bands, tapering, on the rock at x ~1045.
  const baseX = 1045;
  const baseY = 365;
  const topY = 150;
  ctx.fillStyle = '#e8e2d2';
  ctx.beginPath();
  ctx.moveTo(baseX - 42, baseY);
  ctx.lineTo(baseX - 28, topY);
  ctx.lineTo(baseX + 28, topY);
  ctx.lineTo(baseX + 42, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2a6f6a';
  for (const bandY of [300, 235]) {
    const half = 28 + (baseY - bandY) / (baseY - topY) * 14;
    ctx.fillRect(baseX - half, bandY, half * 2, 26);
  }
  // Gallery and lamp room.
  ctx.fillStyle = '#22384d';
  ctx.fillRect(baseX - 40, topY - 8, 80, 10);
  ctx.fillStyle = lampLit ? LAMP_AMBER : '#5b6d7a';
  ctx.fillRect(baseX - 24, topY - 46, 48, 38);
  ctx.strokeStyle = '#22384d';
  ctx.lineWidth = 3;
  ctx.strokeRect(baseX - 24, topY - 46, 48, 38);
  ctx.beginPath();
  ctx.moveTo(baseX, topY - 46);
  ctx.lineTo(baseX, topY - 8);
  ctx.stroke();
  // Roof cap.
  ctx.fillStyle = '#8a3b2e';
  ctx.beginPath();
  ctx.moveTo(baseX - 34, topY - 46);
  ctx.lineTo(baseX, topY - 72);
  ctx.lineTo(baseX + 34, topY - 46);
  ctx.closePath();
  ctx.fill();

  if (lampLit) {
    // The beam: two soft wedges sweeping the fog, plus a halo at the lamp.
    const lampX = baseX;
    const lampY = topY - 27;
    const halo = ctx.createRadialGradient(lampX, lampY, 4, lampX, lampY, 90);
    halo.addColorStop(0, 'rgba(244,184,79,0.85)');
    halo.addColorStop(1, 'rgba(244,184,79,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(lampX, lampY, 90, 0, 6.2832);
    ctx.fill();
    ctx.fillStyle = 'rgba(244,184,79,0.20)';
    for (const dir of [beamAngle, beamAngle + Math.PI]) {
      ctx.beginPath();
      ctx.moveTo(lampX, lampY);
      ctx.lineTo(lampX + Math.cos(dir - 0.10) * 620, lampY + Math.sin(dir - 0.10) * 620);
      ctx.lineTo(lampX + Math.cos(dir + 0.10) * 620, lampY + Math.sin(dir + 0.10) * 620);
      ctx.closePath();
      ctx.fill();
    }
  }

  // The tower door at the base, reached from the pier path.
  ctx.fillStyle = '#4e3826';
  ctx.fillRect(baseX - 15, baseY - 52, 30, 52);
  ctx.fillStyle = LAMP_AMBER;
  ctx.beginPath();
  ctx.arc(baseX + 8, baseY - 26, 3, 0, 6.2832);
  ctx.fill();
}

export function paintPier(ctx) {
  // Boardwalk planks Wren walks on, posts down into the water.
  ctx.fillStyle = PIER_DARK;
  for (let x = 70; x < 1230; x += 120) ctx.fillRect(x, 500, 14, 70);
  for (const plank of decor.planks) {
    ctx.fillStyle = plank.shade > 0.08 ? '#7a5c3e' : PIER_WOOD;
    ctx.fillRect(plank.x, 492, 42, 34);
  }
  // One long top board tying the planks into a walkway Wren can stand on.
  ctx.fillStyle = '#86664a';
  ctx.fillRect(36, 488, 1208, 7);
  ctx.fillStyle = 'rgba(20,32,44,0.35)';
  ctx.fillRect(36, 522, 1208, 4);
  // Dark waterline band under the pier, down to the HUD.
  ctx.fillStyle = '#12222f';
  ctx.fillRect(0, 560, STAGE_W, STAGE_H - 560);
}

export function paintBoathouse(ctx, doorOpen, oilTaken) {
  // Weathered boathouse, left of centre. Its door is a hotspot: padlocked
  // shut at first, open once the brass key turns.
  const x = 205;
  const y = 330;
  ctx.fillStyle = '#5d4a36';
  ctx.fillRect(x, y, 190, 165);
  ctx.strokeStyle = 'rgba(30,20,12,0.45)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(x, y + i * 33);
    ctx.lineTo(x + 190, y + i * 33);
    ctx.stroke();
  }
  // Roof.
  ctx.fillStyle = '#37424d';
  ctx.beginPath();
  ctx.moveTo(x - 14, y);
  ctx.lineTo(x + 95, y - 52);
  ctx.lineTo(x + 204, y);
  ctx.closePath();
  ctx.fill();
  // Window with a warm glow.
  ctx.fillStyle = '#f4b84f';
  ctx.fillRect(x + 128, y + 42, 36, 36);
  ctx.strokeStyle = '#2c2015';
  ctx.strokeRect(x + 128, y + 42, 36, 36);
  ctx.beginPath();
  ctx.moveTo(x + 146, y + 42);
  ctx.lineTo(x + 146, y + 78);
  ctx.stroke();

  // Door.
  const doorX = x + 48;
  const doorY = y + 52;
  if (doorOpen) {
    ctx.fillStyle = '#171008';
    ctx.fillRect(doorX, doorY, 62, 113);
    // The oil can waiting inside, amber against the dark — until Wren
    // takes it, when only rope and tar remain.
    if (!oilTaken) {
      ctx.fillStyle = '#c46a2b';
      ctx.fillRect(doorX + 20, doorY + 66, 22, 30);
      ctx.fillRect(doorX + 27, doorY + 56, 8, 12);
      ctx.fillStyle = '#7a3f16';
      ctx.fillRect(doorX + 20, doorY + 78, 22, 5);
    }
    // Door swung open to the side.
    ctx.fillStyle = '#4e3826';
    ctx.fillRect(doorX - 26, doorY + 4, 24, 109);
  } else {
    ctx.fillStyle = '#4e3826';
    ctx.fillRect(doorX, doorY, 62, 113);
    ctx.strokeStyle = '#2c2015';
    ctx.strokeRect(doorX, doorY, 62, 113);
    ctx.beginPath();
    ctx.moveTo(doorX, doorY + 56);
    ctx.lineTo(doorX + 62, doorY + 56);
    ctx.stroke();
    // Padlock.
    ctx.fillStyle = '#c9a227';
    ctx.fillRect(doorX + 24, doorY + 58, 16, 14);
    ctx.strokeStyle = '#c9a227';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(doorX + 32, doorY + 58, 7, Math.PI, 0);
    ctx.stroke();
  }
  ctx.fillStyle = PAPER;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('BOATHOUSE', x + 95, y + 30);
  ctx.textAlign = 'left';
}

export function paintHarbourProps(ctx, t, gullScatter) {
  // Crab pots stacked mid-pier: woven domes with rope.
  for (const pot of [{ x: 600, y: 470 }, { x: 652, y: 470 }, { x: 626, y: 432 }]) {
    ctx.fillStyle = '#7a6248';
    ctx.beginPath();
    ctx.ellipse(pot.x, pot.y, 34, 24, 0, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = 'rgba(40,28,16,0.6)';
    ctx.lineWidth = 2;
    for (const off of [-20, -7, 7, 20]) {
      ctx.beginPath();
      ctx.moveTo(pot.x + off, pot.y - 20);
      ctx.lineTo(pot.x + off, pot.y);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.ellipse(pot.x, pot.y, 34, 24, 0, Math.PI, 0);
    ctx.stroke();
    // Woven bands across the dome, so the pots read as crab pots.
    ctx.beginPath();
    ctx.ellipse(pot.x, pot.y - 2, 30, 12, 0, Math.PI, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(pot.x - 33, pot.y - 8);
    ctx.lineTo(pot.x + 33, pot.y - 8);
    ctx.stroke();
  }

  // Pier crate with a sardine tin on top (until Wren takes it).
  ctx.fillStyle = '#6d5138';
  ctx.fillRect(742, 452, 84, 52);
  ctx.strokeStyle = '#3c2a18';
  ctx.lineWidth = 2;
  ctx.strokeRect(742, 452, 84, 52);
  ctx.beginPath();
  ctx.moveTo(742, 452);
  ctx.lineTo(826, 504);
  ctx.moveTo(826, 452);
  ctx.lineTo(742, 504);
  ctx.stroke();

  // Signal bell on its post, right of the crate.
  ctx.fillStyle = '#4e3826';
  ctx.fillRect(882, 380, 12, 122);
  ctx.fillRect(866, 372, 44, 10);
  ctx.fillStyle = '#c9a227';
  ctx.beginPath();
  ctx.moveTo(872, 410);
  ctx.quadraticCurveTo(888, 378, 904, 410);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(869, 408, 38, 6);
  ctx.beginPath();
  ctx.arc(888, 418, 5, 0, 6.2832);
  ctx.fill();

  // Gulls: resting on posts, scattering when the bell rings.
  ctx.strokeStyle = '#e8e2d2';
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 4; i++) {
    const gx = 520 + i * 90 + (gullScatter > 0 ? Math.sin(t * 3 + i) * 60 * gullScatter : 0);
    const gy = 350 + Math.sin(t * 1.7 + i * 2.1) * 8 - gullScatter * 40;
    const flap = Math.sin(t * 6 + i * 1.7) * 5;
    ctx.beginPath();
    ctx.moveTo(gx - 13, gy + flap);
    ctx.quadraticCurveTo(gx, gy - 6, gx + 13, gy + flap);
    ctx.stroke();
  }
}

export function paintFog(ctx, t, density) {
  if (density <= 0) return;
  ctx.fillStyle = `rgba(230,235,238,${(0.10 * density).toFixed(3)})`;
  for (let i = 0; i < 3; i++) {
    const fx = ((i * 460 + t * (9 + i * 3)) % (STAGE_W + 400)) - 200;
    ctx.beginPath();
    ctx.ellipse(fx, 330 + i * 26, 260, 22, 0, 0, 6.2832);
    ctx.fill();
  }
}
