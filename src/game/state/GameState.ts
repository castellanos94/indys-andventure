import Phaser from "phaser";

export const GAME_EVENTS = new Phaser.Events.EventEmitter();

export const HEART_UNITS = 6;
export const MAX_HEARTS = 4;
export const DAMAGE_SLIME = 2; // 1/3 heart
export const DAMAGE_BAT = 2; // 1/3 heart
export const DAMAGE_THORN = 2; // 1/3 heart
export const DAMAGE_SPIKE = 2; // 1/3 heart
export const DAMAGE_TROLL = 3; // 1/2 heart
export const DAMAGE_ARMOR = 3; // 1/2 heart
export const DAMAGE_SKULL = 3; // 1/2 heart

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

export interface SaveData {
  highestLevel: number;
  bestCoins: number;
  bestTreats: number;
  bestTimeMs: number | null;
  completedCampaign: boolean;
  preferredCompanion: CatId | null;
}

const SAVE_STORAGE_KEY = "chei_adventure_save_v1";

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
  runElapsedMs: number;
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
  runElapsedMs: 0,
  activeCompanion: null,
  unlockedCompanions: [],
  muted: false,
};

export function formatDuration(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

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
  private saveData: SaveData = {
    highestLevel: 1,
    bestCoins: 0,
    bestTreats: 0,
    bestTimeMs: null,
    completedCampaign: false,
    preferredCompanion: null,
  };

  constructor() {
    this.loadSave();
  }

  get snapshot(): Readonly<GameProgress> {
    return this.state;
  }

  get save(): Readonly<SaveData> {
    return this.saveData;
  }

  private loadSave(): void {
    try {
      if (typeof window === "undefined" || !window.localStorage) return;
      const raw = window.localStorage.getItem(SAVE_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<SaveData>;
      if (typeof parsed.highestLevel === "number" && parsed.highestLevel >= 1) {
        this.saveData.highestLevel = Math.min(10, Math.floor(parsed.highestLevel));
      }
      if (typeof parsed.bestCoins === "number") this.saveData.bestCoins = parsed.bestCoins;
      if (typeof parsed.bestTreats === "number") this.saveData.bestTreats = parsed.bestTreats;
      if (typeof parsed.bestTimeMs === "number") this.saveData.bestTimeMs = parsed.bestTimeMs;
      if (typeof parsed.completedCampaign === "boolean") {
        this.saveData.completedCampaign = parsed.completedCampaign;
      }
      if (parsed.preferredCompanion && parsed.preferredCompanion in COMPANION_CATALOG) {
        this.saveData.preferredCompanion = parsed.preferredCompanion;
      }
    } catch {
      // Ignore storage access errors
    }
  }

  private persistSave(): void {
    try {
      if (typeof window === "undefined" || !window.localStorage) return;
      window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(this.saveData));
    } catch {
      // Ignore storage write errors
    }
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

  prepareContinueRun(targetLevel: number): void {
    const muted = this.state.muted;
    const pieces = targetLevel >= 6 ? 3 : targetLevel >= 4 ? 2 : targetLevel >= 3 ? 1 : 0;
    const assembled = targetLevel >= 7;
    const unlocked: CatId[] =
      targetLevel >= 2 ? ["ikki", "jinora", "meelo", "pantalones"] : [];
    const preferred =
      this.saveData.preferredCompanion && unlocked.includes(this.saveData.preferredCompanion)
        ? this.saveData.preferredCompanion
        : unlocked[0] ?? null;

    this.state = {
      ...DEFAULT_STATE,
      level: targetLevel,
      offeringPieces: pieces,
      assembledOffering: assembled,
      unlockedCompanions: unlocked,
      activeCompanion: preferred,
      muted,
    };
    this.emit();
  }

  enterLevel(level: number, levelTitle: string, objective: string): void {
    this.state.level = level;
    this.state.levelTitle = levelTitle;
    this.state.objective = objective;
    this.state.hasKey = false;

    if (level > this.saveData.highestLevel) {
      this.saveData.highestLevel = level;
      this.persistSave();
    }
    this.emit();
  }

  markNextLevelUnlocked(nextLevelId: number): void {
    if (nextLevelId > this.saveData.highestLevel) {
      this.saveData.highestLevel = nextLevelId;
      this.persistSave();
    }
  }

  addRunTime(deltaMs: number): void {
    this.state.runElapsedMs += deltaMs;
  }

  markCampaignVictory(): void {
    this.saveData.completedCampaign = true;
    this.saveData.highestLevel = 10;
    if (
      this.state.level === 10 &&
      this.state.runElapsedMs > 0 &&
      (this.saveData.bestTimeMs === null || this.state.runElapsedMs < this.saveData.bestTimeMs)
    ) {
      this.saveData.bestTimeMs = this.state.runElapsedMs;
    }
    this.persistSave();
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

  assembleOffering(): void {
    this.state.offeringPieces = 3;
    this.state.assembledOffering = true;
    this.emit();
  }

  addCoins(amount: number): void {
    this.state.coins += amount;
    if (this.state.coins > this.saveData.bestCoins) {
      this.saveData.bestCoins = this.state.coins;
      this.persistSave();
    }
    this.emit();
  }

  addTreat(): boolean {
    this.state.treats += 1;
    let upgradedHeart = false;
    if (this.state.treats % 3 === 0) {
      this.state.maxHp += HEART_UNITS;
      this.state.hp = Math.min(this.state.maxHp, this.state.hp + HEART_UNITS);
      upgradedHeart = true;
    }
    if (this.state.treats > this.saveData.bestTreats) {
      this.saveData.bestTreats = this.state.treats;
      this.persistSave();
    }
    this.emit();
    return upgradedHeart;
  }

  unlockCompanion(cat: CatId): void {
    if (!this.state.unlockedCompanions.includes(cat)) {
      this.state.unlockedCompanions = [...this.state.unlockedCompanions, cat];
      // Activate immediately from Level 2+; during Level 1 the player picks their companion in TransitionScene
      if (!this.state.activeCompanion && this.state.level >= 2) {
        this.state.activeCompanion = cat;
      }
      this.emit();
    }
  }

  setActiveCompanion(cat: CatId): void {
    if (this.state.unlockedCompanions.includes(cat)) {
      this.state.activeCompanion = cat;
      this.saveData.preferredCompanion = cat;
      this.persistSave();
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
