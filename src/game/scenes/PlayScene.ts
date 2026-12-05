import Phaser from "phaser";
import { Player, type AttackStrike } from "../entities/Player";
import { Companion } from "../entities/Companion";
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
import { LEVEL_DEFINITIONS } from "../levels/levelDefinitions";
import {
  COMPANION_CATALOG,
  DAMAGE_SPIKE,
  DAMAGE_THORN,
  DAMAGE_SKULL,
  GAME_EVENTS,
  gameState,
} from "../state/GameState";
import { sfx } from "../audio/RetroSfx";
import { DialogueBox } from "../ui/DialogueBox";
import { virtualInput } from "../input/VirtualInput";
import { getHudHeight } from "../ui/ResponsiveLayout";
import type { LevelDefinition } from "../types/level";

interface PlaySceneData {
  levelId?: number;
}

interface PlateState {
  sprite: Phaser.GameObjects.Image;
  pressed: boolean;
}

interface LeverState {
  sprite: Phaser.GameObjects.Image;
  pulled: boolean;
}

interface CrystalState {
  sprite: Phaser.GameObjects.Image;
  lit: boolean;
}

interface InteractableNote {
  sprite: Phaser.GameObjects.Image;
  prompt: Phaser.GameObjects.Text;
  onInteract: () => void;
}

export class PlayScene extends Phaser.Scene {
  private level!: LevelDefinition;
  private player!: Player;
  private companion: Companion | null = null;
  private dialogue!: DialogueBox;

  private enemies: EnemyConfig[] = [];
  private projectiles!: Phaser.Physics.Arcade.Group;
  private cats: CatNpc[] = [];
  private notes: InteractableNote[] = [];
  private plates: PlateState[] = [];
  private levers: LeverState[] = [];
  private crystals: CrystalState[] = [];
  private spikeSprites: Phaser.GameObjects.Image[] = [];

  private jarsGroup!: Phaser.Physics.Arcade.StaticGroup;
  private crackedWalls!: Phaser.Physics.Arcade.StaticGroup;
  private walls!: Phaser.Physics.Arcade.StaticGroup;
  private gates!: Phaser.Physics.Arcade.StaticGroup;
  private water!: Phaser.Physics.Arcade.StaticGroup;
  private bridges!: Phaser.Physics.Arcade.StaticGroup;

  private door: Phaser.Physics.Arcade.Sprite | null = null;
  private keySprite: Phaser.Physics.Arcade.Sprite | null = null;
  private pieceSprite: Phaser.Physics.Arcade.Sprite | null = null;
  private pieceBarrier: Phaser.GameObjects.Arc | null = null;
  private ritualNpc: { sprite: Phaser.GameObjects.Sprite; prompt: Phaser.GameObjects.Text } | null =
    null;
  private finalAltarObj: {
    sprite: Phaser.GameObjects.Image;
    barrier: Phaser.GameObjects.Arc | null;
    prompt: Phaser.GameObjects.Text;
    delivered: boolean;
  } | null = null;
  private bossBarBg: Phaser.GameObjects.Rectangle | null = null;
  private bossBarFill: Phaser.GameObjects.Rectangle | null = null;
  private bossLabel: Phaser.GameObjects.Text | null = null;
  private treatSprites: Phaser.Physics.Arcade.Sprite[] = [];

  private exitCompass!: Phaser.GameObjects.Text;
  private secretCompass!: Phaser.GameObjects.Text;
  private secretCompassTimer = 0;
  private secretTarget = new Phaser.Math.Vector2(0, 0);

  private interactKey!: Phaser.Input.Keyboard.Key;
  private spaceKey!: Phaser.Input.Keyboard.Key;
  private skillKey!: Phaser.Input.Keyboard.Key;

  private gatesCollider?: Phaser.Physics.Arcade.Collider;
  private bridgesCollider?: Phaser.Physics.Arcade.Collider;
  private gatesOpened = false;
  private bridgesOpened = false;
  private crystalsLit = false;
  private assemblyDone = false;
  private doorUnlocked = false;
  private hasLevelPiece = false;
  private bossDefeated = true;
  private transitioning = false;

  private spikeTimerMs = 0;
  private spikesActive = false;

  constructor() {
    super("PlayScene");
  }

  create(data?: PlaySceneData): void {
    const levelId = data?.levelId ?? 1;
    const def = LEVEL_DEFINITIONS[levelId] ?? LEVEL_DEFINITIONS[1];
    this.level = def;

    this.enemies = [];
    this.cats = [];
    this.notes = [];
    this.plates = [];
    this.levers = [];
    this.crystals = [];
    this.spikeSprites = [];
    this.treatSprites = [];
    this.door = null;
    this.keySprite = null;
    this.pieceSprite = null;
    this.pieceBarrier = null;
    this.ritualNpc = null;
    this.finalAltarObj = null;
    this.bossBarBg = null;
    this.bossBarFill = null;
    this.bossLabel = null;
    this.companion = null;
    this.secretCompassTimer = 0;
    this.gatesOpened = false;
    this.bridgesOpened = false;
    this.crystalsLit = (def.crystals?.length ?? 0) === 0;
    this.assemblyDone = !def.assemblyCamp;
    this.doorUnlocked = false;
    this.hasLevelPiece = false;
    this.spikeTimerMs = 0;
    this.spikesActive = false;
    this.transitioning = false;

    gameState.enterLevel(def.id, def.title, def.initialObjective);
    sfx.setBiomeMusic(def.biome);

    const floorTex =
      def.biome === "forest"
        ? "tile_forest_floor"
        : def.biome === "catacombs"
          ? "tile_catacomb_floor"
          : "tile_dungeon_floor";
    const wallTex =
      def.biome === "forest"
        ? "tile_forest_tree"
        : def.biome === "catacombs"
          ? "tile_catacomb_wall"
          : "tile_dungeon_wall";

    const mapResult = buildGridMap(
      this,
      def.map,
      floorTex,
      wallTex,
      def.floorTint,
      def.wallTint
    );
    this.walls = mapResult.walls;
    this.crackedWalls = mapResult.crackedWalls;
    this.gates = mapResult.gates;
    this.water = mapResult.water;
    this.bridges = mapResult.bridges;

    // Timed spike traps
    for (const sc of mapResult.spikeCoords) {
      const sp = this.add.image(sc.x, sc.y, "spike_down").setDepth(2);
      this.spikeSprites.push(sp);
    }

    // Torches
    for (const t of def.torches ?? []) {
      const torch = this.add
        .sprite((t.tx + 0.5) * TILE_SIZE, (t.ty + 0.5) * TILE_SIZE, "torch", 0)
        .setDepth(5);
      torch.play("torch-burn");
    }

    // Player
    this.player = new Player(
      this,
      (def.playerSpawn.tx + 0.5) * TILE_SIZE,
      (def.playerSpawn.ty + 0.5) * TILE_SIZE
    );
    this.physics.add.collider(this.player.sprite, this.walls);
    this.physics.add.collider(this.player.sprite, this.water);
    this.bridgesCollider = this.physics.add.collider(this.player.sprite, this.bridges);

    // Active Cat Companion
    if (gameState.snapshot.activeCompanion) {
      this.companion = new Companion(
        this,
        gameState.snapshot.activeCompanion,
        this.player.sprite.x,
        this.player.sprite.y
      );
    }

    // Cracked walls: break cleanly when Chei Dashes or Attacks
    this.physics.add.collider(this.player.sprite, this.crackedWalls, (_p, wallObj) => {
      if (!this.player.isDashing) return;
      (wallObj as Phaser.Physics.Arcade.Sprite).destroy();
      sfx.unlock();
      this.cameras.main.shake(120, 0.008);
    });

    // Iron gates (open when all pressure plates are pressed)
    this.gatesCollider = this.physics.add.collider(this.player.sprite, this.gates);

    // Pressure plates
    for (const p of def.plates ?? []) {
      const px = (p.tx + 0.5) * TILE_SIZE;
      const py = (p.ty + 0.5) * TILE_SIZE;
      const plateImg = this.add.image(px, py, "plate_up").setDepth(3);
      this.plates.push({ sprite: plateImg, pressed: false });
    }

    // Levers (open bridges over water)
    for (const lv of def.levers ?? []) {
      const lx = (lv.tx + 0.5) * TILE_SIZE;
      const ly = (lv.ty + 0.5) * TILE_SIZE;
      const img = this.add.image(lx, ly, "lever_off").setDepth(5);
      this.levers.push({ sprite: img, pulled: false });
    }

    // Runic Crystals (for Level 8)
    for (const cr of def.crystals ?? []) {
      const cx = (cr.tx + 0.5) * TILE_SIZE;
      const cy = (cr.ty + 0.5) * TILE_SIZE;
      const img = this.add.image(cx, cy, "crystal_off").setDepth(6);
      this.crystals.push({ sprite: img, lit: false });
    }

    // Level 6 Sacred Assembly Campfire + Pantalones
    if (def.assemblyCamp) {
      const ax = (def.assemblyCamp.tx + 0.5) * TILE_SIZE;
      const ay = (def.assemblyCamp.ty + 0.5) * TILE_SIZE;
      const fire = this.add.sprite(ax - 36, ay, "campfire", 0).setDepth(6);
      fire.play("fire-burn");
      const ritualSprite = this.add.sprite(ax, ay, "cat_pantalones", 0).setDepth(9);
      ritualSprite.play("cat-pantalones-idle");
      const prompt = this.add
        .text(ax, ay - 26, "[E] Pantalones (Ensamblar)", {
          fontFamily: "Trebuchet MS, sans-serif",
          fontSize: "11px",
          fontStyle: "bold",
          color: "#4de3c8",
          backgroundColor: "#101322cc",
          padding: { x: 4, y: 2 },
        })
        .setOrigin(0.5)
        .setDepth(12);
      this.ritualNpc = { sprite: ritualSprite, prompt };
    }

    // Breakable jars (Dash or Attack [J] to smash)
    this.jarsGroup = this.physics.add.staticGroup();
    for (const j of def.jars ?? []) {
      const jx = (j.tx + 0.5) * TILE_SIZE;
      const jy = (j.ty + 0.5) * TILE_SIZE;
      const jar = this.jarsGroup.create(jx, jy, "jar") as Phaser.Physics.Arcade.Sprite;
      jar.setDepth(6);
      jar.setData("drop", j.drop ?? "none");
      jar.refreshBody();
    }
    this.physics.add.collider(this.player.sprite, this.jarsGroup, (_p, jarObj) => {
      if (!this.player.isDashing) return;
      this.smashJar(jarObj as Phaser.Physics.Arcade.Sprite);
    });

    // Cat treats collectibles
    for (const tr of def.treats ?? []) {
      const treat = this.physics.add
        .sprite((tr.tx + 0.5) * TILE_SIZE, (tr.ty + 0.5) * TILE_SIZE, "cat_treat")
        .setDepth(7);
      this.tweens.add({
        targets: treat,
        y: treat.y - 4,
        duration: 700,
        yoyo: true,
        repeat: -1,
      });
      this.physics.add.overlap(this.player.sprite, treat, () => {
        if (!treat.active) return;
        treat.destroy();
        sfx.victory();
        const upgraded = gameState.addTreat();
        this.showPopupText(
          treat.x,
          treat.y,
          upgraded ? "¡+1 Corazón Máximo!" : `Cascabel (${gameState.snapshot.treats}/3)`
        );
      });
      this.treatSprites.push(treat);
    }

    // Cats
    const talked = new Set<string>();
    const healedByCat = new Set<string>();
    for (const c of def.cats) {
      const meta = COMPANION_CATALOG[c.id];
      const cx = (c.tx + 0.5) * TILE_SIZE;
      const cy = (c.ty + 0.5) * TILE_SIZE;
      const npc = spawnCatNpc(this, cx, cy, meta.spriteKey, meta.animKey, c.label, () => {
        sfx.meow();
        gameState.unlockCompanion(c.id);
        gameState.incrementCatsPetted();

        const onCatDialogueEnd = (): void => {
          sfx.purr();
          this.showPopupText(cx, cy - 8, "Prrr~");
        };

        if (!talked.has(c.id)) {
          talked.add(c.id);
          if (c.healHeartsOnFirstTalk && !healedByCat.has(c.id)) {
            if (gameState.healHearts(c.healHeartsOnFirstTalk)) {
              healedByCat.add(c.id);
            }
          }
          if (c.revealsSecret) {
            this.crackedWalls.children.each((child) => {
              (child as Phaser.Physics.Arcade.Sprite).setTint(0xf5c542);
              return true;
            });
          }
          this.dialogue.start(c.initialDialogue, onCatDialogueEnd);
        } else {
          this.dialogue.start(c.repeatDialogue, onCatDialogueEnd);
        }
      });
      this.cats.push(npc);
    }

    // Signs / Ancient inscriptions
    for (const s of def.signs ?? []) {
      const sx = (s.tx + 0.5) * TILE_SIZE;
      const sy = (s.ty + 0.5) * TILE_SIZE;
      const sprite = this.add.image(sx, sy, "sign_note").setDepth(6);
      const prompt = this.add
        .text(sx, sy - 24, `[E] ${s.label}`, {
          fontFamily: "Trebuchet MS, sans-serif",
          fontSize: "11px",
          fontStyle: "bold",
          color: "#4de3c8",
          backgroundColor: "#101322cc",
          padding: { x: 4, y: 2 },
        })
        .setOrigin(0.5)
        .setDepth(12);
      this.notes.push({
        sprite,
        prompt,
        onInteract: () => {
          this.dialogue.start(s.dialogue);
        },
      });
    }

    // Key item (if present)
    if (def.keyPos) {
      this.keySprite = this.physics.add
        .sprite((def.keyPos.tx + 0.5) * TILE_SIZE, (def.keyPos.ty + 0.5) * TILE_SIZE, "item_key")
        .setDepth(7);
      this.tweens.add({
        targets: this.keySprite,
        y: this.keySprite.y - 5,
        duration: 650,
        yoyo: true,
        repeat: -1,
      });
      this.physics.add.overlap(this.player.sprite, this.keySprite, () => {
        if (!this.keySprite || !this.keySprite.active) return;
        const kx = this.keySprite.x;
        const ky = this.keySprite.y;
        this.keySprite.destroy();
        gameState.collectKey();
        sfx.pickup();
        this.showPopupText(kx, ky, "¡Llave recogida!");
        this.refreshDoorState();
      });
    }

    // Projectiles group
    this.projectiles = this.physics.add.group();
    this.physics.add.collider(this.projectiles, this.walls, (proj) => {
      proj.destroy();
    });
    this.physics.add.overlap(this.player.sprite, this.projectiles, (_p, projObj) => {
      const proj = projObj as Phaser.Physics.Arcade.Sprite;
      if (!proj.active || this.player.isInvulnerable || this.dialogue.isOpen || this.transitioning) {
        return;
      }
      const dmg = (proj.getData("damage") as number) ?? DAMAGE_THORN;
      const px = proj.x;
      const py = proj.y;
      proj.destroy();
      this.damagePlayer(px, py, dmg);
    });

    // Enemies
    const bossDef = def.enemies.find((e) => e.kind === "giant_slime" || e.kind === "ancient_golem");
    this.bossDefeated = !bossDef;

    for (const eDef of def.enemies) {
      this.registerEnemy(
        (eDef.tx + 0.5) * TILE_SIZE,
        (eDef.ty + 0.5) * TILE_SIZE,
        eDef.kind,
        eDef.patrolAxis,
        eDef.speed,
        eDef.aggroRadius ?? 0
      );
    }

    if (bossDef) {
      const bw = 220;
      const barY = getHudHeight(this.scale.width) + 16;
      this.bossBarBg = this.add
        .rectangle(this.scale.width / 2, barY, bw, 10, 0x0c0e1a, 0.85)
        .setStrokeStyle(1, 0xf5c542, 0.9)
        .setScrollFactor(0)
        .setDepth(90);
      this.bossBarFill = this.add
        .rectangle(this.scale.width / 2 - bw / 2 + 1, barY, bw - 2, 8, 0xe84855, 1)
        .setOrigin(0, 0.5)
        .setScrollFactor(0)
        .setDepth(91);
      this.bossLabel = this.add
        .text(
          this.scale.width / 2,
          barY + 12,
          bossDef.kind === "ancient_golem" ? "Gólem Ancestral" : "Slime Gigante",
          {
            fontFamily: "Trebuchet MS, sans-serif",
            fontSize: "10px",
            fontStyle: "bold",
            color: "#f5c542",
          }
        )
        .setOrigin(0.5, 0)
        .setScrollFactor(0)
        .setDepth(91);
    }

    // Final Altar (Level 10)
    if (def.finalAltar) {
      const ax = (def.finalAltar.tx + 0.5) * TILE_SIZE;
      const ay = (def.finalAltar.ty + 0.5) * TILE_SIZE;
      const sprite = this.add.image(ax, ay, "altar_off").setDepth(6);
      const barrier = this.add
        .circle(ax, ay, 30, 0x4de3c8, 0.16)
        .setStrokeStyle(2, 0x4de3c8, 0.9)
        .setDepth(8);
      const prompt = this.add
        .text(ax, ay - 30, "[E] Depositar Ofrenda", {
          fontFamily: "Trebuchet MS, sans-serif",
          fontSize: "11px",
          fontStyle: "bold",
          color: "#f5c542",
          backgroundColor: "#101322cc",
          padding: { x: 4, y: 2 },
        })
        .setOrigin(0.5)
        .setDepth(12)
        .setVisible(false);
      this.finalAltarObj = { sprite, barrier, prompt, delivered: false };
    }

    // Offering Piece (if present)
    if (def.piece) {
      const pieceDef = def.piece;
      const px = (pieceDef.tx + 0.5) * TILE_SIZE;
      const py = (pieceDef.ty + 0.5) * TILE_SIZE;
      this.pieceSprite = this.physics.add.sprite(px, py, pieceDef.textureKey).setDepth(7);
      if (!this.bossDefeated) {
        this.pieceSprite.setAlpha(0.45);
        this.pieceBarrier = this.add
          .circle(px, py, 24, 0x4de3c8, 0.16)
          .setStrokeStyle(2, 0x4de3c8, 0.85)
          .setDepth(8);
      }
      this.tweens.add({
        targets: this.pieceSprite,
        scale: 1.12,
        duration: 750,
        yoyo: true,
        repeat: -1,
      });
      this.physics.add.overlap(this.player.sprite, this.pieceSprite, () => {
        if (!this.pieceSprite || !this.pieceSprite.active) return;
        if (!this.bossDefeated) {
          gameState.setObjective("¡Derrota al Slime Gigante para liberar el Fragmento!");
          return;
        }
        this.pieceSprite.destroy();
        this.hasLevelPiece = true;
        gameState.collectPiece();
        sfx.unlock();
        this.cameras.main.flash(180, 40, 75, 55);
        this.refreshDoorState();
        this.dialogue.start(pieceDef.pickupDialogue);
      });
    }

    // Exit door (if level uses a door)
    if (def.doorPos) {
      this.door = this.physics.add
        .sprite((def.doorPos.tx + 0.5) * TILE_SIZE, (def.doorPos.ty + 0.5) * TILE_SIZE, "door_locked")
        .setDepth(6)
        .setImmovable(true);

      this.physics.add.overlap(this.player.sprite, this.door, () => {
        if (!this.doorUnlocked || this.transitioning || this.dialogue.isOpen) return;
        this.completeLevel();
      });
    }

    // Exit compass & Jinora secret radar compass
    this.exitCompass = this.add
      .text(0, 0, "▲ Salida", {
        fontFamily: "Trebuchet MS, sans-serif",
        fontSize: "10px",
        fontStyle: "bold",
        color: "#4de3c8",
        backgroundColor: "#101322aa",
        padding: { x: 4, y: 1 },
      })
      .setOrigin(0.5)
      .setDepth(30)
      .setVisible(false);

    this.secretCompass = this.add
      .text(0, 0, "✦ Secreto", {
        fontFamily: "Trebuchet MS, sans-serif",
        fontSize: "10px",
        fontStyle: "bold",
        color: "#f5c542",
        backgroundColor: "#101322cc",
        padding: { x: 4, y: 1 },
      })
      .setOrigin(0.5)
      .setDepth(30)
      .setVisible(false);

    // Camera follow
    const updateCameraAndHudLayout = (viewW: number, viewH: number): void => {
      const boundsX = mapResult.worldWidth < viewW ? -(viewW - mapResult.worldWidth) / 2 : 0;
      const boundsY = mapResult.worldHeight < viewH ? -(viewH - mapResult.worldHeight) / 2 : 0;
      const boundsW = Math.max(mapResult.worldWidth, viewW);
      const boundsH = Math.max(mapResult.worldHeight, viewH);
      this.cameras.main.setBounds(boundsX, boundsY, boundsW, boundsH);

      if (this.bossBarBg && this.bossBarFill && this.bossLabel) {
        const bw = 220;
        const barY = getHudHeight(viewW) + 16;
        this.bossBarBg.setPosition(viewW / 2, barY);
        this.bossBarFill.setPosition(viewW / 2 - bw / 2 + 1, barY);
        this.bossLabel.setPosition(viewW / 2, barY + 12);
      }
    };
    updateCameraAndHudLayout(this.scale.width, this.scale.height);
    const onResize = (gameSize: Phaser.Structs.Size): void => {
      updateCameraAndHudLayout(gameSize.width, gameSize.height);
    };
    this.scale.on("resize", onResize);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off("resize", onResize);
    });

    this.cameras.main.startFollow(this.player.sprite, true, 0.14, 0.14);
    this.cameras.main.fadeIn(350, 10, 12, 22);

    this.dialogue = new DialogueBox(this);
    const kb = this.input.keyboard!;
    this.interactKey = kb.addKey(Phaser.Input.Keyboard.KeyCodes.E);
    this.spaceKey = kb.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    this.skillKey = kb.addKey(Phaser.Input.Keyboard.KeyCodes.Q);

    // Desktop mouse left-click attack (outside UI/dialogue)
    this.input.on("pointerdown", (pointer: Phaser.Input.Pointer) => {
      if (pointer.wasTouch || pointer.y < getHudHeight(this.scale.width) + 4) return;
      if (!this.dialogue.isOpen && !this.transitioning) {
        virtualInput.queueAttack();
      }
    });

    if (def.introDialogue && def.introDialogue.length > 0) {
      this.time.delayedCall(300, () => {
        this.dialogue.start(def.introDialogue!);
      });
    }

    this.refreshDoorState(true);
  }

  private registerEnemy(
    x: number,
    y: number,
    kind: EnemyConfig["kind"],
    patrolAxis: EnemyConfig["patrolAxis"],
    speed: number,
    aggroRadius: number
  ): void {
    const enemy = spawnEnemy(this, x, y, kind, patrolAxis, speed, aggroRadius);
    this.enemies.push(enemy);
    this.physics.add.collider(enemy.sprite, this.walls);
    this.physics.add.collider(enemy.sprite, this.crackedWalls);
    this.physics.add.collider(enemy.sprite, this.gates);
    if (!enemy.isFlying) {
      this.physics.add.collider(enemy.sprite, this.water);
      this.physics.add.collider(enemy.sprite, this.bridges);
    }
    this.physics.add.overlap(this.player.sprite, enemy.sprite, () => {
      this.handleEnemyHit(enemy);
    });
  }

  update(_time: number, delta: number): void {
    const blocked = this.dialogue.isOpen || this.transitioning;
    this.player.update(delta, !blocked, (strike) => this.handlePlayerAttack(strike));
    updateEnemyBehavior(
      this.enemies,
      this.player.sprite.x,
      this.player.sprite.y,
      blocked,
      delta,
      (enemy, tx, ty) => this.spawnEnemyProjectile(enemy, tx, ty),
      (enemy) => this.handleGolemCrash(enemy)
    );

    if (this.companion) {
      this.companion.update(delta, this.player.sprite.x, this.player.sprite.y, blocked);
    }

    if (!blocked) {
      gameState.addRunTime(delta);
      this.checkPressurePlates();
      this.updateTimedSpikes(delta);
      this.updateExitCompass();
      this.updateSecretCompass(delta);

      const skillPressed =
        Phaser.Input.Keyboard.JustDown(this.skillKey) || virtualInput.consumeSkill();
      if (skillPressed && this.companion) {
        this.companion.tryUseSkill({
          player: this.player,
          stunNearbyEnemies: (x, y, r, dur) => this.stunNearbyEnemies(x, y, r, dur),
          revealNearestSecret: (x, y) => this.revealNearestSecret(x, y),
        });
      }
    } else {
      this.exitCompass.setVisible(false);
      this.secretCompass.setVisible(false);
    }

    const interactPressed =
      Phaser.Input.Keyboard.JustDown(this.interactKey) || virtualInput.consumeInteract();
    const spacePressed = Phaser.Input.Keyboard.JustDown(this.spaceKey);

    if (this.dialogue.isOpen) {
      if (interactPressed || spacePressed) {
        this.dialogue.advance();
      }
      updateCatNpcs(this.cats, this.player.sprite.x, this.player.sprite.y, true, false);
      this.updateNotes(true, false);
      this.updateRitualAssembly(true, false);
      this.updateFinalAltar(true, false);
      GAME_EVENTS.emit("interactHint", false);
      return;
    }

    const nearCat = updateCatNpcs(
      this.cats,
      this.player.sprite.x,
      this.player.sprite.y,
      false,
      interactPressed
    );
    const nearNote = this.updateNotes(false, interactPressed);
    const nearLever = this.checkNearbyLevers(interactPressed);
    const nearRitual = this.updateRitualAssembly(false, interactPressed);
    const nearAltar = this.updateFinalAltar(false, interactPressed);
    GAME_EVENTS.emit("interactHint", nearCat || nearNote || nearLever || nearRitual || nearAltar);
  }

  private spawnEnemyProjectile(enemy: EnemyConfig, targetX: number, targetY: number): void {
    if (enemy.kind === "thorn_spirit") {
      const angle = Phaser.Math.Angle.Between(enemy.sprite.x, enemy.sprite.y, targetX, targetY);
      this.createProjectile(enemy.sprite.x, enemy.sprite.y, angle, 155, "projectile_thorn", DAMAGE_THORN);
    } else if (enemy.kind === "rune_skull") {
      const dirs = [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2];
      for (const a of dirs) {
        this.createProjectile(enemy.sprite.x, enemy.sprite.y, a, 145, "projectile_rune", DAMAGE_SKULL);
      }
    }
  }

  private createProjectile(
    x: number,
    y: number,
    angle: number,
    speed: number,
    texture: string,
    damage: number
  ): void {
    const p = this.projectiles.create(x, y, texture) as Phaser.Physics.Arcade.Sprite;
    p.setDepth(9);
    p.setData("damage", damage);
    p.setVelocity(Math.cos(angle) * speed, Math.sin(angle) * speed);
    this.time.delayedCall(2600, () => {
      if (p.active) p.destroy();
    });
  }

  private updateTimedSpikes(deltaMs: number): void {
    if (this.spikeSprites.length === 0) return;

    this.spikeTimerMs = (this.spikeTimerMs + deltaMs) % 3300;
    const activeNow = this.spikeTimerMs >= 2000;
    const warningNow = this.spikeTimerMs >= 1600 && this.spikeTimerMs < 2000;

    if (activeNow !== this.spikesActive) {
      this.spikesActive = activeNow;
      for (const sp of this.spikeSprites) {
        sp.setTexture(activeNow ? "spike_up" : "spike_down");
        sp.clearTint();
      }
    } else if (warningNow) {
      for (const sp of this.spikeSprites) {
        sp.setTint(0xff9966);
      }
    }

    if (!this.spikesActive || this.player.isInvulnerable) return;

    for (const sp of this.spikeSprites) {
      const dist = Phaser.Math.Distance.Between(
        this.player.sprite.x,
        this.player.sprite.y,
        sp.x,
        sp.y
      );
      if (dist < 18) {
        this.damagePlayer(sp.x, sp.y, DAMAGE_SPIKE);
        break;
      }
    }
  }

  private handlePlayerAttack(strike: AttackStrike): void {
    // Smash jars within strike radius
    this.jarsGroup.children.each((child) => {
      const jar = child as Phaser.Physics.Arcade.Sprite;
      if (!jar.active) return true;
      if (Phaser.Math.Distance.Between(strike.x, strike.y, jar.x, jar.y) <= strike.radius + 16) {
        this.smashJar(jar);
      }
      return true;
    });

    // Break cracked walls within strike radius
    this.crackedWalls.children.each((child) => {
      const wall = child as Phaser.Physics.Arcade.Sprite;
      if (!wall.active) return true;
      if (Phaser.Math.Distance.Between(strike.x, strike.y, wall.x, wall.y) <= strike.radius + 18) {
        wall.destroy();
        sfx.unlock();
        this.cameras.main.shake(120, 0.008);
      }
      return true;
    });

    // Toggle levers with strike
    for (const lv of this.levers) {
      if (lv.pulled) continue;
      if (
        Phaser.Math.Distance.Between(strike.x, strike.y, lv.sprite.x, lv.sprite.y) <=
        strike.radius + 18
      ) {
        this.pullLever(lv);
      }
    }

    // Light runic crystals with strike
    for (const cr of this.crystals) {
      if (cr.lit) continue;
      if (
        Phaser.Math.Distance.Between(strike.x, strike.y, cr.sprite.x, cr.sprite.y) <=
        strike.radius + 20
      ) {
        this.lightCrystal(cr);
      }
    }

    // Hit enemies within strike radius
    for (const enemy of [...this.enemies]) {
      if (!enemy.sprite.active) continue;
      const dist = Phaser.Math.Distance.Between(
        strike.x,
        strike.y,
        enemy.sprite.x,
        enemy.sprite.y
      );
      const hitDist = strike.radius + (enemy.isBoss ? 24 : 16);
      if (dist > hitDist) continue;

      // Ancient Golem only takes damage while stunned (pillar crash or Meelo stun)
      const isStunned = enemy.stunTimerMs > 0 || enemy.bossPhaseState === "stunned";
      if (enemy.kind === "ancient_golem" && !isStunned) {
        sfx.clang();
        this.showPopupText(enemy.sprite.x, enemy.sprite.y - 18, "¡Hazlo chocar contra un pilar!");
        continue;
      }

      // Rune Armor blocks frontal attacks unless stunned!
      if (enemy.shieldedFront && !isStunned) {
        const hitFromX = this.player.sprite.x - enemy.sprite.x;
        const hitInFront =
          (enemy.facingX > 0 && hitFromX > 4) || (enemy.facingX < 0 && hitFromX < -4);
        if (hitInFront) {
          sfx.clang();
          this.showPopupText(enemy.sprite.x, enemy.sprite.y - 10, "¡Bloqueado!");
          continue;
        }
      }

      enemy.hp -= 1;
      if (enemy.isBoss) {
        this.updateBossBar(enemy);
      }
      enemy.hitFlashTimerMs = 110;
      if (enemy.kind !== "ancient_golem") {
        // Keep any active stun intact; only apply a brief knockback/recovery
        enemy.recoverTimerMs = Math.max(enemy.recoverTimerMs, 260);
        enemy.knockbackTimerMs = isStunned ? 85 : 135;
      }
      const pushAngle = Phaser.Math.Angle.Between(
        this.player.sprite.x,
        this.player.sprite.y,
        enemy.sprite.x,
        enemy.sprite.y
      );
      const body = enemy.sprite.body as Phaser.Physics.Arcade.Body;
      if (!enemy.isStationary && enemy.kind !== "ancient_golem") {
        const kbSpeed = isStunned ? 95 : 190;
        body.setVelocity(Math.cos(pushAngle) * kbSpeed, Math.sin(pushAngle) * kbSpeed);
      }
      enemy.sprite.setTint(0xffffff);

      if (enemy.hp <= 0) {
        this.defeatEnemy(enemy);
      } else {
        sfx.hurt();
      }
    }
  }

  private checkNearbyLevers(interactPressed: boolean): boolean {
    let anyInRange = false;
    for (const lv of this.levers) {
      if (lv.pulled) continue;
      const dist = Phaser.Math.Distance.Between(
        this.player.sprite.x,
        this.player.sprite.y,
        lv.sprite.x,
        lv.sprite.y
      );
      if (dist < 48) {
        anyInRange = true;
        if (interactPressed || this.player.isDashing) {
          this.pullLever(lv);
        }
      }
    }
    return anyInRange;
  }

  private pullLever(lv: LeverState): void {
    if (lv.pulled) return;
    lv.pulled = true;
    lv.sprite.setTexture("lever_on");
    sfx.lever();
    this.showPopupText(lv.sprite.x, lv.sprite.y, "¡Palanca activada!");

    if (this.levers.every((l) => l.pulled) && !this.bridgesOpened) {
      this.openAllBridges();
    }
  }

  private openAllBridges(): void {
    this.bridgesOpened = true;
    if (this.bridgesCollider) {
      this.bridgesCollider.active = false;
    }
    this.bridges.children.each((child) => {
      const b = child as Phaser.Physics.Arcade.Sprite;
      b.setTexture("tile_bridge_on");
      if (b.body) (b.body as Phaser.Physics.Arcade.StaticBody).enable = false;
      return true;
    });
    sfx.unlock();
    this.cameras.main.flash(200, 120, 220, 255);
    gameState.setObjective("¡Puente desplegado! Cruza hacia el altar del río");
  }

  private lightCrystal(cr: CrystalState): void {
    if (cr.lit) return;
    cr.lit = true;
    cr.sprite.setTexture("crystal_on");
    sfx.crystal();

    const litCount = this.crystals.filter((c) => c.lit).length;
    if (litCount >= this.crystals.length) {
      this.crystalsLit = true;
      this.refreshDoorState();
    } else {
      gameState.setObjective(`Cristales rúnicos activados: ${litCount}/${this.crystals.length}`);
    }
  }

  private updateRitualAssembly(dialogueOpen: boolean, interactPressed: boolean): boolean {
    if (!this.ritualNpc || !this.level.assemblyCamp) return false;
    const dist = Phaser.Math.Distance.Between(
      this.player.sprite.x,
      this.player.sprite.y,
      this.ritualNpc.sprite.x,
      this.ritualNpc.sprite.y
    );
    const inRange = dist < 76 && !this.assemblyDone;
    this.ritualNpc.prompt.setVisible(!dialogueOpen && inRange);

    if (!dialogueOpen && inRange && interactPressed) {
      this.assemblyDone = true;
      this.ritualNpc.prompt.setVisible(false);
      sfx.meow();
      sfx.victory();
      gameState.unlockCompanion("pantalones");
      gameState.incrementCatsPetted();
      this.cameras.main.flash(320, 255, 220, 120);
      gameState.assembleOffering();

      // Spawn glowing assembled Corazón del Valle over campfire
      const heartFx = this.add
        .image(this.ritualNpc.sprite.x - 36, this.ritualNpc.sprite.y - 26, "offering_heart")
        .setDepth(15);
      this.tweens.add({
        targets: heartFx,
        y: heartFx.y - 8,
        duration: 700,
        yoyo: true,
        repeat: -1,
      });

      this.dialogue.start(this.level.assemblyCamp.dialogue, () => {
        sfx.purr();
        this.showPopupText(this.ritualNpc!.sprite.x, this.ritualNpc!.sprite.y - 8, "Prrr~");
        this.refreshDoorState();
      });
    }
    return inRange;
  }

  private handleGolemCrash(enemy: EnemyConfig): void {
    sfx.bossSplit();
    this.cameras.main.shake(200, 0.014);
    this.showPopupText(enemy.sprite.x, enemy.sprite.y - 24, "¡Aturdido! ¡Ataca!");

    if (enemy.hp <= Math.ceil(enemy.maxHp / 2)) {
      const dirs = [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2];
      for (const a of dirs) {
        this.createProjectile(enemy.sprite.x, enemy.sprite.y, a, 130, "projectile_rune", DAMAGE_SKULL);
      }
    }
  }

  private updateBossBar(enemy: EnemyConfig): void {
    if (!this.bossBarFill) return;
    const ratio = Phaser.Math.Clamp(enemy.hp / enemy.maxHp, 0, 1);
    this.bossBarFill.width = 218 * ratio;
    if (ratio <= 0) {
      this.bossBarBg?.setVisible(false);
      this.bossBarFill.setVisible(false);
      this.bossLabel?.setVisible(false);
    }
  }

  private updateFinalAltar(dialogueOpen: boolean, interactPressed: boolean): boolean {
    if (!this.finalAltarObj || !this.level.finalAltar) return false;
    const altar = this.finalAltarObj;
    if (altar.delivered || !this.bossDefeated) {
      altar.prompt.setVisible(false);
      return false;
    }

    const dist = Phaser.Math.Distance.Between(
      this.player.sprite.x,
      this.player.sprite.y,
      altar.sprite.x,
      altar.sprite.y
    );
    const inRange = dist < 68;
    altar.prompt.setVisible(!dialogueOpen && inRange);

    if (!dialogueOpen && inRange && interactPressed) {
      altar.delivered = true;
      altar.prompt.setVisible(false);
      altar.sprite.setTexture("altar_on");
      this.transitioning = true;
      this.player.stop();
      sfx.setBiomeMusic(null);
      sfx.victory();
      this.cameras.main.flash(260, 50, 95, 70);

      const heartFx = this.add
        .image(altar.sprite.x, altar.sprite.y - 24, "offering_heart")
        .setScale(1.2)
        .setDepth(15);
      this.tweens.add({
        targets: heartFx,
        y: heartFx.y - 10,
        duration: 800,
        yoyo: true,
        repeat: -1,
      });

      // Gather all 4 cats beside Chei at the altar
      const offsets: Array<{ id: keyof typeof COMPANION_CATALOG; dx: number; dy: number }> = [
        { id: "ikki", dx: -56, dy: 28 },
        { id: "jinora", dx: -26, dy: 42 },
        { id: "meelo", dx: 26, dy: 42 },
        { id: "pantalones", dx: 56, dy: 28 },
      ];
      for (const o of offsets) {
        const meta = COMPANION_CATALOG[o.id];
        const cat = this.add
          .sprite(altar.sprite.x + o.dx, altar.sprite.y + o.dy, meta.spriteKey, 0)
          .setDepth(12);
        cat.play(meta.animKey);
      }

      gameState.markCampaignVictory();
      this.dialogue.start(this.level.finalAltar.dialogue, () => {
        this.cameras.main.fadeOut(500, 10, 14, 24);
        this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
          this.scene.stop("HudScene");
          this.scene.start("EndScene", { won: true, campaignComplete: true });
        });
      });
    }
    return inRange;
  }

  private defeatEnemy(enemy: EnemyConfig): void {
    const ex = enemy.sprite.x;
    const ey = enemy.sprite.y;
    enemy.sprite.destroy();

    if (enemy.kind === "giant_slime") {
      sfx.bossSplit();
      this.cameras.main.shake(220, 0.015);
      this.registerEnemy(ex - 26, ey, "slime", "x", 115, 110);
      this.registerEnemy(ex + 26, ey, "slime", "y", -115, 110);

      this.bossDefeated = true;
      if (this.pieceBarrier) {
        this.pieceBarrier.destroy();
        this.pieceBarrier = null;
      }
      if (this.pieceSprite) {
        this.pieceSprite.setAlpha(1);
      }
      gameState.setObjective("¡Slime Gigante derrotado! Recoge el Fragmento de Agua");
    } else if (enemy.kind === "ancient_golem") {
      sfx.bossSplit();
      this.cameras.main.shake(300, 0.02);
      this.bossDefeated = true;
      if (this.finalAltarObj?.barrier) {
        this.finalAltarObj.barrier.destroy();
        this.finalAltarObj.barrier = null;
      }
      gameState.setObjective("¡Gólem derrotado! Deposita el Corazón del Valle en el Altar [E]");
    } else {
      sfx.pickup();
      if (Math.random() < 0.35) {
        this.spawnJarDrop(ex, ey, "coin");
      }
    }
  }

  private stunNearbyEnemies(
    x: number,
    y: number,
    radius: number,
    durationMs: number
  ): number {
    let stunnedCount = 0;

    // Clear enemy projectiles caught inside Meelo's protective wave
    this.projectiles.children.each((child) => {
      const proj = child as Phaser.Physics.Arcade.Sprite;
      if (proj.active && Phaser.Math.Distance.Between(x, y, proj.x, proj.y) <= radius) {
        proj.destroy();
      }
      return true;
    });

    for (const enemy of this.enemies) {
      if (!enemy.sprite.active) continue;
      const dist = Phaser.Math.Distance.Between(x, y, enemy.sprite.x, enemy.sprite.y);
      if (dist <= radius) {
        stunnedCount += 1;
        const body = enemy.sprite.body as Phaser.Physics.Arcade.Body;
        if (enemy.kind === "ancient_golem") {
          enemy.bossPhaseState = "stunned";
          enemy.stunTimerMs = Math.max(enemy.stunTimerMs, durationMs);
          enemy.bossTimerMs = Math.max(enemy.bossTimerMs ?? 0, durationMs);
          body.setVelocity(0, 0);
          this.showPopupText(enemy.sprite.x, enemy.sprite.y - 24, "¡Gólem aturdido!");
        } else {
          enemy.stunTimerMs = Math.max(enemy.stunTimerMs, durationMs);
          enemy.knockbackTimerMs = enemy.isStationary ? 0 : 120;
          if (!enemy.isStationary) {
            const angle = Phaser.Math.Angle.Between(x, y, enemy.sprite.x, enemy.sprite.y);
            body.setVelocity(Math.cos(angle) * 190, Math.sin(angle) * 190);
          } else {
            body.setVelocity(0, 0);
          }
          this.showPopupText(enemy.sprite.x, enemy.sprite.y - 16, "¡Aturdido!");
        }
      }
    }

    return stunnedCount;
  }

  private revealNearestSecret(fromX: number, fromY: number): boolean {
    const candidates: Array<{ x: number; y: number; label: string }> = [];

    if (this.keySprite && this.keySprite.active) {
      candidates.push({ x: this.keySprite.x, y: this.keySprite.y, label: "✦ Llave" });
    }
    if (this.pieceSprite && this.pieceSprite.active) {
      candidates.push({ x: this.pieceSprite.x, y: this.pieceSprite.y, label: "✦ Pieza" });
    }
    for (const pl of this.plates) {
      if (!pl.pressed) candidates.push({ x: pl.sprite.x, y: pl.sprite.y, label: "✦ Placa" });
    }
    for (const cr of this.crystals) {
      if (!cr.lit) candidates.push({ x: cr.sprite.x, y: cr.sprite.y, label: "✦ Cristal" });
    }
    for (const lv of this.levers) {
      if (!lv.pulled) candidates.push({ x: lv.sprite.x, y: lv.sprite.y, label: "✦ Palanca" });
    }
    for (const t of this.treatSprites) {
      if (t.active) candidates.push({ x: t.x, y: t.y, label: "✦ Cascabel" });
    }
    this.crackedWalls.children.each((child) => {
      const w = child as Phaser.Physics.Arcade.Sprite;
      if (w.active) {
        w.setTint(0xf5c542);
        candidates.push({ x: w.x, y: w.y, label: "✦ Grieta" });
      }
      return true;
    });

    if (candidates.length === 0) return false;

    candidates.sort(
      (a, b) =>
        Phaser.Math.Distance.Between(fromX, fromY, a.x, a.y) -
        Phaser.Math.Distance.Between(fromX, fromY, b.x, b.y)
    );
    const nearest = candidates[0];
    this.secretTarget.set(nearest.x, nearest.y);
    this.secretCompass.setText(nearest.label);
    this.secretCompassTimer = 4000;
    return true;
  }

  private updateSecretCompass(deltaMs: number): void {
    if (this.secretCompassTimer <= 0) {
      this.secretCompass.setVisible(false);
      return;
    }
    this.secretCompassTimer = Math.max(0, this.secretCompassTimer - deltaMs);
    const angle = Phaser.Math.Angle.Between(
      this.player.sprite.x,
      this.player.sprite.y,
      this.secretTarget.x,
      this.secretTarget.y
    );
    this.secretCompass.setVisible(true);
    this.secretCompass.setPosition(
      this.player.sprite.x + Math.cos(angle) * 42,
      this.player.sprite.y + Math.sin(angle) * 42
    );
  }

  private smashJar(jar: Phaser.Physics.Arcade.Sprite): void {
    const drop = (jar.getData("drop") as string) ?? "none";
    const jx = jar.x;
    const jy = jar.y;
    jar.destroy();
    sfx.pickup();
    this.spawnJarDrop(jx, jy, drop);
  }

  private updateNotes(dialogueOpen: boolean, interactPressed: boolean): boolean {
    let anyInRange = false;
    for (const note of this.notes) {
      const dist = Phaser.Math.Distance.Between(
        this.player.sprite.x,
        this.player.sprite.y,
        note.sprite.x,
        note.sprite.y
      );
      const inRange = dist < 68;
      if (inRange) anyInRange = true;
      note.prompt.setVisible(!dialogueOpen && inRange);
      if (!dialogueOpen && inRange && interactPressed) {
        note.onInteract();
      }
    }
    return anyInRange;
  }

  private checkPressurePlates(): void {
    if (this.plates.length === 0 || this.gatesOpened) return;

    let newlyPressed = false;
    for (const plate of this.plates) {
      if (plate.pressed) continue;
      const dist = Phaser.Math.Distance.Between(
        this.player.sprite.x,
        this.player.sprite.y,
        plate.sprite.x,
        plate.sprite.y
      );
      if (dist < 22) {
        plate.pressed = true;
        plate.sprite.setTexture("plate_down");
        sfx.pickup();
        newlyPressed = true;
      }
    }

    if (!newlyPressed) return;

    const pressedCount = this.plates.filter((p) => p.pressed).length;
    if (pressedCount >= this.plates.length) {
      this.openAllGates();
    } else {
      gameState.setObjective(
        `Placas activadas: ${pressedCount}/${this.plates.length} — busca la otra placa`
      );
    }
  }

  private openAllGates(): void {
    this.gatesOpened = true;
    if (this.gatesCollider) {
      this.gatesCollider.active = false;
    }
    this.gates.children.each((child) => {
      const g = child as Phaser.Physics.Arcade.Sprite;
      g.setTexture("gate_open");
      if (g.body) (g.body as Phaser.Physics.Arcade.StaticBody).enable = false;
      return true;
    });
    sfx.unlock();
    this.cameras.main.flash(150, 35, 70, 75);
    gameState.setObjective("¡Reja abierta! Sigue avanzando");
  }

  private spawnJarDrop(x: number, y: number, drop: string): void {
    if (drop === "none") return;
    const texture = drop === "mini_heart" ? "mini_heart" : "coin";
    const item = this.physics.add.sprite(x, y, texture).setDepth(7);

    this.tweens.add({
      targets: item,
      y: y - 10,
      duration: 240,
      yoyo: true,
    });

    this.physics.add.overlap(this.player.sprite, item, () => {
      if (!item.active) return;
      item.destroy();
      if (drop === "mini_heart") {
        gameState.healUnits(2);
      } else {
        gameState.addCoins(1);
      }
      sfx.pickup();
    });
  }

  private showPopupText(x: number, y: number, msg: string): void {
    const txt = this.add
      .text(x, y - 14, msg, {
        fontFamily: "Trebuchet MS, sans-serif",
        fontSize: "11px",
        fontStyle: "bold",
        color: "#f5c542",
        backgroundColor: "#101322cc",
        padding: { x: 4, y: 2 },
      })
      .setOrigin(0.5)
      .setDepth(30);
    this.tweens.add({
      targets: txt,
      y: txt.y - 24,
      alpha: 0,
      duration: 1100,
      onComplete: () => txt.destroy(),
    });
  }

  private refreshDoorState(silent = false): void {
    if (!this.level.doorPos || !this.door) return;
    const { requiresKey, requiresPiece, requiresCrystals, requiresAssembly } = this.level.doorPos;
    const keyOk = !requiresKey || gameState.snapshot.hasKey;
    const pieceOk = !requiresPiece || this.hasLevelPiece;
    const crystalsOk = !requiresCrystals || this.crystalsLit;
    const assemblyOk = !requiresAssembly || this.assemblyDone;

    if (keyOk && pieceOk && crystalsOk && assemblyOk) {
      this.doorUnlocked = true;
      this.door.setTexture("door_open");
      if (!silent) {
        sfx.unlock();
        this.showPopupText(this.player.sprite.x, this.player.sprite.y - 16, "¡Puerta abierta!");
        gameState.setObjective("¡Salida abierta! Dirígete a la puerta brillante");
      }
    } else if (!silent && requiresKey && !keyOk) {
      gameState.setObjective("Consigue la llave dorada para abrir la puerta");
    } else if (!silent && requiresPiece && !pieceOk) {
      gameState.setObjective("Toma el Fragmento de la ofrenda antes de salir");
    } else if (!silent && requiresCrystals && !crystalsOk) {
      gameState.setObjective("Enciende todos los cristales rúnicos con [J]");
    }
  }

  private updateExitCompass(): void {
    if (!this.doorUnlocked || !this.door) {
      this.exitCompass.setVisible(false);
      return;
    }
    const dist = Phaser.Math.Distance.Between(
      this.player.sprite.x,
      this.player.sprite.y,
      this.door.x,
      this.door.y
    );
    if (dist < 140) {
      this.exitCompass.setVisible(false);
      return;
    }
    const angle = Phaser.Math.Angle.Between(
      this.player.sprite.x,
      this.player.sprite.y,
      this.door.x,
      this.door.y
    );
    this.exitCompass.setVisible(true);
    this.exitCompass.setPosition(
      this.player.sprite.x + Math.cos(angle) * 34,
      this.player.sprite.y + Math.sin(angle) * 34
    );
  }

  private handleEnemyHit(enemy: EnemyConfig): void {
    if (
      this.player.isInvulnerable ||
      this.dialogue.isOpen ||
      this.transitioning ||
      enemy.stunTimerMs > 0 ||
      enemy.bossPhaseState === "stunned"
    ) {
      return;
    }

    if (enemy.kind !== "ancient_golem") {
      enemy.recoverTimerMs = Math.max(enemy.recoverTimerMs, 600);
    }
    this.damagePlayer(enemy.sprite.x, enemy.sprite.y, enemy.damage);
  }

  private damagePlayer(fromX: number, fromY: number, damageUnits: number): void {
    applyEnemyContactDamage(this, this.player, fromX, fromY, damageUnits, () => {
      this.transitioning = true;
      this.player.stop();
      sfx.setBiomeMusic(null);
      this.cameras.main.fadeOut(400, 15, 5, 8);
      this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
        this.scene.stop("HudScene");
        this.scene.start("EndScene", { won: false });
      });
    });
  }

  private completeLevel(): void {
    this.transitioning = true;
    this.player.stop();
    sfx.setBiomeMusic(null);
    sfx.victory();

    for (const c of this.level.cats) {
      gameState.unlockCompanion(c.id);
    }
    if (this.level.nextLevelId) {
      gameState.markNextLevelUnlocked(this.level.nextLevelId);
    }

    this.cameras.main.fadeOut(420, 10, 12, 22);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      this.scene.pause("HudScene");
      this.scene.start("TransitionScene", { completedLevelId: this.level.id });
    });
  }
}
