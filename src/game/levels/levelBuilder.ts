import Phaser from "phaser";
import { Player } from "../entities/Player";
import { DAMAGE_BAT, DAMAGE_SLIME, DAMAGE_TROLL, gameState } from "../state/GameState";
import { sfx } from "../audio/RetroSfx";
import type { EnemyKind } from "../types/level";

export const TILE_SIZE = 32;

export interface EnemyConfig {
  kind: EnemyKind;
  sprite: Phaser.Physics.Arcade.Sprite;
  patrolAxis: "x" | "y" | "diag";
  speed: number;
  aggroRadius: number;
  damage: number;
  hp: number;
  maxHp: number;
  isBoss: boolean;
  pausedUntil: number;
}

export interface TileMapBuildResult {
  walls: Phaser.Physics.Arcade.StaticGroup;
  crackedWalls: Phaser.Physics.Arcade.StaticGroup;
  gates: Phaser.Physics.Arcade.StaticGroup;
  worldWidth: number;
  worldHeight: number;
}

/**
 * Builds a tiled room/area from an ASCII grid.
 * '#' = solid obstacle/wall, 'c' = cracked secret wall, '=' = plate-controlled gate, '.' = walkable floor
 */
export function buildGridMap(
  scene: Phaser.Scene,
  layout: string[],
  floorTexture: string,
  wallTexture: string,
  floorTint?: number,
  wallTint?: number
): TileMapBuildResult {
  const rows = layout.length;
  const cols = layout[0]?.length ?? 0;
  const worldWidth = cols * TILE_SIZE;
  const worldHeight = rows * TILE_SIZE;

  scene.physics.world.setBounds(0, 0, worldWidth, worldHeight);

  const walls = scene.physics.add.staticGroup();
  const crackedWalls = scene.physics.add.staticGroup();
  const gates = scene.physics.add.staticGroup();

  for (let r = 0; r < rows; r++) {
    const line = layout[r];
    for (let c = 0; c < cols; c++) {
      const x = c * TILE_SIZE + TILE_SIZE / 2;
      const y = r * TILE_SIZE + TILE_SIZE / 2;

      const floor = scene.add.image(x, y, floorTexture).setDepth(0);
      if (floorTint !== undefined) floor.setTint(floorTint);

      const cell = line[c];
      if (cell === "#") {
        const wall = walls.create(x, y, wallTexture) as Phaser.Physics.Arcade.Sprite;
        wall.setDepth(4);
        if (wallTint !== undefined) wall.setTint(wallTint);
        wall.refreshBody();
      } else if (cell === "c") {
        const secret = crackedWalls.create(x, y, "tile_cracked_wall") as Phaser.Physics.Arcade.Sprite;
        secret.setDepth(4);
        if (wallTint !== undefined) secret.setTint(wallTint);
        secret.refreshBody();
      } else if (cell === "=") {
        const gate = gates.create(x, y, "gate_closed") as Phaser.Physics.Arcade.Sprite;
        gate.setDepth(5);
        gate.refreshBody();
      }
    }
  }

  return { walls, crackedWalls, gates, worldWidth, worldHeight };
}

export function spawnEnemy(
  scene: Phaser.Scene,
  x: number,
  y: number,
  kind: EnemyKind,
  patrolAxis: "x" | "y" | "diag",
  speed: number,
  aggroRadius = 0
): EnemyConfig {
  const textureMap: Record<EnemyKind, string> = {
    slime: "slime",
    giant_slime: "giant_slime",
    bat: "bat",
    troll: "troll",
  };
  const animMap: Record<EnemyKind, string> = {
    slime: "slime-hop",
    giant_slime: "giant-slime-hop",
    bat: "bat-fly",
    troll: "troll-walk",
  };
  const damageMap: Record<EnemyKind, number> = {
    slime: DAMAGE_SLIME,
    giant_slime: DAMAGE_TROLL,
    bat: DAMAGE_BAT,
    troll: DAMAGE_TROLL,
  };
  const hpMap: Record<EnemyKind, number> = {
    slime: 2,
    giant_slime: 6,
    bat: 2,
    troll: 4,
  };

  const sprite = scene.physics.add.sprite(x, y, textureMap[kind], 0).setDepth(8);
  sprite.play(animMap[kind]);
  sprite.setCollideWorldBounds(true);
  sprite.setBounce(1, 1);

  const body = sprite.body as Phaser.Physics.Arcade.Body;
  if (kind === "slime") {
    body.setSize(22, 16);
    body.setOffset(5, 10);
  } else if (kind === "giant_slime") {
    sprite.setScale(1.25);
    body.setSize(38, 32);
    body.setOffset(5, 12);
  } else if (kind === "bat") {
    body.setSize(20, 16);
    body.setOffset(6, 8);
  } else {
    body.setSize(22, 24);
    body.setOffset(5, 6);
  }

  if (patrolAxis === "x") {
    sprite.setVelocity(speed, 0);
  } else if (patrolAxis === "y") {
    sprite.setVelocity(0, speed);
  } else {
    sprite.setVelocity(speed * 0.75, speed * 0.65);
  }

  const maxHp = hpMap[kind];
  return {
    kind,
    sprite,
    patrolAxis,
    speed: Math.abs(speed),
    aggroRadius,
    damage: damageMap[kind],
    hp: maxHp,
    maxHp,
    isBoss: kind === "giant_slime",
    pausedUntil: 0,
  };
}

export function updateEnemyBehavior(
  enemies: EnemyConfig[],
  targetX: number,
  targetY: number,
  paused: boolean,
  nowMs = 0
): void {
  for (const enemy of enemies) {
    if (!enemy.sprite.active) continue;
    const body = enemy.sprite.body as Phaser.Physics.Arcade.Body;
    if (paused || (enemy.pausedUntil > 0 && nowMs < enemy.pausedUntil)) {
      if (enemy.pausedUntil > 0 && nowMs < enemy.pausedUntil && !paused) {
        enemy.sprite.setTint(0x7cc4ff);
      } else {
        body.setVelocity(0, 0);
      }
      continue;
    }

    if (enemy.aggroRadius > 0) {
      const dist = Phaser.Math.Distance.Between(enemy.sprite.x, enemy.sprite.y, targetX, targetY);
      if (dist <= enemy.aggroRadius) {
        const angle = Phaser.Math.Angle.Between(enemy.sprite.x, enemy.sprite.y, targetX, targetY);
        const chaseMult = enemy.kind === "bat" ? 1.22 : enemy.kind === "giant_slime" ? 1.05 : 1.12;
        const chaseSpeed = enemy.speed * chaseMult;
        body.setVelocity(Math.cos(angle) * chaseSpeed, Math.sin(angle) * chaseSpeed);
        enemy.sprite.setTint(
          enemy.kind === "bat" ? 0xd9a6ff : enemy.kind === "giant_slime" ? 0xffe066 : 0xffb3b3
        );
      } else {
        enemy.sprite.clearTint();
        ensurePatrolVelocity(enemy, body);
      }
    } else {
      enemy.sprite.clearTint();
      ensurePatrolVelocity(enemy, body);
    }

    if (body.velocity.x < -5) enemy.sprite.setFlipX(true);
    else if (body.velocity.x > 5) enemy.sprite.setFlipX(false);
  }
}

function ensurePatrolVelocity(enemy: EnemyConfig, body: Phaser.Physics.Arcade.Body): void {
  if (body.velocity.lengthSq() >= 10) return;
  if (enemy.patrolAxis === "x") body.setVelocity(enemy.speed, 0);
  else if (enemy.patrolAxis === "y") body.setVelocity(0, enemy.speed);
  else body.setVelocity(enemy.speed * 0.75, enemy.speed * 0.65);
}

export function applyEnemyContactDamage(
  scene: Phaser.Scene,
  player: Player,
  enemyX: number,
  enemyY: number,
  damageUnits: number,
  onZeroHp: () => void
): void {
  player.applyDamage(enemyX, enemyY);
  sfx.hurt();
  scene.cameras.main.shake(170, 0.011);

  if (gameState.damage(damageUnits) <= 0) {
    onZeroHp();
  }
}

export interface CatNpc {
  sprite: Phaser.GameObjects.Sprite;
  prompt: Phaser.GameObjects.Text;
  onInteract: () => void;
}

export function spawnCatNpc(
  scene: Phaser.Scene,
  x: number,
  y: number,
  textureKey: string,
  animKey: string,
  label: string,
  onInteract: () => void
): CatNpc {
  const sprite = scene.add.sprite(x, y, textureKey, 0).setDepth(9);
  sprite.play(animKey);

  const prompt = scene.add
    .text(x, y - 24, `[E] ${label}`, {
      fontFamily: "Trebuchet MS, sans-serif",
      fontSize: "11px",
      fontStyle: "bold",
      color: "#f5c542",
      backgroundColor: "#101322cc",
      padding: { x: 4, y: 2 },
    })
    .setOrigin(0.5)
    .setDepth(12);

  return { sprite, prompt, onInteract };
}

export function updateCatNpcs(
  cats: CatNpc[],
  playerX: number,
  playerY: number,
  dialogueOpen: boolean,
  interactPressed: boolean
): boolean {
  let anyInRange = false;
  for (const cat of cats) {
    const dist = Phaser.Math.Distance.Between(playerX, playerY, cat.sprite.x, cat.sprite.y);
    const inRange = dist < 72;
    if (inRange) anyInRange = true;
    cat.prompt.setVisible(!dialogueOpen && inRange);
    if (!dialogueOpen && inRange && interactPressed) {
      cat.onInteract();
    }
  }
  return anyInRange;
}
