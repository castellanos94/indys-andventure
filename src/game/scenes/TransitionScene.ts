import Phaser from "phaser";
import { LEVEL_DEFINITIONS } from "../levels/levelDefinitions";
import { COMPANION_CATALOG, gameState, type CatId } from "../state/GameState";
import { sfx } from "../audio/RetroSfx";

interface TransitionSceneData {
  completedLevelId: number;
}

export class TransitionScene extends Phaser.Scene {
  private cards: Map<CatId, Phaser.GameObjects.Rectangle> = new Map();
  private skillBanner!: Phaser.GameObjects.Text;

  constructor() {
    super("TransitionScene");
  }

  create(data: TransitionSceneData): void {
    this.cards.clear();
    const levelDef = LEVEL_DEFINITIONS[data?.completedLevelId ?? 1] ?? LEVEL_DEFINITIONS[1];
    const snap = gameState.snapshot;

    const cx = this.scale.width / 2;
    this.cameras.main.setBackgroundColor("#101322");
    this.cameras.main.fadeIn(320, 10, 12, 22);

    this.add
      .text(cx, 32, levelDef.chapterLabel.toUpperCase(), {
        fontFamily: "Trebuchet MS, sans-serif",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#4de3c8",
      })
      .setOrigin(0.5);

    this.add
      .text(cx, 56, levelDef.transitionNote.heading, {
        fontFamily: "Trebuchet MS, sans-serif",
        fontSize: "22px",
        fontStyle: "bold",
        color: "#f5c542",
      })
      .setOrigin(0.5);

    // Explorer logbook card
    const noteBox = this.add.graphics();
    noteBox.fillStyle(0x181d33, 0.95);
    noteBox.lineStyle(2, 0x4de3c8, 0.9);
    noteBox.fillRoundedRect(32, 82, 576, 118, 10);
    noteBox.strokeRoundedRect(32, 82, 576, 118, 10);

    this.add
      .image(88, 141, levelDef.transitionNote.portraitKey)
      .setDisplaySize(84, 84);

    this.add.text(146, 94, levelDef.transitionNote.speaker, {
      fontFamily: "Trebuchet MS, sans-serif",
      fontSize: "13px",
      fontStyle: "bold",
      color: "#f5c542",
    });

    this.add.text(146, 116, levelDef.transitionNote.text, {
      fontFamily: "Trebuchet MS, sans-serif",
      fontSize: "13px",
      color: "#eaeaf2",
      wordWrap: { width: 444 },
      lineSpacing: 4,
    });

    this.add
      .text(cx, 214, `Piezas de la ofrenda: ${snap.offeringPieces}/3  ·  Monedas: ${snap.coins}`, {
        fontFamily: "Trebuchet MS, sans-serif",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#59e385",
      })
      .setOrigin(0.5);

    // Companion selector
    this.add
      .text(cx, 242, "Elige quién te acompañará en la siguiente zona:", {
        fontFamily: "Trebuchet MS, sans-serif",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#dfe4f2",
      })
      .setOrigin(0.5);

    const unlocked = snap.unlockedCompanions;
    if (!snap.activeCompanion && unlocked.length > 0) {
      gameState.setActiveCompanion(unlocked[0]);
    }
    const cardW = 128;
    const gap = 14;
    const totalW = unlocked.length * cardW + Math.max(0, unlocked.length - 1) * gap;
    const startX = cx - totalW / 2 + cardW / 2;

    unlocked.forEach((catId, idx) => {
      const meta = COMPANION_CATALOG[catId];
      const cardX = startX + idx * (cardW + gap);
      const cardY = 308;

      const bg = this.add
        .rectangle(cardX, cardY, cardW, 92, 0x1b2036)
        .setStrokeStyle(2, 0x3b4366)
        .setInteractive({ useHandCursor: true });

      this.add.image(cardX, cardY - 12, meta.portraitKey).setDisplaySize(52, 52);
      this.add
        .text(cardX, cardY + 26, meta.name, {
          fontFamily: "Trebuchet MS, sans-serif",
          fontSize: "13px",
          fontStyle: "bold",
          color: "#eaeaf2",
        })
        .setOrigin(0.5);

      bg.on("pointerdown", () => {
        sfx.meow();
        gameState.setActiveCompanion(catId);
        this.refreshSelection();
      });

      this.cards.set(catId, bg);
    });

    this.skillBanner = this.add
      .text(cx, 374, "", {
        fontFamily: "Trebuchet MS, sans-serif",
        fontSize: "12px",
        color: "#a7b1c2",
        align: "center",
      })
      .setOrigin(0.5);

    this.refreshSelection();

    const nextLabel = levelDef.nextLevelId ? "CONTINUAR AL NIVEL " + levelDef.nextLevelId : "FINALIZAR DEMO";
    const btn = this.add
      .rectangle(cx, 428, 250, 42, 0xf5c542)
      .setInteractive({ useHandCursor: true });

    this.add
      .text(cx, 428, nextLabel, {
        fontFamily: "Trebuchet MS, sans-serif",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#101322",
      })
      .setOrigin(0.5);

    const proceed = (): void => {
      sfx.unlock();
      if (levelDef.nextLevelId) {
        this.scene.resume("HudScene");
        this.scene.start("PlayScene", { levelId: levelDef.nextLevelId });
      } else {
        this.scene.stop("HudScene");
        this.scene.start("EndScene", { won: true });
      }
    };

    btn.on("pointerdown", proceed);
    btn.on("pointerover", () => btn.setFillStyle(0xffda6b));
    btn.on("pointerout", () => btn.setFillStyle(0xf5c542));

    this.input.keyboard?.once("keydown-ENTER", proceed);
    this.input.keyboard?.once("keydown-SPACE", proceed);
  }

  private refreshSelection(): void {
    const active = gameState.snapshot.activeCompanion;
    this.cards.forEach((rect, catId) => {
      const selected = catId === active;
      rect.setFillStyle(selected ? 0x263252 : 0x1b2036);
      rect.setStrokeStyle(selected ? 3 : 2, selected ? 0xf5c542 : 0x3b4366);
    });

    if (active) {
      const meta = COMPANION_CATALOG[active];
      this.skillBanner.setText(`${meta.name} — ${meta.skillName} [Q]: ${meta.skillSummary}`);
    } else {
      this.skillBanner.setText("Toca un gato para seleccionarlo como compañero [Q]");
    }
  }
}
