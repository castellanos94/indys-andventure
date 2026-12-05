import Phaser from "phaser";
import { formatDuration, formatHearts, gameState, HEART_UNITS } from "../state/GameState";
import { sfx } from "../audio/RetroSfx";
import { isCompactWidth } from "../ui/ResponsiveLayout";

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
    const w = this.scale.width;
    const cx = w / 2;
    const cy = this.scale.height / 2;
    const compact = isCompactWidth(w);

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
          fontSize: compact ? "21px" : "27px",
          fontStyle: "bold",
          color: won ? "#4de3c8" : "#ff6b6b",
          align: "center",
          wordWrap: { width: w - 28 },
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
      const step = compact ? 58 : 68;
      const size = compact ? 48 : 58;
      const startX = cx - ((portraits.length - 1) * step) / 2;
      portraits.forEach((key, idx) => {
        const px = startX + idx * step;
        this.add.image(px, cy - 82, key).setDisplaySize(size, size);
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
        fontSize: compact ? "13px" : "14px",
        color: "#dfe4f2",
        align: "center",
        wordWrap: { width: w - 32 },
        lineSpacing: 6,
      })
      .setOrigin(0.5);

    const retryX = compact ? cx : cx - 108;
    const retryY = compact ? cy + 94 : cy + 115;
    const menuX = compact ? cx : cx + 108;
    const menuY = compact ? cy + 148 : cy + 115;
    const btnW = compact ? 216 : 196;

    const retryBtn = this.add
      .rectangle(retryX, retryY, btnW, 42, 0xf5c542)
      .setInteractive({ useHandCursor: true });

    this.add
      .text(retryX, retryY, "JUGAR DE NUEVO", {
        fontFamily: "Trebuchet MS, sans-serif",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#101322",
      })
      .setOrigin(0.5);

    const menuBtn = this.add
      .rectangle(menuX, menuY, btnW, 42, 0x1e253d)
      .setStrokeStyle(2, 0x4de3c8)
      .setInteractive({ useHandCursor: true });

    this.add
      .text(menuX, menuY, "MENÚ PRINCIPAL", {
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

    const onResize = (): void => {
      if (this.scene.isActive()) {
        this.scene.restart(data);
      }
    };
    this.scale.on("resize", onResize);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off("resize", onResize);
    });
  }
}
