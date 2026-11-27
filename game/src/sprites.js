// Procedural Canvas art: every character and hazard is drawn from shapes here.
// No image files: the turkey, farmer, oven, knife, fence and corn are all original code.

import { COLORS } from "./config.js";

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function drawTurkey(ctx, x, y, frame, ducking, invulnerable) {
  if (invulnerable && Math.floor(frame * 14) % 2 === 0) ctx.globalAlpha = 0.45;
  const bob = ducking ? 0 : Math.abs(Math.sin(frame * 10)) * 3;
  const bodyY = y - (ducking ? 20 : 30) - bob;
  // Tail fan: five feathers in Thanksgiving reds and gold.
  const tailColors = [COLORS.turkeyTail, COLORS.tailGold, "#7a9a3d", COLORS.tailGold, COLORS.turkeyTail];
  for (let i = 0; i < 5; i++) {
    const angle = -0.9 + i * 0.42;
    ctx.save();
    ctx.translate(x - 26, bodyY + 4);
    ctx.rotate(angle);
    ellipse(ctx, -16, 0, 20, 8, tailColors[i]);
    ctx.restore();
  }
  // Legs (skip while ducking into a slide).
  ctx.strokeStyle = "#e08a2e";
  ctx.lineWidth = 4;
  if (!ducking) {
    const step = Math.sin(frame * 10) * 9;
    ctx.beginPath(); ctx.moveTo(x - 6, bodyY + 22); ctx.lineTo(x - 6 + step, y); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 10, bodyY + 22); ctx.lineTo(x + 10 - step, y); ctx.stroke();
  }
  // Plump body and wing.
  ellipse(ctx, x, bodyY, ducking ? 40 : 34, ducking ? 20 : 26, COLORS.turkeyBody);
  ellipse(ctx, x + 2, bodyY + 3, 20, 13, COLORS.turkeyWing);
  // Neck, head, beak, wattle and a determined eye.
  ellipse(ctx, x + 30, bodyY - 14, 11, 15, "#a06a35");
  ellipse(ctx, x + 38, bodyY - 28, 13, 12, "#b57a40");
  ctx.fillStyle = "#f2a71b";
  ctx.beginPath(); ctx.moveTo(x + 49, bodyY - 30); ctx.lineTo(x + 64, bodyY - 25); ctx.lineTo(x + 49, bodyY - 20); ctx.fill();
  ellipse(ctx, x + 44, bodyY - 18, 4, 8, "#d63b2f");
  ellipse(ctx, x + 42, bodyY - 31, 3.2, 3.2, COLORS.ink);
  ctx.globalAlpha = 1;
}

export function drawFarmer(ctx, x, y, frame, holdingKnife) {
  const bob = Math.abs(Math.sin(frame * 9)) * 4;
  const top = y - 118 - bob;
  // Legs in boots, running.
  ctx.strokeStyle = "#4a3421";
  ctx.lineWidth = 8;
  const step = Math.sin(frame * 9) * 14;
  ctx.beginPath(); ctx.moveTo(x, top + 74); ctx.lineTo(x - 6 + step, y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 14, top + 74); ctx.lineTo(x + 20 - step, y); ctx.stroke();
  // Overalls and shirt.
  ctx.fillStyle = "#33549e"; ctx.fillRect(x - 14, top + 38, 42, 42);
  ctx.fillStyle = COLORS.farmerShirt; ctx.fillRect(x - 18, top + 14, 50, 30);
  // Arm reaching for the turkey, knife in the other hand.
  ctx.strokeStyle = COLORS.farmerSkin; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(x + 28, top + 22); ctx.lineTo(x + 52, top + 34); ctx.stroke();
  if (holdingKnife) drawKnifeShape(ctx, x - 26, top + 30, 0.7);
  // Head and straw hat.
  ellipse(ctx, x + 6, top + 4, 14, 14, COLORS.farmerSkin);
  ctx.fillStyle = "#e9c85a"; ctx.fillRect(x - 14, top - 6, 42, 6);
  ctx.fillRect(x - 4, top - 18, 22, 13);
  ellipse(ctx, x + 11, top + 2, 2.4, 2.4, COLORS.ink);
}

export function drawKnifeShape(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(scale, scale); ctx.rotate(-0.5);
  ctx.fillStyle = COLORS.knifeBlade;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(38, 6); ctx.lineTo(38, 13); ctx.lineTo(2, 12); ctx.fill();
  ctx.fillStyle = "#7a4a21"; ctx.fillRect(-14, 3, 15, 8);
  ctx.restore();
}

export function drawOven(ctx, x, y, w, h) {
  ctx.fillStyle = COLORS.ovenBody; ctx.fillRect(x, y - h, w, h);
  ctx.fillStyle = "#6a6f78"; ctx.fillRect(x, y - h, w, 12);
  for (let i = 0; i < 3; i++) { ellipse(ctx, x + 14 + i * 20, y - h + 22, 5, 5, "#20232a"); }
  ctx.fillStyle = COLORS.ovenDoor; ctx.fillRect(x + 8, y - h + 32, w - 16, h - 44);
  ctx.fillStyle = "#ff8a3c"; ctx.fillRect(x + 13, y - h + 38, w - 26, h - 58);
  ctx.fillStyle = "#ffd23c"; ctx.fillRect(x + 20, y - h + 48, w - 40, 10);
  ctx.fillStyle = "#fff6dc"; ctx.font = "bold 11px Georgia"; ctx.textAlign = "center";
  ctx.fillText("HOT!", x + w / 2, y - 8);
}

export function drawFlyingKnife(ctx, x, y, frame) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(Math.sin(frame * 6) * 0.25);
  drawKnifeShape(ctx, 0, 0, 1.15);
  ctx.restore();
}

export function drawFence(ctx, x, y, w, h) {
  ctx.fillStyle = "#a9743a";
  ctx.fillRect(x, y - h + 10, w, 9); ctx.fillRect(x, y - 18, w, 9);
  for (let px = x + 4; px < x + w - 6; px += 18) ctx.fillRect(px, y - h, 9, h);
}

export function drawCorn(ctx, x, y, frame) {
  const sway = Math.sin(frame * 4 + x) * 2;
  ellipse(ctx, x, y + sway, 9, 15, COLORS.corn);
  ctx.strokeStyle = "#c98f1b"; ctx.lineWidth = 1.5;
  for (let r = -9; r <= 9; r += 6) { ctx.beginPath(); ctx.moveTo(x - 8, y + r + sway); ctx.lineTo(x + 8, y + r + sway); ctx.stroke(); }
  ctx.fillStyle = "#7a9a3d";
  ctx.beginPath(); ctx.moveTo(x - 8, y + 10 + sway); ctx.lineTo(x - 16, y + 20 + sway); ctx.lineTo(x - 2, y + 16 + sway); ctx.fill();
}

export function drawPumpkin(ctx, x, y, r) {
  ellipse(ctx, x, y - r + 4, r, r * 0.82, "#e07b24");
  ctx.strokeStyle = "#b85d14"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(x, y - r + 4, r * 0.55, r * 0.8, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = "#5d7a2c"; ctx.fillRect(x - 3, y - r * 1.8, 6, 9);
}
