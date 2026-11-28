// Gobble Dash — particles: feathers, dust, leaves, confetti and sparks.
// Cosmetic only: they never affect gameplay, and they cap themselves so a
// busy frame stays cheap.
export class Particles {
  constructor() {
    this.list = [];
  }
  _add(p) {
    if (this.list.length > 260) this.list.shift();
    this.list.push(p);
  }
  burstFeathers(x, y, n) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = 60 + Math.random() * 180;
      this._add({
        kind: 'feather', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60,
        life: 0.9 + Math.random() * 0.5, age: 0, size: 5 + Math.random() * 6,
        rot: Math.random() * Math.PI * 2, spin: (Math.random() - 0.5) * 10,
        color: Math.random() < 0.5 ? '#8a5a2b' : '#e8c88a',
      });
    }
  }
  dust(x, y, n) {
    for (let i = 0; i < n; i++) {
      this._add({
        kind: 'dust', x: x + (Math.random() - 0.5) * 20, y: y - Math.random() * 6,
        vx: -40 - Math.random() * 60, vy: -20 - Math.random() * 30,
        life: 0.5 + Math.random() * 0.3, age: 0, size: 3 + Math.random() * 4,
        rot: 0, spin: 0, color: '#d8b078',
      });
    }
  }
  leaf(x, y) {
    this._add({
      kind: 'leaf', x, y, vx: -30 - Math.random() * 50, vy: 25 + Math.random() * 35,
      life: 4, age: 0, size: 6 + Math.random() * 5,
      rot: Math.random() * Math.PI * 2, spin: (Math.random() - 0.5) * 4,
      color: ['#d2691e', '#e8a020', '#a83226', '#c98a2e'][Math.floor(Math.random() * 4)],
    });
  }
  confetti(x, y, n) {
    const colors = ['#ff5a3c', '#ffc93c', '#4caf50', '#42a5f5', '#ab47bc', '#ff8a65'];
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.8;
      const s = 180 + Math.random() * 260;
      this._add({
        kind: 'confetti', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s,
        life: 1.6 + Math.random() * 0.8, age: 0, size: 5 + Math.random() * 5,
        rot: Math.random() * Math.PI * 2, spin: (Math.random() - 0.5) * 14,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    }
  }
  spark(x, y) {
    for (let i = 0; i < 8; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = 80 + Math.random() * 160;
      this._add({
        kind: 'spark', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s,
        life: 0.3 + Math.random() * 0.2, age: 0, size: 2 + Math.random() * 3,
        rot: 0, spin: 0, color: '#ffd54a',
      });
    }
  }
  update(dt) {
    for (const p of this.list) {
      p.age += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.spin * dt;
      if (p.kind === 'feather' || p.kind === 'leaf' || p.kind === 'confetti') p.vy += 140 * dt;
      if (p.kind === 'confetti') p.vy += 320 * dt;
    }
    this.list = this.list.filter((p) => p.age < p.life && p.y < 740);
  }
  draw(ctx) {
    for (const p of this.list) {
      const t = 1 - p.age / p.life;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, t * 1.4));
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (p.kind === 'feather' || p.kind === 'leaf') {
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.45, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'confetti') {
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * t, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }
}
