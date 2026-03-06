import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  DEBUG_MODE,
  FLOOR_Y,
  NET_HEIGHT,
  NET_WIDTH,
  NET_X,
} from "../constants.js";
import { GAME_STATE } from "../constants.js";

export class Renderer {
  constructor(canvas, gameStateManager, scoreManager, playerImageLeft, playerImageRight) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.gameStateManager = gameStateManager;
    this.scoreManager = scoreManager;
    this.playerImageLeft = playerImageLeft || null;
    this.playerImageRight = playerImageRight || null;
    if (this.ctx && this.ctx.imageSmoothingEnabled !== undefined) {
      this.ctx.imageSmoothingEnabled = false;
    }
  }

  clear() {
    if (!this.ctx) return;
    this.ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  }

  drawBackground() {
    const ctx = this.ctx;
    if (!ctx) return;
    ctx.save();
    ctx.strokeStyle = "#8d6e63";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, FLOOR_Y);
    ctx.lineTo(CANVAS_WIDTH, FLOOR_Y);
    ctx.stroke();
    ctx.restore();
  }

  drawNet() {
    const ctx = this.ctx;
    if (!ctx) return;
    ctx.save();
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(NET_X, FLOOR_Y - NET_HEIGHT, NET_WIDTH, NET_HEIGHT);
    ctx.restore();
  }

  drawPlayers(leftPlayer, rightPlayer) {
    const ctx = this.ctx;
    if (!ctx) return;
    ctx.save();
    const hasLeft = this.playerImageLeft && this.playerImageLeft.complete;
    const hasRight = this.playerImageRight && this.playerImageRight.complete;
    if (hasLeft || hasRight) {
      const lpX = Math.round(leftPlayer.x);
      const lpY = Math.round(leftPlayer.y);
      const rpX = Math.round(rightPlayer.x);
      const rpY = Math.round(rightPlayer.y);
      if (hasLeft) {
        ctx.drawImage(
          this.playerImageLeft,
          lpX,
          lpY,
          leftPlayer.width,
          leftPlayer.height
        );
      }
      if (hasRight) {
        ctx.drawImage(
          this.playerImageRight,
          rpX,
          rpY,
          rightPlayer.width,
          rightPlayer.height
        );
      }
    } else {
      // fallback: 기존 노란색 타원
      ctx.fillStyle = "#ffeb3b";
      ctx.beginPath();
      ctx.ellipse(
        Math.round(leftPlayer.x + leftPlayer.width / 2),
        Math.round(leftPlayer.y + leftPlayer.height / 2),
        leftPlayer.width / 2,
        leftPlayer.height / 2,
        0,
        0,
        Math.PI * 2
      );
      ctx.fill();

      ctx.beginPath();
      ctx.ellipse(
        Math.round(rightPlayer.x + rightPlayer.width / 2),
        Math.round(rightPlayer.y + rightPlayer.height / 2),
        rightPlayer.width / 2,
        rightPlayer.height / 2,
        0,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
    ctx.restore();
  }

  drawBall(ball) {
    const ctx = this.ctx;
    if (!ctx) return;
    ctx.save();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(Math.round(ball.x), Math.round(ball.y), ball.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ff5722";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
  }

  drawUI() {
    const ctx = this.ctx;
    if (!ctx) return;
    const state = this.gameStateManager.getState();
    ctx.save();
    ctx.fillStyle = "#000000";
    ctx.font = "24px sans-serif";
    ctx.textAlign = "center";

    const scoreText = `${this.scoreManager.scoreLeft} : ${this.scoreManager.scoreRight}`;
    ctx.fillText(scoreText, CANVAS_WIDTH / 2, 40);

    ctx.font = "18px sans-serif";

    if (state === GAME_STATE.MENU) {
      ctx.fillText(
        "피카츄 배구 - Space 키로 시작",
        CANVAS_WIDTH / 2,
        80
      );
    } else if (state === GAME_STATE.PAUSED) {
      ctx.fillText("일시정지 - P 키로 재개", CANVAS_WIDTH / 2, 80);
    } else if (state === GAME_STATE.GAME_OVER) {
      const w = this.scoreManager.winner
        ? `${this.scoreManager.winner} 플레이어 승리!`
        : "게임 종료";
      ctx.fillText(w, CANVAS_WIDTH / 2, 80);
      ctx.fillText(
        "R 또는 Space 키로 다시 시작",
        CANVAS_WIDTH / 2,
        110
      );
    } else if (state === GAME_STATE.READY) {
      ctx.fillText("준비... 곧 서브가 시작됩니다!", CANVAS_WIDTH / 2, 80);
    }

    ctx.restore();
  }

  drawDebug(leftPlayer, rightPlayer, ball) {
    if (!DEBUG_MODE) return;
    const ctx = this.ctx;
    if (!ctx) return;
    ctx.save();
    ctx.strokeStyle = "red";
    ctx.strokeRect(leftPlayer.x, leftPlayer.y, leftPlayer.width, leftPlayer.height);
    ctx.strokeRect(
      rightPlayer.x,
      rightPlayer.y,
      rightPlayer.width,
      rightPlayer.height
    );
    ctx.strokeStyle = "blue";
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  render(leftPlayer, rightPlayer, ball) {
    this.clear();
    this.drawBackground();
    this.drawNet();
    this.drawBall(ball);
    this.drawPlayers(leftPlayer, rightPlayer);
    this.drawUI();
    this.drawDebug(leftPlayer, rightPlayer, ball);
  }
}

