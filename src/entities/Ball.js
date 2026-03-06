import {
  BALL_BASE_SPEED_X,
  BALL_RADIUS,
  FLOOR_Y,
  JUMP_VELOCITY,
} from "../constants.js";
import {
  applyGravity,
  integratePosition,
  resolveBallNetCollision,
  resolveBallPlayerCollision,
  resolveBallWallCollision,
} from "../core/physics/Physics.js";

export class Ball {
  constructor() {
    this.radius = BALL_RADIUS;
    this.x = 0;
    this.y = 0;
    this.vx = 0;
    this.vy = 0;
    this.prevVy = 0;
  }

  resetForServe(serveSide, leftPlayer, rightPlayer) {
    const server = serveSide === "left" ? leftPlayer : rightPlayer;
    // 공을 서버 플레이어의 머리 바로 위에서 시작
    this.y = server.y - this.radius - 100;
    this.vy = 0;
    if (serveSide === "left") {
      this.x = leftPlayer.x + leftPlayer.width / 2;
      this.vx = BALL_BASE_SPEED_X;
    } else {
      this.x = rightPlayer.x + rightPlayer.width / 2;
      this.vx = -BALL_BASE_SPEED_X;
    }
  }

  isBelowFloor() {
    return this.y - this.radius > FLOOR_Y;
  }
}

