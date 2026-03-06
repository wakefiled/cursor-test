import { WIN_SCORE } from "../constants.js";
import { GAME_STATE } from "../constants.js";

export class ScoreManager {
  constructor(gameState) {
    this.scoreLeft = 0;
    this.scoreRight = 0;
    this.serveSide = "left";
    this.winner = null;
    this.gameState = gameState;
  }

  reset() {
    this.scoreLeft = 0;
    this.scoreRight = 0;
    this.serveSide = "left";
    this.winner = null;
  }

  onGroundHit(ballX, netX, netWidth) {
    if (ballX < netX) {
      this.scoreRight += 1;
      this.serveSide = "left";
    } else if (ballX > netX + netWidth) {
      this.scoreLeft += 1;
      this.serveSide = "right";
    } else {
      this.serveSide = this.serveSide === "left" ? "right" : "left";
    }

    if (this.scoreLeft >= WIN_SCORE || this.scoreRight >= WIN_SCORE) {
      this.gameState.setState(GAME_STATE.GAME_OVER);
      this.winner = this.scoreLeft > this.scoreRight ? "Left" : "Right";
    } else {
      this.gameState.setState(GAME_STATE.READY);
    }
  }
}

