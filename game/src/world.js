// Gobble Dash — the world: the turkey, the farmer, the obstacles, the
// zones and the scoring. One clear job: everything that moves, collides or
// scores lives here; drawing lives in render.js, input in input.js.
import { FARMER, GROUND_Y, PLAYER, RUN, TURKEY_X, VIEW, ZONES } from './config.js';

export class World {
  constructor(roller) {
    this.roller = roller;
    this.events = [];
    this.reset();
  }

  reset() {
    this.distance = 0;
    this.score = 0;
    this.lives = RUN.startLives;
    this.zoneIndex = 0;
    this.zoneBanner = 0;
    this.spawnTimer = 1.4; // a breath before the first obstacle arrives
    this.speed = PLAYER.baseSpeed;
    this.combo = 0;
    this.comboTimer = 0;
    this.cornEaten = 0;
    this.knivesDodged = 0;
    this.hides = 0;
    this.time = 0;
    this.turkey = {
      x: TURKEY_X,
      y: GROUND_Y - PLAYER.height,
      vy: 0,
      grounded: true,
      jumps: 0,
      ducking: false,
      dashTimer: 0,
      dashCooldown: 0,
      stamina: PLAYER.staminaMax,
      invulnerable: 0,
      hidden: false,
      hideTimer: 0,
      runPhase: 0,
      squash: 0,
    };
    this.farmer = {
      gap: FARMER.startGap,
      searching: 0,
      runPhase: 0,
      angry: false,
    };
    this.obstacles = []; // {kind, x, y, w, h, ...}
    this.knives = []; // {x, y, vy, state: 'falling'|'stuck', timer}
    this.pickups = []; // {kind: 'corn', x, y, taken}
    this.leafTimer = 0;
  }

  get zone() {
    return ZONES[this.zoneIndex];
  }
  get turkeyBox() {
    const t = this.turkey;
    const h = t.ducking ? PLAYER.duckHeight : PLAYER.height;
    return { x: t.x + 8, y: t.y + (PLAYER.height - h), w: PLAYER.width - 16, h: h - 4 };
  }

  _zoneFor(distance) {
    let z = 0;
    for (let i = 0; i < RUN.zoneBounds.length; i++) {
      if (distance >= RUN.zoneBounds[i]) z = i;
    }
    return z;
  }

  _spawnPattern() {
    const z = this.zoneIndex;
    const r = this.roller;
    const sx = VIEW.width + 60;
    const roll = r.random();
    if (z === 0) {
      // Farmyard: fences, pumpkins, hay to hide behind, corn arcs.
      if (roll < 0.34) this._addObstacle('fence', sx, GROUND_Y - 70, 46, 70);
      else if (roll < 0.55) this._addObstacle('pumpkin', sx, GROUND_Y - 48, 54, 48);
      else if (roll < 0.72) this._addObstacle('hay', sx, GROUND_Y - 78, 92, 78);
      else if (roll < 0.86) this._addCornArc(sx);
      else if (this.distance > 250) { this._addObstacle('fence', sx, GROUND_Y - 70, 46, 70); this._addObstacle('fence', sx + 130, GROUND_Y - 70, 46, 70); }
      else this._addObstacle('fence', sx, GROUND_Y - 70, 46, 70);
    } else if (z === 1) {
      // Barn: crates and fences, knives start falling, corn higher.
      if (roll < 0.28) this._addObstacle('crate', sx, GROUND_Y - 64, 62, 64);
      else if (roll < 0.48) this._addObstacle('fence', sx, GROUND_Y - 70, 46, 70);
      else if (roll < 0.64) this._dropKnife();
      else if (roll < 0.8) this._addCornArc(sx, 150);
      else { this._addObstacle('hay', sx, GROUND_Y - 78, 92, 78); this._addObstacle('crate', sx + 170, GROUND_Y - 64, 62, 64); }
    } else {
      // Kitchen: the oven, rolling pins and a rain of knives.
      if (roll < 0.3) this._addObstacle('oven', sx, GROUND_Y - 92, 124, 92);
      else if (roll < 0.5) this._addObstacle('pin', sx, GROUND_Y - 26, 70, 26);
      else if (roll < 0.72) this._dropKnife();
      else if (roll < 0.86) this._addCornArc(sx, 170);
      else { this._addObstacle('oven', sx, GROUND_Y - 92, 124, 92); this._dropKnife(); }
    }
  }

  _addObstacle(kind, x, y, w, h) {
    this.obstacles.push({ kind, x, y, w, h, hit: false, roll: 0 });
  }
  _addCornArc(sx, height) {
    const baseY = GROUND_Y - (height || 120);
    for (let i = 0; i < 3; i++) {
      this.pickups.push({ kind: 'corn', x: sx + i * 52, y: baseY - Math.sin((i / 2) * Math.PI) * 46, taken: false });
    }
  }
  _dropKnife() {
    const x = TURKEY_X + this.roller.range(-40, 260);
    this.knives.push({ x, y: -40, vy: RUN.knifeFallSpeed * this.roller.range(0.9, 1.15), state: 'falling', timer: 0 });
    this.events.push('knife');
  }

  update(dt, input, sound) {
    this.time += dt;
    const t = this.turkey;
    const f = this.farmer;

    // --- speed and distance ---
    const targetSpeed = Math.min(PLAYER.maxSpeed, PLAYER.baseSpeed + this.distance * 0.14);
    this.speed = targetSpeed;
    const dashing = t.dashTimer > 0;
    const speed = dashing ? PLAYER.dashSpeed : this.speed;
    this.distance += (speed * dt) / 18;
    this.score += (speed * dt) / 18 * RUN.distanceScorePerMetre;

    // --- zones ---
    const z = this._zoneFor(this.distance);
    if (z !== this.zoneIndex) {
      this.zoneIndex = z;
      this.zoneBanner = 2.2;
      this.events.push('zone');
    }
    if (this.zoneBanner > 0) this.zoneBanner -= dt;

    // --- turkey: duck, jump, double flap, dash ---
    t.ducking = input.isDown(['ArrowDown', 'KeyS']) && t.grounded;
    if (input.wasPressed(['ArrowUp', 'KeyW', 'Space']) || input.mousePressed) {
      if (t.grounded) {
        t.vy = PLAYER.jumpVelocity;
        t.grounded = false;
        t.jumps = 1;
        this.events.push('jump');
      } else if (t.jumps < 2) {
        t.vy = PLAYER.doubleFlapVelocity;
        t.jumps = 2;
        this.events.push('flap');
      }
    }
    if (t.dashCooldown > 0) t.dashCooldown -= dt;
    if ((input.wasPressed(['ShiftLeft', 'ShiftRight', 'KeyX'])) && t.dashCooldown <= 0 && t.stamina > 25) {
      t.dashTimer = PLAYER.dashTime;
      t.dashCooldown = PLAYER.dashCooldown;
      this.events.push('dash');
    }
    if (dashing) {
      t.dashTimer -= dt;
      t.stamina = Math.max(0, t.stamina - PLAYER.staminaDrain * dt);
      f.gap = Math.min(FARMER.maxGap, f.gap + 26 * dt);
    } else {
      t.stamina = Math.min(PLAYER.staminaMax, t.stamina + PLAYER.staminaRegen * dt);
    }

    // --- turkey: gravity and landing ---
    t.vy = Math.min(PLAYER.maxFall, t.vy + PLAYER.gravity * dt);
    t.y += t.vy * dt;
    if (t.y >= GROUND_Y - PLAYER.height) {
      if (!t.grounded && t.vy > 500) this.events.push('land');
      t.y = GROUND_Y - PLAYER.height;
      t.vy = 0;
      t.grounded = true;
      t.jumps = 0;
    } else {
      t.grounded = false;
    }
    if (t.squash > 0) t.squash -= dt * 4;
    if (t.invulnerable > 0) t.invulnerable -= dt;
    if (t.hideTimer > 0) t.hideTimer -= dt;
    t.runPhase += dt * (dashing ? 26 : 14);

    // --- farmer: the chase ---
    f.angry = f.gap < 90;
    if (f.searching > 0) {
      f.searching -= dt;
    } else {
      // Slow creep punishes stalling; clean running buys room back.
      f.gap -= FARMER.approachPerSecond * dt;
      f.gap += FARMER.recoverPerSecond * dt * 0.4;
      f.gap = Math.min(FARMER.maxGap, f.gap);
    }
    f.runPhase += dt * (f.angry ? 22 : 15);

    // --- spawning ---
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this._spawnPattern();
      const diff = Math.min(1, this.distance / RUN.escapeDistance);
      this.spawnTimer = RUN.spawnStartInterval - diff * (RUN.spawnStartInterval - RUN.spawnMinInterval);
      this.spawnTimer *= this.roller.range(0.85, 1.2);
    }

    // --- move the world left ---
    const dx = speed * dt;
    for (const o of this.obstacles) {
      o.x -= dx;
      if (o.kind === 'pumpkin' || o.kind === 'pin') o.roll += dx / 26;
    }
    for (const p of this.pickups) p.x -= dx;
    for (const k of this.knives) {
      if (k.state === 'falling') {
        k.y += k.vy * dt;
        if (k.y >= GROUND_Y - 96) {
          k.y = GROUND_Y - 96;
          k.state = 'stuck';
          k.timer = 0.9;
          this.knivesDodged++;
          this.events.push('knifeLand');
        }
      } else {
        k.timer -= dt;
      }
    }
    this.obstacles = this.obstacles.filter((o) => o.x + o.w > -80);
    this.pickups = this.pickups.filter((p) => p.x > -60 && !p.taken);
    this.knives = this.knives.filter((k) => k.state === 'falling' || k.timer > 0);

    // --- leaves drifting in ---
    this.leafTimer -= dt;
    if (this.leafTimer <= 0) {
      this.leafTimer = this.roller.range(0.4, 1.1);
      this.events.push('leaf');
    }

    // --- collisions ---
    const box = this.turkeyBox;
    const hit = (ox, oy, ow, oh) =>
      box.x < ox + ow * 0.92 && box.x + box.w > ox + ow * 0.08 &&
      box.y < oy + oh * 0.92 && box.y + box.h > oy + oh * 0.08;

    // Hiding: ducking while overlapping a hay bale.
    t.hidden = false;
    for (const o of this.obstacles) {
      if (o.kind !== 'hay') continue;
      if (t.ducking && box.x + box.w > o.x + 6 && box.x < o.x + o.w - 6) {
        t.hidden = true;
        if (f.searching <= 0 && f.gap < FARMER.maxGap) {
          f.searching = FARMER.searchTime;
          this.hides++;
          this.events.push('hide');
        }
      }
    }

    if (t.invulnerable <= 0 && !t.hidden) {
      for (const o of this.obstacles) {
        if (o.hit) continue;
        const shrink = o.kind === 'oven' ? 0.86 : 0.9;
        if (hit(o.x + o.w * (1 - shrink) / 2, o.y + o.h * (1 - shrink) / 2, o.w * shrink, o.h * shrink)) {
          if (o.kind === 'hay') {
            // Running into hay without ducking just bumps the turkey.
            o.hit = true;
            this._takeHit('bump');
          } else {
            o.hit = true;
            this._takeHit(o.kind);
          }
          break;
        }
      }
      for (const k of this.knives) {
        if (k.state === 'falling' && hit(k.x - 8, k.y, 26, 96)) {
          k.state = 'stuck';
          k.timer = 0.5;
          this._takeHit('knife');
          break;
        }
      }
    }

    // Corn pickups.
    for (const p of this.pickups) {
      if (!p.taken && hit(p.x - 6, p.y - 6, 44, 52)) {
        p.taken = true;
        this.cornEaten++;
        this.combo = this.comboTimer > 0 ? Math.min(3, this.combo + 1) : 1;
        this.comboTimer = RUN.comboWindow;
        const pts = RUN.cornScore * this.combo;
        this.score += pts;
        f.gap = Math.min(FARMER.maxGap, f.gap + FARMER.recoverPerCorn);
        this.events.push('corn');
      }
    }
    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) this.combo = 0;
    }

    // --- caught? escaped? ---
    if (this.lives <= 0) {
      this.events.push('caught');
      return 'caught';
    }
    if (f.gap <= FARMER.catchGap) {
      this.events.push('caught');
      return 'caught';
    }
    if (this.distance >= RUN.escapeDistance) {
      this.events.push('escaped');
      return 'escaped';
    }
    return null;
  }

  _takeHit(kind) {
    if (this.lives <= 0) return;
    this.lives = Math.max(0, this.lives - 1);
    this.turkey.invulnerable = PLAYER.invulnerableTime;
    this.turkey.squash = 1;
    this.farmer.gap = Math.max(FARMER.catchGap + 4, this.farmer.gap - FARMER.approachPerHit);
    this.combo = 0;
    this.comboTimer = 0;
    this.events.push(kind === 'knife' ? 'hitKnife' : kind === 'bump' ? 'hitBump' : 'hit');
    if (this.lives <= 0) this.events.push('caught');
  }

  /** Final tally for the end screens. */
  tally() {
    return {
      score: Math.floor(this.score),
      distance: Math.floor(this.distance),
      corn: this.cornEaten,
      knives: this.knivesDodged,
      hides: this.hides,
      zone: this.zone.name,
    };
  }
}
