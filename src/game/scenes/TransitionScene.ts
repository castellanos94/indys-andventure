import Phaser from "phaser";
import { LEVEL_DEFINITIONS } from "../levels/levelDefinitions";
import { COMPANION_CATALOG, gameState, type CatId } from "../state/GameState";
import { sfx } from "../audio/RetroSfx";
import { isCompactWidth } from "../ui/ResponsiveLayout";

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

    const w = this.scale.width;
    const h = this.scale.height;
    const cx = w / 2;
    const compact = isCompactWidth(w);
    this.cameras.main.setBackgroundColor("#101322");
    this.cameras.main.fadeIn(320, 10, 12, 22);

    this.add
      .text(cx, 30, levelDef.chapterLabel.toUpperCase(), {
        fontFamily: "Trebuchet MS, sans-serif",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#4de3c8",
      })
      .setOrigin(0.5);

    this.add
      .text(cx, 54, levelDef.transitionNote.heading, {
        fontFamily: "Trebuchet MS, sans-serif",
        fontSize: compact ? "18px" : "22px",
        fontStyle: "bold",
        color: "#f5c542",
        align: "center",
        wordWrap: { width: w - 24 },
      })
      .setOrigin(0.5);

    // Explorer logbook card
    const boxW = compact ? w - 24 : Math.min(576, w - 64);
    const boxH = compact ? 134 : 118;
    const boxX = cx - boxW / 2;
    const boxY = 80;
    const noteBox = this.add.graphics();
    noteBox.fillStyle(0x181d33, 0.95);
    noteBox.lineStyle(2, 0x4de3c8, 0.9);
    noteBox.fillRoundedRect(boxX, boxY, boxW, boxH, 10);
    noteBox.strokeRoundedRect(boxX, boxY, boxW, boxH, 10);

    const imgSize = compact ? 58 : 84;
    this.add
      .image(boxX + (compact ? 42 : 56), boxY + boxH / 2, levelDef.transitionNote.portraitKey)
      .setDisplaySize(imgSize, imgSize);

    const textX = boxX + (compact ? 82 : 114);
    this.add.text(textX, boxY + 12, levelDef.transitionNote.speaker, {
      fontFamily: "Trebuchet MS, sans-serif",
      fontSize: "13px",
      fontStyle: "bold",
      color: "#f5c542",
    });

    this.add.text(textX, boxY + 34, levelDef.transitionNote.text, {
      fontFamily: "Trebuchet MS, sans-serif",
      fontSize: compact ? "12px" : "13px",
      color: "#eaeaf2",
      wordWrap: { width: boxW - (textX - boxX) - 14 },
      lineSpacing: 4,
    });

    const statsY = boxY + boxH + 14;
    this.add
      .text(cx, statsY, `Piezas de la ofrenda: ${snap.offeringPieces}/3  ·  Monedas: ${snap.coins}`, {
        fontFamily: "Trebuchet MS, sans-serif",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#59e385",
      })
      .setOrigin(0.5);

    // Companion selector
    const promptY = statsY + 26;
    this.add
      .text(cx, promptY, "Elige quién te acompañará en la siguiente zona:", {
        fontFamily: "Trebuchet MS, sans-serif",
        fontSize: compact ? "12px" : "13px",
        fontStyle: "bold",
        color: "#dfe4f2",
        align: "center",
        wordWrap: { width: w - 24 },
      })
      .setOrigin(0.5);

    const unlocked = snap.unlockedCompanions;
    if (!snap.activeCompanion && unlocked.length > 0) {
      gameState.setActiveCompanion(unlocked[0]);
    }

    const useGrid = compact && unlocked.length > 2;
    let cardsBottomY = promptY + 40;

    if (useGrid) {
      const gap = 12;
      const cardW = Math.min(168, Math.floor((w - 36 - gap) / 2));
      const cardH = 74;
      const rowStartX = cx - (cardW + gap) / 2;
      const topRowY = promptY + 52;

      unlocked.forEach((catId, idx) => {
        const meta = COMPANION_CATALOG[catId];
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const cardX = rowStartX + col * (cardW + gap);
        const cardY = topRowY + row * (cardH + gap);

        const bg = this.add
          .rectangle(cardX, cardY, cardW, cardH, 0x1b2036)
          .setStrokeStyle(2, 0x3b4366)
          .setInteractive({ useHandCursor: true });

        this.add.image(cardX, cardY - 10, meta.portraitKey).setDisplaySize(44, 44);
        this.add
          .text(cardX, cardY + 22, meta.name, {
            fontFamily: "Trebuchet MS, sans-serif",
            fontSize: "12px",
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

      const rows = Math.ceil(unlocked.length / 2);
      cardsBottomY = topRowY + (rows - 1) * (cardH + gap) + cardH / 2;
    } else {
      const cardW = 128;
      const gap = 14;
      const totalW = unlocked.length * cardW + Math.max(0, unlocked.length - 1) * gap;
      const startX = cx - totalW / 2 + cardW / 2;
      const cardY = promptY + 66;

      unlocked.forEach((catId, idx) => {
        const meta = COMPANION_CATALOG[catId];
        const cardX = startX + idx * (cardW + gap);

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

      cardsBottomY = cardY + 46;
    }

    const bannerY = cardsBottomY + 22;
    this.skillBanner = this.add
      .text(cx, bannerY, "", {
        fontFamily: "Trebuchet MS, sans-serif",
        fontSize: "12px",
        color: "#a7b1c2",
        align: "center",
        wordWrap: { width: w - 28 },
      })
      .setOrigin(0.5);

    this.refreshSelection();

    const btnY = Math.min(h - 32, Math.max(428, bannerY + 48));
    const nextLabel = levelDef.nextLevelId ? "CONTINUAR AL NIVEL " + levelDef.nextLevelId : "FINALIZAR DEMO";
    const btn = this.add
      .rectangle(cx, btnY, Math.min(250, w - 40), 42, 0xf5c542)
      .setInteractive({ useHandCursor: true });

    this.add
      .text(cx, btnY, nextLabel, {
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
