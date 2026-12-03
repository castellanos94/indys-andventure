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
import { LEVEL_DEFINITIONS } from "../levels/levelDefinitions";
import { COMPANION_CATALOG, gameState } from "../state/GameState";
import { sfx } from "../audio/RetroSfx";
import { DialogueBox } from "../ui/DialogueBox";
import { virtualInput } from "../input/VirtualInput";
import type { LevelDefinition } from "../types/level";

interface PlaySceneData {
  levelId?: number;
}

interface PlateState {
  sprite: Phaser.GameObjects.Image;
  pressed: boolean;
}

interface InteractableNote {
  sprite: Phaser.GameObjects.Image;
  prompt: Phaser.GameObjects.Text;
  onInteract: () => void;
}

export class PlayScene extends Phaser.Scene {
  private level!: LevelDefinition;
  private player!: Player;
  private dialogue!: DialogueBox;
  private enemies: EnemyConfig[] = [];
  private cats: CatNpc[] = [];
  private notes: InteractableNote[] = [];
  private plates: PlateState[] = [];
  private door!: Phaser.Physics.Arcade.Sprite;
  private exitCompass!: Phaser.GameObjects.Text;

  private interactKey!: Phaser.Input.Keyboard.Key;
  private spaceKey!: Phaser.Input.Keyboard.Key;

  private gatesCollider?: Phaser.Physics.Arcade.Collider;
  private gatesOpened = false;
  private doorUnlocked = false;
  private hasLevelPiece = false;
  private transitioning = false;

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
    this.gatesOpened = false;
    this.doorUnlocked = false;
    this.hasLevelPiece = false;
    this.transitioning = false;

    gameState.enterLevel(def.id, def.title, def.initialObjective);

    const floorTex = def.biome === "forest" ? "tile_forest_floor" : "tile_dungeon_floor";
    const wallTex = def.biome === "forest" ? "tile_forest_tree" : "tile_dungeon_wall";
    const { walls, crackedWalls, gates, worldWidth, worldHeight } = buildGridMap(
      this,
      def.map,
      floorTex,
      wallTex,
      def.floorTint,
      def.wallTint
    );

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
    this.physics.add.collider(this.player.sprite, walls);

    // Cracked walls: break cleanly when Chei Dashes into them
    this.physics.add.collider(this.player.sprite, crackedWalls, (_p, wallObj) => {
      if (!this.player.isDashing) return;
      const wall = wallObj as Phaser.Physics.Arcade.Sprite;
      wall.destroy();
      sfx.unlock();
      this.cameras.main.shake(120, 0.008);
    });

    // Iron gates (open when all pressure plates are pressed)
    this.gatesCollider = this.physics.add.collider(this.player.sprite, gates);

    // Pressure plates
    for (const p of def.plates ?? []) {
      const px = (p.tx + 0.5) * TILE_SIZE;
      const py = (p.ty + 0.5) * TILE_SIZE;
      const plateImg = this.add.image(px, py, "plate_up").setDepth(3);
      this.plates.push({ sprite: plateImg, pressed: false });
    }

    // Breakable jars (Dash into them to break and drop mini-heart / coin)
    const jarsGroup = this.physics.add.staticGroup();
    for (const j of def.jars ?? []) {
      const jx = (j.tx + 0.5) * TILE_SIZE;
      const jy = (j.ty + 0.5) * TILE_SIZE;
      const jar = jarsGroup.create(jx, jy, "jar") as Phaser.Physics.Arcade.Sprite;
      jar.setDepth(6);
      jar.setData("drop", j.drop ?? "none");
      jar.refreshBody();
    }
    this.physics.add.collider(this.player.sprite, jarsGroup, (_p, jarObj) => {
      if (!this.player.isDashing) return;
      const jar = jarObj as Phaser.Physics.Arcade.Sprite;
      const drop = (jar.getData("drop") as string) ?? "none";
      const jx = jar.x;
      const jy = jar.y;
      jar.destroy();
      sfx.pickup();
      this.spawnJarDrop(jx, jy, drop);
    });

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

        if (!talked.has(c.id)) {
          talked.add(c.id);
          if (c.healHeartsOnFirstTalk && !healedByCat.has(c.id)) {
            if (gameState.healHearts(c.healHeartsOnFirstTalk)) {
              healedByCat.add(c.id);
            }
          }
          if (c.revealsSecret) {
            crackedWalls.children.each((child) => {
              (child as Phaser.Physics.Arcade.Sprite).setTint(0xf5c542);
              return true;
            });
          }
          this.dialogue.start(c.initialDialogue);
        } else {
          this.dialogue.start(c.repeatDialogue);
        }
      });
      this.cats.push(npc);
    }

    // Signs / Mahala notes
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
      const keyItem = this.physics.add
        .sprite((def.keyPos.tx + 0.5) * TILE_SIZE, (def.keyPos.ty + 0.5) * TILE_SIZE, "item_key")
        .setDepth(7);
      this.tweens.add({
        targets: keyItem,
        y: keyItem.y - 5,
        duration: 650,
        yoyo: true,
        repeat: -1,
      });
      this.physics.add.overlap(this.player.sprite, keyItem, () => {
        if (!keyItem.active) return;
        keyItem.destroy();
        gameState.collectKey();
        sfx.pickup();
        this.refreshDoorState();
      });
    }

    // Offering Piece (if present)
    if (def.piece) {
      const pieceDef = def.piece;
      const pieceSprite = this.physics.add
        .sprite(
          (pieceDef.tx + 0.5) * TILE_SIZE,
          (pieceDef.ty + 0.5) * TILE_SIZE,
          pieceDef.textureKey
        )
        .setDepth(7);
      this.tweens.add({
        targets: pieceSprite,
        scale: 1.12,
        duration: 750,
        yoyo: true,
        repeat: -1,
      });
      this.physics.add.overlap(this.player.sprite, pieceSprite, () => {
        if (!pieceSprite.active) return;
        pieceSprite.destroy();
        this.hasLevelPiece = true;
        gameState.collectPiece();
        sfx.unlock();
        this.cameras.main.flash(240, 120, 240, 170);
        this.refreshDoorState();
        this.dialogue.start(pieceDef.pickupDialogue);
      });
    }

    // Exit door
    this.door = this.physics.add
      .sprite((def.doorPos.tx + 0.5) * TILE_SIZE, (def.doorPos.ty + 0.5) * TILE_SIZE, "door_locked")
      .setDepth(6)
      .setImmovable(true);

    this.physics.add.overlap(this.player.sprite, this.door, () => {
      if (!this.doorUnlocked || this.transitioning || this.dialogue.isOpen) return;
      this.completeLevel();
    });

    // Subtle exit compass indicator when door unlocks (helps on 42x28 maps)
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

    // Enemies
    for (const eDef of def.enemies) {
      const enemy = spawnEnemy(
        this,
        (eDef.tx + 0.5) * TILE_SIZE,
        (eDef.ty + 0.5) * TILE_SIZE,
        eDef.kind,
        eDef.patrolAxis,
        eDef.speed,
        eDef.aggroRadius ?? 0
      );
      this.enemies.push(enemy);
      this.physics.add.collider(enemy.sprite, walls);
      this.physics.add.collider(enemy.sprite, crackedWalls);
      this.physics.add.collider(enemy.sprite, gates);
      this.physics.add.overlap(this.player.sprite, enemy.sprite, () => {
        this.handleEnemyHit(enemy);
      });
    }

    // Camera follow
    this.cameras.main.setBounds(0, 0, worldWidth, worldHeight);
    this.cameras.main.startFollow(this.player.sprite, true, 0.14, 0.14);
    this.cameras.main.fadeIn(350, 10, 12, 22);

    this.dialogue = new DialogueBox(this);
    const kb = this.input.keyboard!;
    this.interactKey = kb.addKey(Phaser.Input.Keyboard.KeyCodes.E);
    this.spaceKey = kb.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);

    if (def.introDialogue && def.introDialogue.length > 0) {
      this.time.delayedCall(300, () => {
        this.dialogue.start(def.introDialogue!);
      });
    }

    // Check door unlocked immediately if level has neither key nor piece requirement
    this.refreshDoorState(true);

    // Store gates group on scene data for plate activation
    this.data.set("gatesGroup", gates);
  }

  update(time: number, delta: number): void {
    const blocked = this.dialogue.isOpen || this.transitioning;
    this.player.update(delta, !blocked);
    updateEnemyBehavior(this.enemies, this.player.sprite.x, this.player.sprite.y, blocked, time);

    if (!blocked) {
      this.checkPressurePlates();
      this.updateExitCompass();
    } else {
      this.exitCompass.setVisible(false);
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
      return;
    }

    updateCatNpcs(this.cats, this.player.sprite.x, this.player.sprite.y, false, interactPressed);
    this.updateNotes(false, interactPressed);
  }

  private updateNotes(dialogueOpen: boolean, interactPressed: boolean): void {
    for (const note of this.notes) {
      const dist = Phaser.Math.Distance.Between(
        this.player.sprite.x,
        this.player.sprite.y,
        note.sprite.x,
        note.sprite.y
      );
      const inRange = dist < 68;
      note.prompt.setVisible(!dialogueOpen && inRange);
      if (!dialogueOpen && inRange && interactPressed) {
        note.onInteract();
      }
    }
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
    const gates = this.data.get("gatesGroup") as Phaser.Physics.Arcade.StaticGroup | undefined;
    if (gates) {
      gates.children.each((child) => {
        const g = child as Phaser.Physics.Arcade.Sprite;
        g.setTexture("gate_open");
        if (g.body) (g.body as Phaser.Physics.Arcade.StaticBody).enable = false;
        return true;
      });
    }
    sfx.unlock();
    this.cameras.main.flash(200, 90, 230, 210);
    gameState.setObjective("¡Reja norte abierta! Toma el Fragmento de Raíz");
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
        gameState.healUnits(2); // +1/3 heart
      } else {
        gameState.addCoins(1);
      }
      sfx.pickup();
    });
  }

  private refreshDoorState(silent = false): void {
    const { requiresKey, requiresPiece } = this.level.doorPos;
    const keyOk = !requiresKey || gameState.snapshot.hasKey;
    const pieceOk = !requiresPiece || this.hasLevelPiece;

    if (keyOk && pieceOk) {
      this.doorUnlocked = true;
      this.door.setTexture("door_open");
      if (!silent) {
        sfx.unlock();
        this.cameras.main.flash(200, 90, 240, 210);
        gameState.setObjective("¡Salida abierta! Dirígete a la puerta brillante");
      }
    } else if (!silent && requiresKey && !keyOk) {
      gameState.setObjective("Consigue la llave dorada para abrir la puerta");
    } else if (!silent && requiresPiece && !pieceOk) {
      gameState.setObjective("Toma el Fragmento de la ofrenda antes de salir");
    }
  }

  private updateExitCompass(): void {
    if (!this.doorUnlocked) {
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
    if (this.player.isInvulnerable || this.dialogue.isOpen || this.transitioning) return;

    enemy.pausedUntil = this.time.now + 850;
    applyEnemyContactDamage(
      this,
      this.player,
      enemy.sprite.x,
      enemy.sprite.y,
      enemy.damage,
      () => {
        this.transitioning = true;
        this.player.stop();
        this.cameras.main.fadeOut(400, 15, 5, 8);
        this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
          this.scene.stop("HudScene");
          this.scene.start("EndScene", { won: false });
        });
      }
    );
  }

  private completeLevel(): void {
    this.transitioning = true;
    this.player.stop();
    sfx.victory();

    // Ensure cats present in this level are unlocked for the Transition companion selector
    for (const c of this.level.cats) {
      gameState.unlockCompanion(c.id);
    }

    this.cameras.main.fadeOut(420, 10, 12, 22);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      this.scene.pause("HudScene");
      this.scene.start("TransitionScene", { completedLevelId: this.level.id });
    });
  }
}
