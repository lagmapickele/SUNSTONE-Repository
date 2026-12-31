import { MusicTrackId } from '../types/game';

export type ResolvedSongId = Exclude<MusicTrackId, 'auto'>;

export interface RelaxingSongInfo {
  id: ResolvedSongId;
  title: string;
  subtitle: string;
  bpm: number;
  accentHex: string;
}

export const RELAXING_SONGS: RelaxingSongInfo[] = [
  {
    id: 'aegean_hearth',
    title: 'Aegean Hearth',
    subtitle: 'Warm kalimba & velvet kiln pads in Cmaj9',
    bpm: 64,
    accentHex: '#F59E0B',
  },
  {
    id: 'frostfire_nocturne',
    title: 'Frostfire Nocturne',
    subtitle: 'Winter celesta chimes & gentle snowfall shimmer',
    bpm: 58,
    accentHex: '#7DD3FC',
  },
  {
    id: 'celadon_rain',
    title: 'Celadon Tea Garden',
    subtitle: 'Pentatonic bamboo pluck & soft courtyard rain',
    bpm: 56,
    accentHex: '#34D399',
  },
  {
    id: 'sakura_twilight',
    title: 'Sakura Twilight',
    subtitle: 'Dreamy spring harp arpeggios & harmonic bells',
    bpm: 60,
    accentHex: '#FDA4AF',
  },
];

interface SongScore {
  stepSec: number;
  chords: number[][];
  melody: (number | null)[];
  bass: (number | null)[];
  timbre: 'kalimba' | 'celesta' | 'bamboo' | 'harp';
  hasRainHush?: boolean;
}

const SONG_SCORES: Record<ResolvedSongId, SongScore> = {
  aegean_hearth: {
    stepSec: 0.468, // ~64 BPM eighth notes
    timbre: 'kalimba',
    chords: [
      [130.81, 196.0, 246.94, 293.66, 329.63], // Cmaj9
      [110.0, 164.81, 246.94, 261.63, 329.63], // Am9
      [87.31, 130.81, 220.0, 261.63, 329.63],  // Fmaj7/9
      [98.0, 146.83, 246.94, 293.66, 329.63],  // G6
    ],
    bass: [130.81, 110.0, 87.31, 98.0],
    melody: [
      523.25, null, 659.25, 587.33, null, 783.99, 659.25, null,
      493.88, null, 659.25, null, 587.33, 523.25, null, 392.0,
      440.0, null, 523.25, 659.25, null, 587.33, 523.25, null,
      493.88, null, 587.33, null, 659.25, 587.33, 493.88, null,
    ],
  },
  frostfire_nocturne: {
    stepSec: 0.517, // ~58 BPM
    timbre: 'celesta',
    chords: [
      [146.83, 220.0, 277.18, 329.63, 369.99], // Dmaj9
      [123.47, 185.0, 246.94, 293.66, 369.99], // Bm7
      [98.0, 146.83, 246.94, 293.66, 369.99],  // Gmaj7
      [110.0, 164.81, 277.18, 329.63, 369.99], // A6
    ],
    bass: [146.83, 123.47, 98.0, 110.0],
    melody: [
      739.99, null, 880.0, null, 659.25, 587.33, null, null,
      587.33, null, 739.99, null, 880.0, null, 659.25, null,
      587.33, 659.25, 739.99, null, 987.77, null, 880.0, null,
      659.25, null, 554.37, null, 587.33, null, null, null,
    ],
  },
  celadon_rain: {
    stepSec: 0.535, // ~56 BPM
    timbre: 'bamboo',
    hasRainHush: true,
    chords: [
      [164.81, 246.94, 293.66, 369.99, 392.0], // Em9
      [130.81, 196.0, 246.94, 293.66, 329.63], // Cmaj9
      [98.0, 146.83, 246.94, 293.66, 392.0],   // G6/9
      [146.83, 220.0, 293.66, 329.63, 369.99], // D6/9
    ],
    bass: [164.81, 130.81, 98.0, 146.83],
    melody: [
      392.0, null, 493.88, 587.33, null, 659.25, null, 587.33,
      523.25, null, 392.0, null, 493.88, 587.33, null, null,
      493.88, null, 587.33, 783.99, null, 659.25, 587.33, null,
      440.0, null, 587.33, null, 493.88, null, 392.0, null,
    ],
  },
  sakura_twilight: {
    stepSec: 0.5, // 60 BPM
    timbre: 'harp',
    chords: [
      [174.61, 220.0, 261.63, 329.63, 392.0],  // Fmaj9
      [164.81, 246.94, 293.66, 392.0, 493.88], // Em7
      [146.83, 220.0, 261.63, 329.63, 349.23], // Dm9
      [130.81, 196.0, 246.94, 293.66, 329.63], // Cmaj9
    ],
    bass: [174.61, 164.81, 146.83, 130.81],
    melody: [
      523.25, 659.25, 783.99, null, 698.46, null, 659.25, null,
      587.33, null, 493.88, 659.25, null, 587.33, null, 493.88,
      440.0, 523.25, 659.25, null, 587.33, null, 523.25, null,
      392.0, null, 523.25, 659.25, null, 587.33, null, null,
    ],
  },
};

class SoundEngine {
  private ctx: AudioContext | null = null;
  private sfxMaster: GainNode | null = null;
  private musicMaster: GainNode | null = null;
  private musicReverbIn: GainNode | null = null;
  private rainNoiseSource: AudioBufferSourceNode | null = null;
  private rainNoiseGain: GainNode | null = null;

  private schedulerTimer: number | null = null;
  private nextStepTime = 0;
  private currentStep = 0;

  public enabled = true;
  private _musicEnabled = true;
  private _musicVolume = 0.7;
  private _activeSong: ResolvedSongId = 'aegean_hearth';
  private _adDucked = false;
  private _tabHidden = false;
  private _unlocked = false;

  public get isUnlocked(): boolean {
    return this._unlocked && this.ctx?.state === 'running';
  }

  public get activeSong(): ResolvedSongId {
    return this._activeSong;
  }

  private ensureContext(createIfMissing = true): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx && createIfMissing) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.buildAudioGraph(this.ctx);
    }
    return this.ctx;
  }

  private buildAudioGraph(ctx: AudioContext): void {
    // Gentle master compressor prevents harsh peaks on mobile speakers
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -18;
    compressor.knee.value = 18;
    compressor.ratio.value = 3.5;
    compressor.attack.value = 0.015;
    compressor.release.value = 0.25;
    compressor.connect(ctx.destination);

    // SFX bus
    this.sfxMaster = ctx.createGain();
    this.sfxMaster.gain.value = this.enabled ? 0.9 : 0;
    this.sfxMaster.connect(compressor);

    // Music bus with warm low-pass filter & lush ambient reverb tail
    this.musicMaster = ctx.createGain();
    this.musicMaster.gain.value = 0;

    const warmTone = ctx.createBiquadFilter();
    warmTone.type = 'lowpass';
    warmTone.frequency.value = 2100;
    warmTone.Q.value = 0.55;

    this.musicMaster.connect(warmTone);
    warmTone.connect(compressor);

    // Warm 2-tap stereo-like ambient delay for soothing sustain
    this.musicReverbIn = ctx.createGain();
    this.musicReverbIn.gain.value = 0.36;

    const delayL = ctx.createDelay(1.0);
    delayL.delayTime.value = 0.31;
    const delayR = ctx.createDelay(1.0);
    delayR.delayTime.value = 0.47;

    const fbL = ctx.createGain();
    fbL.gain.value = 0.38;
    const fbR = ctx.createGain();
    fbR.gain.value = 0.34;

    const wetFilter = ctx.createBiquadFilter();
    wetFilter.type = 'lowpass';
    wetFilter.frequency.value = 1350;

    this.musicReverbIn.connect(delayL);
    this.musicReverbIn.connect(delayR);
    delayL.connect(fbL);
    fbL.connect(delayR);
    delayR.connect(fbR);
    fbR.connect(delayL);

    delayL.connect(wetFilter);
    delayR.connect(wetFilter);
    wetFilter.connect(this.musicMaster);
  }

  /**
   * Unlocks Web Audio on iOS Safari, Android Chrome, and Desktop during any user gesture.
   * Safe to call repeatedly.
   */
  public unlock(): boolean {
    const ctx = this.ensureContext(true);
    if (!ctx) return false;

    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    if (!this._unlocked) {
      try {
        const buffer = ctx.createBuffer(1, 1, 22050);
        const src = ctx.createBufferSource();
        src.buffer = buffer;
        src.connect(ctx.destination);
        src.start(0);
        this._unlocked = true;
      } catch {
        // Ignore if browser rejects prior to gesture
      }
    }

    this.syncMusicState();
    return ctx.state === 'running' || this._unlocked;
  }

  public setSfxEnabled(val: boolean): void {
    this.enabled = val;
    if (this.ctx && this.sfxMaster) {
      this.sfxMaster.gain.setTargetAtTime(val ? 0.9 : 0, this.ctx.currentTime, 0.05);
    }
  }

  public setMusicConfig(opts: {
    enabled?: boolean;
    volume?: number;
    song?: ResolvedSongId;
  }): void {
    if (typeof opts.enabled === 'boolean') this._musicEnabled = opts.enabled;
    if (typeof opts.volume === 'number') this._musicVolume = Math.max(0, Math.min(1, opts.volume));
    if (opts.song && opts.song !== this._activeSong) {
      this._activeSong = opts.song;
      this.currentStep = 0;
      if (this.ctx) {
        this.nextStepTime = this.ctx.currentTime + 0.08;
      }
      this.updateRainTexture();
    }
    this.syncMusicState();
  }

  public setAdDucking(ducked: boolean): void {
    this._adDucked = ducked;
    this.syncMusicState();
  }

  public setTabHidden(hidden: boolean): void {
    this._tabHidden = hidden;
    this.syncMusicState();
  }

  private syncMusicState(): void {
    const shouldPlay =
      this._musicEnabled && !this._adDucked && !this._tabHidden && this._musicVolume > 0.01;

    if (!this.ctx || !this.musicMaster) return;

    if (shouldPlay && this.ctx.state === 'running') {
      const targetGain = 0.24 * this._musicVolume;
      this.musicMaster.gain.setTargetAtTime(targetGain, this.ctx.currentTime, 0.45);
      this.startScheduler();
      this.updateRainTexture();
    } else {
      this.musicMaster.gain.setTargetAtTime(0, this.ctx.currentTime, 0.25);
      if (!shouldPlay) {
        this.stopScheduler();
        this.stopRainTexture();
      }
    }
  }

  private updateRainTexture(): void {
    const ctx = this.ctx;
    if (!ctx || !this.musicMaster) return;
    const score = SONG_SCORES[this._activeSong];
    const shouldRain =
      score.hasRainHush &&
      this._musicEnabled &&
      !this._adDucked &&
      !this._tabHidden &&
      ctx.state === 'running';

    if (shouldRain && !this.rainNoiseSource) {
      const sampleRate = ctx.sampleRate;
      const length = sampleRate * 3;
      const buffer = ctx.createBuffer(1, length, sampleRate);
      const data = buffer.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.950 * b2 + white * 0.048;
        data[i] = (b0 + b1 + b2) * 0.35;
      }

      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.loop = true;

      const bandpass = ctx.createBiquadFilter();
      bandpass.type = 'bandpass';
      bandpass.frequency.value = 680;
      bandpass.Q.value = 0.7;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.045, ctx.currentTime + 1.4);

      src.connect(bandpass);
      bandpass.connect(gain);
      gain.connect(this.musicMaster);
      src.start();

      this.rainNoiseSource = src;
      this.rainNoiseGain = gain;
    } else if (!shouldRain) {
      this.stopRainTexture();
    }
  }

  private stopRainTexture(): void {
    if (this.rainNoiseSource && this.ctx && this.rainNoiseGain) {
      const src = this.rainNoiseSource;
      const gain = this.rainNoiseGain;
      this.rainNoiseSource = null;
      this.rainNoiseGain = null;
      try {
        gain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.2);
        setTimeout(() => {
          try {
            src.stop();
            src.disconnect();
          } catch {
            // already stopped
          }
        }, 450);
      } catch {
        // ignore
      }
    }
  }

  private startScheduler(): void {
    if (this.schedulerTimer !== null || !this.ctx) return;
    if (this.nextStepTime < this.ctx.currentTime) {
      this.nextStepTime = this.ctx.currentTime + 0.08;
    }
    this.schedulerTimer = window.setInterval(() => {
      this.scheduleAhead();
    }, 240);
    this.scheduleAhead();
  }

  private stopScheduler(): void {
    if (this.schedulerTimer !== null) {
      window.clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
  }

  private scheduleAhead(): void {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running' || !this._musicEnabled || this._adDucked || this._tabHidden) {
      return;
    }
    const score = SONG_SCORES[this._activeSong];
    const lookaheadSec = 0.75;

    while (this.nextStepTime < ctx.currentTime + lookaheadSec) {
      this.scheduleStep(this.currentStep, this.nextStepTime, score);
      this.nextStepTime += score.stepSec;
      this.currentStep = (this.currentStep + 1) % 32;
    }
  }

  private scheduleStep(step: number, time: number, score: SongScore): void {
    const ctx = this.ctx;
    if (!ctx || !this.musicMaster) return;

    const chordIdx = Math.floor(step / 8) % score.chords.length;
    const isChordTrigger = step % 8 === 0;

    // 1. Lush warm pad chord & gentle root bass every bar (8 steps)
    if (isChordTrigger) {
      const chord = score.chords[chordIdx];
      const barDur = score.stepSec * 8;
      chord.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = idx === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, time);
        osc.detune.setValueAtTime((idx % 2 === 0 ? 1 : -1) * 3.5, time);

        const peak = idx === 0 ? 0.095 : 0.058;
        gain.gain.setValueAtTime(0.0001, time);
        gain.gain.linearRampToValueAtTime(peak, time + 0.85);
        gain.gain.setValueAtTime(peak * 0.85, time + barDur - 0.9);
        gain.gain.exponentialRampToValueAtTime(0.0001, time + barDur + 0.45);

        osc.connect(gain);
        gain.connect(this.musicMaster!);
        osc.start(time);
        osc.stop(time + barDur + 0.5);
      });

      // Soft warm sub bass breath
      const bassFreq = score.bass[chordIdx];
      if (bassFreq) {
        const bassOsc = ctx.createOscillator();
        const bassGain = ctx.createGain();
        bassOsc.type = 'sine';
        bassOsc.frequency.setValueAtTime(bassFreq * 0.5, time);
        bassGain.gain.setValueAtTime(0.0001, time);
        bassGain.gain.linearRampToValueAtTime(0.11, time + 0.45);
        bassGain.gain.exponentialRampToValueAtTime(0.0001, time + barDur * 0.95);
        bassOsc.connect(bassGain);
        bassGain.connect(this.musicMaster);
        bassOsc.start(time);
        bassOsc.stop(time + barDur);
      }
    }

    // 2. Melodic soothing note (Kalimba / Celesta / Bamboo / Harp)
    const noteFreq = score.melody[step % score.melody.length];
    if (noteFreq) {
      this.triggerMelodicNote(noteFreq, time, score.timbre);
    }
  }

  private triggerMelodicNote(
    freq: number,
    time: number,
    timbre: SongScore['timbre']
  ): void {
    const ctx = this.ctx;
    if (!ctx || !this.musicMaster) return;

    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const env = ctx.createGain();
    const overEnv = ctx.createGain();

    let decay = 1.35;
    let mainPeak = 0.14;

    if (timbre === 'kalimba') {
      osc.type = 'sine';
      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(freq * 2, time);
      decay = 1.15;
      mainPeak = 0.15;
    } else if (timbre === 'celesta') {
      osc.type = 'sine';
      overtone.type = 'sine';
      overtone.frequency.setValueAtTime(freq * 3, time);
      decay = 1.65;
      mainPeak = 0.12;
    } else if (timbre === 'bamboo') {
      osc.type = 'triangle';
      overtone.type = 'sine';
      overtone.frequency.setValueAtTime(freq * 2.0, time);
      decay = 0.95;
      mainPeak = 0.11;
    } else {
      // harp
      osc.type = 'triangle';
      overtone.type = 'sine';
      overtone.frequency.setValueAtTime(freq * 2, time);
      decay = 1.5;
      mainPeak = 0.125;
    }

    osc.frequency.setValueAtTime(freq, time);
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(mainPeak, time + 0.018);
    env.gain.exponentialRampToValueAtTime(0.0001, time + decay);

    overEnv.gain.setValueAtTime(0.0001, time);
    overEnv.gain.linearRampToValueAtTime(mainPeak * 0.25, time + 0.01);
    overEnv.gain.exponentialRampToValueAtTime(0.0001, time + decay * 0.35);

    osc.connect(env);
    overtone.connect(overEnv);
    overEnv.connect(env);

    env.connect(this.musicMaster);
    if (this.musicReverbIn) {
      env.connect(this.musicReverbIn);
    }

    osc.start(time);
    overtone.start(time);
    osc.stop(time + decay + 0.05);
    overtone.stop(time + decay * 0.4 + 0.05);
  }

  private getSfxContext(): { ctx: AudioContext; out: AudioNode } | null {
    if (!this.enabled) return null;
    const ctx = this.ensureContext(true);
    if (!ctx) return null;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    this.syncMusicState();
    return { ctx, out: this.sfxMaster ?? ctx.destination };
  }

  public playUiTap(): void {
    const res = this.getSfxContext();
    if (!res) return;
    const { ctx, out } = res;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.045);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.06, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);

    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.085);
  }

  public playPop(clusterSize: number): void {
    const res = this.getSfxContext();
    if (!res) return;
    const { ctx, out } = res;

    const now = ctx.currentTime;
    // Warm pentatonic ceramic marimba scale (C5, D5, E5, G5, A5, C6, D6, E6)
    const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];
    const idx = Math.min(Math.max(0, clusterSize - 2), scale.length - 1);
    const baseFreq = scale[idx];

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.12, now + 0.07);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.15, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);

    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  public playForge(): void {
    const res = this.getSfxContext();
    if (!res) return;
    const { ctx, out } = res;

    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.048);

      gain.gain.setValueAtTime(0.001, now + i * 0.048);
      gain.gain.linearRampToValueAtTime(0.12, now + i * 0.048 + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.048 + 0.34);

      osc.connect(gain);
      gain.connect(out);
      osc.start(now + i * 0.048);
      osc.stop(now + i * 0.048 + 0.36);
    });
  }

  public playBlast(chainDepth = 1): void {
    const res = this.getSfxContext();
    if (!res) return;
    const { ctx, out } = res;

    const now = ctx.currentTime;
    // Warm resonant chime + soft low whoosh (soothing rather than harsh sawtooth)
    const bass = ctx.createOscillator();
    const bassGain = ctx.createGain();
    bass.type = 'triangle';
    const startFreq = Math.min(220 + chainDepth * 42, 420);
    bass.frequency.setValueAtTime(startFreq, now);
    bass.frequency.exponentialRampToValueAtTime(68, now + 0.26);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(780, now);
    filter.frequency.exponentialRampToValueAtTime(160, now + 0.26);

    bassGain.gain.setValueAtTime(0.001, now);
    bassGain.gain.linearRampToValueAtTime(0.22, now + 0.015);
    bassGain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

    bass.connect(filter);
    filter.connect(bassGain);
    bassGain.connect(out);
    bass.start(now);
    bass.stop(now + 0.3);

    // Shimmering overtone bell
    const bell = ctx.createOscillator();
    const bellGain = ctx.createGain();
    bell.type = 'sine';
    bell.frequency.setValueAtTime(783.99 + chainDepth * 65, now);
    bellGain.gain.setValueAtTime(0.001, now);
    bellGain.gain.linearRampToValueAtTime(0.085, now + 0.02);
    bellGain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
    bell.connect(bellGain);
    bellGain.connect(out);
    bell.start(now);
    bell.stop(now + 0.38);
  }

  public playCrateCrack(): void {
    const res = this.getSfxContext();
    if (!res) return;
    const { ctx, out } = res;
    const now = ctx.currentTime;

    // Soft terracotta wood-tap instead of harsh square wave
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(98, now + 0.085);

    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);

    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  public playCoin(): void {
    const res = this.getSfxContext();
    if (!res) return;
    const { ctx, out } = res;
    const now = ctx.currentTime;

    [987.77, 1318.51].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.065);
      gain.gain.setValueAtTime(0.001, now + i * 0.065);
      gain.gain.linearRampToValueAtTime(0.11, now + i * 0.065 + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.065 + 0.22);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now + i * 0.065);
      osc.stop(now + i * 0.065 + 0.24);
    });
  }

  public playWin(): void {
    const res = this.getSfxContext();
    if (!res) return;
    const { ctx, out } = res;
    const now = ctx.currentTime;
    const chord = [523.25, 659.25, 783.99, 987.77, 1046.5];
    chord.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.085);
      gain.gain.setValueAtTime(0.001, now + i * 0.085);
      gain.gain.linearRampToValueAtTime(0.13, now + i * 0.085 + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.085 + 0.65);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now + i * 0.085);
      osc.stop(now + i * 0.085 + 0.68);
    });
  }

  public playLose(): void {
    const res = this.getSfxContext();
    if (!res) return;
    const { ctx, out } = res;
    const now = ctx.currentTime;
    const notes = [392.0, 349.23, 329.63, 261.63];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.12);
      gain.gain.setValueAtTime(0.001, now + i * 0.12);
      gain.gain.linearRampToValueAtTime(0.1, now + i * 0.12 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.12 + 0.34);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now + i * 0.12);
      osc.stop(now + i * 0.12 + 0.36);
    });
  }

  public playInvalid(): void {
    const res = this.getSfxContext();
    if (!res) return;
    const { ctx, out } = res;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.linearRampToValueAtTime(150, now + 0.075);
    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.1);
  }
}

export const soundEngine = new SoundEngine();
