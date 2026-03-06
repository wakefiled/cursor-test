// Pikachu Volleyball - pure JS implementation skeleton

// ===== 1. Constants =====
const CANVAS_WIDTH = 960;
const CANVAS_HEIGHT = 540;

const FLOOR_Y = CANVAS_HEIGHT - 80;

const NET_WIDTH = 16;
const NET_HEIGHT = 200;
const NET_X = CANVAS_WIDTH / 2 - NET_WIDTH / 2;

const PLAYER_WIDTH = 60;
const PLAYER_HEIGHT = 60;
const PLAYER_SPEED = 450; // px/s
const JUMP_VELOCITY = 900; // px/s

const BALL_RADIUS = 20;
const BALL_SPEED_X = 400;

const GRAVITY = 2000; // px/s^2
const WIN_SCORE = 7;

const ROUND_DELAY = 1000; // ms

const GAME_STATE = {
  MENU: "menu",
  PLAYING: "playing",
  PAUSED: "paused",
  GAME_OVER: "gameOver",
};

// ===== 2. Global state =====
/** @type {HTMLCanvasElement | null} */
let canvas = null;
/** @type {CanvasRenderingContext2D | null} */
let ctx = null;

let currentState = GAME_STATE.MENU;
let winner = null;
let serveSide = "left"; // "left" | "right"

let lastTime = 0;
let roundStartTime = 0;
let roundActive = false;

const score = { left: 0, right: 0 };

const playerLeft = {
  x: 0,
  y: 0,
  vx: 0,
  vy: 0,
  width: PLAYER_WIDTH,
  height: PLAYER_HEIGHT,
  isJumping: false,
};

const playerRight = {
  x: 0,
  y: 0,
  vx: 0,
  vy: 0,
  width: PLAYER_WIDTH,
  height: PLAYER_HEIGHT,
  isJumping: false,
};

const ball = {
  x: 0,
  y: 0,
  vx: 0,
  vy: 0,
  radius: BALL_RADIUS,
};

const keys = {
  leftLeft: false, // A
  leftRight: false, // D
  leftJump: false, // W
  rightLeft: false, // ArrowLeft
  rightRight: false, // ArrowRight
  rightJump: false, // ArrowUp
};

// ===== 3. Input handling =====
function onKeyDown(e) {
  switch (e.code) {
    case "KeyA":
      keys.leftLeft = true;
      break;
    case "KeyD":
      keys.leftRight = true;
      break;
    case "KeyW":
      keys.leftJump = true;
      break;
    case "ArrowLeft":
      keys.rightLeft = true;
      break;
    case "ArrowRight":
      keys.rightRight = true;
      break;
    case "ArrowUp":
      keys.rightJump = true;
      break;
    case "Space":
      if (currentState === GAME_STATE.MENU || currentState === GAME_STATE.GAME_OVER) {
        startGame();
      }
      break;
    case "KeyP":
      if (currentState === GAME_STATE.PLAYING) {
        currentState = GAME_STATE.PAUSED;
      } else if (currentState === GAME_STATE.PAUSED) {
        currentState = GAME_STATE.PLAYING;
      }
      break;
    case "KeyR":
      if (currentState === GAME_STATE.GAME_OVER) {
        startGame();
      }
      break;
  }
}

function onKeyUp(e) {
  switch (e.code) {
    case "KeyA":
      keys.leftLeft = false;
      break;
    case "KeyD":
      keys.leftRight = false;
      break;
    case "KeyW":
      keys.leftJump = false;
      break;
    case "ArrowLeft":
      keys.rightLeft = false;
      break;
    case "ArrowRight":
      keys.rightRight = false;
      break;
    case "ArrowUp":
      keys.rightJump = false;
      break;
  }
}

// ===== 4. Game setup =====
function initGame() {
  canvas = document.getElementById("gameCanvas");
  if (!canvas) return;
  ctx = canvas.getContext("2d");
  if (!ctx) return;

  resetScores();
  resetPlayers();
  resetBall();

  currentState = GAME_STATE.MENU;
  lastTime = performance.now();

  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);

  requestAnimationFrame(gameLoop);
}

function resetScores() {
  score.left = 0;
  score.right = 0;
  winner = null;
  serveSide = "left";
}

function resetPlayers() {
  playerLeft.x = CANVAS_WIDTH * 0.25 - PLAYER_WIDTH / 2;
  playerLeft.y = FLOOR_Y - PLAYER_HEIGHT;
  playerLeft.vx = 0;
  playerLeft.vy = 0;
  playerLeft.isJumping = false;

  playerRight.x = CANVAS_WIDTH * 0.75 - PLAYER_WIDTH / 2;
  playerRight.y = FLOOR_Y - PLAYER_HEIGHT;
  playerRight.vx = 0;
  playerRight.vy = 0;
  playerRight.isJumping = false;
}

function resetBall() {
  ball.y = FLOOR_Y - BALL_RADIUS - 5;
  ball.vy = 0;
  if (serveSide === "left") {
    ball.x = playerLeft.x + PLAYER_WIDTH + BALL_RADIUS;
    ball.vx = BALL_SPEED_X;
  } else {
    ball.x = playerRight.x - BALL_RADIUS;
    ball.vx = -BALL_SPEED_X;
  }
  roundActive = false;
  roundStartTime = performance.now();
}

function startGame() {
  resetScores();
  resetPlayers();
  resetBall();
  currentState = GAME_STATE.PLAYING;
}

// ===== 5. Game loop =====
function gameLoop(timestamp) {
  requestAnimationFrame(gameLoop);

  if (!ctx) return;

  const dt = (timestamp - lastTime) / 1000;
  lastTime = timestamp;

  if (currentState === GAME_STATE.PLAYING) {
    if (!roundActive && timestamp - roundStartTime >= ROUND_DELAY) {
      roundActive = true;
    }
    if (roundActive) {
      update(dt);
    }
  }

  render();
}

function update(dt) {
  handleInput(dt);
  updatePhysics(dt);
  handleCollisions();
  checkScoreAndRound();
}

// ===== 6. Update helpers =====
function handleInput(dt) {
  // Left player horizontal
  playerLeft.vx = 0;
  if (keys.leftLeft) playerLeft.vx -= PLAYER_SPEED;
  if (keys.leftRight) playerLeft.vx += PLAYER_SPEED;

  // Right player horizontal
  playerRight.vx = 0;
  if (keys.rightLeft) playerRight.vx -= PLAYER_SPEED;
  if (keys.rightRight) playerRight.vx += PLAYER_SPEED;

  // Jump (only when on floor)
  if (keys.leftJump && !playerLeft.isJumping && isOnFloor(playerLeft)) {
    playerLeft.vy = -JUMP_VELOCITY;
    playerLeft.isJumping = true;
  }
  if (keys.rightJump && !playerRight.isJumping && isOnFloor(playerRight)) {
    playerRight.vy = -JUMP_VELOCITY;
    playerRight.isJumping = true;
  }

  // Apply horizontal movement
  playerLeft.x += playerLeft.vx * dt;
  playerRight.x += playerRight.vx * dt;

  // Clamp players to their side of court
  // Left player: [0, NET_X - PLAYER_WIDTH]
  playerLeft.x = Math.max(0, Math.min(playerLeft.x, NET_X - PLAYER_WIDTH));
  // Right player: [NET_X + NET_WIDTH, CANVAS_WIDTH - PLAYER_WIDTH]
  const rightMinX = NET_X + NET_WIDTH;
  playerRight.x = Math.max(rightMinX, Math.min(playerRight.x, CANVAS_WIDTH - PLAYER_WIDTH));
}

function isOnFloor(player) {
  return player.y + player.height >= FLOOR_Y - 0.5;
}

function updatePhysics(dt) {
  // Apply gravity
  playerLeft.vy += GRAVITY * dt;
  playerRight.vy += GRAVITY * dt;
  ball.vy += GRAVITY * dt;

  // Integrate positions
  playerLeft.y += playerLeft.vy * dt;
  playerRight.y += playerRight.vy * dt;
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;

  // Floor collision for players
  if (playerLeft.y + PLAYER_HEIGHT >= FLOOR_Y) {
    playerLeft.y = FLOOR_Y - PLAYER_HEIGHT;
    playerLeft.vy = 0;
    playerLeft.isJumping = false;
  }
  if (playerRight.y + PLAYER_HEIGHT >= FLOOR_Y) {
    playerRight.y = FLOOR_Y - PLAYER_HEIGHT;
    playerRight.vy = 0;
    playerRight.isJumping = false;
  }

  // Wall collision for ball
  if (ball.x - BALL_RADIUS < 0) {
    ball.x = BALL_RADIUS;
    ball.vx *= -1;
  } else if (ball.x + BALL_RADIUS > CANVAS_WIDTH) {
    ball.x = CANVAS_WIDTH - BALL_RADIUS;
    ball.vx *= -1;
  }
}

function handleCollisions() {
  // Ball with floor -> scoring, handled in checkScoreAndRound()

  // Ball with net (simple AABB-circle approximation)
  const netLeft = NET_X;
  const netRight = NET_X + NET_WIDTH;
  const netTop = FLOOR_Y - NET_HEIGHT;
  const netBottom = FLOOR_Y;

  const closestX = clamp(ball.x, netLeft, netRight);
  const closestY = clamp(ball.y, netTop, netBottom);
  const dx = ball.x - closestX;
  const dy = ball.y - closestY;
  const distSq = dx * dx + dy * dy;

  if (distSq < BALL_RADIUS * BALL_RADIUS) {
    // Simple horizontal bounce
    if (Math.abs(dx) > Math.abs(dy)) {
      ball.vx *= -1;
      if (dx > 0) ball.x = netRight + BALL_RADIUS;
      else ball.x = netLeft - BALL_RADIUS;
    } else {
      ball.vy *= -1;
      if (dy > 0) ball.y = netBottom + BALL_RADIUS;
      else ball.y = netTop - BALL_RADIUS;
    }
  }

  // Ball with players
  resolveBallPlayerCollision(ball, playerLeft, -1);
  resolveBallPlayerCollision(ball, playerRight, 1);
}

function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}

function resolveBallPlayerCollision(ballObj, player, sideDir) {
  const px = player.x;
  const py = player.y;
  const pw = player.width;
  const ph = player.height;

  const closestX = clamp(ballObj.x, px, px + pw);
  const closestY = clamp(ballObj.y, py, py + ph);
  const dx = ballObj.x - closestX;
  const dy = ballObj.y - closestY;
  const distSq = dx * dx + dy * dy;

  if (distSq < ballObj.radius * ballObj.radius) {
    // Push ball out vertically and give it an upward bounce
    ballObj.y = py - ballObj.radius - 1;
    ballObj.vy = -Math.abs(ballObj.vy) || -JUMP_VELOCITY * 0.8;
    // Horizontal direction based on which side this player is on
    ballObj.vx = BALL_SPEED_X * sideDir;
  }
}

function checkScoreAndRound() {
  // Left court floor region: x < NET_X
  // Right court floor region: x > NET_X + NET_WIDTH
  if (ball.y - BALL_RADIUS > FLOOR_Y) {
    // Ball is below floor: determine which side it landed on using last x
    if (ball.x < NET_X) {
      // Left side floor -> right scores
      score.right += 1;
      serveSide = "left";
    } else if (ball.x > NET_X + NET_WIDTH) {
      // Right side floor -> left scores
      score.left += 1;
      serveSide = "right";
    } else {
      // On net region: ignore abnormal case, just flip serve
      serveSide = serveSide === "left" ? "right" : "left";
    }

    // Check win condition
    if (score.left >= WIN_SCORE || score.right >= WIN_SCORE) {
      currentState = GAME_STATE.GAME_OVER;
      winner = score.left > score.right ? "Left" : "Right";
    } else {
      resetPlayers();
      resetBall();
    }
  }
}

// ===== 7. Rendering =====
function render() {
  if (!ctx || !canvas) return;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  renderBackground();
  renderNet();
  renderBall();
  renderPlayers();
  renderUI();
}

function renderBackground() {
  if (!ctx) return;
  // Sky + ground already drawn by CSS background, but draw floor line
  ctx.save();
  ctx.strokeStyle = "#8d6e63";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, FLOOR_Y);
  ctx.lineTo(CANVAS_WIDTH, FLOOR_Y);
  ctx.stroke();
  ctx.restore();
}

function renderNet() {
  if (!ctx) return;
  ctx.save();
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(NET_X, FLOOR_Y - NET_HEIGHT, NET_WIDTH, NET_HEIGHT);
  ctx.restore();
}

function renderPlayers() {
  if (!ctx) return;

  // Left Pikachu (yellow circle with ears-ish)
  ctx.save();
  ctx.fillStyle = "#ffeb3b";
  ctx.beginPath();
  ctx.ellipse(
    playerLeft.x + PLAYER_WIDTH / 2,
    playerLeft.y + PLAYER_HEIGHT / 2,
    PLAYER_WIDTH / 2,
    PLAYER_HEIGHT / 2,
    0,
    0,
    Math.PI * 2
  );
  ctx.fill();

  // Right Pikachu
  ctx.fillStyle = "#ffeb3b";
  ctx.beginPath();
  ctx.ellipse(
    playerRight.x + PLAYER_WIDTH / 2,
    playerRight.y + PLAYER_HEIGHT / 2,
    PLAYER_WIDTH / 2,
    PLAYER_HEIGHT / 2,
    0,
    0,
    Math.PI * 2
  );
  ctx.fill();
  ctx.restore();
}

function renderBall() {
  if (!ctx) return;
  ctx.save();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, BALL_RADIUS, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#ff5722";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();
}

function renderUI() {
  if (!ctx) return;

  ctx.save();
  ctx.fillStyle = "#000000";
  ctx.font = "24px sans-serif";
  ctx.textAlign = "center";

  const scoreText = `${score.left} : ${score.right}`;
  ctx.fillText(scoreText, CANVAS_WIDTH / 2, 40);

  ctx.font = "18px sans-serif";

  if (currentState === GAME_STATE.MENU) {
    ctx.fillText("피카츄 배구 - Space 키로 시작", CANVAS_WIDTH / 2, 80);
  } else if (currentState === GAME_STATE.PAUSED) {
    ctx.fillText("일시정지 - P 키로 재개", CANVAS_WIDTH / 2, 80);
  } else if (currentState === GAME_STATE.GAME_OVER) {
    const w = winner ? `${winner} 플레이어 승리!` : "게임 종료";
    ctx.fillText(w, CANVAS_WIDTH / 2, 80);
    ctx.fillText("R 또는 Space 키로 다시 시작", CANVAS_WIDTH / 2, 110);
  } else if (!roundActive && currentState === GAME_STATE.PLAYING) {
    ctx.fillText("준비... 곧 서브가 시작됩니다!", CANVAS_WIDTH / 2, 80);
  }

  ctx.restore();
}

// ===== 8. Bootstrapping =====
window.addEventListener("load", initGame);

