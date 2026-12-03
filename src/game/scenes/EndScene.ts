import Phaser from "phaser";
import { formatDuration, formatHearts, gameState, HEART_UNITS } from "../state/GameState";
import { sfx } from "../audio/RetroSfx";

interface EndSceneData {
  won: boolean;
  campaignComplete?: boolean;
}

export class EndScene extends Phaser.Scene {
  constructor() {
    super("EndScene");
  }

  create(data: EndSceneData): void {
    const won = data?.won ?? false;
    const campaignComplete = data?.campaignComplete ?? false;
    const cx = this.scale.width / 2;
    const cy = this.scale.height / 2;

    sfx.setBiomeMusic(null);
    this.cameras.main.setBackgroundColor("#101322");
    this.cameras.main.fadeIn(350, 10, 12, 22);

    const snap = gameState.snapshot;
    const save = gameState.save;
    const maxHearts = Math.ceil(snap.maxHp / HEART_UNITS);

    this.add
      .text(
        cx,
        cy - 155,
        campaignComplete
          ? "¡EL VALLE HA SIDO RESTAURADO!"
          : won
            ? "¡EXPEDICIÓN COMPLETADA!"
            : "FIN DE LA EXPEDICIÓN",
        {
          fontFamily: "Trebuchet MS, sans-serif",
          fontSize: "27px",
          fontStyle: "bold",
          color: won ? "#4de3c8" : "#ff6b6b",
        }
      )
      .setOrigin(0.5);

    if (won) {
      const portraits = [
        "portrait_chei",
        "portrait_ikki",
        "portrait_jinora",
        "portrait_meelo",
        "portrait_pantalones",
      ];
      portraits.forEach((key, idx) => {
        const px = cx - 136 + idx * 68;
        this.add.image(px, cy - 82, key).setDisplaySize(58, 58);
      });
    }

    const bestTimeStr =
      save.bestTimeMs !== null ? `  ·  Récord: ${formatDuration(save.bestTimeMs)}` : "";
    const summary = won
      ? `Chei, Ikki, Jinora, Meelo y Pantalones entregaron el Corazón del Valle.\n\nTiempo: ${formatDuration(snap.runElapsedMs)}${bestTimeStr}\nCorazones: ${formatHearts(snap.hp)}/${maxHearts}  ·  Monedas: ${snap.coins}  ·  Cascabeles: ${snap.treats}  ·  Mimos: ${snap.catsPetted}`
      : `Los guardianes detuvieron a Chei.\n\nNivel alcanzado: ${snap.levelTitle}  ·  Fragmentos: ${snap.offeringPieces}/3\nMonedas: ${snap.coins}  ·  Cascabeles: ${snap.treats}  ·  Mimos: ${snap.catsPetted}`;

    this.add
      .text(cx, won ? cy + 8 : cy - 18, summary, {
        fontFamily: "Trebuchet MS, sans-serif",
        fontSize: "14px",
        color: "#dfe4f2",
        align: "center",
        lineSpacing: 6,
      })
      .setOrigin(0.5);

    const retryBtn = this.add
      .rectangle(cx - 108, cy + 115, 196, 42, 0xf5c542)
      .setInteractive({ useHandCursor: true });

    this.add
      .text(cx - 108, cy + 115, "JUGAR DE NUEVO", {
        fontFamily: "Trebuchet MS, sans-serif",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#101322",
      })
      .setOrigin(0.5);

    const menuBtn = this.add
      .rectangle(cx + 108, cy + 115, 196, 42, 0x1e253d)
      .setStrokeStyle(2, 0x4de3c8)
      .setInteractive({ useHandCursor: true });

    this.add
      .text(cx + 108, cy + 115, "MENÚ PRINCIPAL", {
        fontFamily: "Trebuchet MS, sans-serif",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#4de3c8",
      })
      .setOrigin(0.5);

    const restart = (): void => {
      sfx.unlock();
      gameState.resetRun();
      this.scene.launch("HudScene");
      this.scene.start("PlayScene", { levelId: 1 });
    };

    const goMenu = (): void => {
      sfx.unlock();
      this.scene.start("TitleScene");
    };

    retryBtn.on("pointerdown", restart);
    menuBtn.on("pointerdown", goMenu);

    this.input.keyboard?.once("keydown-ENTER", restart);
    this.input.keyboard?.once("keydown-SPACE", restart);
    this.input.keyboard?.once("keydown-R", restart);
  }
}
