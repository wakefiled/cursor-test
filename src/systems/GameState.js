import { GAME_STATE } from "../constants.js";

export class GameStateManager {
  constructor() {
    this.state = GAME_STATE.MENU;
  }

  getState() {
    return this.state;
  }

  setState(next) {
    this.state = next;
  }
}

