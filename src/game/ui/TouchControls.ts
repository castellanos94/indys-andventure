import Phaser from "phaser";
import { virtualInput } from "../input/VirtualInput";
import { GAME_EVENTS } from "../state/GameState";

export class TouchControls {
  private scene: Phaser.Scene;
  private container: Phaser.GameObjects.Container;
  private baseCircle: Phaser.GameObjects.Arc;
  private thumbCircle: Phaser.GameObjects.Arc;
  private dashBg: Phaser.GameObjects.Arc;
  private interactBg: Phaser.GameObjects.Arc;

  private readonly baseX = 86;
  private readonly baseY: number;
  private readonly maxRadius = 40;

  private joystickPointerId: number | null = null;
  private enabled = false;
  private hiddenByOverlay = false;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    const w = scene.scale.width;
    const h = scene.scale.height;
    this.baseY = h - 76;

    this.container = scene.add.container(0, 0).setDepth(95);

    // Virtual joystick (left)
    this.baseCircle = scene.add
      .circle(this.baseX, this.baseY, 44, 0x101322, 0.48)
      .setStrokeStyle(2, 0xf5c542, 0.65);

    this.thumbCircle = scene.add
      .circle(this.baseX, this.baseY, 19, 0xf5c542, 0.78)
      .setStrokeStyle(2, 0xffffff, 0.5);

    // Dash button (bottom-right)
    const dashX = w - 66;
    const dashY = h - 68;
    this.dashBg = scene.add
      .circle(dashX, dashY, 28, 0x1e253d, 0.72)
      .setStrokeStyle(2, 0x4de3c8, 0.9)
      .setInteractive();

    const dashLabel = scene.add
      .text(dashX, dashY, "DASH", {
        fontFamily: "Trebuchet MS, sans-serif",
        fontSize: "11px",
        fontStyle: "bold",
        color: "#4de3c8",
      })
      .setOrigin(0.5);

    // Interact button (next to Dash)
    const talkX = w - 134;
    const talkY = h - 52;
    this.interactBg = scene.add
      .circle(talkX, talkY, 24, 0x1e253d, 0.72)
      .setStrokeStyle(2, 0xf5c542, 0.9)
      .setInteractive();

    const talkLabel = scene.add
      .text(talkX, talkY, "E / 💬", {
        fontFamily: "Trebuchet MS, sans-serif",
        fontSize: "11px",
        fontStyle: "bold",
        color: "#f5c542",
      })
      .setOrigin(0.5);

    this.container.add([
      this.baseCircle,
      this.thumbCircle,
      this.dashBg,
      dashLabel,
      this.interactBg,
      talkLabel,
    ]);

    const hasTouch =
      scene.sys.game.device.input.touch ||
      (typeof window !== "undefined" &&
        ("ontouchstart" in window || navigator.maxTouchPoints > 0));
    this.enabled = hasTouch;
    this.refreshVisibility();

    this.bindInputEvents();
  }

  setOverlayHidden(hidden: boolean): void {
    this.hiddenByOverlay = hidden;
    if (hidden) {
      this.releaseJoystick();
      virtualInput.clearAll();
    }
    this.refreshVisibility();
  }

  private refreshVisibility(): void {
    this.container.setVisible(this.enabled && !this.hiddenByOverlay);
  }

  private bindInputEvents(): void {
    this.dashBg.on("pointerdown", () => {
      if (!this.container.visible) return;
      this.dashBg.setFillStyle(0x4de3c8, 0.45);
      virtualInput.queueDash();
    });
    this.dashBg.on("pointerup", () => this.dashBg.setFillStyle(0x1e253d, 0.72));
    this.dashBg.on("pointerout", () => this.dashBg.setFillStyle(0x1e253d, 0.72));

    this.interactBg.on("pointerdown", () => {
      if (!this.container.visible) return;
      this.interactBg.setFillStyle(0xf5c542, 0.45);
      virtualInput.queueInteract();
    });
    this.interactBg.on("pointerup", () => this.interactBg.setFillStyle(0x1e253d, 0.72));
    this.interactBg.on("pointerout", () => this.interactBg.setFillStyle(0x1e253d, 0.72));

    const onPointerDown = (pointer: Phaser.Input.Pointer): void => {
      if (pointer.wasTouch && !this.enabled) {
        this.enabled = true;
        this.refreshVisibility();
      }
      if (!this.container.visible) return;

      // Left movement zone below top HUD bar
      if (
        this.joystickPointerId === null &&
        pointer.x < this.scene.scale.width * 0.52 &&
        pointer.y > 46
      ) {
        this.joystickPointerId = pointer.id;
        this.updateJoystick(pointer.x, pointer.y);
      }
    };

    const onPointerMove = (pointer: Phaser.Input.Pointer): void => {
      if (!this.container.visible) return;
      if (this.joystickPointerId === pointer.id && pointer.isDown) {
        this.updateJoystick(pointer.x, pointer.y);
      }
    };

    const onPointerUp = (pointer: Phaser.Input.Pointer): void => {
      if (this.joystickPointerId === pointer.id) {
        this.releaseJoystick();
      }
    };

    this.scene.input.on("pointerdown", onPointerDown);
    this.scene.input.on("pointermove", onPointerMove);
    this.scene.input.on("pointerup", onPointerUp);
    this.scene.input.on("pointercancel", onPointerUp);

    const onDialogue = (open: boolean): void => {
      this.setOverlayHidden(open);
    };
    GAME_EVENTS.on("dialogueState", onDialogue);

    this.scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      GAME_EVENTS.off("dialogueState", onDialogue);
      this.scene.input.off("pointerdown", onPointerDown);
      this.scene.input.off("pointermove", onPointerMove);
      this.scene.input.off("pointerup", onPointerUp);
      this.scene.input.off("pointercancel", onPointerUp);
      virtualInput.clearAll();
    });
  }

  private updateJoystick(px: number, py: number): void {
    const dx = px - this.baseX;
    const dy = py - this.baseY;
    const dist = Math.hypot(dx, dy);

    if (dist < 6) {
      this.thumbCircle.setPosition(this.baseX, this.baseY);
      virtualInput.setMove(0, 0);
      return;
    }

    const clamped = Math.min(dist, this.maxRadius);
    const nx = dx / dist;
    const ny = dy / dist;

    this.thumbCircle.setPosition(this.baseX + nx * clamped, this.baseY + ny * clamped);
    virtualInput.setMove(nx, ny);
  }

  private releaseJoystick(): void {
    this.joystickPointerId = null;
    this.thumbCircle.setPosition(this.baseX, this.baseY);
    virtualInput.resetMovement();
  }
}
