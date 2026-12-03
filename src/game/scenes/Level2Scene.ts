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

const LEVEL2_MAP = [
  "########################",
  "########################",
  "#......#...............#",
  "#..##..#....###....##..#",
  "#..##.......###........#",
  "#......................#",
  "#....####........####..#",
  "#......................#",
  "#..........##..........#",
  "#....##....##....##....#",
  "#......................#",
  "#..####..........####..#",
  "#......................#",
  "#......#........#......#",
  "#......#........#......#",
  "########################",
];

export class Level2Scene extends Phaser.Scene {
  private player!: Player;
  private dialogue!: DialogueBox;
  private enemies: EnemyConfig[] = [];
  private cats: CatNpc[] = [];
  private mahala!: Phaser.GameObjects.Sprite;
  private interactKey!: Phaser.Input.Keyboard.Key;
  private spaceKey!: Phaser.Input.Keyboard.Key;

  private meeloHealed = false;
  private transitioning = false;

  constructor() {
    super("Level2Scene");
  }

  create(): void {
    this.enemies = [];
    this.cats = [];
    this.meeloHealed = false;
    this.transitioning = false;

    // Persistent HP is preserved automatically in gameState
    gameState.enterLevel(
      2,
      "2. El Bosque Petrificado",
      "Esquiva a los Trolls de Piedra y reúne la reliquia con Mahala"
    );

    const { walls, worldWidth, worldHeight } = buildGridMap(
      this,
      LEVEL2_MAP,
      "tile_forest_floor",
      "tile_forest_tree"
    );

    // Player starts at bottom-left entrance
    this.player = new Player(this, 2.5 * TILE_SIZE, 13.5 * TILE_SIZE);
    this.physics.add.collider(this.player.sprite, walls);

    // Campfire + Mahala + Pantalones at top-right sanctuary
    const fire = this.add.sprite(20 * TILE_SIZE, 4 * TILE_SIZE, "campfire", 0).setDepth(7);
    fire.play("fire-burn");

    this.mahala = this.physics.add
      .sprite(21.5 * TILE_SIZE, 4 * TILE_SIZE, "mahala", 0)
      .setDepth(9)
      .setImmovable(true);
    this.mahala.play("mahala-idle");

    this.add
      .text(this.mahala.x, this.mahala.y - 24, "Mahala", {
        fontFamily: "Trebuchet MS, sans-serif",
        fontSize: "11px",
        fontStyle: "bold",
        color: "#4de3c8",
        backgroundColor: "#101322cc",
        padding: { x: 4, y: 1 },
      })
      .setOrigin(0.5)
      .setDepth(12);

    // Meelo (Forest scout & healer)
    this.cats.push(
      spawnCatNpc(this, 4.5 * TILE_SIZE, 10 * TILE_SIZE, "cat_meelo", "cat-meelo-idle", "Meelo", () =>
        this.openMeeloAdvice()
      )
    );

    // Pantalones (Fluffy guardian at Mahala's camp)
    this.cats.push(
      spawnCatNpc(
        this,
        20 * TILE_SIZE,
        5.2 * TILE_SIZE,
        "cat_pantalones",
        "cat-pantalones-idle",
        "Pantalones",
        () => this.openPantalonesGreeting()
      )
    );

    // Stone Trolls (balanced aggro radius and speed for PC & mobile)
    this.enemies.push(spawnEnemy(this, 10 * TILE_SIZE, 12.5 * TILE_SIZE, "troll", "x", 65, 92));
    this.enemies.push(spawnEnemy(this, 14 * TILE_SIZE, 7.5 * TILE_SIZE, "troll", "x", -70, 96));
    this.enemies.push(spawnEnemy(this, 18 * TILE_SIZE, 10.5 * TILE_SIZE, "troll", "y", 68, 92));
    this.enemies.push(spawnEnemy(this, 12 * TILE_SIZE, 4.5 * TILE_SIZE, "troll", "x", 72, 98));

    for (const e of this.enemies) {
      this.physics.add.collider(e.sprite, walls);
      this.physics.add.overlap(this.player.sprite, e.sprite, () => {
        this.handleEnemyHit(e);
      });
    }

    // Reach Mahala with the relic
    this.physics.add.overlap(this.player.sprite, this.mahala, () => {
      if (this.transitioning || this.dialogue.isOpen) return;
      this.transitioning = true;
      this.player.stop();
      sfx.victory();

      this.dialogue.start(
        [
          {
            speaker: "Mahala",
            portraitKey: "mahala_portrait",
            text: "¡Chei! Lo lograste... Trajiste el Corazón del Valle intacto a pesar de los trolls.",
          },
          {
            speaker: "Pantalones",
            portraitKey: "portrait_pantalones",
            text: "*Miau majestuoso* ¡Yo cuidé la fogata todo el tiempo! Aunque siento más energía antigua bajo tierra...",
          },
          {
            speaker: "Meelo",
            portraitKey: "portrait_meelo",
            text: "¡Mi placa no deja de vibrar! Las Catacumbas Rúnicas acaban de abrirse más allá del claro.",
          },
          {
            speaker: "Mahala",
            portraitKey: "mahala_portrait",
            text: "Descansa junto al fuego con los gatos. Pronto partiremos hacia el Altar del Guardián.",
          },
        ],
        () => {
          this.cameras.main.fadeOut(450, 10, 12, 22);
          this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
            this.scene.stop("HudScene");
            this.scene.start("EndScene", { won: true });
          });
        }
      );
    });

    this.cameras.main.setBounds(0, 0, worldWidth, worldHeight);
    this.cameras.main.startFollow(this.player.sprite, true, 0.14, 0.14);
    this.cameras.main.fadeIn(350, 10, 12, 22);

    this.dialogue = new DialogueBox(this);
    const kb = this.input.keyboard!;
    this.interactKey = kb.addKey(Phaser.Input.Keyboard.KeyCodes.E);
    this.spaceKey = kb.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
  }

  update(time: number, delta: number): void {
    const blocked = this.dialogue.isOpen || this.transitioning;
    this.player.update(delta, !blocked);
    updateEnemyBehavior(this.enemies, this.player.sprite.x, this.player.sprite.y, blocked, time);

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

  private openMeeloAdvice(): void {
    sfx.meow();
    gameState.incrementCatsPetted();
    const healed = !this.meeloHealed && gameState.healHearts(2);
    if (healed) this.meeloHealed = true;

    this.dialogue.start([
      {
        speaker: "Meelo",
        portraitKey: "portrait_meelo",
        text: healed
          ? "*Miau valiente* ¡Toma +2 corazones! Cuidado: los trolls golpean fuerte (1/2 corazón) y te persiguen si te acercas."
          : "Usa los árboles para romper su camino y cruza con Dash [Shift]. ¡Mahala y Pantalones te esperan arriba a la derecha!",
      },
    ]);
  }

  private openPantalonesGreeting(): void {
    sfx.meow();
    gameState.incrementCatsPetted();
    this.dialogue.start([
      {
        speaker: "Pantalones",
        portraitKey: "portrait_pantalones",
        text: "¡Miau! Ya casi llegas, acércate a Mahala junto a la fogata para entregar la reliquia.",
      },
    ]);
  }

  private handleEnemyHit(enemy: EnemyConfig): void {
    if (this.player.isInvulnerable || this.dialogue.isOpen || this.transitioning) return;

    enemy.pausedUntil = this.time.now + 850;
    applyEnemyContactDamage(this, this.player, enemy.sprite.x, enemy.sprite.y, enemy.damage, () => {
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
