// Gobble Dash entry point: the screen state machine and the animation loop.
// Screens: title -> play -> caught/escaped end screen -> restart back into play.

import { FIELD } from "./config.js";
import { Input } from "./input.js";
import { SoundBank } from "./audio.js";
import { TurkeyRunWorld } from "./world.js";
import { drawEndScreen, drawTitleScreen, drawWorld } from "./render.js";
import { stageShot } from "./shots.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const input = new Input(canvas);
const sounds = new SoundBank();
const world = new TurkeyRunWorld(7);

const params = new URLSearchParams(window.location.search);
const shotName = params.get("shot");
let screen = "title"; // title | play | end

if (shotName) {
  screen = stageShot(shotName, world);
  if (screen === "title") drawTitleScreen(ctx, world);
  else if (screen === "end") drawEndScreen(ctx, world);
  else drawWorld(ctx, world);
  window.__shotReady = true;
} else {
  startLoop();
}

function startRun() {
  world.reset(Math.floor(Math.random() * 100000) + 1);
  screen = "play";
  sounds.playClick();
}

function startLoop() {
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.033, (now - last) / 1000);
    last = now;

    if (screen === "title") {
      world.time += dt;
      if (input.anyStartPressed()) startRun();
      drawTitleScreen(ctx, world);
    } else if (screen === "play") {
      if (input.wasPressed("Space") || input.wasPressed("KeyW") || input.wasPressed("ArrowUp") || input.clicked) {
        world.jump(sounds);
      }
      const wasDucking = world.ducking;
      world.step(dt, {
        duck: input.isDuckHeld(),
        sprint: input.isSprintHeld(),
      }, sounds);
      if (world.ducking && !wasDucking) sounds.playDuck();
      if (world.finished) {
        screen = "end";
        if (world.finished === "caught") sounds.playLose();
      }
      drawWorld(ctx, world);
    } else {
      world.time += dt;
      if (input.anyStartPressed()) startRun();
      drawEndScreen(ctx, world);
    }

    input.endFrame();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

// Keep the field constants referenced for readers of the outline.
export const FIELD_SIZE = FIELD;
