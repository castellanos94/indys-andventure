import Phaser from "phaser";
import { Player } from "../entities/Player";
import { DAMAGE_SLIME, DAMAGE_TROLL, gameState } from "../state/GameState";
import { sfx } from "../audio/RetroSfx";

export const TILE_SIZE = 32;

export interface EnemyConfig {
  kind: "slime" | "troll";
  sprite: Phaser.Physics.Arcade.Sprite;
  patrolAxis: "x" | "y";
  speed: number;
  aggroRadius: number;
  damage: number;
  pausedUntil: number;
}

export interface TileMapBuildResult {
  walls: Phaser.Physics.Arcade.StaticGroup;
  worldWidth: number;
  worldHeight: number;
}

/**
 * Builds a tiled room/area from an ASCII grid.
 * '#' = solid obstacle/wall, '.' = walkable floor
 */
export function buildGridMap(
  scene: Phaser.Scene,
  layout: string[],
  floorTexture: string,
  wallTexture: string
): TileMapBuildResult {
  const rows = layout.length;
  const cols = layout[0]?.length ?? 0;
  const worldWidth = cols * TILE_SIZE;
  const worldHeight = rows * TILE_SIZE;

  scene.physics.world.setBounds(0, 0, worldWidth, worldHeight);

  const walls = scene.physics.add.staticGroup();

  for (let r = 0; r < rows; r++) {
    const line = layout[r];
    for (let c = 0; c < cols; c++) {
      const x = c * TILE_SIZE + TILE_SIZE / 2;
      const y = r * TILE_SIZE + TILE_SIZE / 2;

      scene.add.image(x, y, floorTexture).setDepth(0);

      if (line[c] === "#") {
        const wall = walls.create(x, y, wallTexture) as Phaser.Physics.Arcade.Sprite;
        wall.setDepth(4);
        wall.refreshBody();
      }
    }
  }

  return { walls, worldWidth, worldHeight };
}

export function spawnEnemy(
  scene: Phaser.Scene,
  x: number,
  y: number,
  kind: "slime" | "troll",
  patrolAxis: "x" | "y",
  speed: number,
  aggroRadius = 0
): EnemyConfig {
  const texture = kind === "slime" ? "slime" : "troll";
  const anim = kind === "slime" ? "slime-hop" : "troll-walk";
  const sprite = scene.physics.add.sprite(x, y, texture, 0).setDepth(8);
  sprite.play(anim);
  sprite.setCollideWorldBounds(true);
  sprite.setBounce(1, 1);

  const body = sprite.body as Phaser.Physics.Arcade.Body;
  if (kind === "slime") {
    body.setSize(22, 16);
    body.setOffset(5, 10);
  } else {
    body.setSize(22, 24);
    body.setOffset(5, 6);
  }

  if (patrolAxis === "x") {
    sprite.setVelocity(speed, 0);
  } else {
    sprite.setVelocity(0, speed);
  }

  const damage = kind === "slime" ? DAMAGE_SLIME : DAMAGE_TROLL;
  return { kind, sprite, patrolAxis, speed: Math.abs(speed), aggroRadius, damage, pausedUntil: 0 };
}

export function updateEnemyBehavior(
  enemies: EnemyConfig[],
  targetX: number,
  targetY: number,
  paused: boolean,
  nowMs = 0
): void {
  for (const enemy of enemies) {
    const body = enemy.sprite.body as Phaser.Physics.Arcade.Body;
    if (paused || (enemy.pausedUntil > 0 && nowMs < enemy.pausedUntil)) {
      body.setVelocity(0, 0);
      continue;
    }

    if (enemy.aggroRadius > 0) {
      const dist = Phaser.Math.Distance.Between(enemy.sprite.x, enemy.sprite.y, targetX, targetY);
      if (dist <= enemy.aggroRadius) {
        const angle = Phaser.Math.Angle.Between(enemy.sprite.x, enemy.sprite.y, targetX, targetY);
        const chaseSpeed = enemy.speed * 1.12;
        body.setVelocity(Math.cos(angle) * chaseSpeed, Math.sin(angle) * chaseSpeed);
        enemy.sprite.setTint(0xffb3b3);
      } else {
        enemy.sprite.clearTint();
        if (body.velocity.lengthSq() < 10) {
          if (enemy.patrolAxis === "x") body.setVelocity(enemy.speed, 0);
          else body.setVelocity(0, enemy.speed);
        }
      }
    } else if (body.velocity.lengthSq() < 10) {
      if (enemy.patrolAxis === "x") body.setVelocity(enemy.speed, 0);
      else body.setVelocity(0, enemy.speed);
    }

    if (body.velocity.x < -5) enemy.sprite.setFlipX(true);
    else if (body.velocity.x > 5) enemy.sprite.setFlipX(false);
  }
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
): void {
  for (const cat of cats) {
    const dist = Phaser.Math.Distance.Between(playerX, playerY, cat.sprite.x, cat.sprite.y);
    const inRange = dist < 72;
    cat.prompt.setVisible(!dialogueOpen && inRange);
    if (!dialogueOpen && inRange && interactPressed) {
      cat.onInteract();
    }
  }
}
