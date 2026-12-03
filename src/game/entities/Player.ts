import Phaser from "phaser";
import { sfx } from "../audio/RetroSfx";
import { virtualInput } from "../input/VirtualInput";

interface MovementKeys {
  up: Phaser.Input.Keyboard.Key;
  down: Phaser.Input.Keyboard.Key;
  left: Phaser.Input.Keyboard.Key;
  right: Phaser.Input.Keyboard.Key;
  w: Phaser.Input.Keyboard.Key;
  a: Phaser.Input.Keyboard.Key;
  s: Phaser.Input.Keyboard.Key;
  d: Phaser.Input.Keyboard.Key;
  shift: Phaser.Input.Keyboard.Key;
}

export class Player {
  readonly sprite: Phaser.Physics.Arcade.Sprite;
  private scene: Phaser.Scene;
  private keys: MovementKeys;

  private readonly walkSpeed = 165;
  private readonly dashSpeed = 420;
  private readonly dashDurationMs = 150;
  private readonly dashCooldownMs = 650;

  private dashTimer = 0;
  private dashCooldown = 0;
  private invulnTimer = 0;
  private knockbackTimer = 0;
  private lastDir = new Phaser.Math.Vector2(1, 0);

  constructor(scene: Phaser.Scene, x: number, y: number) {
    this.scene = scene;
    this.sprite = scene.physics.add.sprite(x, y, "indy", 0);
    this.sprite.setDepth(10);
    this.sprite.setCollideWorldBounds(true);

    const body = this.sprite.body as Phaser.Physics.Arcade.Body;
    body.setSize(20, 22);
    body.setOffset(6, 8);

    const kb = scene.input.keyboard!;
    this.keys = {
      up: kb.addKey(Phaser.Input.Keyboard.KeyCodes.UP),
      down: kb.addKey(Phaser.Input.Keyboard.KeyCodes.DOWN),
      left: kb.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT),
      right: kb.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT),
      w: kb.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      a: kb.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      s: kb.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      d: kb.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      shift: kb.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT),
    };
  }

  get isInvulnerable(): boolean {
    return this.invulnTimer > 0 || this.dashTimer > 0;
  }

  get isDashing(): boolean {
    return this.dashTimer > 0;
  }

  stop(): void {
    this.sprite.setVelocity(0, 0);
    this.sprite.anims.stop();
    this.sprite.setFrame(0);
  }

  applyDamage(fromX: number, fromY: number): void {
    this.invulnTimer = 1200;
    this.knockbackTimer = 170;

    const dir = new Phaser.Math.Vector2(this.sprite.x - fromX, this.sprite.y - fromY);
    if (dir.lengthSq() === 0) dir.set(1, 0);
    dir.normalize();
    this.sprite.setVelocity(dir.x * 240, dir.y * 240);
  }

  update(deltaMs: number, canMove: boolean): void {
    if (this.invulnTimer > 0) {
      this.invulnTimer = Math.max(0, this.invulnTimer - deltaMs);
      this.sprite.setAlpha(Math.floor(this.invulnTimer / 70) % 2 === 0 ? 0.35 : 1);
    } else {
      this.sprite.setAlpha(1);
    }

    if (this.dashCooldown > 0) {
      this.dashCooldown = Math.max(0, this.dashCooldown - deltaMs);
    }

    if (!canMove) {
      this.stop();
      return;
    }

    if (this.knockbackTimer > 0) {
      this.knockbackTimer = Math.max(0, this.knockbackTimer - deltaMs);
      return;
    }

    if (this.dashTimer > 0) {
      this.dashTimer = Math.max(0, this.dashTimer - deltaMs);
      if (Math.random() < 0.6) {
        this.spawnDashAfterimage();
      }
      return;
    }

    let vx = virtualInput.moveX;
    let vy = virtualInput.moveY;
    if (this.keys.left.isDown || this.keys.a.isDown) vx -= 1;
    if (this.keys.right.isDown || this.keys.d.isDown) vx += 1;
    if (this.keys.up.isDown || this.keys.w.isDown) vy -= 1;
    if (this.keys.down.isDown || this.keys.s.isDown) vy += 1;

    const vec = new Phaser.Math.Vector2(vx, vy);
    if (vec.lengthSq() > 0) {
      vec.normalize();
      this.lastDir.copy(vec);

      if (vec.x < 0) this.sprite.setFlipX(true);
      else if (vec.x > 0) this.sprite.setFlipX(false);

      this.sprite.setVelocity(vec.x * this.walkSpeed, vec.y * this.walkSpeed);
      if (!this.sprite.anims.isPlaying) {
        this.sprite.play("indy-walk");
      }
    } else {
      this.stop();
    }

    const dashTriggered =
      Phaser.Input.Keyboard.JustDown(this.keys.shift) || virtualInput.consumeDash();
    if (dashTriggered && this.dashCooldown <= 0) {
      this.triggerDash();
    }
  }

  private triggerDash(): void {
    this.dashTimer = this.dashDurationMs;
    this.dashCooldown = this.dashCooldownMs;
    this.sprite.setVelocity(this.lastDir.x * this.dashSpeed, this.lastDir.y * this.dashSpeed);
    sfx.dash();
  }

  private spawnDashAfterimage(): void {
    const ghost = this.scene.add
      .image(this.sprite.x, this.sprite.y, "indy", this.sprite.frame.name)
      .setFlipX(this.sprite.flipX)
      .setAlpha(0.45)
      .setTint(0x88e8ff)
      .setDepth(9);

    this.scene.tweens.add({
      targets: ghost,
      alpha: 0,
      duration: 160,
      onComplete: () => ghost.destroy(),
    });
  }
}
