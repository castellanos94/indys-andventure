import Phaser from "phaser";
import { COMPANION_CATALOG, GAME_EVENTS, gameState, type CatId } from "../state/GameState";
import { sfx } from "../audio/RetroSfx";
import { Player } from "./Player";

export interface CompanionSkillContext {
  player: Player;
  stunNearbyEnemies: (x: number, y: number, radius: number, durationMs: number) => number;
  revealNearestSecret: (fromX: number, fromY: number) => boolean;
}

const COOLDOWNS_MS: Record<CatId, number> = {
  ikki: 6000,
  jinora: 8000,
  meelo: 10000,
  pantalones: 14000,
};

export class Companion {
  readonly id: CatId;
  readonly sprite: Phaser.GameObjects.Sprite;
  private scene: Phaser.Scene;
  private cooldownMs = 0;
  private readonly maxCooldownMs: number;
  private healUsesRemaining = 2;

  constructor(scene: Phaser.Scene, id: CatId, x: number, y: number) {
    this.scene = scene;
    this.id = id;
    this.maxCooldownMs = COOLDOWNS_MS[id];

    const meta = COMPANION_CATALOG[id];
    this.sprite = scene.add
      .sprite(x - 24, y + 8, meta.spriteKey, 0)
      .setScale(0.88)
      .setDepth(9);
    this.sprite.play(meta.animKey);

    this.emitCooldown();
  }

  update(deltaMs: number, targetX: number, targetY: number, paused: boolean): void {
    if (this.cooldownMs > 0 && !paused) {
      this.cooldownMs = Math.max(0, this.cooldownMs - deltaMs);
      this.emitCooldown();
    }

    // Smooth follow behind Chei
    const dx = targetX - this.sprite.x;
    const dy = targetY - this.sprite.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 34) {
      const followRate = Math.min(1, deltaMs / 150);
      this.sprite.x += (dx - (dx / dist) * 28) * followRate;
      this.sprite.y += (dy - (dy / dist) * 28) * followRate;
      if (dx < -2) this.sprite.setFlipX(true);
      else if (dx > 2) this.sprite.setFlipX(false);
    }
  }

  tryUseSkill(ctx: CompanionSkillContext): boolean {
    if (this.cooldownMs > 0) return false;

    if (this.id === "pantalones" && this.healUsesRemaining <= 0) {
      this.showFloatingToast("Sin cargas aquí");
      return false;
    }

    if (this.id === "ikki") {
      this.cooldownMs = this.maxCooldownMs;
      sfx.skill();
      ctx.player.grantSpeedBoost(2500);
      this.pulseRing(this.sprite.x, this.sprite.y, 0xf5c542, 48);
      this.showFloatingToast("¡Impulso!");
    } else if (this.id === "jinora") {
      const found = ctx.revealNearestSecret(ctx.player.sprite.x, ctx.player.sprite.y);
      if (!found) {
        this.showFloatingToast("Nada oculto cerca");
        return false;
      }
      this.cooldownMs = this.maxCooldownMs;
      sfx.skill();
      this.pulseRing(this.sprite.x, this.sprite.y, 0x4de3c8, 72);
      this.showFloatingToast("¡Ojo de Cazadora!");
    } else if (this.id === "meelo") {
      const px = ctx.player.sprite.x;
      const py = ctx.player.sprite.y;
      const stunCount = ctx.stunNearbyEnemies(px, py, 130, 2200);
      this.cooldownMs = this.maxCooldownMs;
      sfx.skill();
      this.pulseRing(px, py, 0x63b3ed, 130);
      this.pulseRing(this.sprite.x, this.sprite.y, 0x63b3ed, 44);
      this.showFloatingToast(stunCount > 0 ? "¡Aturdidos!" : "¡Maullido Guardián!");
    } else if (this.id === "pantalones") {
      if (!gameState.healUnits(2)) {
        this.showFloatingToast("Vida al máximo");
        return false;
      }
      this.healUsesRemaining -= 1;
      this.cooldownMs = this.maxCooldownMs;
      sfx.skill();
      this.pulseRing(this.sprite.x, this.sprite.y, 0x59e385, 56);
      this.showFloatingToast("¡Aura Serena!");
    }

    this.emitCooldown();
    return true;
  }

  private emitCooldown(): void {
    GAME_EVENTS.emit("companionCooldown", {
      id: this.id,
      remainingMs: this.cooldownMs,
      totalMs: this.maxCooldownMs,
      usesLeft: this.id === "pantalones" ? this.healUsesRemaining : null,
    });
  }

  private pulseRing(x: number, y: number, color: number, maxRadius: number): void {
    const ring = this.scene.add
      .circle(x, y, 12, color, 0.25)
      .setStrokeStyle(2, color, 0.9)
      .setDepth(15);

    this.scene.tweens.add({
      targets: ring,
      scale: maxRadius / 12,
      alpha: 0,
      duration: 320,
      onComplete: () => ring.destroy(),
    });
  }

  private showFloatingToast(msg: string): void {
    const txt = this.scene.add
      .text(this.sprite.x, this.sprite.y - 20, msg, {
        fontFamily: "Trebuchet MS, sans-serif",
        fontSize: "11px",
        fontStyle: "bold",
        color: "#ffffff",
        backgroundColor: "#101322cc",
        padding: { x: 4, y: 2 },
      })
      .setOrigin(0.5)
      .setDepth(30);

    this.scene.tweens.add({
      targets: txt,
      y: txt.y - 22,
      alpha: 0,
      duration: 850,
      onComplete: () => txt.destroy(),
    });
  }
}
