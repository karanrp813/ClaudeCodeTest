import { LOGICAL_W, LOGICAL_H } from './utils.js';

export class InputHandler {
  constructor(canvas) {
    this._canvas = canvas;
    this.keys = {};
    this.mouse = { x: LOGICAL_W / 2, y: LOGICAL_H / 2, leftDown: false, leftJustPressed: false };
    this._scale = 1;
    this._offsetX = 0;
    this._offsetY = 0;

    window.addEventListener('keydown', e => {
      this.keys[e.code] = true;
      // Prevent arrow keys scrolling page
      if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code)) {
        e.preventDefault();
      }
    });
    window.addEventListener('keyup', e => { this.keys[e.code] = false; });

    canvas.addEventListener('mousemove', e => {
      const rect = canvas.getBoundingClientRect();
      this.mouse.x = (e.clientX - rect.left) / this._scale;
      this.mouse.y = (e.clientY - rect.top) / this._scale;
    });
    canvas.addEventListener('mousedown', e => {
      if (e.button === 0) {
        this.mouse.leftDown = true;
        this.mouse.leftJustPressed = true;
      }
    });
    canvas.addEventListener('mouseup', e => {
      if (e.button === 0) this.mouse.leftDown = false;
    });
    // Prevent right-click menu on canvas
    canvas.addEventListener('contextmenu', e => e.preventDefault());
  }

  setScale(scale) {
    this._scale = scale;
  }

  isDown(code) { return !!this.keys[code]; }

  justPressed(code) {
    if (this._justPressedKeys && this._justPressedKeys[code]) {
      return true;
    }
    return false;
  }

  endFrame() {
    this.mouse.leftJustPressed = false;
    this._justPressedKeys = {};
  }
}
