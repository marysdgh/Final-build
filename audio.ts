import { AudioSettings } from './types';

export class EvermoreAudio {
  private ctx: AudioContext | null = null;
  private musicGain: GainNode | null = null;
  private ambienceGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private musicTimer: number | null = null;
  private windNode: AudioBufferSourceNode | null = null;
  private fireGain: GainNode | null = null;
  private settings: AudioSettings = {
    musicVolume: 0.35,
    ambienceVolume: 0.32,
    sfxVolume: 0.5,
    muted: false,
  };
  private started = false;
  private melodyIndex = 0;

  // Original gentle Victorian celesta/music-box waltz in D major (no copyrighted melodies)
  private readonly notes = [
    587.33, 739.99, 880.0, 739.99, 659.25, 880.0, 783.99, 659.25,
    587.33, 659.25, 739.99, 587.33, 493.88, 587.33, 659.25, 0,
    739.99, 880.0, 987.77, 880.0, 783.99, 659.25, 739.99, 587.33,
    493.88, 739.99, 659.25, 493.88, 587.33, 0, 587.33, 0,
  ];

  public unlock(): void {
    if (this.started) {
      if (this.ctx?.state === 'suspended') {
        void this.ctx.resume();
      }
      return;
    }
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();

      this.musicGain = this.ctx.createGain();
      this.ambienceGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();

      this.musicGain.connect(this.ctx.destination);
      this.ambienceGain.connect(this.ctx.destination);
      this.sfxGain.connect(this.ctx.destination);

      this.applySettings(this.settings);
      this.startMusicBoxLoop();
      this.startAmbienceBeds();
      this.started = true;
    } catch {
      // gracefully ignore audio restriction
    }
  }

  public applySettings(next: AudioSettings): void {
    this.settings = { ...next };
    if (!this.ctx || !this.musicGain || !this.ambienceGain || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const muteMult = next.muted ? 0 : 1;
    this.musicGain.gain.setTargetAtTime(next.musicVolume * 0.24 * muteMult, now, 0.12);
    this.ambienceGain.gain.setTargetAtTime(next.ambienceVolume * 0.18 * muteMult, now, 0.18);
    this.sfxGain.gain.setTargetAtTime(next.sfxVolume * 0.45 * muteMult, now, 0.08);
  }

  public setInteriorWarmth(insideHearth: boolean): void {
    if (!this.ctx || !this.fireGain) return;
    const target = insideHearth ? 0.48 : 0.02;
    this.fireGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.4);
  }

  private startMusicBoxLoop(): void {
    if (this.musicTimer) window.clearInterval(this.musicTimer);
    this.musicTimer = window.setInterval(() => {
      if (!this.ctx || !this.musicGain || this.ctx.state !== 'running' || this.settings.muted) return;
      const freq = this.notes[this.melodyIndex % this.notes.length];
      this.melodyIndex++;
      if (!freq) return;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const overtone = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      overtone.type = 'triangle';
      overtone.frequency.value = freq * 2.0;

      const overGain = this.ctx.createGain();
      overGain.gain.value = 0.14;

      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(0.45, now + 0.018);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);

      osc.connect(env);
      overtone.connect(overGain);
      overGain.connect(env);
      env.connect(this.musicGain);

      osc.start(now);
      overtone.start(now);
      osc.stop(now + 1.45);
      overtone.stop(now + 1.45);
    }, 620);
  }

  private startAmbienceBeds(): void {
    if (!this.ctx || !this.ambienceGain) return;
    const bufLen = this.ctx.sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, bufLen, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < bufLen; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (last + 0.02 * white) / 1.02;
      last = data[i];
      data[i] *= 2.4;
    }

    // Soft winter wind
    const wind = this.ctx.createBufferSource();
    wind.buffer = buffer;
    wind.loop = true;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 320;
    const wGain = this.ctx.createGain();
    wGain.gain.value = 0.32;
    wind.connect(filter);
    filter.connect(wGain);
    wGain.connect(this.ambienceGain);
    wind.start();
    this.windNode = wind;

    // Hearth crackle bed
    const fire = this.ctx.createBufferSource();
    fire.buffer = buffer;
    fire.loop = true;
    const fireFilter = this.ctx.createBiquadFilter();
    fireFilter.type = 'bandpass';
    fireFilter.frequency.value = 880;
    this.fireGain = this.ctx.createGain();
    this.fireGain.gain.value = 0.02;
    fire.connect(fireFilter);
    fireFilter.connect(this.fireGain);
    this.fireGain.connect(this.ambienceGain);
    fire.start();
  }

  public playFootstep(surface: 'snow' | 'cobble' | 'wood' | 'ice'): void {
    if (!this.ctx || !this.sfxGain || this.ctx.state !== 'running' || this.settings.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    const pitchJitter = 0.92 + Math.random() * 0.16;

    if (surface === 'snow') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(145 * pitchJitter, now);
      osc.frequency.exponentialRampToValueAtTime(65, now + 0.09);
      env.gain.setValueAtTime(0.08, now);
      env.gain.exponentialRampToValueAtTime(0.001, now + 0.095);
    } else if (surface === 'ice') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(920 * pitchJitter, now);
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.07);
      env.gain.setValueAtTime(0.05, now);
      env.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    } else if (surface === 'wood') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(190 * pitchJitter, now);
      osc.frequency.exponentialRampToValueAtTime(88, now + 0.06);
      env.gain.setValueAtTime(0.11, now);
      env.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    } else {
      osc.type = 'square';
      osc.frequency.setValueAtTime(220 * pitchJitter, now);
      osc.frequency.exponentialRampToValueAtTime(95, now + 0.05);
      env.gain.setValueAtTime(0.04, now);
      env.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    }
    osc.connect(env);
    env.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  public playCameraSwitch(toFpp: boolean): void {
    if (!this.ctx || !this.sfxGain || this.ctx.state !== 'running' || this.settings.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(toFpp ? 420 : 540, now);
    osc.frequency.exponentialRampToValueAtTime(toFpp ? 640 : 380, now + 0.09);
    env.gain.setValueAtTime(0.12, now);
    env.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.connect(env);
    env.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  public playChime(freq = 784): void {
    if (!this.ctx || !this.sfxGain || this.ctx.state !== 'running' || this.settings.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    env.gain.setValueAtTime(0.18, now);
    env.gain.exponentialRampToValueAtTime(0.001, now + 0.9);
    osc.connect(env);
    env.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.95);
  }

  public playGlobeShake(): void {
    if (!this.ctx || !this.sfxGain || this.ctx.state !== 'running' || this.settings.muted) return;
    [880, 1046.5, 1174.66, 1318.5].forEach((f, idx) => {
      if (!this.ctx || !this.sfxGain) return;
      const t = this.ctx.currentTime + idx * 0.06;
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = f;
      env.gain.setValueAtTime(0.08, t);
      env.gain.exponentialRampToValueAtTime(0.001, t + 0.65);
      osc.connect(env);
      env.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.7);
    });
  }

  public playSip(): void {
    if (!this.ctx || !this.sfxGain || this.ctx.state !== 'running' || this.settings.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.linearRampToValueAtTime(480, now + 0.14);
    env.gain.setValueAtTime(0.08, now);
    env.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(env);
    env.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.24);
  }

  public dispose(): void {
    if (this.musicTimer) window.clearInterval(this.musicTimer);
    try {
      this.windNode?.stop();
    } catch {
      // ignore
    }
    this.ctx?.close().catch(() => {});
  }
}
