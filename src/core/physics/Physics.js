import {
  CANVAS_WIDTH,
  FLOOR_Y,
  NET_HEIGHT,
  NET_WIDTH,
  NET_X,
  BALL_RADIUS,
  BALL_RESTITUTION_WALL,
  GRAVITY,
  PLAYER_HEIGHT,
  PLAYER_MAX_FALL_SPEED,
} from "../../constants.js";

export function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}

export function applyGravity(body, dt, maxFallSpeed = PLAYER_MAX_FALL_SPEED) {
  body.vy += GRAVITY * dt;
  if (body.vy > maxFallSpeed) body.vy = maxFallSpeed;
}

export function integratePosition(body, dt) {
  body.x += body.vx * dt;
  body.y += body.vy * dt;
}

export function resolvePlayerFloorCollision(player) {
  if (player.y + player.height >= FLOOR_Y) {
    player.y = FLOOR_Y - player.height;
    player.vy = 0;
    player.isJumping = false;
  }
}

export function resolveBallWallCollision(ball) {
  if (ball.x - ball.radius < 0) {
    ball.x = ball.radius;
    ball.vx = -ball.vx * BALL_RESTITUTION_WALL;
  } else if (ball.x + ball.radius > CANVAS_WIDTH) {
    ball.x = CANVAS_WIDTH - ball.radius;
    ball.vx = -ball.vx * BALL_RESTITUTION_WALL;
  }
}

export function resolveBallNetCollision(ball) {
  const netLeft = NET_X;
  const netRight = NET_X + NET_WIDTH;
  const netTop = FLOOR_Y - NET_HEIGHT;
  const netBottom = FLOOR_Y;

  const closestX = clamp(ball.x, netLeft, netRight);
  const closestY = clamp(ball.y, netTop, netBottom);
  const dx = ball.x - closestX;
  const dy = ball.y - closestY;
  const distSq = dx * dx + dy * dy;

  if (distSq < ball.radius * ball.radius) {
    if (Math.abs(dx) > Math.abs(dy)) {
      ball.vx *= -1;
      if (dx > 0) ball.x = netRight + ball.radius;
      else ball.x = netLeft - ball.radius;
    } else {
      ball.vy *= -1;
      if (dy > 0) ball.y = netBottom + ball.radius;
      else ball.y = netTop - ball.radius;
    }
  }
}

export function resolveBallPlayerCollision(ball, player, sideDir, baseSpeedX) {
  const px = player.x;
  const py = player.y;
  const pw = player.width;
  const ph = player.height;

  const closestX = clamp(ball.x, px, px + pw);
  const closestY = clamp(ball.y, py, py + ph);
  const dx = ball.x - closestX;
  const dy = ball.y - closestY;
  const distSq = dx * dx + dy * dy;

  if (distSq < ball.radius * ball.radius) {
    ball.y = py - ball.radius - 1;
    ball.vy = -Math.abs(ball.vy) || -PLAYER_HEIGHT * 15;
    ball.vx = baseSpeedX * sideDir;
  }
}

