import Phaser from "phaser";
import { generatePixelArtAssets, registerAnimations } from "../textures/PixelArtFactory";

export class BootScene extends Phaser.Scene {
  constructor() {
    super("BootScene");
  }

  preload(): void {
    this.load.image("portrait_chei", "assets/portraits/chei.png");
    this.load.image("portrait_mahala", "assets/portraits/mahala.png");
    this.load.image("portrait_ikki", "assets/cats/ikki.png");
    this.load.image("portrait_jinora", "assets/cats/jinora.png");
    this.load.image("portrait_meelo", "assets/cats/meelo.png");
    this.load.image("portrait_pantalones", "assets/cats/pantalones.png");
  }

  create(): void {
    generatePixelArtAssets(this);
    registerAnimations(this);
    this.scene.start("TitleScene");
  }
}
