import Phaser from "phaser";
import { BootScene } from "./game/scenes/BootScene";
import { TitleScene } from "./game/scenes/TitleScene";
import { HudScene } from "./game/scenes/HudScene";
import { Level1Scene } from "./game/scenes/Level1Scene";
import { Level2Scene } from "./game/scenes/Level2Scene";
import { EndScene } from "./game/scenes/EndScene";

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: "app",
  width: 640,
  height: 480,
  backgroundColor: "#101322",
  pixelArt: true,
  roundPixels: true,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  input: {
    activePointers: 3,
  },
  physics: {
    default: "arcade",
    arcade: {
      gravity: { x: 0, y: 0 },
      debug: false,
    },
  },
  scene: [BootScene, TitleScene, Level1Scene, Level2Scene, HudScene, EndScene],
};

new Phaser.Game(config);
