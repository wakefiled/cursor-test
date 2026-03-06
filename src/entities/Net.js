import { FLOOR_Y, NET_HEIGHT, NET_WIDTH, NET_X } from "../constants.js";

export class Net {
  constructor() {
    this.x = NET_X;
    this.width = NET_WIDTH;
    this.height = NET_HEIGHT;
    this.y = FLOOR_Y - this.height;
  }

  getHitbox() {
    return {
      x: this.x,
      y: this.y,
      width: this.width,
      height: this.height,
    };
  }
}

