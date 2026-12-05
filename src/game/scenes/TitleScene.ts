import Phaser from "phaser";
import { formatDuration, gameState } from "../state/GameState";
import { sfx } from "../audio/RetroSfx";
import { isCompactWidth } from "../ui/ResponsiveLayout";

export class TitleScene extends Phaser.Scene {
  private selectedLevel = 1;

  constructor() {
    super("TitleScene");
  }

  create(): void {
    const w = this.scale.width;
    const cx = w / 2;
    const cy = this.scale.height / 2;
    const compact = isCompactWidth(w);

    sfx.setBiomeMusic(null);
    this.cameras.main.setBackgroundColor("#101322");

    // Decorative characters preview: Chei and all 4 real cats
    const chei = this.add.sprite(cx - 102, cy - 92, "indy", 0).setScale(1.85);
    chei.play("indy-walk");

    const ikki = this.add.sprite(cx - 42, cy - 88, "cat_ikki", 0).setScale(1.55);
    ikki.play("cat-ikki-idle");

    const jinora = this.add.sprite(cx + 8, cy - 88, "cat_jinora", 0).setScale(1.55);
    jinora.play("cat-jinora-idle");

    const meelo = this.add.sprite(cx + 58, cy - 88, "cat_meelo", 0).setScale(1.55);
    meelo.play("cat-meelo-idle");

    const pantalones = this.add.sprite(cx + 108, cy - 88, "cat_pantalones", 0).setScale(1.55);
    pantalones.play("cat-pantalones-idle");

    this.add
      .text(cx, cy - 34, "CHEI'S ADVENTURE", {
        fontFamily: "Trebuchet MS, sans-serif",
        fontSize: compact ? "26px" : "34px",
        fontStyle: "bold",
        color: "#f5c542",
      })
      .setOrigin(0.5);

    this.add
      .text(cx, cy, "El Corazón del Valle", {
        fontFamily: "Trebuchet MS, sans-serif",
        fontSize: compact ? "16px" : "18px",
        color: "#4de3c8",
      })
      .setOrigin(0.5);

    this.add
      .text(
        cx,
        cy + 46,
        "Recupera los tres fragmentos de la ofrenda junto a Ikki, Jinora, Meelo y Pantalones para restaurar el valle.",
        {
          fontFamily: "Trebuchet MS, sans-serif",
          fontSize: compact ? "13px" : "14px",
          color: "#cfd5e6",
          align: "center",
          wordWrap: { width: Math.min(460, w - 32) },
          lineSpacing: 5,
        }
      )
      .setOrigin(0.5);

    const save = gameState.save;
    const maxUnlocked = save.highestLevel;
    this.selectedLevel = maxUnlocked;
    const hasSave = maxUnlocked > 1 || save.completedCampaign;

    const btnY = hasSave ? cy + 98 : cy + 120;
    const startBtn = this.add
      .rectangle(cx, btnY, 224, 38, 0xf5c542)
      .setInteractive({ useHandCursor: true });

    this.add
      .text(cx, btnY, hasSave ? "NUEVA AVENTURA" : "COMENZAR AVENTURA", {
        fontFamily: "Trebuchet MS, sans-serif",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#101322",
      })
      .setOrigin(0.5);

    const launchNewGame = (): void => {
      sfx.unlock();
      gameState.resetRun();
      this.scene.launch("HudScene");
      this.scene.start("PlayScene", { levelId: 1 });
    };

    startBtn.on("pointerdown", launchNewGame);
    startBtn.on("pointerover", () => startBtn.setFillStyle(0xffda6b));
    startBtn.on("pointerout", () => startBtn.setFillStyle(0xf5c542));

    if (hasSave) {
      const contY = cy + 144;
      const contBtn = this.add
        .rectangle(cx, contY, 210, 34, 0x1e253d)
        .setStrokeStyle(2, 0x4de3c8)
        .setInteractive({ useHandCursor: true });

      const contLabel = this.add
        .text(cx, contY, `JUGAR NIVEL ${this.selectedLevel}`, {
          fontFamily: "Trebuchet MS, sans-serif",
          fontSize: "13px",
          fontStyle: "bold",
          color: "#4de3c8",
        })
        .setOrigin(0.5);

      const prevBtn = this.add
        .text(cx - 128, contY, "◀", {
          fontSize: "18px",
          color: "#f5c542",
        })
        .setOrigin(0.5)
        .setInteractive({ useHandCursor: true });

      const nextBtn = this.add
        .text(cx + 128, contY, "▶", {
          fontSize: "18px",
          color: "#f5c542",
        })
        .setOrigin(0.5)
        .setInteractive({ useHandCursor: true });

      const refreshLevelLabel = (): void => {
        contLabel.setText(`JUGAR NIVEL ${this.selectedLevel}`);
      };

      prevBtn.on("pointerdown", () => {
        this.selectedLevel = this.selectedLevel <= 1 ? maxUnlocked : this.selectedLevel - 1;
        refreshLevelLabel();
      });
      nextBtn.on("pointerdown", () => {
        this.selectedLevel = this.selectedLevel >= maxUnlocked ? 1 : this.selectedLevel + 1;
        refreshLevelLabel();
      });

      const continueSelected = (): void => {
        sfx.unlock();
        gameState.prepareContinueRun(this.selectedLevel);
        this.scene.launch("HudScene");
        this.scene.start("PlayScene", { levelId: this.selectedLevel });
      };

      contBtn.on("pointerdown", continueSelected);
      this.input.keyboard?.once("keydown-ENTER", continueSelected);
      this.input.keyboard?.once("keydown-SPACE", continueSelected);

      const bestTimeStr = save.bestTimeMs !== null ? ` · Mejor tiempo: ${formatDuration(save.bestTimeMs)}` : "";
      this.add
        .text(
          cx,
          cy + 178,
          `Récords: ${save.bestCoins} monedas · ${save.bestTreats} cascabeles${bestTimeStr}`,
          {
            fontFamily: "Trebuchet MS, sans-serif",
            fontSize: "11px",
            color: "#59e385",
            align: "center",
            wordWrap: { width: w - 28 },
          }
        )
        .setOrigin(0.5);
    } else {
      this.input.keyboard?.once("keydown-ENTER", launchNewGame);
      this.input.keyboard?.once("keydown-SPACE", launchNewGame);
    }

    const hasTouch =
      this.sys.game.device.input.touch ||
      (typeof window !== "undefined" &&
        ("ontouchstart" in window || navigator.maxTouchPoints > 0));
    const controlsText = hasTouch
      ? "Joystick táctil izquierdo · Botones derechos: Atacar, Dash y Compañero"
      : "Mover: WASD/Flechas · Atacar: J / Espacio / Clic · Dash: Shift · Compañero: Q · Hablar: E";

    this.add
      .text(cx, cy + (compact ? 210 : 202), controlsText, {
        fontFamily: "Trebuchet MS, sans-serif",
        fontSize: "11px",
        color: "#8b94ad",
        align: "center",
        wordWrap: { width: w - 28 },
      })
      .setOrigin(0.5);

    const onResize = (): void => {
      if (this.scene.isActive()) {
        this.scene.restart();
      }
    };
    this.scale.on("resize", onResize);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off("resize", onResize);
    });
  }
}
