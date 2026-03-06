export const CANVAS_WIDTH = 960;
export const CANVAS_HEIGHT = 540;

export const FLOOR_Y = CANVAS_HEIGHT - 80;

export const NET_WIDTH = 16;
export const NET_HEIGHT = 200;
export const NET_X = CANVAS_WIDTH / 2 - NET_WIDTH / 2;

export const PLAYER_WIDTH = 60;
export const PLAYER_HEIGHT = 60;
export const PLAYER_MOVE_ACCEL = 450;
export const PLAYER_AIR_ACCEL = 300;
export const PLAYER_MAX_SPEED_X = 450;
export const PLAYER_MAX_FALL_SPEED = 1400;
export const JUMP_VELOCITY = 900;

export const BALL_RADIUS = 20;
export const BALL_BASE_SPEED_X = 150;
export const BALL_RESTITUTION_FLOOR = 0.9;
export const BALL_RESTITUTION_WALL = 0.9;
export const BALL_RESTITUTION_NET = 0.8;

export const GRAVITY = 2000;
export const AIR_FRICTION = 0.02;
export const GROUND_FRICTION = 0.1;

export const WIN_SCORE = 7;
export const ROUND_DELAY = 1000;

export const DEBUG_MODE = false;

export const GAME_STATE = {
  MENU: "menu",
  READY: "ready",
  PLAYING: "playing",
  SCORED: "scored",
  GAME_OVER: "gameOver",
  PAUSED: "paused",
};

