/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface ControlKeys {
  left: string;
  right: string;
  jump: string;
  action: string;
}

export interface GameSettings {
  soundEnabled: boolean;
  musicEnabled: boolean;
  volume: number; // 0 to 1
  controls: ControlKeys;
  preset: "WASD" | "ARROWS" | "CUSTOM";
}

export type GameState = "MENU" | "OPTIONS" | "PLAYING" | "HOW_TO_PLAY" | "SCORES" | "GAME_OVER" | "VICTORY";

export interface Character {
  id: string;
  name: string;
  color: string;
  accentColor: string;
  description: string;
  ability: string;
  maskType: string;
  speed: number;
  jumpForce: number;
}

export interface HighScore {
  name: string;
  score: number;
  level: number;
  mask: string;
  date: string;
}

export interface Obstacle {
  x: number;
  y: number;
  width: number;
  height: number;
  type: "spike" | "ghost" | "mud" | "floating_ghost";
  speedX?: number;
  speedY?: number;
  rangeY?: number;
  initialY?: number;
  frame?: number;
}

export interface Collectible {
  x: number;
  y: number;
  width: number;
  height: number;
  type: "rice" | "bell" | "mask" | "heart";
  collected: boolean;
  value: number;
  bounceOffset: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  alpha: number;
  size: number;
  life: number;
  maxLife: number;
}
