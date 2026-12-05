import Phaser from "phaser";
import { BootScene } from "./game/scenes/BootScene";
import { TitleScene } from "./game/scenes/TitleScene";
import { HudScene } from "./game/scenes/HudScene";
import { PlayScene } from "./game/scenes/PlayScene";
import { TransitionScene } from "./game/scenes/TransitionScene";
import { EndScene } from "./game/scenes/EndScene";
import { isMobileViewport } from "./game/ui/ResponsiveLayout";

const mobile = isMobileViewport();
if (!mobile) {
  document.body.classList.add("desktop-frame");
}

const minDim = Math.min(window.innerWidth, window.innerHeight);
const baseWidth = mobile ? (minDim < 700 ? 360 : 520) : 640;

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: "app",
  width: baseWidth,
  height: 480,
  backgroundColor: "#101322",
  pixelArt: true,
  roundPixels: true,
  scale: {
    mode: mobile ? Phaser.Scale.EXPAND : Phaser.Scale.FIT,
    autoCenter: mobile ? Phaser.Scale.NO_CENTER : Phaser.Scale.CENTER_BOTH,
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
  scene: [BootScene, TitleScene, PlayScene, TransitionScene, HudScene, EndScene],
};

new Phaser.Game(config);
