// Characters for The Lamp at Gullrock.
// Wren the apprentice (yellow raincoat, lantern), Keeper Bram (seated,
// mending a net) and Miso the cat. Each reads by silhouette first: coat,
// hat and lantern for Wren; cap, beard and bulk for Bram; ears and tail
// for Miso. All drawn with canvas shapes, animated from the frame clock.

const COAT = '#e9c33c';
const COAT_SHADE = '#c9a227';
const SKIN = '#e8b88a';
const HAT = '#8a3b2e';
const SWEATER = '#33506b';
const BEARD = '#d9d3c4';
const CAT = '#d97b2b';
const CAT_LIGHT = '#f0a35e';

// Wren walks along the pier. `walkPhase` advances while moving and drives
// the leg swing; `facing` is 1 (right) or -1 (left). Feet rest on PIER_Y.
export function drawWren(ctx, x, feetY, walkPhase, facing, walking) {
  const swing = walking ? Math.sin(walkPhase) * 7 : 0;
  const bob = walking ? Math.abs(Math.sin(walkPhase)) * 2.5 : Math.sin(walkPhase * 0.2) * 0.6;
  const hipY = feetY - 46 - bob;

  // Lantern glow first, so it washes the pier around her boots. Kept
  // small and soft: a halo, not a second sun under the boardwalk.
  const glow = ctx.createRadialGradient(x + facing * 26, hipY + 16, 3, x + facing * 26, hipY + 16, 46);
  glow.addColorStop(0, 'rgba(244,184,79,0.42)');
  glow.addColorStop(1, 'rgba(244,184,79,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x + facing * 26, hipY + 16, 46, 0, 6.2832);
  ctx.fill();

  ctx.save();
  ctx.translate(x, 0);
  ctx.scale(facing, 1);

  // Legs and boots.
  ctx.strokeStyle = '#2c3a47';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, hipY);
  ctx.lineTo(swing, feetY - 4);
  ctx.moveTo(0, hipY);
  ctx.lineTo(-swing, feetY - 4);
  ctx.stroke();
  ctx.fillStyle = '#22303d';
  ctx.fillRect(swing - 5, feetY - 7, 13, 6);
  ctx.fillRect(-swing - 5, feetY - 7, 13, 6);

  // Raincoat: a bell shape from shoulders to knees.
  ctx.fillStyle = COAT;
  ctx.beginPath();
  ctx.moveTo(-13, hipY - 44);
  ctx.lineTo(13, hipY - 44);
  ctx.lineTo(18, hipY + 4);
  ctx.lineTo(-18, hipY + 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = COAT_SHADE;
  ctx.fillRect(-2, hipY - 44, 4, 48); // coat opening
  ctx.fillRect(-18, hipY - 2, 36, 5); // hem band

  // Arm holding the lantern out ahead.
  ctx.strokeStyle = COAT;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(8, hipY - 36);
  ctx.lineTo(24, hipY - 14);
  ctx.stroke();
  // Lantern: cage, warm glass, handle.
  ctx.strokeStyle = '#3c2a18';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(27, hipY - 10, 5, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = '#f4b84f';
  ctx.fillRect(20, hipY - 10, 14, 18);
  ctx.strokeStyle = '#3c2a18';
  ctx.strokeRect(20, hipY - 10, 14, 18);

  // Head, sou'wester hat, scarf.
  ctx.fillStyle = SKIN;
  ctx.beginPath();
  ctx.arc(1, hipY - 56, 11, 0, 6.2832);
  ctx.fill();
  ctx.fillStyle = HAT;
  ctx.beginPath();
  ctx.ellipse(1, hipY - 62, 17, 5, 0, 0, 6.2832);
  ctx.fill();
  ctx.fillRect(-9, hipY - 74, 20, 12);
  ctx.fillStyle = '#2a6f6a';
  ctx.fillRect(-8, hipY - 47, 16, 6); // scarf

  ctx.restore();
}

// Keeper Bram sits on a crate by the boathouse, mending a net across his
// knees. He bobs gently; his hands work the net in a slow loop.
export function drawKeeperBram(ctx, x, feetY, t) {
  const bob = Math.sin(t * 1.1) * 1.2;
  const seatY = feetY - 30;

  // Crate he sits on.
  ctx.fillStyle = '#6d5138';
  ctx.fillRect(x - 30, seatY + 8, 62, 30);
  ctx.strokeStyle = '#3c2a18';
  ctx.lineWidth = 2;
  ctx.strokeRect(x - 30, seatY + 8, 62, 30);

  // Legs out front, boots on the pier.
  ctx.strokeStyle = '#2c3a47';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 6, seatY + 6);
  ctx.lineTo(x - 12, feetY - 4);
  ctx.moveTo(x + 14, seatY + 6);
  ctx.lineTo(x + 22, feetY - 4);
  ctx.stroke();

  // Bulky sweater body.
  ctx.fillStyle = SWEATER;
  ctx.beginPath();
  ctx.ellipse(x + 2, seatY - 26 + bob, 26, 30, 0, 0, 6.2832);
  ctx.fill();

  // The net across his knees: a fan of pale lines.
  ctx.strokeStyle = 'rgba(217,211,196,0.8)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(x - 26 + i * 10, seatY + 2);
    ctx.lineTo(x - 18 + i * 8, seatY + 22);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(x - 28, seatY + 10);
  ctx.lineTo(x + 30, seatY + 10);
  ctx.stroke();

  // Hands working the net.
  const handShift = Math.sin(t * 2.2) * 4;
  ctx.fillStyle = SKIN;
  ctx.beginPath();
  ctx.arc(x - 14 + handShift, seatY + 4, 5, 0, 6.2832);
  ctx.arc(x + 16 - handShift, seatY + 4, 5, 0, 6.2832);
  ctx.fill();

  // Head, cap, white beard.
  ctx.fillStyle = SKIN;
  ctx.beginPath();
  ctx.arc(x + 2, seatY - 64 + bob, 12, 0, 6.2832);
  ctx.fill();
  ctx.fillStyle = BEARD;
  ctx.beginPath();
  ctx.ellipse(x + 2, seatY - 52 + bob, 10, 9, 0, 0, 6.2832);
  ctx.fill();
  ctx.fillStyle = '#22384d';
  ctx.fillRect(x - 11, seatY - 78 + bob, 26, 9);
  ctx.fillRect(x + 8, seatY - 71 + bob, 12, 4); // cap peak
}

// Miso the cat. Sits by the crab pots with a flicking tail; when fed she
// trots a few steps toward Wren (`approach` 0..1) and sits again, pleased.
export function drawMiso(ctx, x, feetY, t, approach) {
  const trotBob = approach > 0 && approach < 1 ? Math.abs(Math.sin(t * 14)) * 3 : 0;
  const bodyY = feetY - 16 - trotBob;

  // Tail, flicking.
  const flick = Math.sin(t * 2.6) * 6;
  ctx.strokeStyle = CAT;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 14, bodyY + 4);
  ctx.quadraticCurveTo(x - 26, bodyY - 6, x - 22 + flick, bodyY - 20);
  ctx.stroke();

  // Body and haunch.
  ctx.fillStyle = CAT;
  ctx.beginPath();
  ctx.ellipse(x, bodyY, 17, 11, 0, 0, 6.2832);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x - 10, bodyY + 4, 9, 8, 0, 0, 6.2832);
  ctx.fill();

  // Head with ears, turned toward Wren.
  ctx.beginPath();
  ctx.arc(x + 15, bodyY - 9, 8.5, 0, 6.2832);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 9, bodyY - 15);
  ctx.lineTo(x + 11, bodyY - 23);
  ctx.lineTo(x + 15, bodyY - 16);
  ctx.moveTo(x + 17, bodyY - 16);
  ctx.lineTo(x + 21, bodyY - 23);
  ctx.lineTo(x + 23, bodyY - 15);
  ctx.fill();
  ctx.fillStyle = CAT_LIGHT;
  ctx.beginPath();
  ctx.ellipse(x + 17, bodyY - 6, 4.5, 3.5, 0, 0, 6.2832);
  ctx.fill();

  // Front paws.
  ctx.fillStyle = CAT;
  ctx.fillRect(x + 8, feetY - 5, 6, 5);
  ctx.fillRect(x + 16, feetY - 5, 6, 5);
}
