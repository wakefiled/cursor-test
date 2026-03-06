import {
  CANVAS_WIDTH,
  FLOOR_Y,
  NET_WIDTH,
  NET_X,
  PLAYER_HEIGHT,
  PLAYER_MOVE_ACCEL,
  PLAYER_WIDTH,
} from "../constants.js";

export const PLAYER_STATE = {
  IDLE: "idle",
  WALK: "walk",
  JUMP: "jump",
  FALL: "fall",
  WIN: "win",
  LOSE: "lose",
};

export class Player {
  constructor(side) {
    this.side = side; // "left" | "right"
    this.width = PLAYER_WIDTH;
    this.height = PLAYER_HEIGHT;
    this.x = 0;
    this.y = 0;
    this.vx = 0;
    this.vy = 0;
    this.isJumping = false;
    this.state = PLAYER_STATE.IDLE;
  }

  resetPosition() {
    if (this.side === "left") {
      this.x = CANVAS_WIDTH * 0.25 - this.width / 2;
    } else {
      this.x = CANVAS_WIDTH * 0.75 - this.width / 2;
    }
    this.y = FLOOR_Y - this.height;
    this.vx = 0;
    this.vy = 0;
    this.isJumping = false;
    this.state = PLAYER_STATE.IDLE;
  }

  applyHorizontalInput(input, dt) {
    this.vx = 0;
    if (this.side === "left") {
      if (input.PLAYER1_LEFT) this.vx -= PLAYER_MOVE_ACCEL;
      if (input.PLAYER1_RIGHT) this.vx += PLAYER_MOVE_ACCEL;
    } else {
      if (input.PLAYER2_LEFT) this.vx -= PLAYER_MOVE_ACCEL;
      if (input.PLAYER2_RIGHT) this.vx += PLAYER_MOVE_ACCEL;
    }
    this.x += this.vx * dt;

    if (this.side === "left") {
      this.x = Math.max(0, Math.min(this.x, NET_X - this.width));
    } else {
      const rightMinX = NET_X + NET_WIDTH;
      this.x = Math.max(rightMinX, Math.min(this.x, CANVAS_WIDTH - this.width));
    }
  }

  tryJump(input, jumpVelocity) {
    const onFloor = this.y + this.height >= FLOOR_Y - 0.5;
    if (this.side === "left") {
      if (input.PLAYER1_JUMP && !this.isJumping && onFloor) {
        this.vy = -jumpVelocity;
        this.isJumping = true;
      }
    } else {
      if (input.PLAYER2_JUMP && !this.isJumping && onFloor) {
        this.vy = -jumpVelocity;
        this.isJumping = true;
      }
    }
  }

  updateState() {
    const onFloor = this.y + this.height >= FLOOR_Y - 0.5;
    if (!onFloor && this.vy < 0) {
      this.state = PLAYER_STATE.JUMP;
    } else if (!onFloor && this.vy >= 0) {
      this.state = PLAYER_STATE.FALL;
    } else if (Math.abs(this.vx) > 1) {
      this.state = PLAYER_STATE.WALK;
    } else {
      this.state = PLAYER_STATE.IDLE;
    }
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

