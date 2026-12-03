import Phaser from "phaser";
import {
  COMPANION_CATALOG,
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
  private pieceText!: Phaser.GameObjects.Text;
  private coinText!: Phaser.GameObjects.Text;
  private companionText!: Phaser.GameObjects.Text;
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
    bar.fillStyle(0x0c0e1a, 0.88);
    bar.fillRect(0, 0, w, 42);
    bar.lineStyle(1, 0x2e344f, 1);
    bar.lineBetween(0, 42, w, 42);

    // 4 fractional Zelda hearts (each = 6 units)
    this.hearts = [];
    for (let i = 0; i < MAX_HEARTS; i++) {
      const heart = this.add.sprite(18 + i * 23, 21, "hearts", HEART_UNITS).setDepth(101);
      this.hearts.push(heart);
    }

    this.levelText = this.add
      .text(112, 6, "", {
        fontFamily: "Trebuchet MS, sans-serif",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#f5c542",
      })
      .setDepth(101);

    this.objectiveText = this.add
      .text(112, 22, "", {
        fontFamily: "Trebuchet MS, sans-serif",
        fontSize: "11px",
        color: "#dfe4f2",
      })
      .setDepth(101);

    // Right side status: Key + Pieces (0/3) + Coins + Companion + Pause + Mute
    this.keyIcon = this.add.image(w - 172, 21, "item_key").setScale(0.75).setDepth(101);

    this.add.image(w - 144, 14, "piece_root").setScale(0.55).setDepth(101);
    this.pieceText = this.add
      .text(w - 132, 8, "0/3", {
        fontFamily: "Trebuchet MS, sans-serif",
        fontSize: "11px",
        fontStyle: "bold",
        color: "#59e385",
      })
      .setDepth(101);

    this.add.image(w - 144, 30, "coin").setScale(0.7).setDepth(101);
    this.coinText = this.add
      .text(w - 132, 24, "0", {
        fontFamily: "Trebuchet MS, sans-serif",
        fontSize: "11px",
        color: "#ffd866",
      })
      .setDepth(101);

    this.companionText = this.add
      .text(w - 72, 21, "", {
        fontFamily: "Trebuchet MS, sans-serif",
        fontSize: "10px",
        fontStyle: "bold",
        color: "#4de3c8",
      })
      .setOrigin(1, 0.5)
      .setDepth(101);

    const pauseBtn = this.add
      .text(w - 42, 21, "⏸", { fontSize: "14px" })
      .setOrigin(1, 0.5)
      .setDepth(101)
      .setInteractive({ useHandCursor: true });

    pauseBtn.on("pointerdown", () => {
      this.togglePause();
    });

    this.muteText = this.add
      .text(w - 14, 21, "🔊", { fontSize: "14px" })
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

    this.keyIcon.setAlpha(state.hasKey ? 1 : 0.22);
    this.pieceText.setText(state.assembledOffering ? "Ofrenda" : `${state.offeringPieces}/3`);
    this.coinText.setText(`${state.coins}`);

    if (state.activeCompanion) {
      const meta = COMPANION_CATALOG[state.activeCompanion];
      this.companionText.setText(`🐾 ${meta.name}`);
    } else {
      this.companionText.setText("");
    }

    this.muteText.setText(state.muted ? "🔇" : "🔊");
  }

  private createPauseOverlay(): void {
    const cx = this.scale.width / 2;
    const cy = this.scale.height / 2;

    this.pauseOverlay = this.add.container(0, 0).setDepth(200).setVisible(false);
    const dim = this.add.rectangle(cx, cy, this.scale.width, this.scale.height, 0x070810, 0.72);
    const title = this.add
      .text(cx, cy - 34, "PAUSA", {
        fontFamily: "Trebuchet MS, sans-serif",
        fontSize: "32px",
        fontStyle: "bold",
        color: "#f5c542",
      })
      .setOrigin(0.5);

    const resumeBtn = this.add
      .text(cx, cy + 16, "▶ Continuar", {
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
      .text(cx, cy + 58, "↺ Reiniciar aventura", {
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
      this.scene.stop("PlayScene");
      sfx.unlock();
      gameState.resetRun();
      this.scene.start("PlayScene", { levelId: 1 });
    });

    this.pauseOverlay.add([dim, title, resumeBtn, restartBtn]);
  }

  private togglePause(): void {
    const running = this.scene.isActive("PlayScene");
    const paused = this.scene.isPaused("PlayScene");
    if (!running && !paused) return;

    this.isPaused = !this.isPaused;
    this.pauseOverlay.setVisible(this.isPaused);
    this.touchControls.setOverlayHidden(this.isPaused);
    if (this.isPaused) {
      this.scene.pause("PlayScene");
    } else {
      this.scene.resume("PlayScene");
    }
  }
}
