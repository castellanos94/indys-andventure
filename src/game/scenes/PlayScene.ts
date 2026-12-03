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
import { COMPANION_CATALOG, GAME_EVENTS, gameState } from "../state/GameState";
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
  private companion: Companion | null = null;
  private dialogue!: DialogueBox;

  private enemies: EnemyConfig[] = [];
  private cats: CatNpc[] = [];
  private notes: InteractableNote[] = [];
  private plates: PlateState[] = [];
  private jarsGroup!: Phaser.Physics.Arcade.StaticGroup;
  private crackedWalls!: Phaser.Physics.Arcade.StaticGroup;
  private walls!: Phaser.Physics.Arcade.StaticGroup;
  private gates!: Phaser.Physics.Arcade.StaticGroup;

  private door!: Phaser.Physics.Arcade.Sprite;
  private keySprite: Phaser.Physics.Arcade.Sprite | null = null;
  private pieceSprite: Phaser.Physics.Arcade.Sprite | null = null;
  private pieceBarrier: Phaser.GameObjects.Arc | null = null;
  private treatSprites: Phaser.Physics.Arcade.Sprite[] = [];

  private exitCompass!: Phaser.GameObjects.Text;
  private secretCompass!: Phaser.GameObjects.Text;
  private secretCompassTimer = 0;
  private secretTarget = new Phaser.Math.Vector2(0, 0);

  private interactKey!: Phaser.Input.Keyboard.Key;
  private spaceKey!: Phaser.Input.Keyboard.Key;
  private skillKey!: Phaser.Input.Keyboard.Key;

  private gatesCollider?: Phaser.Physics.Arcade.Collider;
  private gatesOpened = false;
  private doorUnlocked = false;
  private hasLevelPiece = false;
  private bossDefeated = true;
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
    this.treatSprites = [];
    this.keySprite = null;
    this.pieceSprite = null;
    this.pieceBarrier = null;
    this.companion = null;
    this.secretCompassTimer = 0;
    this.gatesOpened = false;
    this.doorUnlocked = false;
    this.hasLevelPiece = false;
    this.transitioning = false;

    gameState.enterLevel(def.id, def.title, def.initialObjective);

    const floorTex = def.biome === "forest" ? "tile_forest_floor" : "tile_dungeon_floor";
    const wallTex = def.biome === "forest" ? "tile_forest_tree" : "tile_dungeon_wall";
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

    // Active Cat Companion (follows Chei & triggers [Q] / button skill!)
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
        this.keySprite.destroy();
        gameState.collectKey();
        sfx.pickup();
        this.refreshDoorState();
      });
    }

    // Enemies (check if mini-boss gates the offering piece)
    const hasBoss = def.enemies.some((e) => e.kind === "giant_slime");
    this.bossDefeated = !hasBoss;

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
    this.cameras.main.setBounds(0, 0, mapResult.worldWidth, mapResult.worldHeight);
    this.cameras.main.startFollow(this.player.sprite, true, 0.14, 0.14);
    this.cameras.main.fadeIn(350, 10, 12, 22);

    this.dialogue = new DialogueBox(this);
    const kb = this.input.keyboard!;
    this.interactKey = kb.addKey(Phaser.Input.Keyboard.KeyCodes.E);
    this.spaceKey = kb.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    this.skillKey = kb.addKey(Phaser.Input.Keyboard.KeyCodes.Q);

    // Desktop mouse left-click attack (outside UI/dialogue)
    this.input.on("pointerdown", (pointer: Phaser.Input.Pointer) => {
      if (pointer.wasTouch || pointer.y < 46) return;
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
    this.physics.add.overlap(this.player.sprite, enemy.sprite, () => {
      this.handleEnemyHit(enemy);
    });
  }

  update(time: number, delta: number): void {
    const blocked = this.dialogue.isOpen || this.transitioning;
    this.player.update(delta, !blocked, (strike) => this.handlePlayerAttack(strike, time));
    updateEnemyBehavior(this.enemies, this.player.sprite.x, this.player.sprite.y, blocked, time);

    if (this.companion) {
      this.companion.update(delta, this.player.sprite.x, this.player.sprite.y, blocked);
    }

    if (!blocked) {
      this.checkPressurePlates();
      this.updateExitCompass();
      this.updateSecretCompass(delta);

      const skillPressed =
        Phaser.Input.Keyboard.JustDown(this.skillKey) || virtualInput.consumeSkill();
      if (skillPressed && this.companion) {
        this.companion.tryUseSkill({
          player: this.player,
          stunNearbyEnemies: (x, y, r, dur) => this.stunNearbyEnemies(x, y, r, dur, time),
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
    GAME_EVENTS.emit("interactHint", nearCat || nearNote);
  }

  private handlePlayerAttack(strike: AttackStrike, nowMs: number): void {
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

      enemy.hp -= 1;
      enemy.pausedUntil = nowMs + 280;
      const pushAngle = Phaser.Math.Angle.Between(
        this.player.sprite.x,
        this.player.sprite.y,
        enemy.sprite.x,
        enemy.sprite.y
      );
      const body = enemy.sprite.body as Phaser.Physics.Arcade.Body;
      body.setVelocity(Math.cos(pushAngle) * 190, Math.sin(pushAngle) * 190);
      enemy.sprite.setTint(0xffffff);
      this.time.delayedCall(120, () => {
        if (enemy.sprite.active) enemy.sprite.clearTint();
      });

      if (enemy.hp <= 0) {
        this.defeatEnemy(enemy);
      } else {
        sfx.hurt();
      }
    }
  }

  private defeatEnemy(enemy: EnemyConfig): void {
    const ex = enemy.sprite.x;
    const ey = enemy.sprite.y;
    enemy.sprite.destroy();

    if (enemy.isBoss) {
      sfx.bossSplit();
      this.cameras.main.shake(220, 0.015);
      // Giant Slime splits into 2 fast green mini-slimes
      this.registerEnemy(ex - 26, ey, "slime", "x", 115, 110);
      this.registerEnemy(ex + 26, ey, "slime", "y", -115, 110);

      // Unlock the Fragmento de Agua
      this.bossDefeated = true;
      if (this.pieceBarrier) {
        this.pieceBarrier.destroy();
        this.pieceBarrier = null;
      }
      if (this.pieceSprite) {
        this.pieceSprite.setAlpha(1);
      }
      gameState.setObjective("¡Slime Gigante derrotado! Recoge el Fragmento de Agua");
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
    durationMs: number,
    nowMs: number
  ): void {
    for (const enemy of this.enemies) {
      if (!enemy.sprite.active) continue;
      const dist = Phaser.Math.Distance.Between(x, y, enemy.sprite.x, enemy.sprite.y);
      if (dist <= radius) {
        enemy.pausedUntil = nowMs + durationMs;
        const angle = Phaser.Math.Angle.Between(x, y, enemy.sprite.x, enemy.sprite.y);
        const body = enemy.sprite.body as Phaser.Physics.Arcade.Body;
        body.setVelocity(Math.cos(angle) * 200, Math.sin(angle) * 200);
      }
    }
  }

  private revealNearestSecret(fromX: number, fromY: number): void {
    const candidates: Array<{ x: number; y: number; label: string }> = [];

    if (this.keySprite && this.keySprite.active) {
      candidates.push({ x: this.keySprite.x, y: this.keySprite.y, label: "✦ Llave" });
    }
    if (this.pieceSprite && this.pieceSprite.active) {
      candidates.push({ x: this.pieceSprite.x, y: this.pieceSprite.y, label: "✦ Pieza" });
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

    if (candidates.length === 0) return;

    candidates.sort(
      (a, b) =>
        Phaser.Math.Distance.Between(fromX, fromY, a.x, a.y) -
        Phaser.Math.Distance.Between(fromX, fromY, b.x, b.y)
    );
    const nearest = candidates[0];
    this.secretTarget.set(nearest.x, nearest.y);
    this.secretCompass.setText(nearest.label);
    this.secretCompassTimer = 4000;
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
