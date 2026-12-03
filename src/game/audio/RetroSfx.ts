import { GAME_EVENTS, gameState } from "../state/GameState";

export type MusicBiome = "dungeon" | "forest" | "catacombs" | null;

const BIOME_SCALES: Record<Exclude<MusicBiome, null>, number[]> = {
  dungeon: [220, 261.63, 293.66, 329.63, 293.66, 261.63, 246.94, 196],
  forest: [261.63, 329.63, 392.0, 440.0, 392.0, 329.63, 293.66, 261.63],
  catacombs: [196, 233.08, 261.63, 293.66, 233.08, 220.0, 196.0, 174.61],
};

class RetroSfxManager {
  private ctx: AudioContext | null = null;
  private musicBiome: MusicBiome = null;
  private musicTimer: number | null = null;
  private stepIdx = 0;

  constructor() {
    GAME_EVENTS.on("stateChanged", () => {
      if (gameState.snapshot.muted) {
        this.stopBiomeLoop();
      } else if (this.musicBiome && this.musicTimer === null) {
        this.startBiomeLoop();
      }
    });
  }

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

  setBiomeMusic(biome: MusicBiome): void {
    if (this.musicBiome === biome) return;
    this.musicBiome = biome;
    this.stepIdx = 0;
    this.stopBiomeLoop();
    if (biome && !gameState.snapshot.muted) {
      this.startBiomeLoop();
    }
  }

  private startBiomeLoop(): void {
    if (typeof window === "undefined" || this.musicTimer !== null || !this.musicBiome) return;
    const intervalMs = this.musicBiome === "forest" ? 420 : 480;
    this.musicTimer = window.setInterval(() => {
      if (!this.musicBiome || gameState.snapshot.muted) return;
      const scale = BIOME_SCALES[this.musicBiome];
      const freq = scale[this.stepIdx % scale.length];
      this.stepIdx += 1;
      const wave: OscillatorType = this.musicBiome === "forest" ? "triangle" : "sine";
      this.tone(freq, 0.32, wave, 0.022, 0);
    }, intervalMs);
  }

  private stopBiomeLoop(): void {
    if (this.musicTimer !== null && typeof window !== "undefined") {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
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

  clang(): void {
    this.tone(920, 0.06, "square", 0.07, 0, 620);
  }

  lever(): void {
    this.tone(330, 0.07, "square", 0.07, 0, 495);
  }

  crystal(): void {
    this.tone(740, 0.09, "sine", 0.09, 0, 1108);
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
