import Phaser from "phaser";
import {
  GAME_EVENTS,
  gameState,
  HEART_UNITS,
  MAX_HEARTS,
  type GameProgress,
} from "../state/GameState";
import { sfx } from "../audio/RetroSfx";
import { TouchControls } from "../ui/TouchControls";

export class HudScene extends Phaser.Scene {
  private hearts: Phaser.GameObjects.Sprite[] = [];
  private levelText!: Phaser.GameObjects.Text;
  private objectiveText!: Phaser.GameObjects.Text;
  private keyIcon!: Phaser.GameObjects.Image;
  private relicIcon!: Phaser.GameObjects.Image;
  private muteText!: Phaser.GameObjects.Text;
  private pauseOverlay!: Phaser.GameObjects.Container;
  private touchControls!: TouchControls;
  private isPaused = false;

  constructor() {
    super("HudScene");
  }

  create(): void {
    const w = this.scale.width;

    // Top persistent HUD bar
    const bar = this.add.graphics().setDepth(100);
    bar.fillStyle(0x0c0e1a, 0.84);
    bar.fillRect(0, 0, w, 40);
    bar.lineStyle(1, 0x2e344f, 1);
    bar.lineBetween(0, 40, w, 40);

    // Fractional Zelda hearts (4 hearts * 6 units = 24 HP)
    this.hearts = [];
    for (let i = 0; i < MAX_HEARTS; i++) {
      const heart = this.add.sprite(20 + i * 24, 20, "hearts", HEART_UNITS).setDepth(101);
      this.hearts.push(heart);
    }

    this.levelText = this.add
      .text(120, 6, "", {
        fontFamily: "Trebuchet MS, sans-serif",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#f5c542",
      })
      .setDepth(101);

    this.objectiveText = this.add
      .text(120, 22, "", {
        fontFamily: "Trebuchet MS, sans-serif",
        fontSize: "11px",
        color: "#dfe4f2",
      })
      .setDepth(101);

    // Inventory icons (Key + Relic)
    this.keyIcon = this.add.image(w - 114, 20, "item_key").setScale(0.8).setDepth(101);
    this.relicIcon = this.add.image(w - 86, 20, "item_relic").setScale(0.8).setDepth(101);

    const pauseBtn = this.add
      .text(w - 44, 20, "⏸", { fontSize: "14px" })
      .setOrigin(1, 0.5)
      .setDepth(101)
      .setInteractive({ useHandCursor: true });

    pauseBtn.on("pointerdown", () => {
      this.togglePause();
    });

    this.muteText = this.add
      .text(w - 14, 20, "🔊", { fontSize: "14px" })
      .setOrigin(1, 0.5)
      .setDepth(101)
      .setInteractive({ useHandCursor: true });

    this.muteText.on("pointerdown", () => {
      gameState.toggleMute();
    });

    this.touchControls = new TouchControls(this);
    this.createPauseOverlay();

    this.input.keyboard?.on("keydown-M", () => {
      gameState.toggleMute();
    });

    this.input.keyboard?.on("keydown-ESC", () => {
      this.togglePause();
    });
    this.input.keyboard?.on("keydown-P", () => {
      this.togglePause();
    });

    const onUpdate = (state: GameProgress): void => this.renderState(state);
    GAME_EVENTS.on("stateChanged", onUpdate);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      GAME_EVENTS.off("stateChanged", onUpdate);
    });

    this.renderState(gameState.snapshot);
  }

  private renderState(state: GameProgress): void {
    this.hearts.forEach((heart, idx) => {
      const fillUnits = Phaser.Math.Clamp(state.hp - idx * HEART_UNITS, 0, HEART_UNITS);
      heart.setFrame(fillUnits);
    });

    this.levelText.setText(state.levelTitle);
    this.objectiveText.setText(state.objective);

    this.keyIcon.setAlpha(state.hasKey ? 1 : 0.2);
    this.relicIcon.setAlpha(state.hasRelic ? 1 : 0.2);
    this.muteText.setText(state.muted ? "🔇" : "🔊");
  }

  private createPauseOverlay(): void {
    const cx = this.scale.width / 2;
    const cy = this.scale.height / 2;

    this.pauseOverlay = this.add.container(0, 0).setDepth(200).setVisible(false);
    const dim = this.add.rectangle(cx, cy, this.scale.width, this.scale.height, 0x070810, 0.72);
    const title = this.add
      .text(cx, cy - 30, "PAUSA", {
        fontFamily: "Trebuchet MS, sans-serif",
        fontSize: "32px",
        fontStyle: "bold",
        color: "#f5c542",
      })
      .setOrigin(0.5);

    const resumeBtn = this.add
      .text(cx, cy + 20, "▶ Continuar", {
        fontFamily: "Trebuchet MS, sans-serif",
        fontSize: "16px",
        fontStyle: "bold",
        color: "#eaeaf2",
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });

    resumeBtn.on("pointerdown", () => {
      if (this.isPaused) this.togglePause();
    });

    const restartBtn = this.add
      .text(cx, cy + 62, "↺ Reiniciar aventura", {
        fontFamily: "Trebuchet MS, sans-serif",
        fontSize: "14px",
        color: "#4de3c8",
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });

    restartBtn.on("pointerdown", () => {
      this.isPaused = false;
      this.pauseOverlay.setVisible(false);
      this.touchControls.setOverlayHidden(false);
      this.scene.stop("Level1Scene");
      this.scene.stop("Level2Scene");
      sfx.unlock();
      gameState.resetRun();
      this.scene.start("Level1Scene");
    });

    this.pauseOverlay.add([dim, title, resumeBtn, restartBtn]);
  }

  private togglePause(): void {
    const activeLevel = this.scene.isActive("Level1Scene")
      ? "Level1Scene"
      : this.scene.isActive("Level2Scene")
        ? "Level2Scene"
        : null;
    if (!activeLevel && !this.isPaused) return;

    const targetLevel =
      activeLevel ??
      (this.scene.isPaused("Level1Scene")
        ? "Level1Scene"
        : this.scene.isPaused("Level2Scene")
          ? "Level2Scene"
          : null);
    if (!targetLevel) return;

    this.isPaused = !this.isPaused;
    this.pauseOverlay.setVisible(this.isPaused);
    this.touchControls.setOverlayHidden(this.isPaused);
    if (this.isPaused) {
      this.scene.pause(targetLevel);
    } else {
      this.scene.resume(targetLevel);
    }
  }
}
