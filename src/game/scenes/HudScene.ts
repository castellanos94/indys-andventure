import Phaser from "phaser";
import { GAME_EVENTS, gameState, type GameProgress } from "../state/GameState";
import { sfx } from "../audio/RetroSfx";

export class HudScene extends Phaser.Scene {
  private hearts: Phaser.GameObjects.Image[] = [];
  private levelText!: Phaser.GameObjects.Text;
  private objectiveText!: Phaser.GameObjects.Text;
  private keyIcon!: Phaser.GameObjects.Image;
  private relicIcon!: Phaser.GameObjects.Image;
  private muteText!: Phaser.GameObjects.Text;
  private pauseOverlay!: Phaser.GameObjects.Container;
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

    // Hearts (1 heart = 2 HP, or 6 individual hearts for clarity)
    const heartCount = gameState.snapshot.maxHp;
    this.hearts = [];
    for (let i = 0; i < heartCount; i++) {
      const heart = this.add.image(18 + i * 22, 20, "heart_full").setDepth(101);
      this.hearts.push(heart);
    }

    this.levelText = this.add
      .text(165, 6, "", {
        fontFamily: "Trebuchet MS, sans-serif",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#f5c542",
      })
      .setDepth(101);

    this.objectiveText = this.add
      .text(165, 22, "", {
        fontFamily: "Trebuchet MS, sans-serif",
        fontSize: "11px",
        color: "#dfe4f2",
      })
      .setDepth(101);

    // Inventory icons (Key + Relic)
    this.keyIcon = this.add.image(w - 92, 20, "item_key").setScale(0.8).setDepth(101);
    this.relicIcon = this.add.image(w - 64, 20, "item_relic").setScale(0.8).setDepth(101);

    this.muteText = this.add
      .text(w - 14, 20, "🔊", { fontSize: "14px" })
      .setOrigin(1, 0.5)
      .setDepth(101)
      .setInteractive({ useHandCursor: true });

    this.muteText.on("pointerdown", () => {
      gameState.toggleMute();
    });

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
      heart.setTexture(idx < state.hp ? "heart_full" : "heart_empty");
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

    const sub = this.add
      .text(cx, cy + 15, "Presiona [P / Esc] para continuar", {
        fontFamily: "Trebuchet MS, sans-serif",
        fontSize: "14px",
        color: "#eaeaf2",
      })
      .setOrigin(0.5);

    const restartBtn = this.add
      .text(cx, cy + 56, "↺ Reiniciar aventura", {
        fontFamily: "Trebuchet MS, sans-serif",
        fontSize: "14px",
        color: "#4de3c8",
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });

    restartBtn.on("pointerdown", () => {
      this.isPaused = false;
      this.pauseOverlay.setVisible(false);
      this.scene.stop("Level1Scene");
      this.scene.stop("Level2Scene");
      sfx.unlock();
      gameState.resetRun();
      this.scene.start("Level1Scene");
    });

    this.pauseOverlay.add([dim, title, sub, restartBtn]);
  }

  private togglePause(): void {
    const activeLevel = this.scene.isActive("Level1Scene")
      ? "Level1Scene"
      : this.scene.isActive("Level2Scene")
        ? "Level2Scene"
        : null;
    if (!activeLevel) return;

    this.isPaused = !this.isPaused;
    this.pauseOverlay.setVisible(this.isPaused);
    if (this.isPaused) {
      this.scene.pause(activeLevel);
    } else {
      this.scene.resume(activeLevel);
    }
  }
}
