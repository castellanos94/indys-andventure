import Phaser from "phaser";
import { Player } from "../entities/Player";
import {
  applyEnemyContactDamage,
  buildGridMap,
  spawnCatNpc,
  spawnEnemy,
  TILE_SIZE,
  updateCatNpcs,
  updateEnemyBehavior,
  type CatNpc,
  type EnemyConfig,
} from "../levels/levelBuilder";
import { gameState } from "../state/GameState";
import { sfx } from "../audio/RetroSfx";
import { DialogueBox } from "../ui/DialogueBox";
import { virtualInput } from "../input/VirtualInput";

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
  private cats: CatNpc[] = [];
  private door!: Phaser.Physics.Arcade.Sprite;
  private interactKey!: Phaser.Input.Keyboard.Key;
  private spaceKey!: Phaser.Input.Keyboard.Key;

  private ikkiGreeted = false;
  private ikkiHealedOnce = false;
  private doorUnlocked = false;
  private transitioning = false;

  constructor() {
    super("Level1Scene");
  }

  create(): void {
    this.enemies = [];
    this.cats = [];
    this.ikkiGreeted = false;
    this.ikkiHealedOnce = false;
    this.doorUnlocked = false;
    this.transitioning = false;

    gameState.enterLevel(
      1,
      "1. La Cámara del Tesoro",
      "Habla con Ikki [E] y busca la llave dorada"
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

    // Ikki (Tutorial guide near entrance)
    this.cats.push(
      spawnCatNpc(this, 4.5 * TILE_SIZE, 13.5 * TILE_SIZE, "cat_ikki", "cat-ikki-idle", "Ikki", () =>
        this.openIkkiTutorial(false)
      )
    );

    // Jinora (Scout waiting in upper-center chamber)
    this.cats.push(
      spawnCatNpc(this, 10 * TILE_SIZE, 3.5 * TILE_SIZE, "cat_jinora", "cat-jinora-idle", "Jinora", () =>
        this.openJinoraAdvice()
      )
    );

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
        this.handleEnemyHit(e.sprite.x, e.sprite.y, e.damage);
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

    // Opening tutorial prompt from Ikki
    this.time.delayedCall(350, () => {
      this.openIkkiTutorial(true);
    });
  }

  update(_time: number, delta: number): void {
    const blocked = this.dialogue.isOpen || this.transitioning;
    this.player.update(delta, !blocked);
    updateEnemyBehavior(this.enemies, this.player.sprite.x, this.player.sprite.y, blocked);

    const interactPressed =
      Phaser.Input.Keyboard.JustDown(this.interactKey) || virtualInput.consumeInteract();
    const spacePressed = Phaser.Input.Keyboard.JustDown(this.spaceKey);

    if (this.dialogue.isOpen) {
      if (interactPressed || spacePressed) {
        this.dialogue.advance();
      }
      updateCatNpcs(this.cats, this.player.sprite.x, this.player.sprite.y, true, false);
      return;
    }

    updateCatNpcs(this.cats, this.player.sprite.x, this.player.sprite.y, false, interactPressed);
  }

  private openIkkiTutorial(isIntro: boolean): void {
    sfx.meow();
    if (isIntro && !this.ikkiGreeted) {
      this.ikkiGreeted = true;
      this.dialogue.start([
        {
          speaker: "Ikki",
          portraitKey: "portrait_ikki",
          text: "¡Miau, Chei! Mahala y Pantalones esperan afuera, pero el sello de esta cámara acaba de activarse.",
        },
        {
          speaker: "Ikki",
          portraitKey: "portrait_ikki",
          text: "Muévete con [WASD] o [Flechas] y usa [Shift] para hacer un Dash rápido y esquivar a los slimes.",
        },
        {
          speaker: "Ikki",
          portraitKey: "portrait_ikki",
          text: "Busca la llave dorada, toma el Corazón del Valle y sal por la puerta de arriba. ¡Si me acaricias [E] te daré suerte!",
        },
      ]);
      return;
    }

    gameState.incrementCatsPetted();
    const healed = !this.ikkiHealedOnce && gameState.healHearts(1);
    if (healed) this.ikkiHealedOnce = true;

    this.dialogue.start([
      {
        speaker: "Ikki",
        portraitKey: "portrait_ikki",
        text: healed
          ? "*Ronroneo tricolor* ¡Recuperaste 1 corazón! Jinora se adelantó hacia la sala superior para vigilar la salida."
          : "¡Prrrr! Recuerda usar [Shift] para cruzar rápido cuando los slimes se acerquen.",
      },
    ]);
  }

  private openJinoraAdvice(): void {
    sfx.meow();
    gameState.incrementCatsPetted();
    this.dialogue.start([
      {
        speaker: "Jinora",
        portraitKey: "portrait_jinora",
        text: "¡Miau! Estuve observando desde las sombras: la puerta de la izquierda solo abre cuando ya tienes la llave y el Corazón del Valle.",
      },
      {
        speaker: "Jinora",
        portraitKey: "portrait_jinora",
        text: "En el bosque de afuera Meelo vio trolls de piedra despertando. ¡No desperdicies corazones aquí!",
      },
    ]);
  }

  private handleEnemyHit(enemyX: number, enemyY: number, damageUnits: number): void {
    if (this.player.isInvulnerable || this.dialogue.isOpen || this.transitioning) return;

    applyEnemyContactDamage(this, this.player, enemyX, enemyY, damageUnits, () => {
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
