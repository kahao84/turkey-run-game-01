// Gobble Dash — all drawing: the farm, the kitchen, the turkey, the
// farmer, the HUD and the screens. One clear job: if it is pixels, it is
// here; the world only decides where things are.
import { GROUND_Y, PLAYER, RUN, TURKEY_X, VIEW } from './config.js';

const TAU = Math.PI * 2;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
  }

  // ---------- background ----------
  drawBackground(zone, distance, time) {
    const { ctx } = this;
    const scroll = distance * 18;
    const g = ctx.createLinearGradient(0, 0, 0, VIEW.height);
    g.addColorStop(0, zone.skyTop);
    g.addColorStop(0.55, zone.skyMid);
    g.addColorStop(1, zone.skyBottom);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);

    // Sun with a warm glow.
    const sx = 1060, sy = 120;
    const glow = ctx.createRadialGradient(sx, sy, 10, sx, sy, 130);
    glow.addColorStop(0, zone.sun);
    glow.addColorStop(1, 'rgba(255,220,140,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(sx - 140, sy - 140, 280, 280);
    ctx.fillStyle = zone.sun;
    ctx.beginPath();
    ctx.arc(sx, sy, 46, 0, TAU);
    ctx.fill();

    // Drifting clouds.
    ctx.fillStyle = 'rgba(255,244,220,0.85)';
    for (let i = 0; i < 4; i++) {
      const cx = ((i * 360 + time * 12) % 1500) - 120;
      const cy = 70 + i * 46;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 70, 22, 0, 0, TAU);
      ctx.ellipse(cx + 44, cy + 8, 48, 18, 0, 0, TAU);
      ctx.ellipse(cx - 46, cy + 9, 42, 16, 0, 0, TAU);
      ctx.fill();
    }

    // Far hills.
    ctx.fillStyle = zone.hillFar;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y - 40);
    for (let x = 0; x <= VIEW.width; x += 80) {
      const y = GROUND_Y - 90 - Math.sin((x + scroll * 0.25) * 0.006) * 42 - Math.sin((x + scroll * 0.25) * 0.017) * 18;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(VIEW.width, GROUND_Y - 40);
    ctx.closePath();
    ctx.fill();

    // Near hills with autumn trees.
    ctx.fillStyle = zone.hillNear;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    for (let x = 0; x <= VIEW.width; x += 60) {
      const y = GROUND_Y - 46 - Math.sin((x + scroll * 0.5) * 0.008 + 2) * 26;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(VIEW.width, GROUND_Y);
    ctx.closePath();
    ctx.fill();
    for (let i = 0; i < 9; i++) {
      const tx = ((i * 173 - scroll * 0.5) % 1500 + 1500) % 1500 - 110;
      const ty = GROUND_Y - 44 - Math.sin((tx + scroll * 0.5) * 0.008 + 2) * 26;
      this._tree(tx, ty, 26 + (i % 3) * 8, ['#a83226', '#d2691e', '#e8a020'][i % 3]);
    }

    // Zone set-dressing.
    if (zone.name === 'FARMYARD') this._farmhouse(120 - (scroll * 0.12 % 1600), 300);
    if (zone.name === 'THE BARN') this._barn(980 - (scroll * 0.12 % 1600), 330);
    if (zone.name === 'THE KITCHEN') this._kitchenWall();

    // Ground.
    ctx.fillStyle = zone.ground;
    ctx.fillRect(0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y);
    ctx.fillStyle = zone.groundTop;
    ctx.fillRect(0, GROUND_Y, VIEW.width, 14);
    // Scrolling ground texture.
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    for (let x = -((scroll % 90) + 90); x < VIEW.width; x += 90) {
      ctx.fillRect(x, GROUND_Y + 34, 44, 5);
      ctx.fillRect(x + 52, GROUND_Y + 74, 30, 5);
    }
    // Fence posts scrolling past.
    ctx.fillStyle = zone.accent;
    for (let x = -((scroll % 220) + 220); x < VIEW.width; x += 220) {
      ctx.fillRect(x, GROUND_Y - 56, 10, 56);
      ctx.fillRect(x + 110, GROUND_Y - 56, 10, 56);
      ctx.fillRect(x, GROUND_Y - 48, 120, 7);
      ctx.fillRect(x, GROUND_Y - 28, 120, 7);
    }
  }

  _tree(x, y, r, color) {
    const { ctx } = this;
    ctx.fillStyle = '#6b4423';
    ctx.fillRect(x - 4, y - 6, 8, 22);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y - 18, r, 0, TAU);
    ctx.arc(x - r * 0.6, y - 4, r * 0.6, 0, TAU);
    ctx.arc(x + r * 0.6, y - 4, r * 0.6, 0, TAU);
    ctx.fill();
  }

  _farmhouse(x, y) {
    const { ctx } = this;
    ctx.fillStyle = '#f2e3c6';
    ctx.fillRect(x, y, 190, 120);
    ctx.fillStyle = '#a83226';
    ctx.beginPath();
    ctx.moveTo(x - 14, y);
    ctx.lineTo(x + 95, y - 62);
    ctx.lineTo(x + 204, y);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#7a4a1f';
    ctx.fillRect(x + 78, y + 58, 36, 62);
    ctx.fillStyle = '#ffd54a';
    ctx.fillRect(x + 22, y + 26, 30, 30);
    ctx.fillRect(x + 138, y + 26, 30, 30);
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(x + 150, y - 92, 18, 34);
  }

  _barn(x, y) {
    const { ctx } = this;
    ctx.fillStyle = '#8a2f23';
    ctx.beginPath();
    ctx.moveTo(x, y + 120);
    ctx.lineTo(x, y + 30);
    ctx.quadraticCurveTo(x + 95, y - 50, x + 190, y + 30);
    ctx.lineTo(x + 190, y + 120);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f2e3c6';
    ctx.beginPath();
    ctx.moveTo(x + 70, y + 120);
    ctx.lineTo(x + 95, y + 62);
    ctx.lineTo(x + 120, y + 120);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#5e1f16';
    ctx.lineWidth = 4;
    ctx.strokeRect(x + 12, y + 40, 40, 40);
    ctx.strokeRect(x + 138, y + 40, 40, 40);
  }

  _kitchenWall() {
    const { ctx } = this;
    // Tiled wall band and a window with the farm outside.
    ctx.fillStyle = 'rgba(255,240,210,0.16)';
    for (let y = 60; y < 300; y += 46) {
      for (let x = 0; x < VIEW.width; x += 46) {
        ctx.strokeStyle = 'rgba(255,240,210,0.10)';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + ((y / 46) % 2) * 23, y, 44, 44);
      }
    }
    ctx.fillStyle = '#2f160f';
    rr(ctx, 84, 84, 190, 150, 10);
    ctx.fill();
    ctx.fillStyle = '#ffe3a1';
    rr(ctx, 92, 92, 174, 134, 8);
    ctx.fill();
    ctx.fillStyle = '#ff9a3d';
    ctx.beginPath();
    ctx.arc(150, 150, 30, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#7a9a4a';
    ctx.beginPath();
    ctx.moveTo(92, 226);
    ctx.lineTo(200, 170);
    ctx.lineTo(266, 226);
    ctx.closePath();
    ctx.fill();
  }

  // ---------- characters ----------
  drawShadow(x, y, w) {
    const { ctx } = this;
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.ellipse(x, y, w, 9, 0, 0, TAU);
    ctx.fill();
  }

  drawTurkey(t, hidden) {
    const { ctx } = this;
    const h = t.ducking ? PLAYER.duckHeight : PLAYER.height;
    const x = t.x + PLAYER.width / 2;
    const y = GROUND_Y;
    const squash = t.squash > 0 ? 1 - t.squash * 0.18 : 1;
    const blink = t.invulnerable > 0 && Math.floor(t.invulnerable * 12) % 2 === 0;
    this.drawShadow(x, y + 4, 40);
    ctx.save();
    if (blink) ctx.globalAlpha = 0.35;
    ctx.translate(x, y);
    ctx.scale(1, squash);
    const legSwing = t.grounded ? Math.sin(t.runPhase) * 14 : 0;
    // Legs.
    ctx.strokeStyle = '#e8a020';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-8, -14);
    ctx.lineTo(-8 + legSwing, 0);
    ctx.moveTo(8, -14);
    ctx.lineTo(8 - legSwing, 0);
    ctx.stroke();
    // Tail fan.
    for (let i = -2; i <= 2; i++) {
      ctx.save();
      ctx.rotate(i * 0.42);
      ctx.fillStyle = i % 2 === 0 ? '#8a5a2b' : '#a86f35';
      ctx.beginPath();
      ctx.ellipse(-26, -46, 12, 34, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#e8c88a';
      ctx.beginPath();
      ctx.ellipse(-26, -66, 6, 10, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
    // Body.
    ctx.fillStyle = '#6b4423';
    ctx.beginPath();
    ctx.ellipse(0, -34, 30, 26, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#8a5a2b';
    ctx.beginPath();
    ctx.ellipse(2, -30, 22, 18, 0, 0, TAU);
    ctx.fill();
    // Wing, flapping when airborne.
    const wingFlap = t.grounded ? Math.sin(t.runPhase) * 0.15 : -0.9 + Math.sin(t.runPhase * 1.6) * 0.35;
    ctx.save();
    ctx.translate(-4, -36);
    ctx.rotate(wingFlap);
    ctx.fillStyle = '#54331a';
    ctx.beginPath();
    ctx.ellipse(-12, 0, 20, 11, -0.3, 0, TAU);
    ctx.fill();
    ctx.restore();
    // Head, beak, wattle.
    ctx.fillStyle = '#5d3a24';
    ctx.beginPath();
    ctx.arc(24, -62, 13, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#e8a020';
    ctx.beginPath();
    ctx.moveTo(34, -64);
    ctx.lineTo(48, -59);
    ctx.lineTo(34, -55);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c0392b';
    ctx.beginPath();
    ctx.ellipse(30, -50, 5, 9, 0.2, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(27, -66, 4, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#222';
    ctx.beginPath();
    ctx.arc(28, -66, 2, 0, TAU);
    ctx.fill();
    ctx.restore();
    if (hidden) {
      // A "hidden" whisper so the player knows the trick worked.
      ctx.fillStyle = 'rgba(255,255,255,0.95)';
      ctx.font = 'bold 20px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('…hidden…', x, y - PLAYER.height - 26);
    }
  }

  drawFarmer(f, turkeyX) {
    const { ctx } = this;
    const x = turkeyX - f.gap;
    const y = GROUND_Y;
    this.drawShadow(x, y + 4, 46);
    ctx.save();
    ctx.translate(x, y);
    const legSwing = Math.sin(f.runPhase) * 16;
    // Legs (overalls).
    ctx.strokeStyle = '#3a5a8a';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-8, -52);
    ctx.lineTo(-8 + legSwing, 0);
    ctx.moveTo(8, -52);
    ctx.lineTo(8 - legSwing, 0);
    ctx.stroke();
    // Body: checked shirt + overalls.
    ctx.fillStyle = '#c0392b';
    rr(ctx, -24, -102, 48, 54, 10);
    ctx.fill();
    ctx.fillStyle = '#3a5a8a';
    rr(ctx, -20, -78, 40, 32, 6);
    ctx.fill();
    // Arm reaching forward, pitchfork in hand.
    ctx.strokeStyle = '#e8c88a';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(16, -92);
    ctx.lineTo(44, -70);
    ctx.stroke();
    ctx.strokeStyle = '#8a8a8a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(40, -104);
    ctx.lineTo(56, -44);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(48, -104);
    ctx.lineTo(60, -50);
    ctx.moveTo(56, -100);
    ctx.lineTo(66, -54);
    ctx.stroke();
    // Head + straw hat.
    ctx.fillStyle = '#e8c88a';
    ctx.beginPath();
    ctx.arc(4, -116, 15, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#d8b45a';
    ctx.beginPath();
    ctx.ellipse(4, -126, 26, 7, 0, 0, TAU);
    ctx.fill();
    ctx.fillRect(-12, -142, 32, 16);
    // Eyes: angry dots when close, searching when the turkey hides.
    ctx.fillStyle = '#222';
    if (f.searching > 0) {
      ctx.beginPath();
      ctx.arc(10, -118, 2.5, 0, TAU);
      ctx.arc(18, -118, 2.5, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 22px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('?', 8, -152);
    } else if (f.angry) {
      ctx.beginPath();
      ctx.arc(10, -118, 3, 0, TAU);
      ctx.arc(18, -118, 3, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = '#222';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(5, -126);
      ctx.lineTo(14, -122);
      ctx.moveTo(22, -122);
      ctx.lineTo(14, -126);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(10, -118, 2.5, 0, TAU);
      ctx.arc(18, -118, 2.5, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  // ---------- obstacles and pickups ----------
  drawObstacle(o) {
    const { ctx } = this;
    this.drawShadow(o.x + o.w / 2, GROUND_Y + 4, o.w * 0.55);
    if (o.kind === 'fence') {
      ctx.fillStyle = '#7a4a1f';
      ctx.fillRect(o.x, o.y, 8, o.h);
      ctx.fillRect(o.x + o.w - 8, o.y, 8, o.h);
      ctx.fillStyle = '#a86f35';
      ctx.fillRect(o.x - 4, o.y + 10, o.w + 8, 9);
      ctx.fillRect(o.x - 4, o.y + 36, o.w + 8, 9);
    } else if (o.kind === 'pumpkin') {
      ctx.save();
      ctx.translate(o.x + o.w / 2, o.y + o.h / 2);
      ctx.rotate(o.roll || 0);
      ctx.fillStyle = '#e8722a';
      ctx.beginPath();
      ctx.ellipse(0, 0, 27, 23, 0, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = '#b34a12';
      ctx.lineWidth = 3;
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.ellipse(i * 9, 0, 9, 22, 0, 0, TAU);
        ctx.stroke();
      }
      ctx.strokeStyle = '#4a7a2a';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(0, -22);
      ctx.quadraticCurveTo(6, -34, 14, -32);
      ctx.stroke();
      ctx.restore();
    } else if (o.kind === 'hay') {
      ctx.fillStyle = '#d8a93c';
      rr(ctx, o.x, o.y, o.w, o.h, 14);
      ctx.fill();
      ctx.strokeStyle = '#a87f22';
      ctx.lineWidth = 3;
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.moveTo(o.x + 10 + i * 16, o.y + 10);
        ctx.quadraticCurveTo(o.x + 16 + i * 16, o.y + o.h / 2, o.x + 10 + i * 16, o.y + o.h - 10);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(0,0,0,0.12)';
      ctx.fillRect(o.x, o.y + o.h - 16, o.w, 16);
    } else if (o.kind === 'crate') {
      ctx.fillStyle = '#a86f35';
      ctx.fillRect(o.x, o.y, o.w, o.h);
      ctx.strokeStyle = '#7a4a1f';
      ctx.lineWidth = 4;
      ctx.strokeRect(o.x + 2, o.y + 2, o.w - 4, o.h - 4);
      ctx.beginPath();
      ctx.moveTo(o.x, o.y);
      ctx.lineTo(o.x + o.w, o.y + o.h);
      ctx.moveTo(o.x + o.w, o.y);
      ctx.lineTo(o.x, o.y + o.h);
      ctx.stroke();
    } else if (o.kind === 'oven') {
      // A glowing kitchen oven: the hottest thing in the game.
      ctx.fillStyle = '#4a4a52';
      rr(ctx, o.x, o.y, o.w, o.h, 8);
      ctx.fill();
      ctx.fillStyle = '#2f2f36';
      rr(ctx, o.x + 10, o.y + 14, o.w - 20, 44, 6);
      ctx.fill();
      const flick = 0.75 + Math.sin(Date.now() / 90) * 0.25;
      ctx.fillStyle = `rgba(255,${Math.floor(120 * flick + 60)},30,0.95)`;
      ctx.beginPath();
      ctx.ellipse(o.x + o.w / 2, o.y + 36, 26, 14, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#c8c8d0';
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(o.x + 24 + i * 16, o.y + 72, 5, 0, TAU);
        ctx.fill();
      }
      ctx.fillStyle = '#8a8a8a';
      ctx.fillRect(o.x + o.w - 30, o.y - 22, 16, 24);
    } else if (o.kind === 'pin') {
      ctx.save();
      ctx.translate(o.x + o.w / 2, o.y + o.h / 2);
      ctx.rotate(o.roll || 0);
      ctx.fillStyle = '#c8a06a';
      rr(ctx, -35, -10, 70, 20, 10);
      ctx.fill();
      ctx.fillStyle = '#a87f4a';
      ctx.beginPath();
      ctx.arc(-38, 0, 7, 0, TAU);
      ctx.arc(38, 0, 7, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  }

  drawKnife(k) {
    const { ctx } = this;
    if (k.state === 'falling') {
      // Telegraph: a shadow and a glint where it will land.
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.beginPath();
      ctx.ellipse(k.x + 4, GROUND_Y + 2, 16, 5, 0, 0, TAU);
      ctx.fill();
      ctx.save();
      ctx.translate(k.x, k.y + 48);
      ctx.rotate(0.25);
      ctx.fillStyle = '#dfe6ee';
      ctx.beginPath();
      ctx.moveTo(0, -48);
      ctx.lineTo(9, -8);
      ctx.lineTo(9, 6);
      ctx.lineTo(-9, 6);
      ctx.lineTo(-9, -8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#5a3a1a';
      ctx.fillRect(-9, 6, 18, 22);
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.fillRect(-5, -40, 3, 26);
      ctx.restore();
    } else {
      ctx.save();
      ctx.translate(k.x, k.y + 48);
      ctx.rotate(0.12);
      ctx.fillStyle = '#dfe6ee';
      ctx.beginPath();
      ctx.moveTo(0, -46);
      ctx.lineTo(8, -10);
      ctx.lineTo(8, 2);
      ctx.lineTo(-8, 2);
      ctx.lineTo(-8, -10);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#5a3a1a';
      ctx.fillRect(-8, 2, 16, 20);
      ctx.restore();
    }
  }

  drawCorn(p, time) {
    const { ctx } = this;
    const bob = Math.sin(time * 4 + p.x * 0.05) * 4;
    ctx.save();
    ctx.translate(p.x + 12, p.y + 16 + bob);
    ctx.fillStyle = '#4a7a2a';
    ctx.beginPath();
    ctx.ellipse(-12, 8, 7, 14, -0.6, 0, TAU);
    ctx.ellipse(12, 8, 7, 14, 0.6, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#ffd54a';
    ctx.beginPath();
    ctx.ellipse(0, 0, 11, 17, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#e8a020';
    for (let r = -1; r <= 1; r++) {
      for (let c = -1; c <= 1; c++) {
        ctx.beginPath();
        ctx.arc(c * 6, r * 9, 2.4, 0, TAU);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // ---------- HUD ----------
  drawHUD(world, muted) {
    const { ctx } = this;
    // Top bar.
    ctx.fillStyle = 'rgba(30,16,8,0.55)';
    rr(ctx, 16, 12, VIEW.width - 32, 64, 12);
    ctx.fill();
    // Hearts.
    for (let i = 0; i < 3; i++) {
      const hx = 40 + i * 36;
      const hy = 44;
      ctx.fillStyle = i < world.lives ? '#ff5a5a' : 'rgba(255,255,255,0.25)';
      ctx.beginPath();
      ctx.arc(hx - 6, hy - 4, 8, 0, TAU);
      ctx.arc(hx + 6, hy - 4, 8, 0, TAU);
      ctx.moveTo(hx - 13, hy - 1);
      ctx.lineTo(hx, hy + 12);
      ctx.lineTo(hx + 13, hy - 1);
      ctx.fill();
    }
    // Score.
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 30px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`SCORE ${Math.floor(world.score)}`, 150, 52);
    if (world.combo > 1) {
      ctx.fillStyle = '#ffd54a';
      ctx.font = 'bold 22px "Trebuchet MS", sans-serif';
      ctx.fillText(`COMBO x${world.combo}`, 150, 70);
    }
    // Distance + zone.
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe3a1';
    ctx.font = 'bold 26px "Trebuchet MS", sans-serif';
    ctx.fillText(`${Math.floor(world.distance)} m  ·  ${world.zone.name}`, VIEW.width / 2 + 60, 46);
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.font = '16px "Trebuchet MS", sans-serif';
    ctx.fillText(`escape at ${RUN.escapeDistance} m`, VIEW.width / 2 + 60, 68);
    // Danger meter: how close the farmer is.
    const danger = 1 - Math.max(0, Math.min(1, (world.farmer.gap - 26) / 314));
    const barX = VIEW.width - 190;
    const barW = 160;
    ctx.textAlign = 'right';
    ctx.fillStyle = danger > 0.66 ? '#ff6a4a' : '#fff';
    ctx.font = 'bold 18px "Trebuchet MS", sans-serif';
    ctx.fillText('FARMER', VIEW.width - 30, 34);
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    rr(ctx, barX, 42, barW, 14, 7);
    ctx.fill();
    ctx.fillStyle = danger > 0.66 ? '#ff4a2a' : danger > 0.33 ? '#ffb02a' : '#7ac74f';
    rr(ctx, barX, 42, barW * danger, 14, 7);
    ctx.fill();
    // Stamina, with its label to the left of the bar so nothing overlaps.
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
    ctx.fillText('DASH', barX - 10, 68);
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    rr(ctx, barX, 61, barW, 8, 4);
    ctx.fill();
    ctx.fillStyle = '#42a5f5';
    rr(ctx, barX, 61, barW * (world.turkey.stamina / 100), 8, 4);
    ctx.fill();
    if (muted) {
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.font = '14px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('MUTED (M)', 16, VIEW.height - 16);
    }
  }

  drawZoneBanner(world) {
    if (world.zoneBanner <= 0) return;
    const { ctx } = this;
    const t = Math.min(1, world.zoneBanner / 0.5);
    ctx.save();
    ctx.globalAlpha = Math.min(1, t * 2);
    ctx.fillStyle = 'rgba(30,16,8,0.6)';
    rr(ctx, VIEW.width / 2 - 260, 150, 520, 74, 14);
    ctx.fill();
    ctx.fillStyle = '#ffe3a1';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(world.zone.name, VIEW.width / 2, 184);
    ctx.fillStyle = '#fff';
    ctx.font = '18px "Trebuchet MS", sans-serif';
    ctx.fillText(world.zoneIndex === 1 ? 'The knives are out now — keep moving!' : 'The oven is hot and the knives are falling!', VIEW.width / 2, 210);
    ctx.restore();
  }

  // ---------- screens ----------
  drawTitle(best) {
    const { ctx } = this;
    ctx.fillStyle = 'rgba(30,16,8,0.45)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.fillStyle = '#ffdf8a';
    ctx.font = 'bold 92px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('GOBBLE DASH', VIEW.width / 2, 150);
    ctx.fillStyle = '#fff';
    ctx.font = 'italic 30px Georgia, serif';
    ctx.fillText('A Thanksgiving Escape', VIEW.width / 2, 196);
    ctx.font = '20px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#ffe3a1';
    ctx.fillText('The farmer is coming. The oven is hot. Run, turkey, run!', VIEW.width / 2, 236);
    // Controls card.
    ctx.fillStyle = 'rgba(30,16,8,0.6)';
    rr(ctx, VIEW.width / 2 - 300, 280, 600, 170, 14);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 20px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'left';
    const lines = [
      ['↑ / SPACE / CLICK', 'Jump — twice for a double flap'],
      ['↓ / S', 'Duck — hide behind hay bales'],
      ['SHIFT / X', 'Dash — costs stamina'],
      ['← → / A D', 'Ease off or hurry along'],
      ['P pause · M mute · R restart', ''],
    ];
    lines.forEach(([k, v], i) => {
      ctx.fillStyle = '#ffd54a';
      ctx.fillText(k, VIEW.width / 2 - 276, 314 + i * 28);
      ctx.fillStyle = '#fff';
      ctx.fillText(v, VIEW.width / 2 - 30, 314 + i * 28);
    });
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd54a';
    ctx.font = 'bold 30px "Trebuchet MS", sans-serif';
    const pulse = 0.7 + Math.sin(Date.now() / 350) * 0.3;
    ctx.globalAlpha = pulse;
    ctx.fillText('PRESS SPACE OR CLICK TO START', VIEW.width / 2, 510);
    ctx.globalAlpha = 1;
    if (best > 0) {
      ctx.fillStyle = '#fff';
      ctx.font = '20px "Trebuchet MS", sans-serif';
      ctx.fillText(`Best score: ${best}`, VIEW.width / 2, 548);
    }
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.font = '16px "Trebuchet MS", sans-serif';
    ctx.fillText('Eat corn, dodge knives and ovens, and reach the Freedom Forest 1500 m away.', VIEW.width / 2, 590);
  }

  drawEnd(kind, tally, best) {
    const { ctx } = this;
    const escaped = kind === 'escaped';
    ctx.fillStyle = escaped ? 'rgba(20,60,20,0.55)' : 'rgba(60,10,5,0.6)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = escaped ? '#b8f5a0' : '#ffb0a0';
    ctx.font = 'bold 84px Georgia, serif';
    ctx.fillText(escaped ? 'ESCAPED!' : 'CAUGHT!', VIEW.width / 2, 170);
    ctx.fillStyle = '#fff';
    ctx.font = 'italic 26px Georgia, serif';
    ctx.fillText(
      escaped
        ? 'You made it to the Freedom Forest. No Thanksgiving dinner today!'
        : 'The farmer got you… and the oven was already warm.',
      VIEW.width / 2, 216,
    );
    // Stats card.
    ctx.fillStyle = 'rgba(30,16,8,0.65)';
    rr(ctx, VIEW.width / 2 - 280, 260, 560, 210, 14);
    ctx.fill();
    ctx.font = 'bold 26px "Trebuchet MS", sans-serif';
    const rows = [
      ['SCORE', `${tally.score}`],
      ['DISTANCE', `${tally.distance} m`],
      ['CORN EATEN', `${tally.corn}`],
      ['KNIVES DODGED', `${tally.knives}`],
      ['TIMES HIDDEN', `${tally.hides}`],
    ];
    rows.forEach(([k, v], i) => {
      const y = 300 + i * 34;
      ctx.fillStyle = '#ffd54a';
      ctx.textAlign = 'left';
      ctx.fillText(k, VIEW.width / 2 - 248, y);
      ctx.fillStyle = '#fff';
      ctx.textAlign = 'right';
      ctx.fillText(v, VIEW.width / 2 + 248, y);
    });
    ctx.textAlign = 'center';
    ctx.fillStyle = tally.score >= best && tally.score > 0 ? '#ffd54a' : '#fff';
    ctx.font = 'bold 22px "Trebuchet MS", sans-serif';
    ctx.fillText(tally.score >= best && tally.score > 0 ? '★ NEW BEST SCORE! ★' : `Best score: ${best}`, VIEW.width / 2, 512);
    ctx.fillStyle = '#ffd54a';
    ctx.font = 'bold 28px "Trebuchet MS", sans-serif';
    const pulse = 0.7 + Math.sin(Date.now() / 350) * 0.3;
    ctx.globalAlpha = pulse;
    ctx.fillText('PRESS R OR CLICK TO RUN AGAIN', VIEW.width / 2, 562);
    ctx.globalAlpha = 1;
  }

  drawPaused() {
    const { ctx } = this;
    ctx.fillStyle = 'rgba(20,10,5,0.6)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 64px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED', VIEW.width / 2, 340);
    ctx.font = '22px "Trebuchet MS", sans-serif';
    ctx.fillText('Press P to keep running', VIEW.width / 2, 390);
  }

  drawHint(text) {
    const { ctx } = this;
    ctx.fillStyle = 'rgba(30,16,8,0.6)';
    rr(ctx, VIEW.width / 2 - 260, VIEW.height - 64, 520, 40, 10);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = '18px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(text, VIEW.width / 2, VIEW.height - 38);
  }
}
