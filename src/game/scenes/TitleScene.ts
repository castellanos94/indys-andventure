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

    const startBtn = this.add
      .rectangle(cx, cy + 124, 210, 44, 0xf5c542)
      .setInteractive({ useHandCursor: true });

    this.add
      .text(cx, cy + 124, "COMENZAR AVENTURA", {
        fontFamily: "Trebuchet MS, sans-serif",
        fontSize: "15px",
        fontStyle: "bold",
        color: "#101322",
      })
      .setOrigin(0.5);

    this.add
      .text(
        cx,
        cy + 178,
        "Mover: WASD/Flechas · Dash: Shift · Atacar: J · Compañero: Q · Hablar: E",
        {
          fontFamily: "Trebuchet MS, sans-serif",
          fontSize: "11px",
          color: "#8b94ad",
        }
      )
      .setOrigin(0.5);

    const launchGame = (): void => {
      sfx.unlock();
      gameState.resetRun();
      this.scene.launch("HudScene");
      this.scene.start("PlayScene", { levelId: 1 });
    };

    startBtn.on("pointerdown", launchGame);
    startBtn.on("pointerover", () => startBtn.setFillStyle(0xffda6b));
    startBtn.on("pointerout", () => startBtn.setFillStyle(0xf5c542));

    this.input.keyboard?.once("keydown-ENTER", launchGame);
    this.input.keyboard?.once("keydown-SPACE", launchGame);
  }
}
