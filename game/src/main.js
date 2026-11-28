// Gobble Dash — the game loop and the state machine: title, playing,
// paused, caught, escaped. One clear job: own the frame, own the state,
// and translate world events into sound and particles.
import { GROUND_Y, VIEW } from './config.js';
import { Roller } from './random.js';
import { Input } from './input.js';
import { SoundBank } from './audio.js';
import { Particles } from './particles.js';
import { World } from './world.js';
import { Renderer } from './render.js';

const canvas = document.getElementById('game');
canvas.width = VIEW.width;
canvas.height = VIEW.height;
const renderer = new Renderer(canvas);
const input = new Input(canvas);
const sound = new SoundBank();
const particles = new Particles();

const params = new URLSearchParams(window.location.search);
const seedParam = params.get('seed');
const roller = new Roller(seedParam === null ? null : Number(seedParam) || 0);
const shot = params.get('shot'); // title | play | kitchen | end | null

const world = new World(roller);
let state = 'title'; // title | playing | paused | caught | escaped
let best = 0;
let endTally = null;
let endKind = 'caught';
let lastTime = performance.now();
let hintTimer = 0;
let alarmTimer = 0;
let confettiDone = false;

function startRun() {
  world.reset();
  state = 'playing';
  endTally = null;
  hintTimer = 6;
  alarmTimer = 0;
  confettiDone = false;
  sound.unlock();
  sound.gobble();
}

function endRun(kind) {
  state = kind;
  endTally = world.tally();
  best = Math.max(best, endTally.score);
  if (kind === 'escaped') sound.escape();
  else sound.caught();
}

// --- screenshot staging: ?shot= puts the game in a fixed, readable state ---
// (seeded, so the same URL always renders the same frame).
function stageShot() {
  if (!shot) return;
  sound.muted = true;
  if (shot === 'title') {
    state = 'title';
  } else if (shot === 'play') {
    world.reset();
    world.distance = 210;
    world.score = 1240;
    world.cornEaten = 6;
    world.combo = 2;
    world.comboTimer = 3;
    world.obstacles.push({ kind: 'fence', x: 1000, y: GROUND_Y - 70, w: 46, h: 70, hit: false, roll: 0 });
    world.obstacles.push({ kind: 'hay', x: 1180, y: GROUND_Y - 78, w: 92, h: 78, hit: false, roll: 0 });
    world.obstacles.push({ kind: 'pumpkin', x: 1330, y: GROUND_Y - 48, w: 54, h: 48, hit: false, roll: 0 });
    world.pickups.push({ kind: 'corn', x: 520, y: GROUND_Y - 150, taken: false });
    world.pickups.push({ kind: 'corn', x: 572, y: GROUND_Y - 190, taken: false });
    world.pickups.push({ kind: 'corn', x: 624, y: GROUND_Y - 150, taken: false });
    world.turkey.y = GROUND_Y - 78 - 120;
    world.turkey.vy = 120;
    world.turkey.grounded = false;
    world.turkey.jumps = 1;
    world.farmer.gap = 150;
    state = 'playing';
  } else if (shot === 'kitchen') {
    world.reset();
    world.distance = 1120;
    world.zoneIndex = 2;
    world.score = 8930;
    world.cornEaten = 21;
    world.lives = 2;
    world.obstacles.push({ kind: 'oven', x: 1150, y: GROUND_Y - 92, w: 124, h: 92, hit: false, roll: 0 });
    world.obstacles.push({ kind: 'pin', x: 1300, y: GROUND_Y - 26, w: 70, h: 26, hit: false, roll: 0.6 });
    world.knives.push({ x: 520, y: 60, vy: 520, state: 'falling', timer: 0 });
    world.pickups.push({ kind: 'corn', x: 860, y: GROUND_Y - 170, taken: false });
    world.farmer.gap = 74;
    state = 'playing';
  } else if (shot === 'end') {
    world.reset();
    world.score = 12840;
    world.distance = 1500;
    world.cornEaten = 34;
    world.knivesDodged = 11;
    world.hides = 5;
    endKind = 'escaped';
    endTally = world.tally();
    best = 12840;
    state = 'escaped';
    particles.confetti(640, 260, 90);
  }
}

function drainEvents() {
  for (const e of world.events) {
    if (e === 'jump') sound.jump();
    else if (e === 'flap') { sound.flap(); particles.dust(world.turkey.x + 20, world.turkey.y + 60, 4); }
    else if (e === 'land') { particles.dust(world.turkey.x + 20, GROUND_Y, 6); }
    else if (e === 'dash') { particles.dust(world.turkey.x, GROUND_Y, 8); sound.flap(); }
    else if (e === 'corn') sound.corn();
    else if (e === 'knife') sound.knife();
    else if (e === 'knifeLand') particles.spark(world.knives[world.knives.length - 1]?.x || 0, GROUND_Y - 90);
    else if (e === 'hit' || e === 'hitKnife' || e === 'hitBump') {
      sound.hit();
      particles.burstFeathers(world.turkey.x + 30, world.turkey.y + 30, 14);
    } else if (e === 'hide') sound.hide();
    else if (e === 'zone') sound.zone();
    else if (e === 'leaf') particles.leaf(1280 + 20, 60 + Math.random() * 200);
  }
  world.events.length = 0;
}

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  if (state === 'title') {
    if (input.wasPressed(['ArrowUp', 'KeyW', 'Space', 'Enter']) || input.mousePressed) startRun();
  } else if (state === 'playing') {
    if (input.wasPressed(['KeyP', 'Escape'])) {
      state = 'paused';
    } else {
      const result = world.update(dt, input, sound);
      drainEvents();
      if (world.farmer.gap < 90) {
        alarmTimer -= dt;
        if (alarmTimer <= 0) {
          alarmTimer = 0.9;
          sound.alarm();
        }
      }
      if (hintTimer > 0) hintTimer -= dt;
      if (result === 'caught') endRun('caught');
      else if (result === 'escaped') endRun('escaped');
      // Run dust while on the ground.
      if (world.turkey.grounded && Math.random() < dt * 8) {
        particles.dust(world.turkey.x + 10, GROUND_Y, 1);
      }
    }
  } else if (state === 'paused') {
    if (input.wasPressed(['KeyP', 'Escape'])) state = 'playing';
  } else if (state === 'caught' || state === 'escaped') {
    if (state === 'escaped' && !confettiDone) {
      confettiDone = true;
      particles.confetti(320, 200, 60);
      particles.confetti(960, 200, 60);
    }
    if (input.wasPressed(['KeyR', 'Enter', 'Space', 'ArrowUp', 'KeyW']) || input.mousePressed) startRun();
  }

  if (input.wasPressed(['KeyM'])) sound.toggleMute();

  particles.update(dt);
  draw();
  input.endFrame();
  requestAnimationFrame(frame);
}

function draw() {
  const zone = world.zone;
  renderer.drawBackground(zone, world.distance, world.time);
  if (state === 'title') {
    // A lively title scene: turkey mid-run with the farmer behind.
    renderer.drawFarmer({ gap: 210, runPhase: 2.4, searching: 0, angry: false }, 300);
    renderer.drawTurkey({ ...world.turkey, x: 300, y: GROUND_Y - 78, grounded: true, runPhase: 2.4, ducking: false, invulnerable: 0, squash: 0 }, false);
    renderer.drawTitle(best);
    return;
  }
  // World entities, back to front.
  for (const o of world.obstacles) {
    if (o.kind === 'hay' && world.turkey.hidden) continue; // hay drawn after a hidden turkey
    renderer.drawObstacle(o);
  }
  for (const k of world.knives) renderer.drawKnife(k);
  for (const p of world.pickups) renderer.drawCorn(p, world.time);
  // The farmer stands behind the turkey; a hidden turkey tucks behind hay.
  renderer.drawFarmer(world.farmer, world.turkey.x);
  if (world.turkey.hidden) {
    renderer.drawTurkey(world.turkey, true);
    for (const o of world.obstacles) if (o.kind === 'hay') renderer.drawObstacle(o);
  } else {
    renderer.drawTurkey(world.turkey, false);
  }
  particles.draw(renderer.ctx);
  if (state === 'playing' || state === 'paused') {
    renderer.drawHUD(world, sound.muted);
    renderer.drawZoneBanner(world);
    if (hintTimer > 0 && state === 'playing') {
      renderer.drawHint('SPACE jump ×2 to flap  ·  ↓ hide in hay  ·  SHIFT dash');
    }
  }
  if (state === 'paused') renderer.drawPaused();
  if ((state === 'caught' || state === 'escaped') && endTally) {
    renderer.drawEnd(state, endTally, best);
  }
}

stageShot();
// Test hook (harmless in play): lets a play-test drive the world.
window.__gobble = { world, startRun, get state() { return state; } };
requestAnimationFrame(frame);
