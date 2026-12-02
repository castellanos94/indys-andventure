import Phaser from "phaser";

export const GAME_EVENTS = new Phaser.Events.EventEmitter();

export const HEART_UNITS = 6;
export const MAX_HEARTS = 4;
export const DAMAGE_SLIME = 2; // 1/3 heart
export const DAMAGE_TROLL = 3; // 1/2 heart

export interface GameProgress {
  hp: number;
  maxHp: number;
  level: number;
  levelTitle: string;
  hasKey: boolean;
  hasRelic: boolean;
  objective: string;
  catsPetted: number;
  muted: boolean;
}

const DEFAULT_STATE: GameProgress = {
  hp: MAX_HEARTS * HEART_UNITS,
  maxHp: MAX_HEARTS * HEART_UNITS,
  level: 1,
  levelTitle: "1. La Cámara del Tesoro",
  hasKey: false,
  hasRelic: false,
  objective: "Habla con Ikki [E] y busca la llave dorada",
  catsPetted: 0,
  muted: false,
};

export function formatHearts(units: number): string {
  const whole = Math.floor(units / HEART_UNITS);
  const rem = units % HEART_UNITS;
  if (rem === 0) return `${whole}`;
  const fractions: Record<number, string> = {
    1: "1/6",
    2: "1/3",
    3: "1/2",
    4: "2/3",
    5: "5/6",
  };
  const frac = fractions[rem] ?? `${rem}/6`;
  return whole > 0 ? `${whole} ${frac}` : frac;
}

class GameStateStore {
  private state: GameProgress = { ...DEFAULT_STATE };

  get snapshot(): Readonly<GameProgress> {
    return this.state;
  }

  resetRun(): void {
    const muted = this.state.muted;
    this.state = { ...DEFAULT_STATE, muted };
    this.emit();
  }

  enterLevel(level: number, levelTitle: string, objective: string): void {
    // Keep persistent HP and catsPetted when advancing between levels
    this.state.level = level;
    this.state.levelTitle = levelTitle;
    this.state.objective = objective;
    this.state.hasKey = false;
    this.emit();
  }

  setObjective(objective: string): void {
    this.state.objective = objective;
    this.emit();
  }

  collectKey(): void {
    this.state.hasKey = true;
    this.emit();
  }

  collectRelic(): void {
    this.state.hasRelic = true;
    this.emit();
  }

  damage(units: number): number {
    this.state.hp = Math.max(0, this.state.hp - units);
    this.emit();
    return this.state.hp;
  }

  healHearts(hearts: number): boolean {
    if (this.state.hp >= this.state.maxHp) return false;
    this.state.hp = Math.min(this.state.maxHp, this.state.hp + Math.round(hearts * HEART_UNITS));
    this.emit();
    return true;
  }

  incrementCatsPetted(): void {
    this.state.catsPetted += 1;
    this.emit();
  }

  toggleMute(): boolean {
    this.state.muted = !this.state.muted;
    this.emit();
    return this.state.muted;
  }

  private emit(): void {
    GAME_EVENTS.emit("stateChanged", this.snapshot);
  }
}

export const gameState = new GameStateStore();
