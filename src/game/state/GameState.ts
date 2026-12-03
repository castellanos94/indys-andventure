import Phaser from "phaser";

export const GAME_EVENTS = new Phaser.Events.EventEmitter();

export const HEART_UNITS = 6;
export const MAX_HEARTS = 4;
export const DAMAGE_SLIME = 2; // 1/3 heart
export const DAMAGE_BAT = 2; // 1/3 heart
export const DAMAGE_TROLL = 3; // 1/2 heart

export type CatId = "ikki" | "jinora" | "meelo" | "pantalones";

export interface CompanionMeta {
  id: CatId;
  name: string;
  role: string;
  skillName: string;
  skillSummary: string;
  portraitKey: string;
  spriteKey: string;
  animKey: string;
}

export const COMPANION_CATALOG: Record<CatId, CompanionMeta> = {
  ikki: {
    id: "ikki",
    name: "Ikki",
    role: "Exploradora ágil",
    skillName: "Impulso Felino",
    skillSummary: "Recarga tu Dash y aumenta tu velocidad por unos segundos",
    portraitKey: "portrait_ikki",
    spriteKey: "cat_ikki",
    animKey: "cat-ikki-idle",
  },
  jinora: {
    id: "jinora",
    name: "Jinora",
    role: "Rastreadora de secretos",
    skillName: "Ojo de Cazadora",
    skillSummary: "Señala llaves, fragmentos o muros secretos cercanos",
    portraitKey: "portrait_jinora",
    spriteKey: "cat_jinora",
    animKey: "cat-jinora-idle",
  },
  meelo: {
    id: "meelo",
    name: "Meelo",
    role: "Centinela protector",
    skillName: "Maullido Guardián",
    skillSummary: "Empuja y aturde por un momento a enemigos cercanos",
    portraitKey: "portrait_meelo",
    spriteKey: "cat_meelo",
    animKey: "cat-meelo-idle",
  },
  pantalones: {
    id: "pantalones",
    name: "Pantalones",
    role: "Guardián místico",
    skillName: "Aura Serena",
    skillSummary: "Recupera un poco de energía vital (hasta 2 veces por zona)",
    portraitKey: "portrait_pantalones",
    spriteKey: "cat_pantalones",
    animKey: "cat-pantalones-idle",
  },
};

export interface GameProgress {
  hp: number;
  maxHp: number;
  level: number;
  levelTitle: string;
  hasKey: boolean;
  offeringPieces: number; // 0..3
  assembledOffering: boolean;
  objective: string;
  catsPetted: number;
  coins: number;
  treats: number;
  activeCompanion: CatId | null;
  unlockedCompanions: CatId[];
  muted: boolean;
}

const DEFAULT_STATE: GameProgress = {
  hp: MAX_HEARTS * HEART_UNITS,
  maxHp: MAX_HEARTS * HEART_UNITS,
  level: 1,
  levelTitle: "1. Cámara de Entrada",
  hasKey: false,
  offeringPieces: 0,
  assembledOffering: false,
  objective: "Explora el patio tranquilo y habla con Ikki [E]",
  catsPetted: 0,
  coins: 0,
  treats: 0,
  activeCompanion: null,
  unlockedCompanions: [],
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
  private state: GameProgress = { ...DEFAULT_STATE, unlockedCompanions: [] };

  get snapshot(): Readonly<GameProgress> {
    return this.state;
  }

  resetRun(): void {
    const muted = this.state.muted;
    this.state = {
      ...DEFAULT_STATE,
      unlockedCompanions: [],
      muted,
    };
    this.emit();
  }

  enterLevel(level: number, levelTitle: string, objective: string): void {
    // Keep persistent HP, offeringPieces, activeCompanion, coins, and catsPetted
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

  collectPiece(): void {
    this.state.offeringPieces = Math.min(3, this.state.offeringPieces + 1);
    this.emit();
  }

  addCoins(amount: number): void {
    this.state.coins += amount;
    this.emit();
  }

  addTreat(): boolean {
    this.state.treats += 1;
    let upgradedHeart = false;
    // Every 3 cat treats permanently grants +1 max heart and restores 1 heart
    if (this.state.treats % 3 === 0) {
      this.state.maxHp += HEART_UNITS;
      this.state.hp = Math.min(this.state.maxHp, this.state.hp + HEART_UNITS);
      upgradedHeart = true;
    }
    this.emit();
    return upgradedHeart;
  }

  unlockCompanion(cat: CatId): void {
    if (!this.state.unlockedCompanions.includes(cat)) {
      this.state.unlockedCompanions = [...this.state.unlockedCompanions, cat];
      if (!this.state.activeCompanion) {
        this.state.activeCompanion = cat;
      }
      this.emit();
    }
  }

  setActiveCompanion(cat: CatId): void {
    if (this.state.unlockedCompanions.includes(cat)) {
      this.state.activeCompanion = cat;
      this.emit();
    }
  }

  damage(units: number): number {
    this.state.hp = Math.max(0, this.state.hp - units);
    this.emit();
    return this.state.hp;
  }

  healUnits(units: number): boolean {
    if (this.state.hp >= this.state.maxHp) return false;
    this.state.hp = Math.min(this.state.maxHp, this.state.hp + units);
    this.emit();
    return true;
  }

  healHearts(hearts: number): boolean {
    return this.healUnits(Math.round(hearts * HEART_UNITS));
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
