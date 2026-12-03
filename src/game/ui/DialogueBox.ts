import Phaser from "phaser";
import { sfx } from "../audio/RetroSfx";
import { GAME_EVENTS } from "../state/GameState";

export interface DialogueLine {
  speaker: string;
  portraitKey?: string;
  text: string;
}

export class DialogueBox {
  private scene: Phaser.Scene;
  private container: Phaser.GameObjects.Container;
  private portrait: Phaser.GameObjects.Image;
  private speakerText: Phaser.GameObjects.Text;
  private bodyText: Phaser.GameObjects.Text;
  private hintText: Phaser.GameObjects.Text;

  private queue: DialogueLine[] = [];
  private active = false;
  private onComplete?: () => void;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;

    const width = scene.scale.width;
    const height = scene.scale.height;
    const boxW = width - 48;
    const boxH = 112;
    const boxX = 24;
    const boxY = height - boxH - 18;

    this.container = scene.add.container(boxX, boxY).setDepth(50).setVisible(false);
    this.container.setScrollFactor(0);

    const bg = scene.add.graphics().setScrollFactor(0);
    bg.fillStyle(0x101322, 0.94);
    bg.lineStyle(3, 0xf5c542, 1);
    bg.fillRoundedRect(0, 0, boxW, boxH, 8);
    bg.strokeRoundedRect(0, 0, boxW, boxH, 8);
    this.container.add(bg);

    const portraitFrame = scene.add.graphics();
    portraitFrame.fillStyle(0x1e2238, 1);
    portraitFrame.lineStyle(2, 0x5c638a, 1);
    portraitFrame.fillRoundedRect(14, 16, 72, 72, 6);
    portraitFrame.strokeRoundedRect(14, 16, 72, 72, 6);
    this.container.add(portraitFrame);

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
      wordWrap: { width: boxW - 120 },
      lineSpacing: 4,
    });
    this.container.add(this.bodyText);

    this.hintText = scene.add.text(boxW - 16, boxH - 14, "Tocar / [E / Espacio] Continuar ▶", {
      fontFamily: "Trebuchet MS, sans-serif",
      fontSize: "11px",
      color: "#a7b1c2",
    });
    this.hintText.setOrigin(1, 1);
    this.container.add(this.hintText);

    // Full playfield tap target below the top HUD bar (setScrollFactor(0) directly on child for hitTest)
    const tapZone = scene.add
      .zone(-boxX, 46 - boxY, width, height - 46)
      .setOrigin(0)
      .setScrollFactor(0)
      .setInteractive({ useHandCursor: true });
    tapZone.on("pointerdown", () => {
      if (this.active) this.advance();
    });
    this.container.add(tapZone);
    this.container.setScrollFactor(0);

    GAME_EVENTS.emit("dialogueState", false);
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
      this.portrait.setTexture(line.portraitKey).setDisplaySize(64, 64).setVisible(true);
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
