// Gobble Dash — keyboard and mouse input, edge-triggered. The game reads
// held keys every frame and one-shot "pressed" events for jump, dash and
// confirm, so a tap is never lost between frames.
import { KEYS } from './config.js';

export class Input {
  constructor(canvas) {
    this.held = new Set();
    this.pressed = new Set();
    this.mousePressed = false;
    this.mouseX = 0;
    this.mouseY = 0;
    this.anyKey = false;
    this._onKeyDown = (e) => {
      if (e.repeat) return;
      this.held.add(e.code);
      this.pressed.add(e.code);
      this.anyKey = true;
      if (KEYS.jump.includes(e.code) || KEYS.duck.includes(e.code) || e.code === 'Space') {
        e.preventDefault();
      }
    };
    this._onKeyUp = (e) => this.held.delete(e.code);
    this._onMouseDown = (e) => {
      const rect = canvas.getBoundingClientRect();
      this.mouseX = (e.clientX - rect.left) * (canvas.width / rect.width);
      this.mouseY = (e.clientY - rect.top) * (canvas.height / rect.height);
      this.mousePressed = true;
      this.anyKey = true;
    };
    this._onBlur = () => this.held.clear();
    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    window.addEventListener('blur', this._onBlur);
    canvas.addEventListener('mousedown', this._onMouseDown);
    canvas.addEventListener('touchstart', (e) => {
      e.preventDefault();
      const t = e.changedTouches[0];
      const rect = canvas.getBoundingClientRect();
      this.mouseX = (t.clientX - rect.left) * (canvas.width / rect.width);
      this.mouseY = (t.clientY - rect.top) * (canvas.height / rect.height);
      this.mousePressed = true;
      this.anyKey = true;
    }, { passive: false });
  }

  isDown(codes) {
    return codes.some((c) => this.held.has(c));
  }
  wasPressed(codes) {
    return codes.some((c) => this.pressed.has(c));
  }
  /** Consume one-shot presses after the frame has read them. */
  endFrame() {
    this.pressed.clear();
    this.mousePressed = false;
  }
}
