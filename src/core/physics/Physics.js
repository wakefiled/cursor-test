import {
  CANVAS_WIDTH,
  FLOOR_Y,
  NET_HEIGHT,
  NET_WIDTH,
  NET_X,
  BALL_RESTITUTION_WALL,
  GRAVITY,
  PLAYER_MAX_FALL_SPEED,
  AIR_FRICTION,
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

export function applyAirFriction(body, dt) {
  const drag = 1 - AIR_FRICTION * dt;
  body.vx *= drag;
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

export function resolveBallCeilingCollision(ball) {
  if (ball.y - ball.radius < 0) {
    ball.y = ball.radius;
    ball.vy = Math.abs(ball.vy) * BALL_RESTITUTION_WALL;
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

export function resolveBallPlayerCollision(ball, player) {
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
    // 충돌 지점 기준 법선 벡터 계산 (플레이어 중심 → 공)
    const centerX = px + pw / 2;
    const centerY = py + ph / 2;
    let nx = ball.x - centerX;
    let ny = ball.y - centerY;
    const len = Math.hypot(nx, ny) || 1;
    nx /= len;
    ny /= len;

    // 공을 플레이어 밖으로 살짝 밀어냄
    const overlap = ball.radius - Math.sqrt(distSq || 0);
    if (overlap > 0) {
      ball.x += nx * overlap;
      ball.y += ny * overlap;
    }

    // 속도를 법선에 대해 반사 (v' = v - 2(v·n)n)
    const restitution = 1.05; // 플레이어와의 충돌은 약간 에너지를 추가해 더 튀게 함
    const dot = ball.vx * nx + ball.vy * ny;
    ball.vx = (ball.vx - 2 * dot * nx) * restitution;
    ball.vy = (ball.vy - 2 * dot * ny) * restitution;

    // 플레이어 이동 방향이 강할수록 공이 더 멀리/높이 튀도록 추가 가속을 부여
    const moveInfluence = 0.6;
    ball.vx += player.vx * moveInfluence;

    // 너무 아래로 떨어지는 경우 위쪽으로 보정하고, 점프감 강화를 위해 세기 약간 증가
    if (ball.vy > 0) {
      ball.vy *= -0.9;
    } else {
      ball.vy *= 1.1;
    }
  }
}

