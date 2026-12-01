import { getChapterTheme } from './types';

export type HapticKind = 'escape' | 'combo' | 'blocked' | 'hint' | 'victory' | 'gameover' | 'ui';

/**
 * Procedural Web Audio ambient soundtrack + tactile musical SFX + Vibration API haptics engine.
 * Designed to stay whisper-clean, warm, zero-click, and resilient across browser autoplay rules.
 */
class AudioHapticsEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private delayNode: DelayNode | null = null;
  private delayFeedback: GainNode | null = null;
  private padFilter: BiquadFilterNode | null = null;

  private musicEnabled = true;
  private sfxEnabled = true;
  private hapticsEnabled = true;
  private currentChapterId = 1;
  private chordIndex = 0;

  private chordIntervalId: number | null = null;
  private chimeTimeoutId: number | null = null;
  private padOscillators: OscillatorNode[] = [];
  private padGains: GainNode[] = [];
  private isAmbientRunning = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.85;
      this.masterGain.connect(this.ctx.destination);

      // Ambient music bus
      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this.musicEnabled ? 0.36 : 0;
      this.musicGain.connect(this.masterGain);

      // SFX bus
      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = this.sfxEnabled ? 0.72 : 0;
      this.sfxGain.connect(this.masterGain);

      // Shared warm ping-pong / damped echo tail for chimes & pads
      this.delayNode = this.ctx.createDelay(1.5);
      this.delayNode.delayTime.value = 0.42;

      const delayFilter = this.ctx.createBiquadFilter();
      delayFilter.type = 'lowpass';
      delayFilter.frequency.value = 1350;

      this.delayFeedback = this.ctx.createGain();
      this.delayFeedback.gain.value = 0.36;

      this.delayNode.connect(delayFilter);
      delayFilter.connect(this.delayFeedback);
      this.delayFeedback.connect(this.delayNode);
      delayFilter.connect(this.masterGain);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }

    return this.ctx;
  }

  public unlockAndStartAmbient(chapterId = this.currentChapterId): void {
    this.currentChapterId = chapterId;
    const ctx = this.ensureContext();
    if (!ctx) return;

    if (!this.isAmbientRunning) {
      this.startAmbientLoop(ctx);
    }
  }

  public setChapter(chapterId: number): void {
    if (this.currentChapterId === chapterId) return;
    this.currentChapterId = chapterId;
    if (this.isAmbientRunning && this.ctx) {
      this.morphPadChord();
    }
  }

  public setMusicEnabled(enabled: boolean): void {
    this.musicEnabled = enabled;
    if (this.ctx && this.musicGain) {
      const now = this.ctx.currentTime;
      this.musicGain.gain.cancelScheduledValues(now);
      this.musicGain.gain.setTargetAtTime(enabled ? 0.36 : 0, now, 0.25);
    }
    if (enabled) {
      this.unlockAndStartAmbient(this.currentChapterId);
    }
  }

  public setSfxEnabled(enabled: boolean): void {
    this.sfxEnabled = enabled;
    if (this.ctx && this.sfxGain) {
      const now = this.ctx.currentTime;
      this.sfxGain.gain.cancelScheduledValues(now);
      this.sfxGain.gain.setTargetAtTime(enabled ? 0.72 : 0, now, 0.08);
    }
  }

  public setHapticsEnabled(enabled: boolean): void {
    this.hapticsEnabled = enabled;
  }

  private startAmbientLoop(ctx: AudioContext): void {
    if (!this.musicGain) return;
    this.isAmbientRunning = true;

    // Warm breathing lowpass filter modulated by a slow 14-second LFO
    this.padFilter = ctx.createBiquadFilter();
    this.padFilter.type = 'lowpass';
    this.padFilter.frequency.value = 420;
    this.padFilter.Q.value = 0.9;
    this.padFilter.connect(this.musicGain);

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.value = 0.072; // ~13.9 second calm breath cycle
    lfoGain.gain.value = 190;
    lfo.connect(lfoGain);
    lfoGain.connect(this.padFilter.frequency);
    lfo.start();

    const theme = getChapterTheme(this.currentChapterId);
    const initialChord = theme.chords[0];

    this.padOscillators = [];
    this.padGains = [];

    initialChord.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const voiceGain = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.value = freq;
      osc.detune.value = idx % 2 === 0 ? -4 : 4;

      voiceGain.gain.value = 0.001;
      voiceGain.gain.setTargetAtTime(idx === 0 ? 0.16 : 0.095, ctx.currentTime + 0.1, 1.4);

      osc.connect(voiceGain);
      voiceGain.connect(this.padFilter!);
      osc.start();

      this.padOscillators.push(osc);
      this.padGains.push(voiceGain);
    });

    // Slowly drift through serene chords every 7.5 seconds
    this.chordIntervalId = window.setInterval(() => {
      if (!this.ctx || !this.musicEnabled) return;
      this.chordIndex = (this.chordIndex + 1) % 4;
      this.morphPadChord();
    }, 7500);

    // Schedule sparse, drifting wind-chime droplets
    this.scheduleNextWindChime();
  }

  private morphPadChord(): void {
    if (!this.ctx) return;
    const theme = getChapterTheme(this.currentChapterId);
    const chord = theme.chords[this.chordIndex % theme.chords.length];
    const now = this.ctx.currentTime;

    this.padOscillators.forEach((osc, idx) => {
      const targetFreq = chord[idx % chord.length];
      osc.frequency.setTargetAtTime(targetFreq, now, 1.8);
    });
  }

  private scheduleNextWindChime(): void {
    const delayMs = 2900 + Math.random() * 3400;
    this.chimeTimeoutId = window.setTimeout(() => {
      if (this.ctx && this.musicEnabled && this.ctx.state === 'running' && this.musicGain && this.delayNode) {
        const theme = getChapterTheme(this.currentChapterId);
        const note = theme.scale[Math.floor(Math.random() * Math.min(5, theme.scale.length))];
        this.playAmbientDroplet(note * 0.5);
      }
      if (this.isAmbientRunning) {
        this.scheduleNextWindChime();
      }
    }, delayMs);
  }

  private playAmbientDroplet(freq: number): void {
    if (!this.ctx || !this.musicGain || !this.delayNode) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.065, now + 0.045);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 2.6);

    osc.connect(env);
    env.connect(this.musicGain);
    env.connect(this.delayNode);

    osc.start(now);
    osc.stop(now + 2.7);
  }

  /**
   * Tactile kalimba pluck + soft air breeze whoosh ascending along the chapter's pentatonic scale.
   */
  public playEscape(comboIndex: number): void {
    this.triggerHaptic(comboIndex >= 3 ? 'combo' : 'escape');
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || !this.delayNode) return;

    const now = ctx.currentTime;
    const theme = getChapterTheme(this.currentChapterId);
    const freq = theme.scale[comboIndex % theme.scale.length];

    // 1. Kalimba ceramic tone
    const osc = ctx.createOscillator();
    const harmonic = ctx.createOscillator();
    const env = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    harmonic.type = 'triangle';
    harmonic.frequency.setValueAtTime(freq * 2, now);

    const harmGain = ctx.createGain();
    harmGain.gain.setValueAtTime(0.14, now);
    harmGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.24, now + 0.01);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);

    osc.connect(env);
    harmonic.connect(harmGain);
    harmGain.connect(env);

    env.connect(this.sfxGain);

    // Subtle send to echo tail
    const echoSend = ctx.createGain();
    echoSend.gain.value = 0.22;
    env.connect(echoSend);
    echoSend.connect(this.delayNode);

    osc.start(now);
    harmonic.start(now);
    osc.stop(now + 0.78);
    harmonic.stop(now + 0.2);

    // 2. Soft air-glide whoosh
    const bufferSize = Math.floor(ctx.sampleRate * 0.18);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(750, now);
    bp.frequency.exponentialRampToValueAtTime(2100, now + 0.16);
    bp.Q.value = 1.6;

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.001, now);
    nGain.gain.linearRampToValueAtTime(0.045, now + 0.03);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.17);

    noise.connect(bp);
    bp.connect(nGain);
    nGain.connect(this.sfxGain);
    noise.start(now);
  }

  /**
   * Muted wooden knock when an arrow bumps into a blocking tile.
   */
  public playBlocked(): void {
    this.triggerHaptic('blocked');
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(172, now);
    osc.frequency.exponentialRampToValueAtTime(74, now + 0.14);

    env.gain.setValueAtTime(0.001, now);
    env.gain.linearRampToValueAtTime(0.28, now + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 420;

    osc.connect(lp);
    lp.connect(env);
    env.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.2);
  }

  /**
   * Warm singing-bowl shimmer when revealing a calm hint.
   */
  public playHint(): void {
    this.triggerHaptic('hint');
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || !this.delayNode) return;

    const now = ctx.currentTime;
    const theme = getChapterTheme(this.currentChapterId);
    const base = theme.scale[2];

    [base, base * 1.5].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(idx === 0 ? 0.14 : 0.06, now + 0.06);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 1.35);

      osc.connect(env);
      env.connect(this.sfxGain!);
      env.connect(this.delayNode!);

      osc.start(now);
      osc.stop(now + 1.4);
    });
  }

  /**
   * Cascading ascending celesta arpeggio when clearing a pattern.
   */
  public playLevelComplete(): void {
    this.triggerHaptic('victory');
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || !this.delayNode) return;

    const theme = getChapterTheme(this.currentChapterId);
    const notes = [theme.scale[0], theme.scale[2], theme.scale[3], theme.scale[4], theme.scale[5]];
    const now = ctx.currentTime;

    notes.forEach((freq, idx) => {
      const start = now + idx * 0.095;
      const osc = ctx.createOscillator();
      const env = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      env.gain.setValueAtTime(0.0001, start);
      env.gain.linearRampToValueAtTime(0.18, start + 0.015);
      env.gain.exponentialRampToValueAtTime(0.0001, start + 1.45);

      osc.connect(env);
      env.connect(this.sfxGain!);
      env.connect(this.delayNode!);

      osc.start(start);
      osc.stop(start + 1.5);
    });
  }

  /**
   * Gentle descending warm sigh when all 3 lives are spent.
   */
  public playGameOver(): void {
    this.triggerHaptic('gameover');
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    const theme = getChapterTheme(this.currentChapterId);
    const notes = [theme.scale[3] * 0.5, theme.scale[2] * 0.5, theme.scale[0] * 0.5];
    const now = ctx.currentTime;

    notes.forEach((freq, idx) => {
      const start = now + idx * 0.16;
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 600;

      env.gain.setValueAtTime(0.0001, start);
      env.gain.linearRampToValueAtTime(0.16, start + 0.025);
      env.gain.exponentialRampToValueAtTime(0.0001, start + 0.85);

      osc.connect(lp);
      lp.connect(env);
      env.connect(this.sfxGain!);

      osc.start(start);
      osc.stop(start + 0.9);
    });
  }

  /**
   * Whisper-soft porcelain UI click.
   */
  public playUiTap(): void {
    this.triggerHaptic('ui');
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.045);

    env.gain.setValueAtTime(0.001, now);
    env.gain.linearRampToValueAtTime(0.08, now + 0.005);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);

    osc.connect(env);
    env.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  public triggerHaptic(kind: HapticKind): void {
    if (!this.hapticsEnabled) return;
    if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;

    try {
      switch (kind) {
        case 'escape':
          navigator.vibrate(12);
          break;
        case 'combo':
          navigator.vibrate([10, 22, 14]);
          break;
        case 'blocked':
          navigator.vibrate([26, 34, 42]);
          break;
        case 'hint':
          navigator.vibrate([10, 30, 10]);
          break;
        case 'victory':
          navigator.vibrate([14, 38, 18, 38, 28]);
          break;
        case 'gameover':
          navigator.vibrate([32, 45, 50]);
          break;
        case 'ui':
          navigator.vibrate(7);
          break;
      }
    } catch {
      // Ignore vibration API restrictions on unsupported devices
    }
  }

  public dispose(): void {
    if (this.chordIntervalId !== null) clearInterval(this.chordIntervalId);
    if (this.chimeTimeoutId !== null) clearTimeout(this.chimeTimeoutId);
    this.isAmbientRunning = false;
  }
}

export const audioHaptics = new AudioHapticsEngine();
