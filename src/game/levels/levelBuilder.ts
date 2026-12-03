import Phaser from "phaser";
import { Player } from "../entities/Player";
import {
  DAMAGE_ARMOR,
  DAMAGE_BAT,
  DAMAGE_SKULL,
  DAMAGE_SLIME,
  DAMAGE_THORN,
  DAMAGE_TROLL,
  gameState,
} from "../state/GameState";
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
  isFlying: boolean;
  isStationary: boolean;
  shieldedFront: boolean;
  facingX: number;
  fireCooldownMs: number;
  stunTimerMs: number;
  knockbackTimerMs: number;
  recoverTimerMs: number;
  hitFlashTimerMs: number;
  bossPhaseState?: "patrol" | "windup" | "charge" | "stunned";
  bossTimerMs?: number;
  chargeVx?: number;
  chargeVy?: number;
}

export interface TileMapBuildResult {
  walls: Phaser.Physics.Arcade.StaticGroup;
  crackedWalls: Phaser.Physics.Arcade.StaticGroup;
  gates: Phaser.Physics.Arcade.StaticGroup;
  water: Phaser.Physics.Arcade.StaticGroup;
  bridges: Phaser.Physics.Arcade.StaticGroup;
  spikeCoords: Array<{ x: number; y: number }>;
  worldWidth: number;
  worldHeight: number;
}

/**
 * Builds a tiled room/area from an ASCII grid.
 * '#' = wall/tree, '.' = floor, 'c' = cracked wall, '=' = gate, '~' = water, 'b' = bridge, 's' = spike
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
  const water = scene.physics.add.staticGroup();
  const bridges = scene.physics.add.staticGroup();
  const spikeCoords: Array<{ x: number; y: number }> = [];

  for (let r = 0; r < rows; r++) {
    const line = layout[r];
    for (let c = 0; c < cols; c++) {
      const x = c * TILE_SIZE + TILE_SIZE / 2;
      const y = r * TILE_SIZE + TILE_SIZE / 2;
      const cell = line[c];

      if (cell !== "~" && cell !== "b") {
        const floor = scene.add.image(x, y, floorTexture).setDepth(0);
        if (floorTint !== undefined) floor.setTint(floorTint);
      }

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
      } else if (cell === "~") {
        const w = water.create(x, y, "tile_water") as Phaser.Physics.Arcade.Sprite;
        w.setDepth(1);
        w.refreshBody();
      } else if (cell === "b") {
        const b = bridges.create(x, y, "tile_bridge_off") as Phaser.Physics.Arcade.Sprite;
        b.setDepth(2);
        b.refreshBody();
      } else if (cell === "s") {
        spikeCoords.push({ x, y });
      }
    }
  }

  return { walls, crackedWalls, gates, water, bridges, spikeCoords, worldWidth, worldHeight };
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
    thorn_spirit: "thorn_spirit",
    rune_armor: "rune_armor",
    rune_skull: "rune_skull",
    ancient_golem: "ancient_golem",
  };
  const animMap: Record<EnemyKind, string> = {
    slime: "slime-hop",
    giant_slime: "giant-slime-hop",
    bat: "bat-fly",
    troll: "troll-walk",
    thorn_spirit: "thorn-idle",
    rune_armor: "armor-walk",
    rune_skull: "skull-float",
    ancient_golem: "golem-walk",
  };
  const damageMap: Record<EnemyKind, number> = {
    slime: DAMAGE_SLIME,
    giant_slime: DAMAGE_TROLL,
    bat: DAMAGE_BAT,
    troll: DAMAGE_TROLL,
    thorn_spirit: DAMAGE_THORN,
    rune_armor: DAMAGE_ARMOR,
    rune_skull: DAMAGE_SKULL,
    ancient_golem: DAMAGE_TROLL,
  };
  const hpMap: Record<EnemyKind, number> = {
    slime: 2,
    giant_slime: 6,
    bat: 2,
    troll: 4,
    thorn_spirit: 2,
    rune_armor: 4,
    rune_skull: 3,
    ancient_golem: 12,
  };

  const sprite = scene.physics.add.sprite(x, y, textureMap[kind], 0).setDepth(8);
  sprite.play(animMap[kind]);
  sprite.setCollideWorldBounds(true);
  sprite.setBounce(1, 1);

  const isStationary = kind === "thorn_spirit";
  const isFlying = kind === "bat" || kind === "rune_skull";
  const body = sprite.body as Phaser.Physics.Arcade.Body;

  if (isStationary) {
    sprite.setImmovable(true);
  }

  if (kind === "slime") {
    body.setSize(22, 16);
    body.setOffset(5, 10);
  } else if (kind === "giant_slime") {
    sprite.setScale(1.25);
    body.setSize(38, 32);
    body.setOffset(5, 12);
  } else if (kind === "ancient_golem") {
    sprite.setScale(1.45);
    sprite.setBounce(0, 0);
    body.setSize(38, 34);
    body.setOffset(5, 10);
  } else if (kind === "bat" || kind === "rune_skull") {
    body.setSize(20, 18);
    body.setOffset(6, 7);
  } else {
    body.setSize(22, 24);
    body.setOffset(5, 6);
  }

  if (!isStationary) {
    if (patrolAxis === "x") {
      sprite.setVelocity(speed, 0);
    } else if (patrolAxis === "y") {
      sprite.setVelocity(0, speed);
    } else {
      sprite.setVelocity(speed * 0.75, speed * 0.65);
    }
  }

  const maxHp = hpMap[kind];
  return {
    kind,
    sprite,
    patrolAxis,
    speed: isStationary ? 0 : Math.abs(speed),
    aggroRadius,
    damage: damageMap[kind],
    hp: maxHp,
    maxHp,
    isBoss: kind === "giant_slime" || kind === "ancient_golem",
    isFlying,
    isStationary,
    shieldedFront: kind === "rune_armor",
    facingX: speed < 0 ? -1 : 1,
    fireCooldownMs: 1400 + Math.floor(Math.random() * 900),
    stunTimerMs: 0,
    knockbackTimerMs: 0,
    recoverTimerMs: 0,
    hitFlashTimerMs: 0,
    bossPhaseState: kind === "ancient_golem" ? "patrol" : undefined,
    bossTimerMs: kind === "ancient_golem" ? 2000 : undefined,
  };
}

export function updateEnemyBehavior(
  enemies: EnemyConfig[],
  targetX: number,
  targetY: number,
  paused: boolean,
  deltaMs: number,
  onShoot?: (enemy: EnemyConfig, targetX: number, targetY: number) => void,
  onGolemCrash?: (enemy: EnemyConfig) => void
): void {
  for (const enemy of enemies) {
    if (!enemy.sprite.active) continue;
    const body = enemy.sprite.body as Phaser.Physics.Arcade.Body;
    if (paused) {
      body.setVelocity(0, 0);
      continue;
    }

    if (enemy.hitFlashTimerMs > 0) {
      enemy.hitFlashTimerMs = Math.max(0, enemy.hitFlashTimerMs - deltaMs);
    }
    if (enemy.knockbackTimerMs > 0) {
      enemy.knockbackTimerMs = Math.max(0, enemy.knockbackTimerMs - deltaMs);
    }

    if (enemy.kind === "ancient_golem") {
      updateAncientGolem(enemy, body, targetX, targetY, deltaMs, onGolemCrash);
      continue;
    }

    // Incapacitating stun (e.g. Meelo's Maullido Guardián): brief knockback, then freeze in place
    if (enemy.stunTimerMs > 0) {
      enemy.stunTimerMs = Math.max(0, enemy.stunTimerMs - deltaMs);
      if (enemy.knockbackTimerMs <= 0) {
        body.setVelocity(0, 0);
      }
      if (enemy.hitFlashTimerMs > 0) {
        enemy.sprite.setTint(0xffffff);
      } else {
        enemy.sprite.setTint(Math.floor(enemy.stunTimerMs / 110) % 2 === 0 ? 0x7cc4ff : 0x4de3c8);
      }
      continue;
    }

    // Brief post-hit / knockback recovery without disabling contact rules permanently
    if (enemy.recoverTimerMs > 0) {
      enemy.recoverTimerMs = Math.max(0, enemy.recoverTimerMs - deltaMs);
      if (enemy.knockbackTimerMs <= 0) {
        body.setVelocity(0, 0);
      }
      if (enemy.hitFlashTimerMs > 0) {
        enemy.sprite.setTint(0xffffff);
      } else {
        enemy.sprite.clearTint();
      }
      continue;
    }

    // Ranged firing for Thorn Spirit and Rune Skull
    if ((enemy.kind === "thorn_spirit" || enemy.kind === "rune_skull") && onShoot) {
      enemy.fireCooldownMs -= deltaMs;
      if (enemy.fireCooldownMs <= 0) {
        enemy.fireCooldownMs = enemy.kind === "thorn_spirit" ? 2300 : 2600;
        const dist = Phaser.Math.Distance.Between(enemy.sprite.x, enemy.sprite.y, targetX, targetY);
        if (dist <= 300) {
          onShoot(enemy, targetX, targetY);
        }
      }
    }

    if (enemy.isStationary) {
      enemy.sprite.clearTint();
      if (targetX < enemy.sprite.x) {
        enemy.facingX = -1;
        enemy.sprite.setFlipX(true);
      } else {
        enemy.facingX = 1;
        enemy.sprite.setFlipX(false);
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

    if (body.velocity.x < -5) {
      enemy.facingX = -1;
      enemy.sprite.setFlipX(true);
    } else if (body.velocity.x > 5) {
      enemy.facingX = 1;
      enemy.sprite.setFlipX(false);
    }
  }
}

function updateAncientGolem(
  enemy: EnemyConfig,
  body: Phaser.Physics.Arcade.Body,
  targetX: number,
  targetY: number,
  deltaMs: number,
  onGolemCrash?: (enemy: EnemyConfig) => void
): void {
  const phase2 = enemy.hp <= Math.ceil(enemy.maxHp / 2);
  enemy.bossTimerMs = (enemy.bossTimerMs ?? 1800) - deltaMs;

  if (enemy.bossPhaseState === "patrol") {
    const angle = Phaser.Math.Angle.Between(enemy.sprite.x, enemy.sprite.y, targetX, targetY);
    const spd = phase2 ? 88 : 72;
    body.setVelocity(Math.cos(angle) * spd, Math.sin(angle) * spd);
    enemy.sprite.setTint(phase2 ? 0xffb3a7 : 0xffffff);
    if (enemy.bossTimerMs <= 0) {
      enemy.bossPhaseState = "windup";
      enemy.bossTimerMs = phase2 ? 460 : 580;
    }
  } else if (enemy.bossPhaseState === "windup") {
    body.setVelocity(0, 0);
    enemy.sprite.setTint(0xff922b);
    if (enemy.bossTimerMs <= 0) {
      const angle = Phaser.Math.Angle.Between(enemy.sprite.x, enemy.sprite.y, targetX, targetY);
      const chargeSpeed = phase2 ? 310 : 270;
      enemy.chargeVx = Math.cos(angle) * chargeSpeed;
      enemy.chargeVy = Math.sin(angle) * chargeSpeed;
      enemy.bossPhaseState = "charge";
      enemy.bossTimerMs = 1150;
    }
  } else if (enemy.bossPhaseState === "charge") {
    body.setVelocity(enemy.chargeVx ?? 0, enemy.chargeVy ?? 0);
    enemy.sprite.setTint(0xff4d4d);

    const hitObstacle = !body.blocked.none;
    if (hitObstacle) {
      body.setVelocity(0, 0);
      enemy.bossPhaseState = "stunned";
      enemy.bossTimerMs = 2700;
      enemy.stunTimerMs = 2700;
      enemy.sprite.setTint(0x4de3c8);
      if (onGolemCrash) onGolemCrash(enemy);
    } else if (enemy.bossTimerMs <= 0) {
      enemy.bossPhaseState = "patrol";
      enemy.bossTimerMs = phase2 ? 1500 : 2000;
    }
  } else if (enemy.bossPhaseState === "stunned") {
    body.setVelocity(0, 0);
    enemy.stunTimerMs = Math.max(0, enemy.bossTimerMs);
    if (enemy.hitFlashTimerMs > 0) {
      enemy.sprite.setTint(0xffffff);
    } else {
      enemy.sprite.setTint(Math.floor(enemy.bossTimerMs / 100) % 2 === 0 ? 0x4de3c8 : 0xffe066);
    }
    if (enemy.bossTimerMs <= 0) {
      enemy.stunTimerMs = 0;
      enemy.bossPhaseState = "patrol";
      enemy.bossTimerMs = phase2 ? 1500 : 2000;
    }
  }

  if (enemy.bossPhaseState !== "stunned" && enemy.hitFlashTimerMs > 0) {
    enemy.sprite.setTint(0xffffff);
  }

  if (body.velocity.x < -5) enemy.sprite.setFlipX(true);
  else if (body.velocity.x > 5) enemy.sprite.setFlipX(false);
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
