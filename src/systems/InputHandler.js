export class InputHandler {
  constructor() {
    this.keys = new Map();
    this.snapshotState = {};
    this.onceKeys = new Set();
    this.keyMap = new Map([
      ["KeyA", "PLAYER1_LEFT"],
      ["KeyD", "PLAYER1_RIGHT"],
      ["KeyW", "PLAYER1_JUMP"],
      ["ArrowLeft", "PLAYER2_LEFT"],
      ["ArrowRight", "PLAYER2_RIGHT"],
      ["ArrowUp", "PLAYER2_JUMP"],
      ["Space", "START"],
      ["KeyP", "PAUSE"],
      ["KeyR", "RESTART"],
    ]);
    this._onKeyDown = this._onKeyDown.bind(this);
    this._onKeyUp = this._onKeyUp.bind(this);
  }

  attach() {
    window.addEventListener("keydown", this._onKeyDown);
    window.addEventListener("keyup", this._onKeyUp);
  }

  detach() {
    window.removeEventListener("keydown", this._onKeyDown);
    window.removeEventListener("keyup", this._onKeyUp);
  }

  _onKeyDown(e) {
    const logical = this.keyMap.get(e.code);
    if (!logical) return;
    this.keys.set(logical, true);
    if (logical === "START" || logical === "PAUSE" || logical === "RESTART") {
      this.onceKeys.add(logical);
    }
  }

  _onKeyUp(e) {
    const logical = this.keyMap.get(e.code);
    if (!logical) return;
    this.keys.set(logical, false);
  }

  snapshot() {
    const snap = {};
    for (const [k, v] of this.keys.entries()) {
      snap[k] = v;
    }
    for (const k of this.onceKeys) {
      snap[k] = true;
    }
    this.onceKeys.clear();
    this.snapshotState = snap;
    return snap;
  }
}

