import Phaser from "phaser";
import { sfx } from "../audio/RetroSfx";
import { GAME_EVENTS } from "../state/GameState";
import { getHudHeight, isCompactWidth } from "./ResponsiveLayout";

export interface DialogueLine {
  speaker: string;
  portraitKey?: string;
  text: string;
}

export class DialogueBox {
  private scene: Phaser.Scene;
  private container: Phaser.GameObjects.Container;
  private bg: Phaser.GameObjects.Graphics;
  private portraitFrame: Phaser.GameObjects.Graphics;
  private portrait: Phaser.GameObjects.Image;
  private speakerText: Phaser.GameObjects.Text;
  private bodyText: Phaser.GameObjects.Text;
  private hintText: Phaser.GameObjects.Text;
  private tapZone: Phaser.GameObjects.Zone;

  private queue: DialogueLine[] = [];
  private active = false;
  private onComplete?: () => void;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;

    this.container = scene.add.container(0, 0).setDepth(50).setVisible(false);
    this.container.setScrollFactor(0);

    this.bg = scene.add.graphics().setScrollFactor(0);
    this.container.add(this.bg);

    this.portraitFrame = scene.add.graphics();
    this.container.add(this.portraitFrame);

    this.portrait = scene.add.image(50, 52, "portrait_ikki").setDisplaySize(64, 64);
    this.container.add(this.portrait);

    this.speakerText = scene.add.text(102, 14, "", {
      fontFamily: "Trebuchet MS, sans-serif",
      fontSize: "15px",
      fontStyle: "bold",
      color: "#f5c542",
    });
    this.container.add(this.speakerText);

    this.bodyText = scene.add.text(102, 38, "", {
      fontFamily: "Trebuchet MS, sans-serif",
      fontSize: "14px",
      color: "#eaeaf2",
      wordWrap: { width: 400 },
      lineSpacing: 4,
    });
    this.container.add(this.bodyText);

    this.hintText = scene.add.text(0, 0, "Tocar / [E / Espacio] Continuar ▶", {
      fontFamily: "Trebuchet MS, sans-serif",
      fontSize: "11px",
      color: "#a7b1c2",
    });
    this.hintText.setOrigin(1, 1);
    this.container.add(this.hintText);

    // Full playfield tap target below the top HUD bar (setScrollFactor(0) directly on child for hitTest)
    this.tapZone = scene.add
      .zone(0, 0, 10, 10)
      .setOrigin(0)
      .setScrollFactor(0)
      .setInteractive({ useHandCursor: true });
    this.tapZone.on("pointerdown", () => {
      if (this.active) this.advance();
    });
    this.container.add(this.tapZone);
    this.container.setScrollFactor(0);

    this.layout(scene.scale.width, scene.scale.height);
    const onResize = (gameSize: Phaser.Structs.Size): void => {
      this.layout(gameSize.width, gameSize.height);
    };
    scene.scale.on("resize", onResize);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      scene.scale.off("resize", onResize);
    });

    GAME_EVENTS.emit("dialogueState", false);
  }

  private layout(width: number, height: number): void {
    const compact = isCompactWidth(width);
    const marginX = compact ? 10 : 24;
    const boxW = width - marginX * 2;
    const boxH = compact ? 124 : 112;
    const boxX = marginX;
    const boxY = height - boxH - (compact ? 14 : 18);

    this.container.setPosition(boxX, boxY);

    this.bg.clear();
    this.bg.fillStyle(0x101322, 0.94);
    this.bg.lineStyle(3, 0xf5c542, 1);
    this.bg.fillRoundedRect(0, 0, boxW, boxH, 8);
    this.bg.strokeRoundedRect(0, 0, boxW, boxH, 8);

    const frameSize = compact ? 60 : 72;
    const frameX = compact ? 10 : 14;
    const frameY = compact ? 14 : 16;
    const imgSize = compact ? 52 : 64;
    this.portraitFrame.clear();
    this.portraitFrame.fillStyle(0x1e2238, 1);
    this.portraitFrame.lineStyle(2, 0x5c638a, 1);
    this.portraitFrame.fillRoundedRect(frameX, frameY, frameSize, frameSize, 6);
    this.portraitFrame.strokeRoundedRect(frameX, frameY, frameSize, frameSize, 6);

    this.portrait.setPosition(frameX + frameSize / 2, frameY + frameSize / 2).setDisplaySize(imgSize, imgSize);

    const textX = frameX + frameSize + (compact ? 12 : 16);
    this.speakerText.setPosition(textX, compact ? 12 : 14).setFontSize(compact ? 14 : 15);
    this.bodyText
      .setPosition(textX, compact ? 34 : 38)
      .setFontSize(compact ? 13 : 14)
      .setWordWrapWidth(boxW - textX - 14);
    this.hintText.setPosition(boxW - 14, boxH - 10).setFontSize(compact ? 10 : 11);

    const hudBottom = getHudHeight(width) + 4;
    this.tapZone.setPosition(-boxX, hudBottom - boxY).setSize(width, height - hudBottom);
  }

  get isOpen(): boolean {
    return this.active;
  }

  start(lines: DialogueLine[], onComplete?: () => void): void {
    if (lines.length === 0) return;
    this.queue = [...lines];
    this.onComplete = onComplete;
    this.active = true;
    this.container.setVisible(true);
    GAME_EVENTS.emit("dialogueState", true);
    this.showCurrentLine();
  }

  advance(): void {
    if (!this.active) return;
    this.queue.shift();
    if (this.queue.length === 0) {
      this.close();
      return;
    }
    this.showCurrentLine();
  }

  private showCurrentLine(): void {
    const line = this.queue[0];
    this.speakerText.setText(line.speaker);
    this.bodyText.setText(line.text);
    if (line.portraitKey && this.scene.textures.exists(line.portraitKey)) {
      const imgSize = isCompactWidth(this.scene.scale.width) ? 52 : 64;
      this.portrait.setTexture(line.portraitKey).setDisplaySize(imgSize, imgSize).setVisible(true);
    } else {
      this.portrait.setVisible(false);
    }
    this.hintText.setText(
      this.queue.length > 1
        ? "Tocar / [E / Espacio] Siguiente ▶"
        : "Tocar / [E / Espacio] Cerrar ✕"
    );
    sfx.dialogueBlip();
  }

  private close(): void {
    this.active = false;
    this.container.setVisible(false);
    GAME_EVENTS.emit("dialogueState", false);
    const cb = this.onComplete;
    this.onComplete = undefined;
    if (cb) cb();
  }
}
