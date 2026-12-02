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

    // Decorative characters preview
    const indy = this.add.sprite(cx - 56, cy - 88, "indy", 0).setScale(2);
    indy.play("indy-walk");

    const cat = this.add.sprite(cx, cy - 84, "cat_guide", 0).setScale(1.75);
    cat.play("cat-idle");

    const mahala = this.add.sprite(cx + 56, cy - 88, "mahala", 0).setScale(2);
    mahala.play("mahala-idle");

    this.add
      .text(cx, cy - 26, "INDY'S ADVENTURE", {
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
        "Recupera la reliquia sellada junto a tu Gato Guía\ny llévala a salvo con Mahala al otro lado del bosque.",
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
        "Mover: WASD / Flechas  ·  Dash: Shift  ·  Hablar: E  ·  Silenciar: M",
        {
          fontFamily: "Trebuchet MS, sans-serif",
          fontSize: "12px",
          color: "#8b94ad",
        }
      )
      .setOrigin(0.5);

    const launchGame = (): void => {
      sfx.unlock();
      gameState.resetRun();
      this.scene.launch("HudScene");
      this.scene.start("Level1Scene");
    };

    startBtn.on("pointerdown", launchGame);
    startBtn.on("pointerover", () => startBtn.setFillStyle(0xffda6b));
    startBtn.on("pointerout", () => startBtn.setFillStyle(0xf5c542));

    this.input.keyboard?.once("keydown-ENTER", launchGame);
    this.input.keyboard?.once("keydown-SPACE", launchGame);
  }
}
