import type { CatId } from "../state/GameState";
import type { DialogueLine } from "../ui/DialogueBox";

export type EnemyKind =
  | "slime"
  | "giant_slime"
  | "bat"
  | "troll"
  | "thorn_spirit"
  | "rune_armor"
  | "rune_skull"
  | "ancient_golem";

export interface CatSpawnDef {
  id: CatId;
  tx: number;
  ty: number;
  label: string;
  initialDialogue: DialogueLine[];
  repeatDialogue: DialogueLine[];
  healHeartsOnFirstTalk?: number;
  revealsSecret?: boolean;
}

export interface EnemySpawnDef {
  kind: EnemyKind;
  tx: number;
  ty: number;
  patrolAxis: "x" | "y" | "diag";
  speed: number;
  aggroRadius?: number;
}

export interface JarSpawnDef {
  tx: number;
  ty: number;
  drop?: "mini_heart" | "coin" | "none";
}

export interface SignSpawnDef {
  tx: number;
  ty: number;
  label: string;
  dialogue: DialogueLine[];
}

export interface LevelDefinition {
  id: number;
  nextLevelId: number | null;
  chapterLabel: string;
  title: string;
  biome: "dungeon" | "forest" | "catacombs";
  floorTint?: number;
  wallTint?: number;
  initialObjective: string;
  /**
   * Legend:
   * '#' = solid wall/tree
   * '.' = walkable floor
   * 'c' = cracked secret wall
   * '=' = locked iron gate opened when all pressure plates are pressed
   * '~' = river / abyss (impassable on foot; flyers cross over)
   * 'b' = retractable bridge opened when all levers are pulled
   * 's' = timed spike trap
   */
  map: string[];
  playerSpawn: { tx: number; ty: number };
  cats: CatSpawnDef[];
  signs?: SignSpawnDef[];
  enemies: EnemySpawnDef[];
  jars?: JarSpawnDef[];
  treats?: Array<{ tx: number; ty: number }>;
  plates?: Array<{ tx: number; ty: number }>;
  levers?: Array<{ tx: number; ty: number }>;
  crystals?: Array<{ tx: number; ty: number }>;
  torches?: Array<{ tx: number; ty: number }>;
  keyPos?: { tx: number; ty: number };
  piece?: {
    tx: number;
    ty: number;
    name: string;
    textureKey: string;
    pickupDialogue: DialogueLine[];
  };
  assemblyCamp?: {
    tx: number;
    ty: number;
    dialogue: DialogueLine[];
  };
  finalAltar?: {
    tx: number;
    ty: number;
    dialogue: DialogueLine[];
  };
  doorPos?: {
    tx: number;
    ty: number;
    requiresKey: boolean;
    requiresPiece: boolean;
    requiresCrystals?: boolean;
    requiresAssembly?: boolean;
  };
  introDialogue?: DialogueLine[];
  transitionNote: {
    heading: string;
    speaker: string;
    portraitKey: string;
    text: string;
  };
}
