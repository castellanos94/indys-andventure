import Phaser from "phaser";
import { generatePixelArtAssets, registerAnimations } from "../textures/PixelArtFactory";

export class BootScene extends Phaser.Scene {
  constructor() {
    super("BootScene");
  }

  create(): void {
    generatePixelArtAssets(this);
    registerAnimations(this);
    this.scene.start("TitleScene");
  }
}
