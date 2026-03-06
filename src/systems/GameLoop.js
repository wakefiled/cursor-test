import { GAME_STATE, ROUND_DELAY } from "../constants.js";
import {
  applyGravity,
  integratePosition,
  applyAirFriction,
  resolvePlayerFloorCollision,
  resolveBallNetCollision,
  resolveBallPlayerCollision,
  resolveBallWallCollision,
  resolveBallCeilingCollision,
} from "../core/physics/Physics.js";
import { NET_WIDTH, NET_X, JUMP_VELOCITY } from "../constants.js";

export class GameLoop {
  constructor({
    canvas,
    renderer,
    inputHandler,
    gameStateManager,
    scoreManager,
    leftPlayer,
    rightPlayer,
    ball,
    net,
  }) {
    this.canvas = canvas;
    this.renderer = renderer;
    this.inputHandler = inputHandler;
    this.gameStateManager = gameStateManager;
    this.scoreManager = scoreManager;
    this.leftPlayer = leftPlayer;
    this.rightPlayer = rightPlayer;
    this.ball = ball;
    this.net = net;
    this.lastTime = 0;
    this.roundStartTime = 0;
    this.roundActive = false;
    this._loop = this._loop.bind(this);
  }

  start() {
    this.lastTime = performance.now();
    requestAnimationFrame(this._loop);
  }

  resetRound(now) {
    this.roundStartTime = now;
    this.roundActive = false;
  }

  _loop(timestamp) {
    requestAnimationFrame(this._loop);
    const dt = (timestamp - this.lastTime) / 1000;
    this.lastTime = timestamp;

    const state = this.gameStateManager.getState();
    const input = this.inputHandler.snapshot();

    if (state === GAME_STATE.MENU) {
      if (input.START) {
        this.scoreManager.reset();
        this.gameStateManager.setState(GAME_STATE.READY);
        this.resetRound(timestamp);
        this.leftPlayer.resetPosition();
        this.rightPlayer.resetPosition();
        this.ball.resetForServe(
          this.scoreManager.serveSide,
          this.leftPlayer,
          this.rightPlayer
        );
      }
    } else if (state === GAME_STATE.READY) {
      if (timestamp - this.roundStartTime >= ROUND_DELAY) {
        this.roundActive = true;
        this.gameStateManager.setState(GAME_STATE.PLAYING);
      }
    } else if (state === GAME_STATE.GAME_OVER) {
      if (input.RESTART || input.START) {
        this.scoreManager.reset();
        this.gameStateManager.setState(GAME_STATE.READY);
        this.resetRound(timestamp);
      }
    }

    if (input.PAUSE && state === GAME_STATE.PLAYING) {
      this.gameStateManager.setState(GAME_STATE.PAUSED);
    } else if (input.PAUSE && state === GAME_STATE.PAUSED) {
      this.gameStateManager.setState(GAME_STATE.PLAYING);
    }

    if (this.gameStateManager.getState() === GAME_STATE.PLAYING && this.roundActive) {
      this.update(dt, input);
    }

    this.renderer.render(this.leftPlayer, this.rightPlayer, this.ball);
  }

  update(dt, input) {
    this.leftPlayer.applyHorizontalInput(input, dt);
    this.rightPlayer.applyHorizontalInput(input, dt);

    this.leftPlayer.tryJump(input, JUMP_VELOCITY);
    this.rightPlayer.tryJump(input, JUMP_VELOCITY);

    applyGravity(this.leftPlayer, dt);
    applyGravity(this.rightPlayer, dt);
    applyGravity(this.ball, dt);

    integratePosition(this.leftPlayer, dt);
    integratePosition(this.rightPlayer, dt);
    integratePosition(this.ball, dt);
    applyAirFriction(this.ball, dt);

    resolveBallWallCollision(this.ball);
    resolveBallCeilingCollision(this.ball);
    resolveBallNetCollision(this.ball);
    resolveBallPlayerCollision(this.ball, this.leftPlayer);
    resolveBallPlayerCollision(this.ball, this.rightPlayer);

    resolvePlayerFloorCollision(this.leftPlayer);
    this.leftPlayer.updateState();
    resolvePlayerFloorCollision(this.rightPlayer);
    this.rightPlayer.updateState();

    if (this.ball.isBelowFloor()) {
      this.scoreManager.onGroundHit(this.ball.x, NET_X, NET_WIDTH);
      this.roundActive = false;
      if (this.gameStateManager.getState() === GAME_STATE.READY) {
        this.leftPlayer.resetPosition();
        this.rightPlayer.resetPosition();
        this.ball.resetForServe(
          this.scoreManager.serveSide,
          this.leftPlayer,
          this.rightPlayer
        );
        this.resetRound(performance.now());
      }
    }
  }
}

