import Phaser from "phaser";

export const GAME_EVENTS = new Phaser.Events.EventEmitter();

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
  hp: 6,
  maxHp: 6,
  level: 1,
  levelTitle: "1. La Cámara del Tesoro",
  hasKey: false,
  hasRelic: false,
  objective: "Habla con el Gato Guía (E) y busca la llave",
  catsPetted: 0,
  muted: false,
};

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

  damage(amount: number): number {
    this.state.hp = Math.max(0, this.state.hp - amount);
    this.emit();
    return this.state.hp;
  }

  heal(amount: number): boolean {
    if (this.state.hp >= this.state.maxHp) return false;
    this.state.hp = Math.min(this.state.maxHp, this.state.hp + amount);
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
