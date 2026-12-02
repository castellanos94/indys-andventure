class VirtualInputState {
  moveX = 0;
  moveY = 0;
  private dashQueued = false;
  private interactQueued = false;

  setMove(x: number, y: number): void {
    this.moveX = x;
    this.moveY = y;
  }

  resetMovement(): void {
    this.moveX = 0;
    this.moveY = 0;
  }

  queueDash(): void {
    this.dashQueued = true;
  }

  consumeDash(): boolean {
    if (!this.dashQueued) return false;
    this.dashQueued = false;
    return true;
  }

  queueInteract(): void {
    this.interactQueued = true;
  }

  consumeInteract(): boolean {
    if (!this.interactQueued) return false;
    this.interactQueued = false;
    return true;
  }

  clearAll(): void {
    this.moveX = 0;
    this.moveY = 0;
    this.dashQueued = false;
    this.interactQueued = false;
  }
}

export const virtualInput = new VirtualInputState();
