import Phaser from "phaser";
import { virtualInput } from "../input/VirtualInput";
import { GAME_EVENTS, gameState } from "../state/GameState";
import { getHudHeight } from "./ResponsiveLayout";

export class TouchControls {
  private scene: Phaser.Scene;
  private container: Phaser.GameObjects.Container;
  private baseCircle: Phaser.GameObjects.Arc;
  private thumbCircle: Phaser.GameObjects.Arc;
  private dashBg: Phaser.GameObjects.Arc;
  private dashLabel: Phaser.GameObjects.Text;
  private attackBg: Phaser.GameObjects.Arc;
  private atkLabel: Phaser.GameObjects.Text;
  private skillBg: Phaser.GameObjects.Arc;
  private skillLabel: Phaser.GameObjects.Text;
  private interactGroup: Phaser.GameObjects.Container;

  private baseX = 86;
  private baseY = 0;
  private readonly maxRadius = 40;

  private joystickPointerId: number | null = null;
  private enabled = false;
  private hiddenByPause = false;
  private hiddenByDialogue = false;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;

    this.container = scene.add.container(0, 0).setDepth(95);

    // Virtual joystick (left)
    this.baseCircle = scene.add
      .circle(0, 0, 44, 0x101322, 0.48)
      .setStrokeStyle(2, 0xf5c542, 0.65);

    this.thumbCircle = scene.add
      .circle(0, 0, 19, 0xf5c542, 0.78)
      .setStrokeStyle(2, 0xffffff, 0.5);

    // Attack button (bottom-right primary)
    this.attackBg = scene.add
      .circle(0, 0, 27, 0x1e253d, 0.76)
      .setStrokeStyle(2, 0xff7b7b, 0.9)
      .setInteractive();
    this.atkLabel = scene.add
      .text(0, 0, "⚔", { fontSize: "18px", color: "#ff9e9e" })
      .setOrigin(0.5);

    // Dash button (above-left of attack)
    this.dashBg = scene.add
      .circle(0, 0, 24, 0x1e253d, 0.76)
      .setStrokeStyle(2, 0x4de3c8, 0.9)
      .setInteractive();
    this.dashLabel = scene.add
      .text(0, 0, "DASH", {
        fontFamily: "Trebuchet MS, sans-serif",
        fontSize: "10px",
        fontStyle: "bold",
        color: "#4de3c8",
      })
      .setOrigin(0.5);

    // Companion Skill button (above attack)
    this.skillBg = scene.add
      .circle(0, 0, 22, 0x1e253d, 0.76)
      .setStrokeStyle(2, 0xf5c542, 0.9)
      .setInteractive();
    this.skillLabel = scene.add
      .text(0, 0, "🐾", {
        fontFamily: "Trebuchet MS, sans-serif",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#f5c542",
      })
      .setOrigin(0.5);

    // Contextual Interact button (only visible when near NPC/note!)
    const talkBg = scene.add
      .circle(0, 0, 22, 0x263252, 0.88)
      .setStrokeStyle(2, 0xf5c542, 1)
      .setInteractive();
    const talkLabel = scene.add
      .text(0, 0, "💬", { fontSize: "14px" })
      .setOrigin(0.5);
    talkBg.on("pointerdown", () => {
      if (!this.container.visible || !this.interactGroup.visible) return;
      virtualInput.queueInteract();
    });
    this.interactGroup = scene.add.container(0, 0, [talkBg, talkLabel]).setVisible(false);

    this.container.add([
      this.baseCircle,
      this.thumbCircle,
      this.attackBg,
      this.atkLabel,
      this.dashBg,
      this.dashLabel,
      this.skillBg,
      this.skillLabel,
      this.interactGroup,
    ]);

    this.layout(scene.scale.width, scene.scale.height);

    const hasTouch =
      scene.sys.game.device.input.touch ||
      (typeof window !== "undefined" &&
        ("ontouchstart" in window || navigator.maxTouchPoints > 0));
    this.enabled = hasTouch;
    this.refreshVisibility();

    this.bindInputEvents();
  }

  private layout(w: number, h: number): void {
    const compact = w < 440;
    this.baseX = compact ? 66 : 86;
    this.baseY = h - 76;

    this.baseCircle.setPosition(this.baseX, this.baseY);
    if (this.joystickPointerId === null) {
      this.thumbCircle.setPosition(this.baseX, this.baseY);
    }

    const rightPad = compact ? 48 : 58;
    const atkX = w - rightPad;
    const atkY = h - 62;
    this.attackBg.setPosition(atkX, atkY);
    this.atkLabel.setPosition(atkX, atkY);

    const dashX = w - (rightPad + 62);
    const dashY = h - 50;
    this.dashBg.setPosition(dashX, dashY);
    this.dashLabel.setPosition(dashX, dashY);

    const skillX = w - rightPad;
    const skillY = h - 126;
    this.skillBg.setPosition(skillX, skillY);
    this.skillLabel.setPosition(skillX, skillY);

    const talkX = w - (rightPad + 62);
    const talkY = h - 110;
    this.interactGroup.setPosition(talkX, talkY);
  }

  setOverlayHidden(hidden: boolean): void {
    this.hiddenByPause = hidden;
    if (hidden) {
      this.releaseJoystick();
      virtualInput.clearAll();
    }
    this.refreshVisibility();
  }

  private setDialogueHidden(hidden: boolean): void {
    this.hiddenByDialogue = hidden;
    if (hidden) {
      this.releaseJoystick();
      virtualInput.clearAll();
    }
    this.refreshVisibility();
  }

  private refreshVisibility(): void {
    this.container.setVisible(this.enabled && !this.hiddenByPause && !this.hiddenByDialogue);
    const hasComp = Boolean(gameState.snapshot.activeCompanion);
    this.skillBg.setVisible(hasComp);
    this.skillLabel.setVisible(hasComp);
  }

  private bindInputEvents(): void {
    this.attackBg.on("pointerdown", () => {
      if (!this.container.visible) return;
      this.attackBg.setFillStyle(0xff7b7b, 0.45);
      virtualInput.queueAttack();
    });
    this.attackBg.on("pointerup", () => this.attackBg.setFillStyle(0x1e253d, 0.76));
    this.attackBg.on("pointerout", () => this.attackBg.setFillStyle(0x1e253d, 0.76));

    this.dashBg.on("pointerdown", () => {
      if (!this.container.visible) return;
      this.dashBg.setFillStyle(0x4de3c8, 0.45);
      virtualInput.queueDash();
    });
    this.dashBg.on("pointerup", () => this.dashBg.setFillStyle(0x1e253d, 0.76));
    this.dashBg.on("pointerout", () => this.dashBg.setFillStyle(0x1e253d, 0.76));

    this.skillBg.on("pointerdown", () => {
      if (!this.container.visible || !this.skillBg.visible) return;
      this.skillBg.setFillStyle(0xf5c542, 0.45);
      virtualInput.queueSkill();
    });
    this.skillBg.on("pointerup", () => this.skillBg.setFillStyle(0x1e253d, 0.76));
    this.skillBg.on("pointerout", () => this.skillBg.setFillStyle(0x1e253d, 0.76));

    const onPointerDown = (pointer: Phaser.Input.Pointer): void => {
      if (pointer.wasTouch && !this.enabled) {
        this.enabled = true;
        this.refreshVisibility();
      }
      if (!this.container.visible) return;

      if (
        this.joystickPointerId === null &&
        pointer.x < this.scene.scale.width * 0.52 &&
        pointer.y > getHudHeight(this.scene.scale.width) + 4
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

    const onDialogue = (open: boolean): void => this.setDialogueHidden(open);
    const onInteractHint = (inRange: boolean): void => {
      this.interactGroup.setVisible(inRange);
    };
    const onSkillCooldown = (info: { remainingMs: number }): void => {
      if (info.remainingMs > 0) {
        this.skillBg.setAlpha(0.45);
        this.skillLabel.setText(`${Math.ceil(info.remainingMs / 1000)}s`);
      } else {
        this.skillBg.setAlpha(1);
        this.skillLabel.setText("🐾");
      }
    };
    const onStateChanged = (): void => this.refreshVisibility();
    const onResize = (gameSize: Phaser.Structs.Size): void => {
      this.layout(gameSize.width, gameSize.height);
    };

    this.scene.input.on("pointerdown", onPointerDown);
    this.scene.input.on("pointermove", onPointerMove);
    this.scene.input.on("pointerup", onPointerUp);
    this.scene.input.on("pointercancel", onPointerUp);
    this.scene.scale.on("resize", onResize);
    GAME_EVENTS.on("dialogueState", onDialogue);
    GAME_EVENTS.on("interactHint", onInteractHint);
    GAME_EVENTS.on("companionCooldown", onSkillCooldown);
    GAME_EVENTS.on("stateChanged", onStateChanged);

    this.scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      GAME_EVENTS.off("dialogueState", onDialogue);
      GAME_EVENTS.off("interactHint", onInteractHint);
      GAME_EVENTS.off("companionCooldown", onSkillCooldown);
      GAME_EVENTS.off("stateChanged", onStateChanged);
      this.scene.scale.off("resize", onResize);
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
