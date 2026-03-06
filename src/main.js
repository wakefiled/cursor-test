import { CANVAS_HEIGHT, CANVAS_WIDTH } from "./constants.js";
import { Player } from "./entities/Player.js";
import { Ball } from "./entities/Ball.js";
import { Net } from "./entities/Net.js";
import { InputHandler } from "./systems/InputHandler.js";
import { GameStateManager } from "./systems/GameState.js";
import { ScoreManager } from "./systems/ScoreManager.js";
import { Renderer } from "./renderer/Renderer.js";
import { GameLoop } from "./systems/GameLoop.js";

function init() {
  const canvas = document.getElementById("gameCanvas");
  if (!canvas) return;
  canvas.width = CANVAS_WIDTH;
  canvas.height = CANVAS_HEIGHT;

  const playerImageLeft = new Image();
  const playerImageRight = new Image();
  let loaded = 0;

  function tryStart() {
    if (loaded < 2) return;
    const gameStateManager = new GameStateManager();
    const scoreManager = new ScoreManager(gameStateManager);

    const leftPlayer = new Player("left");
    const rightPlayer = new Player("right");
    leftPlayer.resetPosition();
    rightPlayer.resetPosition();

    const ball = new Ball();
    ball.resetForServe(scoreManager.serveSide, leftPlayer, rightPlayer);
    const net = new Net();

    const inputHandler = new InputHandler();
    inputHandler.attach();

    const renderer = new Renderer(
      canvas,
      gameStateManager,
      scoreManager,
      playerImageLeft,
      playerImageRight
    );

    const loop = new GameLoop({
      canvas,
      renderer,
      inputHandler,
      gameStateManager,
      scoreManager,
      leftPlayer,
      rightPlayer,
      ball,
      net,
    });

    loop.start();
  }

  playerImageLeft.onload = () => {
    loaded += 1;
    tryStart();
  };
  playerImageRight.onload = () => {
    loaded += 1;
    tryStart();
  };

  playerImageLeft.src = "resource/pikachu.png";
  playerImageRight.src = "resource/yadon.png";
}

window.addEventListener("load", init);

