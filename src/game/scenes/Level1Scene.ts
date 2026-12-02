import Phaser from "phaser";
import { Player } from "../entities/Player";
import {
  applyEnemyContactDamage,
  buildGridMap,
  spawnEnemy,
  TILE_SIZE,
  updateEnemyBehavior,
  type EnemyConfig,
} from "../levels/levelBuilder";
import { gameState } from "../state/GameState";
import { sfx } from "../audio/RetroSfx";
import { DialogueBox } from "../ui/DialogueBox";

const LEVEL1_MAP = [
  "########################",
  "########################",
  "#......#........#......#",
  "#......#........#......#",
  "#......#...##...#......#",
  "#..........##..........#",
  "####..############..####",
  "#......................#",
  "#......................#",
  "#....##..........##....#",
  "#....##..........##....#",
  "#......................#",
  "#.........####.........#",
  "#......................#",
  "#......................#",
  "########################",
];

export class Level1Scene extends Phaser.Scene {
  private player!: Player;
  private dialogue!: DialogueBox;
  private enemies: EnemyConfig[] = [];
  private catGuide!: Phaser.GameObjects.Sprite;
  private catPrompt!: Phaser.GameObjects.Text;
  private door!: Phaser.Physics.Arcade.Sprite;
  private interactKey!: Phaser.Input.Keyboard.Key;
  private spaceKey!: Phaser.Input.Keyboard.Key;

  private catGreeted = false;
  private catHealedOnce = false;
  private doorUnlocked = false;
  private transitioning = false;

  constructor() {
    super("Level1Scene");
  }

  create(): void {
    this.enemies = [];
    this.catGreeted = false;
    this.catHealedOnce = false;
    this.doorUnlocked = false;
    this.transitioning = false;

    gameState.enterLevel(
      1,
      "1. La Cámara del Tesoro",
      "Habla con tu Gato Guía [E] y busca la llave"
    );

    const { walls, worldWidth, worldHeight } = buildGridMap(
      this,
      LEVEL1_MAP,
      "tile_dungeon_floor",
      "tile_dungeon_wall"
    );

    // Player spawn
    this.player = new Player(this, 2.5 * TILE_SIZE, 13.5 * TILE_SIZE);
    this.physics.add.collider(this.player.sprite, walls);

    // Cat Guide NPC (tutorial advisor)
    this.catGuide = this.add.sprite(4.5 * TILE_SIZE, 13.5 * TILE_SIZE, "cat_guide", 0).setDepth(9);
    this.catGuide.play("cat-idle");
    this.catPrompt = this.add
      .text(this.catGuide.x, this.catGuide.y - 24, "[E] Miau!", {
        fontFamily: "Trebuchet MS, sans-serif",
        fontSize: "11px",
        fontStyle: "bold",
        color: "#f5c542",
        backgroundColor: "#101322cc",
        padding: { x: 4, y: 2 },
      })
      .setOrigin(0.5)
      .setDepth(12);

    // Key item
    const keyItem = this.physics.add
      .sprite(20.5 * TILE_SIZE, 13.5 * TILE_SIZE, "item_key")
      .setDepth(7);
    this.tweens.add({
      targets: keyItem,
      y: keyItem.y - 5,
      duration: 650,
      yoyo: true,
      repeat: -1,
    });

    // Relic Chest (Corazón del Valle)
    const relic = this.physics.add
      .sprite(20.5 * TILE_SIZE, 4 * TILE_SIZE, "item_relic")
      .setDepth(7);
    this.tweens.add({
      targets: relic,
      scale: 1.12,
      duration: 750,
      yoyo: true,
      repeat: -1,
    });

    // Exit door (locked until key + relic)
    this.door = this.physics.add
      .sprite(3.5 * TILE_SIZE, 3.5 * TILE_SIZE, "door_locked")
      .setDepth(6)
      .setImmovable(true);

    // Patrol slimes
    this.enemies.push(spawnEnemy(this, 9 * TILE_SIZE, 8 * TILE_SIZE, "slime", "y", 95));
    this.enemies.push(spawnEnemy(this, 13 * TILE_SIZE, 13 * TILE_SIZE, "slime", "y", -105));
    this.enemies.push(spawnEnemy(this, 16 * TILE_SIZE, 8 * TILE_SIZE, "slime", "y", 110));
    this.enemies.push(spawnEnemy(this, 12 * TILE_SIZE, 3.5 * TILE_SIZE, "slime", "x", 90));

    for (const e of this.enemies) {
      this.physics.add.collider(e.sprite, walls);
      this.physics.add.overlap(this.player.sprite, e.sprite, () => {
        this.handleEnemyHit(e.sprite.x, e.sprite.y);
      });
    }

    this.physics.add.overlap(this.player.sprite, keyItem, () => {
      if (!keyItem.active) return;
      keyItem.destroy();
      gameState.collectKey();
      sfx.pickup();
      gameState.setObjective("¡Llave obtenida! Toma el Corazón del Valle");
    });

    this.physics.add.overlap(this.player.sprite, relic, () => {
      if (!relic.active) return;
      if (!gameState.snapshot.hasKey) {
        gameState.setObjective("Necesitas la llave dorada primero (abajo a la derecha)");
        return;
      }
      relic.destroy();
      gameState.collectRelic();
      this.doorUnlocked = true;
      this.door.setTexture("door_open");
      sfx.unlock();
      this.cameras.main.flash(220, 90, 240, 210);
      gameState.setObjective("¡Reliquia recuperada! Corre a la puerta superior izquierda");
    });

    this.physics.add.overlap(this.player.sprite, this.door, () => {
      if (!this.doorUnlocked || this.transitioning) return;
      this.transitioning = true;
      this.player.stop();
      sfx.victory();
      this.cameras.main.fadeOut(450, 10, 12, 22);
      this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
        this.scene.start("Level2Scene");
      });
    });

    // Camera follow
    this.cameras.main.setBounds(0, 0, worldWidth, worldHeight);
    this.cameras.main.startFollow(this.player.sprite, true, 0.14, 0.14);
    this.cameras.main.fadeIn(350, 10, 12, 22);

    // Dialogue & interaction keys
    this.dialogue = new DialogueBox(this);
    const kb = this.input.keyboard!;
    this.interactKey = kb.addKey(Phaser.Input.Keyboard.KeyCodes.E);
    this.spaceKey = kb.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);

    // Opening tutorial prompt
    this.time.delayedCall(350, () => {
      this.openCatTutorial(true);
    });
  }

  update(_time: number, delta: number): void {
    const blocked = this.dialogue.isOpen || this.transitioning;
    this.player.update(delta, !blocked);
    updateEnemyBehavior(this.enemies, this.player.sprite.x, this.player.sprite.y, blocked);

    const distToCat = Phaser.Math.Distance.Between(
      this.player.sprite.x,
      this.player.sprite.y,
      this.catGuide.x,
      this.catGuide.y
    );
    this.catPrompt.setVisible(!this.dialogue.isOpen && distToCat < 72);

    if (this.dialogue.isOpen) {
      if (
        Phaser.Input.Keyboard.JustDown(this.interactKey) ||
        Phaser.Input.Keyboard.JustDown(this.spaceKey)
      ) {
        this.dialogue.advance();
      }
      return;
    }

    if (distToCat < 72 && Phaser.Input.Keyboard.JustDown(this.interactKey)) {
      this.openCatTutorial(false);
    }
  }

  private openCatTutorial(isIntro: boolean): void {
    sfx.meow();
    if (isIntro && !this.catGreeted) {
      this.catGreeted = true;
      this.dialogue.start([
        {
          speaker: "Gato Guía (Placeholder)",
          portraitKey: "cat_portrait",
          text: "¡Miau, Indy! Mahala nos espera afuera, pero el sello de esta cámara acaba de activarse.",
        },
        {
          speaker: "Gato Guía (Placeholder)",
          portraitKey: "cat_portrait",
          text: "Muévete con [WASD] o [Flechas] y usa [Shift] para hacer un Dash rápido y esquivar a los slimes.",
        },
        {
          speaker: "Gato Guía (Placeholder)",
          portraitKey: "cat_portrait",
          text: "Busca la llave dorada, toma el Corazón del Valle y sal por la puerta de arriba. ¡Si vuelves a acariciarme [E] te daré suerte!",
        },
      ]);
      return;
    }

    gameState.incrementCatsPetted();
    const healed = !this.catHealedOnce && gameState.heal(1);
    if (healed) this.catHealedOnce = true;

    this.dialogue.start([
      {
        speaker: "Gato Guía (Placeholder)",
        portraitKey: "cat_portrait",
        text: healed
          ? "*Ronroneo místico* Recuperaste 1 corazón. ¡Recuerda usar [Shift] para atravesar zonas apretadas!"
          : "¡Prrrr! Siento la energía de la reliquia arriba a la derecha. ¡Ve por la llave primero!",
      },
    ]);
  }

  private handleEnemyHit(enemyX: number, enemyY: number): void {
    if (this.player.isInvulnerable || this.dialogue.isOpen || this.transitioning) return;

    applyEnemyContactDamage(this, this.player, enemyX, enemyY, () => {
      this.transitioning = true;
      this.player.stop();
      this.cameras.main.fadeOut(400, 15, 5, 8);
      this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
        this.scene.stop("HudScene");
        this.scene.start("EndScene", { won: false });
      });
    });
  }
}
