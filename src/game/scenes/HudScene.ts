import Phaser from "phaser";
import {
  COMPANION_CATALOG,
  GAME_EVENTS,
  gameState,
  HEART_UNITS,
  MAX_HEARTS,
  type CatId,
  type GameProgress,
} from "../state/GameState";
import { sfx } from "../audio/RetroSfx";
import { TouchControls } from "../ui/TouchControls";
import { getHudHeight, isCompactWidth } from "../ui/ResponsiveLayout";

interface CooldownInfo {
  id: CatId;
  remainingMs: number;
  totalMs: number;
  usesLeft: number | null;
}

export class HudScene extends Phaser.Scene {
  private bar!: Phaser.GameObjects.Graphics;
  private hearts: Phaser.GameObjects.Sprite[] = [];
  private levelText!: Phaser.GameObjects.Text;
  private objectiveText!: Phaser.GameObjects.Text;
  private keyIcon!: Phaser.GameObjects.Image;
  private pieceIcon!: Phaser.GameObjects.Image;
  private pieceText!: Phaser.GameObjects.Text;
  private coinIcon!: Phaser.GameObjects.Image;
  private coinText!: Phaser.GameObjects.Text;
  private companionText!: Phaser.GameObjects.Text;
  private pauseBtn!: Phaser.GameObjects.Text;
  private muteText!: Phaser.GameObjects.Text;
  private pauseOverlay!: Phaser.GameObjects.Container;
  private pauseDim!: Phaser.GameObjects.Rectangle;
  private pauseTitle!: Phaser.GameObjects.Text;
  private pauseResumeBtn!: Phaser.GameObjects.Text;
  private pauseRestartBtn!: Phaser.GameObjects.Text;
  private touchControls!: TouchControls;
  private isPaused = false;
  private lastCooldown: CooldownInfo | null = null;

  constructor() {
    super("HudScene");
  }

  create(): void {
    this.lastCooldown = null;

    // Top persistent HUD bar
    this.bar = this.add.graphics().setDepth(100);

    // 4+ fractional Zelda hearts (supports +1 max heart from treats!)
    this.hearts = [];
    for (let i = 0; i < MAX_HEARTS + 2; i++) {
      const heart = this.add
        .sprite(0, 0, "hearts", HEART_UNITS)
        .setDepth(101);
      this.hearts.push(heart);
    }

    this.levelText = this.add
      .text(0, 0, "", {
        fontFamily: "Trebuchet MS, sans-serif",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#f5c542",
      })
      .setDepth(101);

    this.objectiveText = this.add
      .text(0, 0, "", {
        fontFamily: "Trebuchet MS, sans-serif",
        fontSize: "11px",
        color: "#dfe4f2",
      })
      .setDepth(101);

    // Right side status: Key + Pieces (0/3) + Coins + Companion [Q] + Pause + Mute
    this.keyIcon = this.add.image(0, 0, "item_key").setDepth(101);

    this.pieceIcon = this.add.image(0, 0, "piece_root").setDepth(101);
    this.pieceText = this.add
      .text(0, 0, "0/3", {
        fontFamily: "Trebuchet MS, sans-serif",
        fontSize: "11px",
        fontStyle: "bold",
        color: "#59e385",
      })
      .setDepth(101);

    this.coinIcon = this.add.image(0, 0, "coin").setDepth(101);
    this.coinText = this.add
      .text(0, 0, "0", {
        fontFamily: "Trebuchet MS, sans-serif",
        fontSize: "11px",
        color: "#ffd866",
      })
      .setDepth(101);

    this.companionText = this.add
      .text(0, 0, "", {
        fontFamily: "Trebuchet MS, sans-serif",
        fontSize: "10px",
        fontStyle: "bold",
        color: "#4de3c8",
      })
      .setOrigin(1, 0.5)
      .setDepth(101);

    this.pauseBtn = this.add
      .text(0, 0, "⏸", { fontSize: "14px" })
      .setOrigin(1, 0.5)
      .setDepth(101)
      .setInteractive({ useHandCursor: true });

    this.pauseBtn.on("pointerdown", () => {
      this.togglePause();
    });

    this.muteText = this.add
      .text(0, 0, "🔊", { fontSize: "14px" })
      .setOrigin(1, 0.5)
      .setDepth(101)
      .setInteractive({ useHandCursor: true });

    this.muteText.on("pointerdown", () => {
      gameState.toggleMute();
    });

    this.touchControls = new TouchControls(this);
    this.createPauseOverlay();
    this.layout(this.scale.width, this.scale.height);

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
    const onCooldown = (info: CooldownInfo): void => {
      this.lastCooldown = info;
      this.renderCompanionStatus(gameState.snapshot);
    };
    const onResize = (gameSize: Phaser.Structs.Size): void => {
      this.layout(gameSize.width, gameSize.height);
    };

    GAME_EVENTS.on("stateChanged", onUpdate);
    GAME_EVENTS.on("companionCooldown", onCooldown);
    this.scale.on("resize", onResize);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      GAME_EVENTS.off("stateChanged", onUpdate);
      GAME_EVENTS.off("companionCooldown", onCooldown);
      this.scale.off("resize", onResize);
    });

    this.renderState(gameState.snapshot);
  }

  private layout(w: number, h: number): void {
    const compact = isCompactWidth(w);
    const hudH = getHudHeight(w);

    this.bar.clear();
    this.bar.fillStyle(0x0c0e1a, 0.88);
    this.bar.fillRect(0, 0, w, hudH);
    this.bar.lineStyle(1, 0x2e344f, 1);
    this.bar.lineBetween(0, hudH, w, hudH);

    if (compact) {
      this.hearts.forEach((heart, idx) => {
        heart.setPosition(14 + idx * 18, 15).setScale(0.78);
      });
      this.levelText.setPosition(10, 29).setFontSize(11);
      this.objectiveText.setPosition(10, 43).setFontSize(10);

      this.keyIcon.setPosition(w - 172, 15).setScale(0.68);
      this.pieceIcon.setPosition(w - 150, 15).setScale(0.48);
      this.pieceText.setPosition(w - 140, 15).setOrigin(0, 0.5);
      this.coinIcon.setPosition(w - 96, 15).setScale(0.6);
      this.coinText.setPosition(w - 86, 15).setOrigin(0, 0.5);
      this.companionText.setPosition(w - 10, 35);
      this.pauseBtn.setPosition(w - 38, 15).setFontSize(16);
      this.muteText.setPosition(w - 10, 15).setFontSize(16);
    } else {
      this.hearts.forEach((heart, idx) => {
        heart.setPosition(16 + idx * 21, 21).setScale(0.9);
      });
      this.levelText.setY(6).setFontSize(12);
      this.objectiveText.setY(22).setFontSize(11);

      this.keyIcon.setPosition(w - 196, 21).setScale(0.75);
      this.pieceIcon.setPosition(w - 172, 13).setScale(0.5);
      this.pieceText.setPosition(w - 160, 7).setOrigin(0, 0);
      this.coinIcon.setPosition(w - 172, 30).setScale(0.65);
      this.coinText.setPosition(w - 160, 24).setOrigin(0, 0);
      this.companionText.setPosition(w - 64, 21);
      this.pauseBtn.setPosition(w - 40, 21).setFontSize(14);
      this.muteText.setPosition(w - 14, 21).setFontSize(14);
    }

    const cx = w / 2;
    const cy = h / 2;
    this.pauseDim.setPosition(cx, cy).setSize(w, h);
    this.pauseTitle.setPosition(cx, cy - 34);
    this.pauseResumeBtn.setPosition(cx, cy + 16);
    this.pauseRestartBtn.setPosition(cx, cy + 58);

    this.renderState(gameState.snapshot);
  }

  private renderState(state: GameProgress): void {
    const w = this.scale.width;
    const compact = isCompactWidth(w);
    const activeHearts = Math.ceil(state.maxHp / HEART_UNITS);
    this.hearts.forEach((heart, idx) => {
      heart.setVisible(idx < activeHearts);
      const fillUnits = Phaser.Math.Clamp(state.hp - idx * HEART_UNITS, 0, HEART_UNITS);
      heart.setFrame(fillUnits);
    });

    // Shift level text if max hearts grew beyond 4 on wide layout
    const textX = compact ? 10 : 114 + Math.max(0, activeHearts - 4) * 21;
    this.levelText.setX(textX).setText(state.levelTitle);
    this.objectiveText.setX(textX).setText(state.objective);

    this.keyIcon.setAlpha(state.hasKey ? 1 : 0.22);
    this.pieceText.setText(state.assembledOffering ? "Ofrenda" : `${state.offeringPieces}/3`);
    this.coinText.setText(`${state.coins}`);
    this.renderCompanionStatus(state);

    this.muteText.setText(state.muted ? "🔇" : "🔊");
  }

  private renderCompanionStatus(state: GameProgress): void {
    if (!state.activeCompanion) {
      this.companionText.setText("");
      return;
    }
    const meta = COMPANION_CATALOG[state.activeCompanion];
    const cd = this.lastCooldown;
    if (cd && cd.id === state.activeCompanion && cd.remainingMs > 0) {
      this.companionText
        .setColor("#8b94ad")
        .setText(`🐾 ${meta.name} (${Math.ceil(cd.remainingMs / 1000)}s)`);
    } else {
      const charges =
        cd && cd.id === state.activeCompanion && cd.usesLeft !== null ? ` ×${cd.usesLeft}` : "";
      this.companionText.setColor("#4de3c8").setText(`🐾 ${meta.name} [Q]${charges}`);
    }
  }

  private createPauseOverlay(): void {
    const cx = this.scale.width / 2;
    const cy = this.scale.height / 2;

    this.pauseOverlay = this.add.container(0, 0).setDepth(200).setVisible(false);
    this.pauseDim = this.add.rectangle(cx, cy, this.scale.width, this.scale.height, 0x070810, 0.72);
    this.pauseTitle = this.add
      .text(cx, cy - 34, "PAUSA", {
        fontFamily: "Trebuchet MS, sans-serif",
        fontSize: "32px",
        fontStyle: "bold",
        color: "#f5c542",
      })
      .setOrigin(0.5);

    this.pauseResumeBtn = this.add
      .text(cx, cy + 16, "▶ Continuar", {
        fontFamily: "Trebuchet MS, sans-serif",
        fontSize: "16px",
        fontStyle: "bold",
        color: "#eaeaf2",
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });

    this.pauseResumeBtn.on("pointerdown", () => {
      if (this.isPaused) this.togglePause();
    });

    this.pauseRestartBtn = this.add
      .text(cx, cy + 58, "↺ Reiniciar aventura", {
        fontFamily: "Trebuchet MS, sans-serif",
        fontSize: "14px",
        color: "#4de3c8",
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });

    this.pauseRestartBtn.on("pointerdown", () => {
      this.isPaused = false;
      this.pauseOverlay.setVisible(false);
      this.touchControls.setOverlayHidden(false);
      this.scene.stop("PlayScene");
      sfx.setBiomeMusic(null);
      sfx.unlock();
      gameState.resetRun();
      this.scene.start("PlayScene", { levelId: 1 });
    });

    this.pauseOverlay.add([this.pauseDim, this.pauseTitle, this.pauseResumeBtn, this.pauseRestartBtn]);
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
