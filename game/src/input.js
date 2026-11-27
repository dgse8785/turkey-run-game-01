// Keyboard and mouse input: held keys, one-shot presses and canvas clicks.

export class Input {
  constructor(canvas) {
    this.held = new Set();
    this.pressed = new Set();
    this.clicked = false;
    this.clickPoint = null;

    window.addEventListener("keydown", (event) => {
      if (["Space", "ArrowUp", "ArrowDown"].includes(event.code)) event.preventDefault();
      if (!event.repeat) this.pressed.add(event.code);
      this.held.add(event.code);
    });
    window.addEventListener("keyup", (event) => this.held.delete(event.code));
    canvas.addEventListener("pointerdown", (event) => {
      const rect = canvas.getBoundingClientRect();
      this.clicked = true;
      this.clickPoint = {
        x: ((event.clientX - rect.left) / rect.width) * canvas.width,
        y: ((event.clientY - rect.top) / rect.height) * canvas.height,
      };
    });
  }

  isJumpHeld() { return this.held.has("Space") || this.held.has("KeyW") || this.held.has("ArrowUp"); }
  isDuckHeld() { return this.held.has("KeyS") || this.held.has("ArrowDown"); }
  isSprintHeld() { return this.held.has("ShiftLeft") || this.held.has("ShiftRight"); }
  wasPressed(code) { return this.pressed.has(code); }
  anyStartPressed() {
    return this.pressed.has("Enter") || this.pressed.has("Space") || this.clicked;
  }

  endFrame() {
    this.pressed.clear();
    this.clicked = false;
    this.clickPoint = null;
  }
}
