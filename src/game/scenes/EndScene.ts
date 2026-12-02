import Phaser from "phaser";
import { formatHearts, gameState, MAX_HEARTS } from "../state/GameState";
import { sfx } from "../audio/RetroSfx";

interface EndSceneData {
  won: boolean;
}

export class EndScene extends Phaser.Scene {
  constructor() {
    super("EndScene");
  }

  create(data: EndSceneData): void {
    const won = data?.won ?? false;
    const cx = this.scale.width / 2;
    const cy = this.scale.height / 2;

    this.cameras.main.setBackgroundColor("#101322");
    this.cameras.main.fadeIn(350, 10, 12, 22);

    const snap = gameState.snapshot;

    this.add
      .text(cx, cy - 95, won ? "¡RELIQUIA ENTREGADA!" : "FIN DE LA EXPEDICIÓN", {
        fontFamily: "Trebuchet MS, sans-serif",
        fontSize: "30px",
        fontStyle: "bold",
        color: won ? "#4de3c8" : "#ff6b6b",
      })
      .setOrigin(0.5);

    const summary = won
      ? `Chei y Mahala protegieron el Corazón del Valle.\n\nCorazones restantes: ${formatHearts(snap.hp)}/${MAX_HEARTS}  ·  Mimos al gato: ${snap.catsPetted}\n(Próximamente: Nivel 3 Catacumbas y Nivel 4 Jefe Final)`
      : `Los guardianes detuvieron a Chei.\n\nNivel alcanzado: ${snap.levelTitle}  ·  Mimos al gato: ${snap.catsPetted}`;

    this.add
      .text(cx, cy - 10, summary, {
        fontFamily: "Trebuchet MS, sans-serif",
        fontSize: "15px",
        color: "#dfe4f2",
        align: "center",
        lineSpacing: 6,
      })
      .setOrigin(0.5);

    const retryBtn = this.add
      .rectangle(cx, cy + 95, 210, 44, 0xf5c542)
      .setInteractive({ useHandCursor: true });

    this.add
      .text(cx, cy + 95, "JUGAR DE NUEVO", {
        fontFamily: "Trebuchet MS, sans-serif",
        fontSize: "15px",
        fontStyle: "bold",
        color: "#101322",
      })
      .setOrigin(0.5);

    const restart = (): void => {
      sfx.unlock();
      gameState.resetRun();
      this.scene.launch("HudScene");
      this.scene.start("Level1Scene");
    };

    retryBtn.on("pointerdown", restart);
    retryBtn.on("pointerover", () => retryBtn.setFillStyle(0xffda6b));
    retryBtn.on("pointerout", () => retryBtn.setFillStyle(0xf5c542));

    this.input.keyboard?.once("keydown-ENTER", restart);
    this.input.keyboard?.once("keydown-SPACE", restart);
    this.input.keyboard?.once("keydown-R", restart);
  }
}
