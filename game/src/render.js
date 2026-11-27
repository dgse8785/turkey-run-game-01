// All drawing: scrolling autumn scenery per zone, the chase, HUD and the three screens.

import { COLORS, ESCAPE_DISTANCE, FIELD, TURKEY_X, zoneFor } from "./config.js";
import { drawCorn, drawFarmer, drawFence, drawFlyingKnife, drawOven, drawPumpkin, drawTurkey } from "./sprites.js";

function roundRect(ctx, x, y, w, h, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

function drawBackground(ctx, world) {
  const zone = zoneFor(world.distance);
  const grad = ctx.createLinearGradient(0, 0, 0, FIELD.height);
  grad.addColorStop(0, zone.skyTop);
  grad.addColorStop(0.72, zone.skyBottom);
  grad.addColorStop(0.721, "#9a6a35");
  grad.addColorStop(1, "#7c5226");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);

  // Low autumn sun and drifting clouds.
  ctx.fillStyle = "#fff3b0";
  ctx.beginPath(); ctx.arc(838, 84, 36, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(255,250,230,0.85)";
  const scroll = (world.distance * 2) % 340;
  for (let i = 0; i < 3; i++) {
    const cx = 160 + i * 330 - scroll * 0.4;
    ctx.beginPath(); ctx.ellipse(cx, 62 + i * 22, 52, 16, 0, 0, Math.PI * 2); ctx.fill();
  }

  const stage = world.distance < 500 ? 0 : world.distance < 1000 ? 1 : 2;
  if (stage === 0) drawFarmyard(ctx, world);
  else if (stage === 1) drawBarn(ctx, world);
  else drawKitchen(ctx, world);

  // Ground with scrolling dashes so speed reads at a glance.
  ctx.fillStyle = "#8a5f30";
  ctx.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
  ctx.fillStyle = "#6e4a22";
  const dashOff = (world.distance * 9) % 64;
  for (let x = -dashOff; x < FIELD.width; x += 64) ctx.fillRect(x, FIELD.groundY + 34, 34, 7);
}

function drawFarmyard(ctx, world) {
  ctx.fillStyle = "#b4472f";
  ctx.fillRect(60, 268, 150, 110); // distant barn silhouette
  ctx.fillStyle = "#8c3524";
  ctx.beginPath(); ctx.moveTo(48, 268); ctx.lineTo(135, 214); ctx.lineTo(222, 268); ctx.fill();
  ctx.fillStyle = "#7a9a3d";
  const off = (world.distance * 9) % 120;
  for (let x = -off; x < FIELD.width; x += 120) { // sunflower / hay rows
    ctx.fillRect(x + 20, 386, 5, 40);
    ctx.fillStyle = "#f6c93c"; ctx.beginPath(); ctx.arc(x + 22, 380, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#7a9a3d";
  }
}

function drawBarn(ctx, world) {
  ctx.fillStyle = "#a83c2a";
  ctx.fillRect(560, 188, 300, 190);
  ctx.fillStyle = "#7e2c1e";
  ctx.beginPath(); ctx.moveTo(540, 188); ctx.lineTo(710, 108); ctx.lineTo(880, 188); ctx.fill();
  ctx.fillStyle = "#fff6dc"; ctx.fillRect(676, 262, 68, 116);
  ctx.strokeStyle = "#7e2c1e"; ctx.lineWidth = 5;
  ctx.strokeRect(676, 262, 68, 116);
  ctx.beginPath(); ctx.moveTo(676, 262); ctx.lineTo(744, 378); ctx.moveTo(744, 262); ctx.lineTo(676, 378); ctx.stroke();
  ctx.fillStyle = "#e9c85a";
  const off = (world.distance * 9) % 150;
  for (let x = -off; x < FIELD.width; x += 150) ctx.fillRect(x + 30, 404, 52, 22); // hay bales
}

function drawKitchen(ctx, world) {
  ctx.fillStyle = "#8a4b2a";
  ctx.fillRect(0, 300, FIELD.width, 78); // counter line
  ctx.fillStyle = "#d9b98a";
  for (let x = 0; x < FIELD.width; x += 96) ctx.fillRect(x + 6, 214, 84, 74); // cabinets
  ctx.fillStyle = "#33200d";
  for (let x = 44; x < FIELD.width; x += 96) { ctx.beginPath(); ctx.arc(x, 252, 4, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = "#fff6dc"; ctx.font = "bold 20px Georgia"; ctx.textAlign = "center";
  ctx.fillText("THANKSGIVING MENU: TURKEY?! — RUN!", FIELD.width / 2, 196);
}

function drawHud(ctx, world) {
  roundRect(ctx, 14, 12, 470, 58, 10, "rgba(51,32,13,0.82)");
  ctx.fillStyle = COLORS.cream;
  ctx.font = "bold 21px Georgia"; ctx.textAlign = "left";
  ctx.fillText(`Score ${world.score}`, 28, 38);
  ctx.font = "16px Georgia";
  ctx.fillText(`Distance ${Math.floor(world.distance)}m / ${ESCAPE_DISTANCE}m`, 28, 62);
  ctx.fillText(`Zone: ${world.zoneName}`, 238, 62);
  // Lives as hearts.
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i < world.lives ? COLORS.heart : "rgba(255,246,220,0.3)";
    ctx.font = "24px Georgia";
    ctx.fillText("♥", 404 + i * 26, 40);
  }
  // Farmer gap + stamina + freedom progress, top right.
  roundRect(ctx, 640, 12, 306, 58, 10, "rgba(51,32,13,0.82)");
  ctx.fillStyle = COLORS.cream; ctx.font = "bold 14px Georgia";
  ctx.fillText("Farmer behind you:", 654, 32);
  ctx.fillStyle = "#5a3a1a"; ctx.fillRect(654, 40, 180, 12);
  ctx.fillStyle = world.gap < 30 ? "#d63b2f" : "#7ac74f"; ctx.fillRect(654, 40, 180 * world.gap / 100, 12);
  ctx.fillStyle = COLORS.cream; ctx.fillText("Stamina", 848, 32);
  ctx.fillStyle = "#5a3a1a"; ctx.fillRect(848, 40, 84, 12);
  ctx.fillStyle = "#f6c93c"; ctx.fillRect(848, 40, 84 * world.stamina / 100, 12);
  // Freedom progress ribbon along the bottom.
  ctx.fillStyle = "rgba(51,32,13,0.85)"; ctx.fillRect(0, FIELD.height - 22, FIELD.width, 22);
  ctx.fillStyle = "#7ac74f"; ctx.fillRect(0, FIELD.height - 22, FIELD.width * Math.min(1, world.distance / ESCAPE_DISTANCE), 22);
  ctx.fillStyle = COLORS.cream; ctx.font = "bold 13px Georgia"; ctx.textAlign = "center";
  ctx.fillText(`FREEDOM GATE — ${Math.floor(100 * Math.min(1, world.distance / ESCAPE_DISTANCE))}%`, FIELD.width / 2, FIELD.height - 7);
}

export function drawWorld(ctx, world) {
  drawBackground(ctx, world);
  for (const corn of world.corns) drawCorn(ctx, corn.x, corn.y, world.time);
  for (const obstacle of world.obstacles) {
    if (obstacle.kind === "oven") drawOven(ctx, obstacle.x, obstacle.y, obstacle.w, obstacle.h);
    else if (obstacle.kind === "knife") drawFlyingKnife(ctx, obstacle.x + 20, obstacle.y - 8, world.time);
    else if (obstacle.kind === "fence") drawFence(ctx, obstacle.x, obstacle.y, obstacle.w, obstacle.h);
    else drawPumpkin(ctx, obstacle.x + 22, obstacle.y, 22);
  }
  // The farmer runs in from the left; the closer the gap, the closer he looms.
  const farmerX = 26 + (100 - world.gap) * 0.9;
  drawFarmer(ctx, farmerX, FIELD.groundY, world.time, true);
  drawTurkey(ctx, TURKEY_X, world.turkeyY, world.time, world.ducking, world.invulnerable > 0);
  // Loose feathers from the last hit.
  ctx.fillStyle = "#e9dcc0";
  for (const f of world.feathers) { ctx.beginPath(); ctx.ellipse(f.x, f.y, 7, 3.5, 0.6, 0, Math.PI * 2); ctx.fill(); }
  drawHud(ctx, world);
}

export function drawTitleScreen(ctx, world) {
  drawWorld(ctx, world);
  roundRect(ctx, 130, 92, 700, 300, 18, "rgba(51,32,13,0.88)");
  ctx.fillStyle = "#f6c93c"; ctx.font = "bold 52px Georgia"; ctx.textAlign = "center";
  ctx.fillText("GOBBLE DASH", FIELD.width / 2, 168);
  ctx.fillStyle = COLORS.cream; ctx.font = "bold 25px Georgia";
  ctx.fillText("Not Tonight, Farmer!", FIELD.width / 2, 208);
  ctx.font = "19px Georgia";
  ctx.fillText("You are Biscuit the turkey. Dinner is at six — and you are NOT the menu.", FIELD.width / 2, 252);
  ctx.fillText("Jump the ovens and fences. Duck the flying carving knives.", FIELD.width / 2, 282);
  ctx.fillText("Grab corn, keep the farmer behind you, reach the Freedom Gate at 1,500m.", FIELD.width / 2, 312);
  ctx.fillStyle = "#7ac74f"; ctx.font = "bold 23px Georgia";
  ctx.fillText("Click or press Enter to RUN!", FIELD.width / 2, 358);
}

export function drawEndScreen(ctx, world) {
  drawWorld(ctx, world);
  const escaped = world.finished === "escaped";
  roundRect(ctx, 150, 108, 660, 272, 18, "rgba(51,32,13,0.9)");
  ctx.textAlign = "center";
  ctx.fillStyle = escaped ? "#7ac74f" : "#ff7a5c";
  ctx.font = "bold 46px Georgia";
  ctx.fillText(escaped ? "YOU ESCAPED!" : "CAUGHT!", FIELD.width / 2, 178);
  ctx.fillStyle = COLORS.cream; ctx.font = "21px Georgia";
  if (escaped) {
    ctx.fillText("Biscuit bursts through the Freedom Gate, feathers flying.", FIELD.width / 2, 224);
    ctx.fillText("Tonight the farmer eats pumpkin pie. Only pumpkin pie.", FIELD.width / 2, 256);
  } else {
    ctx.fillText("The farmer finally corners Biscuit by the oven...", FIELD.width / 2, 224);
    ctx.fillText("...but every great turkey deserves one more run.", FIELD.width / 2, 256);
  }
  ctx.font = "bold 24px Georgia";
  ctx.fillText(`Final score ${world.score}  ·  Distance ${Math.floor(world.distance)}m`, FIELD.width / 2, 302);
  ctx.fillStyle = "#f6c93c"; ctx.font = "bold 22px Georgia";
  ctx.fillText("Click or press Enter to run again", FIELD.width / 2, 344);
}
