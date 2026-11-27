// The running world: turkey physics, the farmer's chase, spawning and collisions.
// Pure state and rules — drawing lives in render.js, characters in sprites.js.

import { ESCAPE_DISTANCE, FIELD, GRAVITY, JUMP_VELOCITY, START_GAP, START_LIVES, TURKEY_X, zoneFor } from "./config.js";
import { makeRandom, pickRandom } from "./random.js";

// Jump feel: a short grace window after leaving the ground (coyote time) and a
// short memory for a jump pressed just before landing (jump buffering). Both
// exist because at full sprint an oven arrives in a few frames, and a jump
// pressed a frame early or late should still count — a fair near-miss, not a
// stolen life.
export const COYOTE_SECONDS = 0.1;
export const JUMP_BUFFER_SECONDS = 0.12;

export const OBSTACLE_KINDS = ["oven", "knife", "fence", "pumpkin"];
const OBSTACLE_SIZE = {
  oven: { w: 62, h: 84, duckable: false },
  knife: { w: 52, h: 26, duckable: true },   // flies at head height: duck under it
  fence: { w: 74, h: 46, duckable: false },
  pumpkin: { w: 44, h: 34, duckable: false },
};

export class TurkeyRunWorld {
  constructor(seed = 7) {
    this.random = makeRandom(seed);
    this.reset(seed);
  }

  reset(seed = 7) {
    this.random = makeRandom(seed);
    this.distance = 0;
    this.score = 0;
    this.lives = START_LIVES;
    this.gap = START_GAP; // farmer closeness meter
    this.stamina = 100;
    this.turkeyY = FIELD.groundY;
    this.velocityY = 0;
    this.grounded = true;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.ducking = false;
    this.invulnerable = 0;
    this.time = 0;
    this.obstacles = [];
    this.corns = [];
    this.feathers = [];
    this.spawnTimer = 1.1;
    this.cornTimer = 0.7;
    this.finished = null; // "escaped" | "caught"
    this.events = [];
  }

  get speed() {
    return 265 + Math.min(190, this.distance * 0.13);
  }

  get zoneName() { return zoneFor(this.distance).name; }

  turkeyBox() {
    const height = this.ducking && this.grounded ? 34 : 62;
    const top = this.turkeyY - height;
    return { x: TURKEY_X - 30, y: top, w: 78, h: height };
  }

  jump(sounds) {
    if (this.finished) return false;
    if (!this.grounded && this.coyoteTimer <= 0) {
      // Too early to jump: remember the press briefly instead of dropping it,
      // so step() can fire it the moment the turkey lands.
      this.jumpBufferTimer = JUMP_BUFFER_SECONDS;
      return false;
    }
    this.velocityY = JUMP_VELOCITY;
    this.grounded = false;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    if (sounds) sounds.playJump();
    return true;
  }

  spawnObstacle() {
    const kind = pickRandom(this.random, OBSTACLE_KINDS);
    const size = OBSTACLE_SIZE[kind];
    const y = kind === "knife" ? FIELD.groundY - 58 : FIELD.groundY;
    this.obstacles.push({ kind, x: FIELD.width + 70, y, w: size.w, h: size.h, duckable: size.duckable, hit: false });
  }

  spawnCornRow() {
    const baseY = this.random() < 0.5 ? FIELD.groundY - 42 : FIELD.groundY - 118;
    for (let i = 0; i < 3; i++) this.corns.push({ x: FIELD.width + 60 + i * 44, y: baseY, taken: false });
  }

  burstFeathers() {
    for (let i = 0; i < 10; i++) {
      this.feathers.push({
        x: TURKEY_X, y: this.turkeyY - 30,
        vx: -60 - this.random() * 140, vy: -40 - this.random() * 130,
        life: 0.7 + this.random() * 0.4,
      });
    }
  }

  takeHit(sounds) {
    this.lives -= 1;
    this.gap -= 22;
    this.invulnerable = 1.4;
    this.burstFeathers();
    this.events.push("hit");
    if (sounds) sounds.playHit();
    if (this.lives <= 0 || this.gap <= 0) this.finished = "caught";
  }

  step(dt, control, sounds) {
    if (this.finished) return;
    this.time += dt;
    if (this.invulnerable > 0) this.invulnerable -= dt;

    // Sprinting burns stamina and buys distance; resting refills it.
    const sprinting = control.sprint && this.stamina > 2 && !this.ducking;
    const speedScale = sprinting ? 1.38 : 1;
    if (sprinting) this.stamina = Math.max(0, this.stamina - 26 * dt);
    else this.stamina = Math.min(100, this.stamina + 13 * dt);

    const travel = this.speed * speedScale * dt;
    this.distance += travel / 9;
    this.score += Math.round(travel / 9);
    this.gap = Math.min(100, this.gap + (sprinting ? 5.5 : 2.6) * dt);

    // Turkey vertical physics and ducking.
    this.ducking = Boolean(control.duck && this.grounded);
    if (this.grounded) this.coyoteTimer = COYOTE_SECONDS;
    else if (this.coyoteTimer > 0) this.coyoteTimer -= dt;
    if (this.jumpBufferTimer > 0) this.jumpBufferTimer -= dt;
    if (!this.grounded) {
      // Pressing duck mid-air dives: extra gravity pulls the turkey down fast
      // so it can land and slide under the next knife instead of floating into it.
      const diveBoost = control.duck ? GRAVITY * 1.6 : 0;
      this.velocityY += (GRAVITY + diveBoost) * dt;
      this.turkeyY += this.velocityY * dt;
      if (this.turkeyY >= FIELD.groundY) {
        this.turkeyY = FIELD.groundY;
        this.velocityY = 0;
        this.grounded = true;
        // A jump pressed just before touchdown fires now, not never.
        if (this.jumpBufferTimer > 0) this.jump(sounds);
      }
    }

    // Spawning, faster and denser the further the turkey gets.
    this.spawnTimer -= dt * (1 + this.distance / 900);
    if (this.spawnTimer <= 0) { this.spawnObstacle(); this.spawnTimer = 0.95 + this.random() * 0.85; }
    this.cornTimer -= dt;
    if (this.cornTimer <= 0) { this.spawnCornRow(); this.cornTimer = 2.4 + this.random() * 2.4; }

    const box = this.turkeyBox();
    for (const obstacle of this.obstacles) {
      obstacle.x -= travel;
      if (obstacle.hit || this.invulnerable > 0) continue;
      const oBox = obstacle.duckable
        ? { x: obstacle.x, y: obstacle.y - 20, w: obstacle.w, h: 26 }
        : { x: obstacle.x, y: obstacle.y - obstacle.h, w: obstacle.w, h: obstacle.h };
      const overlap = box.x < oBox.x + oBox.w - 8 && box.x + box.w > oBox.x + 8 &&
        box.y < oBox.y + oBox.h - 4 && box.y + box.h > oBox.y + 4;
      if (overlap) { obstacle.hit = true; this.takeHit(sounds); }
    }
    this.obstacles = this.obstacles.filter((o) => o.x > -110);

    for (const corn of this.corns) {
      corn.x -= travel;
      if (!corn.taken && Math.abs(corn.x - TURKEY_X) < 46 && Math.abs(corn.y - (this.turkeyY - 30)) < 52) {
        corn.taken = true;
        this.score += 25;
        this.stamina = Math.min(100, this.stamina + 9);
        this.events.push("corn");
        if (sounds) sounds.playCorn();
      }
    }
    this.corns = this.corns.filter((c) => !c.taken && c.x > -40);

    for (const feather of this.feathers) {
      feather.x += feather.vx * dt; feather.y += feather.vy * dt;
      feather.vy += 300 * dt; feather.life -= dt;
    }
    this.feathers = this.feathers.filter((f) => f.life > 0);

    if (this.distance >= ESCAPE_DISTANCE) {
      this.finished = "escaped";
      this.score += 500;
      this.events.push("escaped");
      if (sounds) sounds.playWin();
    }
  }
}
