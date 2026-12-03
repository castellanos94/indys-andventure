import Phaser from "phaser";
import { gameState } from "../state/GameState";
import { sfx } from "../audio/RetroSfx";

export class TitleScene extends Phaser.Scene {
  constructor() {
    super("TitleScene");
  }

  create(): void {
    const cx = this.scale.width / 2;
    const cy = this.scale.height / 2;

    this.cameras.main.setBackgroundColor("#101322");

    // Decorative characters preview: Chei, all 4 real cats, and Mahala
    const chei = this.add.sprite(cx - 120, cy - 88, "indy", 0).setScale(1.8);
    chei.play("indy-walk");

    const ikki = this.add.sprite(cx - 64, cy - 84, "cat_ikki", 0).setScale(1.5);
    ikki.play("cat-ikki-idle");

    const jinora = this.add.sprite(cx - 22, cy - 84, "cat_jinora", 0).setScale(1.5);
    jinora.play("cat-jinora-idle");

    const meelo = this.add.sprite(cx + 22, cy - 84, "cat_meelo", 0).setScale(1.5);
    meelo.play("cat-meelo-idle");

    const pantalones = this.add.sprite(cx + 64, cy - 84, "cat_pantalones", 0).setScale(1.5);
    pantalones.play("cat-pantalones-idle");

    const mahala = this.add.sprite(cx + 120, cy - 88, "mahala", 0).setScale(1.8);
    mahala.play("mahala-idle");

    this.add
      .text(cx, cy - 26, "CHEI'S ADVENTURE", {
        fontFamily: "Trebuchet MS, sans-serif",
        fontSize: "34px",
        fontStyle: "bold",
        color: "#f5c542",
      })
      .setOrigin(0.5);

    this.add
      .text(cx, cy + 8, "El Corazón del Valle", {
        fontFamily: "Trebuchet MS, sans-serif",
        fontSize: "18px",
        color: "#4de3c8",
      })
      .setOrigin(0.5);

    this.add
      .text(
        cx,
        cy + 58,
        "Recupera la reliquia sellada con ayuda de Ikki, Jinora,\nMeelo y Pantalones, y llévala a salvo con Mahala.",
        {
          fontFamily: "Trebuchet MS, sans-serif",
          fontSize: "14px",
          color: "#cfd5e6",
          align: "center",
          lineSpacing: 5,
        }
      )
      .setOrigin(0.5);

    const savedLevel = gameState.save.highestLevel;
    const hasSave = savedLevel > 1;

    const btnY = hasSave ? cy + 104 : cy + 124;
    const startBtn = this.add
      .rectangle(cx, btnY, 220, 40, 0xf5c542)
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
      const contBtn = this.add
        .rectangle(cx, cy + 150, 220, 36, 0x1e253d)
        .setStrokeStyle(2, 0x4de3c8)
        .setInteractive({ useHandCursor: true });

      this.add
        .text(cx, cy + 150, `CONTINUAR (NIVEL ${savedLevel})`, {
          fontFamily: "Trebuchet MS, sans-serif",
          fontSize: "13px",
          fontStyle: "bold",
          color: "#4de3c8",
        })
        .setOrigin(0.5);

      const continueSaved = (): void => {
        sfx.unlock();
        gameState.prepareContinueRun(savedLevel);
        this.scene.launch("HudScene");
        this.scene.start("PlayScene", { levelId: savedLevel });
      };

      contBtn.on("pointerdown", continueSaved);
      this.input.keyboard?.once("keydown-ENTER", continueSaved);
      this.input.keyboard?.once("keydown-SPACE", continueSaved);
    } else {
      this.input.keyboard?.once("keydown-ENTER", launchNewGame);
      this.input.keyboard?.once("keydown-SPACE", launchNewGame);
    }

    this.add
      .text(
        cx,
        cy + 194,
        "Mover: WASD/Flechas · Dash: Shift · Atacar: J · Compañero: Q · Hablar: E",
        {
          fontFamily: "Trebuchet MS, sans-serif",
          fontSize: "11px",
          color: "#8b94ad",
        }
      )
      .setOrigin(0.5);
  }
}
