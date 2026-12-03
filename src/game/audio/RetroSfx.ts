import { gameState } from "../state/GameState";

class RetroSfxManager {
  private ctx: AudioContext | null = null;

  private ensureContext(): AudioContext | null {
    if (gameState.snapshot.muted) return null;
    if (!this.ctx && typeof window !== "undefined") {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType = "square",
    volume = 0.08,
    delay = 0,
    endFreq?: number
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), start + duration);
    }

    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration);
  }

  pickup(): void {
    this.tone(587.33, 0.08, "triangle", 0.1, 0);
    this.tone(880, 0.14, "triangle", 0.1, 0.07);
  }

  unlock(): void {
    this.tone(440, 0.08, "square", 0.07, 0);
    this.tone(554.37, 0.08, "square", 0.07, 0.08);
    this.tone(659.25, 0.16, "square", 0.08, 0.16);
  }

  hurt(): void {
    this.tone(180, 0.18, "sawtooth", 0.11, 0, 55);
  }

  dash(): void {
    this.tone(360, 0.09, "triangle", 0.07, 0, 140);
  }

  slash(): void {
    this.tone(520, 0.07, "sawtooth", 0.06, 0, 180);
  }

  skill(): void {
    this.tone(523.25, 0.08, "sine", 0.08, 0, 784);
    this.tone(784, 0.12, "triangle", 0.08, 0.06, 1046.5);
  }

  bossSplit(): void {
    this.tone(240, 0.14, "sawtooth", 0.1, 0, 90);
    this.tone(420, 0.1, "square", 0.07, 0.08, 220);
  }

  meow(): void {
    this.tone(680, 0.1, "sine", 0.09, 0, 920);
    this.tone(860, 0.14, "sine", 0.08, 0.09, 580);
  }

  dialogueBlip(): void {
    this.tone(460, 0.03, "square", 0.03, 0);
  }

  victory(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.tone(n, 0.16, "triangle", 0.1, idx * 0.1);
    });
  }
}

export const sfx = new RetroSfxManager();
