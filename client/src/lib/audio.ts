// AI生成
// 程序化音频引擎：用 Web Audio 合成背景音乐与音效，不依赖任何外部音频文件。

export type SfxName =
  | "click"
  | "hit"
  | "miss"
  | "win"
  | "lose"
  | "tick"
  | "beep"
  | "go"
  | "round-win"
  | "round-lose";

export interface SfxOptions {
  combo?: number;
}

interface Bar {
  chord: number[];
  bass: number;
}

const BPM = 92;
/** 八分音符时长（秒）。 */
const STEP_DUR = 60 / BPM / 2;
const STEPS_PER_BAR = 8;
const STEPS_PER_LOOP = STEPS_PER_BAR * 4;
const LOOKAHEAD = 0.18;

const MASTER_VOLUME = 0.9;
const MUSIC_BUS_VOLUME = 0.62;
const SFX_BUS_VOLUME = 0.85;

/** 四小节循环和声：Cmaj7 → Am7 → Fmaj7 → G7。 */
const PROGRESSION: readonly Bar[] = [
  { chord: [60, 64, 67, 71], bass: 48 },
  { chord: [57, 60, 64, 67], bass: 45 },
  { chord: [53, 57, 60, 64], bass: 41 },
  { chord: [55, 59, 62, 65], bass: 43 }
];

/** 每小节 8 步的旋律指法（取和弦音上移八度），null 为休止。 */
const MELODY: readonly (number | null)[][] = [
  [0, null, 2, 1, null, 3, 2, null],
  [1, null, 2, null, 0, null, 2, null],
  [0, null, 2, 1, null, 3, 1, null],
  [2, null, 1, null, 0, null, 1, null]
];

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

interface ToneOptions {
  endFreq?: number;
  attack?: number;
  bus?: GainNode | null;
  filterFreq?: number;
}

class AudioEngine {
  private ctx: AudioContext | null = null;
  private musicBus: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private musicTimer: number | null = null;
  private musicStep = 0;
  private nextStepTime = 0;
  private musicEnabled = true;
  private sfxEnabled = true;
  private visibilityBound = false;

  /** 在用户手势内调用：创建/恢复 AudioContext，并按当前开关启动 BGM。 */
  unlock(): void {
    const ctx = this.ensure();
    if (!ctx) return;
    if (ctx.state === "suspended") {
      void ctx
        .resume()
        .then(() => this.syncMusic())
        .catch(() => {});
    } else {
      this.syncMusic();
    }
  }

  setMusicEnabled(enabled: boolean): void {
    this.musicEnabled = enabled;
    this.syncMusic();
  }

  setSfxEnabled(enabled: boolean): void {
    this.sfxEnabled = enabled;
  }

  play(name: SfxName, options: SfxOptions = {}): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensure();
    if (!ctx || !this.sfxBus) return;
    if (ctx.state === "suspended") {
      void ctx
        .resume()
        .then(() => this.syncMusic())
        .catch(() => {});
    }
    const t = ctx.currentTime + 0.01;
    switch (name) {
      case "click":
        this.tone(880, t, 0.05, "triangle", 0.06, { endFreq: 660 });
        break;
      case "hit": {
        const combo = Math.max(1, options.combo ?? 1);
        const lift = Math.pow(2, Math.min(combo - 1, 6) / 12);
        const base = 620 * lift;
        this.tone(base, t, 0.12, "triangle", 0.13);
        this.tone(base * 1.5, t + 0.055, 0.16, "sine", 0.12);
        this.tone(base * 2, t + 0.055, 0.1, "sine", 0.04);
        break;
      }
      case "miss":
        this.tone(240, t, 0.24, "sawtooth", 0.12, { endFreq: 120, filterFreq: 700 });
        this.tone(180, t, 0.2, "square", 0.05, { endFreq: 90, filterFreq: 400 });
        break;
      case "tick":
        this.tone(1040, t, 0.045, "sine", 0.055);
        break;
      case "beep":
        this.tone(660, t, 0.11, "triangle", 0.1);
        break;
      case "go":
        this.tone(880, t, 0.12, "triangle", 0.12);
        this.tone(1320, t + 0.08, 0.25, "triangle", 0.12);
        break;
      case "round-win":
        [523.25, 659.25, 783.99].forEach((freq, index) => {
          this.tone(freq, t + index * 0.09, 0.22, "triangle", 0.1);
        });
        break;
      case "round-lose":
        [392, 329.63].forEach((freq, index) => {
          this.tone(freq, t + index * 0.11, 0.24, "triangle", 0.085);
        });
        break;
      case "win":
        [523.25, 659.25, 783.99, 1046.5].forEach((freq, index) => {
          this.tone(freq, t + index * 0.095, 0.3, "triangle", 0.11);
          this.tone(freq * 2, t + index * 0.095, 0.16, "sine", 0.03);
        });
        this.tone(523.25, t + 0.42, 0.5, "sine", 0.07);
        this.tone(783.99, t + 0.42, 0.5, "sine", 0.05);
        break;
      case "lose":
        [493.88, 392, 293.66].forEach((freq, index) => {
          this.tone(freq, t + index * 0.16, 0.34, "triangle", 0.09);
        });
        break;
    }
  }

  private ensure(): AudioContext | null {
    if (this.ctx) return this.ctx;
    if (typeof window === "undefined") return null;
    const Ctor: typeof AudioContext | undefined =
      window.AudioContext ??
      (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    try {
      const ctx = new Ctor();
      const master = ctx.createGain();
      master.gain.value = MASTER_VOLUME;
      master.connect(ctx.destination);
      const musicBus = ctx.createGain();
      musicBus.gain.value = MUSIC_BUS_VOLUME;
      musicBus.connect(master);
      const sfxBus = ctx.createGain();
      sfxBus.gain.value = SFX_BUS_VOLUME;
      sfxBus.connect(master);
      this.ctx = ctx;
      this.musicBus = musicBus;
      this.sfxBus = sfxBus;
      this.bindVisibility();
      return ctx;
    } catch {
      return null;
    }
  }

  private bindVisibility(): void {
    if (this.visibilityBound || typeof document === "undefined") return;
    this.visibilityBound = true;
    document.addEventListener("visibilitychange", () => {
      if (this.ctx?.state !== "running") return;
      if (document.hidden) this.stopMusic();
      else this.syncMusic();
    });
  }

  private syncMusic(): void {
    const canPlay =
      this.musicEnabled &&
      this.ctx?.state === "running" &&
      !(typeof document !== "undefined" && document.hidden);
    if (canPlay) this.startMusic();
    else this.stopMusic();
  }

  private startMusic(): void {
    const ctx = this.ctx;
    if (!ctx || this.musicTimer !== null) return;
    this.fadeMusicBus(MUSIC_BUS_VOLUME);
    this.nextStepTime = ctx.currentTime + 0.1;
    this.musicTimer = window.setInterval(() => {
      const audioCtx = this.ctx;
      if (!audioCtx || audioCtx.state !== "running") return;
      // 标签页被节流后不要把积压的音符一次补播
      if (this.nextStepTime < audioCtx.currentTime - 0.4) {
        this.nextStepTime = audioCtx.currentTime + 0.06;
      }
      while (this.nextStepTime < audioCtx.currentTime + LOOKAHEAD) {
        this.scheduleStep(this.musicStep, this.nextStepTime);
        this.musicStep = (this.musicStep + 1) % STEPS_PER_LOOP;
        this.nextStepTime += STEP_DUR;
      }
    }, 45);
  }

  private stopMusic(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    this.fadeMusicBus(0);
  }

  private fadeMusicBus(target: number): void {
    const ctx = this.ctx;
    const bus = this.musicBus;
    if (!ctx || !bus) return;
    const now = ctx.currentTime;
    bus.gain.cancelScheduledValues(now);
    bus.gain.setValueAtTime(bus.gain.value, now);
    bus.gain.linearRampToValueAtTime(target, now + 0.12);
  }

  private scheduleStep(step: number, time: number): void {
    const barIndex = Math.floor(step / STEPS_PER_BAR) % PROGRESSION.length;
    const bar = PROGRESSION[barIndex];
    if (!bar) return;
    const inBar = step % STEPS_PER_BAR;

    // 暖色铺底和弦：每小节一次长音
    if (inBar === 0) {
      for (const note of bar.chord) {
        this.tone(midiToFreq(note), time, STEP_DUR * 7.2, "sine", 0.03, {
          attack: 0.45,
          bus: this.musicBus
        });
        this.tone(midiToFreq(note), time, STEP_DUR * 7.2, "triangle", 0.018, {
          attack: 0.6,
          bus: this.musicBus,
          filterFreq: 1400
        });
      }
    }

    // 低音：每拍（第 0、4 步）
    if (inBar === 0 || inBar === 4) {
      this.tone(midiToFreq(bar.bass), time, STEP_DUR * 1.8, "triangle", 0.15, {
        attack: 0.02,
        bus: this.musicBus,
        filterFreq: 520
      });
      this.tone(midiToFreq(bar.bass), time, STEP_DUR * 1.8, "sine", 0.12, {
        attack: 0.02,
        bus: this.musicBus
      });
    }

    // 反拍轻沙锤
    if (inBar % 2 === 1) this.noise(time, 0.035, 0.02);

    // 马林巴质感的主旋律
    const pattern = MELODY[barIndex] ?? [];
    const degree = pattern[inBar];
    if (degree !== null && degree !== undefined) {
      const note = (bar.chord[degree % bar.chord.length] ?? 60) + 12;
      this.tone(midiToFreq(note), time, 0.34, "sine", 0.075, {
        attack: 0.005,
        bus: this.musicBus
      });
      this.tone(midiToFreq(note) * 2, time, 0.16, "triangle", 0.02, {
        attack: 0.005,
        bus: this.musicBus
      });
    }
  }

  private tone(
    freq: number,
    start: number,
    dur: number,
    type: OscillatorType,
    peak: number,
    opts: ToneOptions = {}
  ): void {
    const ctx = this.ctx;
    const bus = opts.bus ?? this.sfxBus;
    if (!ctx || !bus) return;
    try {
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(20, freq), start);
      if (opts.endFreq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, opts.endFreq), start + dur);
      }
      const gain = ctx.createGain();
      const attack = Math.min(opts.attack ?? 0.006, dur / 2);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), start + attack);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
      osc.connect(gain);
      let tail: AudioNode = gain;
      if (opts.filterFreq) {
        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(opts.filterFreq, start);
        gain.connect(filter);
        tail = filter;
      }
      tail.connect(bus);
      osc.start(start);
      osc.stop(start + dur + 0.03);
      osc.onended = () => {
        try {
          osc.disconnect();
          gain.disconnect();
          if (tail !== gain) tail.disconnect();
        } catch {
          /* 节点已经断开 */
        }
      };
    } catch {
      /* 音频上下文不可用时静默失败 */
    }
  }

  private noise(start: number, dur: number, peak: number): void {
    const ctx = this.ctx;
    const bus = this.musicBus;
    if (!ctx || !bus) return;
    try {
      if (!this.noiseBuffer) {
        const length = Math.floor(ctx.sampleRate * 0.25);
        const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
        this.noiseBuffer = buffer;
      }
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = "highpass";
      filter.frequency.value = 6000;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(peak, start);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(bus);
      src.start(start);
      src.stop(start + dur + 0.02);
      src.onended = () => {
        try {
          src.disconnect();
          filter.disconnect();
          gain.disconnect();
        } catch {
          /* 节点已经断开 */
        }
      };
    } catch {
      /* ignore */
    }
  }
}

export const audioEngine = new AudioEngine();
