/**
 * Rich procedural Dark-Fantasy Web Audio Composer:
 * - Synthesized stereo cathedral reverb (ConvolverNode)
 * - Breathing warm string/choir pads with evolving fantasy chord progressions
 * - 8 distinct location themes:
 *   ambient (Prologue/Map), travel (Cartographer/Timekeeper), tavern (Tavern),
 *   alchemy (Cauldron - Lydian magic shimmer), oracle (Crystal Cavern),
 *   boss (War drums + Phrygian ostinato), hero (Epic brass fanfare), finale (Warm harp & music box)
 * - Tactile non-repetitive SFX + MP3 playback for Egor's heroic voice clip.
 */

export type MusicMood =
  | 'ambient'
  | 'travel'
  | 'tavern'
  | 'alchemy'
  | 'oracle'
  | 'boss'
  | 'hero'
  | 'finale';

interface MoodConfig {
  bpmMs: number;
  chords: number[][]; // Each chord is array of pad frequencies (Hz)
  melody: number[]; // Scale / motif notes (0 = rest for organic phrasing!)
  bass: number[];
  ostinato?: number[]; // Driving low cello/brass ostinato for epic boss & hero themes!
  leadWave: OscillatorType;
  leadFilterHz: number;
  padFilterHz: number;
  padGain: number;
  reverbSend: number;
  hasDrums?: 'boss' | 'tavern' | 'hero';
  shimmer?: boolean;
  epicBrass?: boolean;
}

const MOOD_CONFIGS: Record<MusicMood, MoodConfig> = {
  // Deep, mysterious, slightly dark ancient-scroll sanctuary (D minor / Phrygian tint)
  ambient: {
    bpmMs: 820,
    chords: [
      [146.83, 174.61, 220.0, 329.63], // Dm(add9)
      [116.54, 174.61, 220.0, 293.66], // Bbmaj7
      [130.81, 155.56, 196.0, 293.66], // Cm9 (dark modal shift!)
      [110.0, 146.83, 185.0, 220.0],   // A dark sus
    ],
    melody: [440.0, 0, 0, 523.25, 466.16, 0, 392.0, 0, 0, 440.0, 0, 349.23, 329.63, 0, 0, 0],
    bass: [73.42, 58.27, 65.41, 55.0],
    leadWave: 'sine',
    leadFilterHz: 1450,
    padFilterHz: 390,
    padGain: 0.13,
    reverbSend: 0.72,
    shimmer: true,
  },
  // Enigmatic nocturnal atlas & ancient clockwork tower (C minor, mysterious & shadowy)
  travel: {
    bpmMs: 680,
    chords: [
      [130.81, 155.56, 196.0, 293.66], // Cm9
      [103.83, 155.56, 196.0, 261.63], // Abmaj7
      [116.54, 138.59, 174.61, 261.63], // Bbm / dark tension
      [98.0, 146.83, 196.0, 246.94],   // G7sus
    ],
    melody: [392.0, 0, 466.16, 523.25, 0, 415.3, 392.0, 0, 311.13, 0, 349.23, 392.0, 0, 293.66, 0, 0],
    bass: [65.41, 51.91, 58.27, 49.0],
    leadWave: 'triangle',
    leadFilterHz: 1200,
    padFilterHz: 380,
    padGain: 0.12,
    reverbSend: 0.62,
  },
  // Shadowy candlelit tavern of whispered secrets (E minor, moody acoustic lute)
  tavern: {
    bpmMs: 490,
    chords: [
      [164.81, 196.0, 246.94, 329.63], // Em
      [130.81, 164.81, 196.0, 246.94], // Cmaj7
      [110.0, 130.81, 164.81, 220.0],  // Am
      [123.47, 155.56, 185.0, 246.94], // B7 (dark harmonic minor)
    ],
    melody: [329.63, 0, 392.0, 369.99, 329.63, 0, 246.94, 0, 261.63, 329.63, 0, 293.66, 246.94, 311.13, 0, 0],
    bass: [82.41, 65.41, 55.0, 61.74],
    leadWave: 'triangle',
    leadFilterHz: 1150,
    padFilterHz: 360,
    padGain: 0.11,
    reverbSend: 0.48,
    hasDrums: 'tavern',
  },
  // Arcane occult alchemy sanctuary (F# minor, deep mystical glow — not cartoon!)
  alchemy: {
    bpmMs: 660,
    chords: [
      [185.0, 220.0, 277.18, 369.99],  // F#m
      [146.83, 185.0, 220.0, 277.18],  // Dmaj7
      [123.47, 146.83, 185.0, 277.18], // Bm9
      [138.59, 174.61, 207.65, 293.66], // C#7(b9) mystical tension
    ],
    melody: [554.37, 0, 587.33, 0, 493.88, 440.0, 0, 0, 369.99, 0, 440.0, 554.37, 0, 415.3, 0, 0],
    bass: [92.5, 73.42, 61.74, 69.3],
    leadWave: 'sine',
    leadFilterHz: 1750,
    padFilterHz: 420,
    padGain: 0.12,
    reverbSend: 0.78,
    shimmer: true,
  },
  // Haunting crystalline abyss of the Oracle (B minor, vast cathedral echoes)
  oracle: {
    bpmMs: 860,
    chords: [
      [123.47, 146.83, 185.0, 277.18], // Bm9
      [98.0, 146.83, 185.0, 246.94],   // Gmaj7
      [110.0, 164.81, 220.0, 277.18],  // A(add9)
      [92.5, 138.59, 185.0, 220.0],    // F#m
    ],
    melody: [493.88, 0, 0, 554.37, 587.33, 0, 440.0, 0, 0, 369.99, 0, 440.0, 493.88, 0, 0, 0],
    bass: [61.74, 49.0, 55.0, 46.25],
    leadWave: 'sine',
    leadFilterHz: 1500,
    padFilterHz: 350,
    padGain: 0.13,
    reverbSend: 0.85,
    shimmer: true,
  },
  // NIGHTMARE HORROR-EPIC BOSS SCORE (C Locrian/Phrygian Tritone Dread + Sub-Taiko + Sinister Cello!)
  boss: {
    bpmMs: 210,
    chords: [
      [65.41, 92.5, 130.81, 155.56],   // Cm(b5) — terrifying devil's tritone!
      [69.3, 103.83, 138.59, 155.56],  // Db dark semitone crush
      [61.74, 92.5, 123.47, 146.83],   // Bdim7 horror tension
      [49.0, 98.0, 138.59, 155.56],    // G(b9,b5) abyssal dread
    ],
    ostinato: [
      65.41, 65.41, 0, 69.3, 65.41, 0, 92.5, 69.3,
      65.41, 65.41, 0, 61.74, 65.41, 69.3, 61.74, 0,
    ],
    melody: [
      261.63, 0, 277.18, 0, 185.0, 196.0, 0, 207.65,
      261.63, 0, 246.94, 0, 277.18, 261.63, 185.0, 0,
    ],
    bass: [32.7, 34.65, 30.87, 49.0],
    leadWave: 'sawtooth',
    leadFilterHz: 960,
    padFilterHz: 540,
    padGain: 0.19,
    reverbSend: 0.64,
    hasDrums: 'boss',
    epicBrass: true,
  },
  // TERRIFYING APOCALYPTIC DARK-SOULS OVERLORD THEME (D Phrygian Doom + BWAAAM Brass + Crushing Taiko + Dies Irae!)
  hero: {
    bpmMs: 260,
    chords: [
      [73.42, 110.0, 146.83, 174.61],  // Dm (deep dark abyssal power)
      [77.78, 116.54, 155.56, 174.61], // Eb/D bII terrifying semitone clash!
      [69.3, 103.83, 138.59, 174.61],  // C#dim / ominous tritone shadow
      [55.0, 110.0, 138.59, 174.61],   // A7(b9) apocalyptic doom cadence
    ],
    ostinato: [
      73.42, 73.42, 0, 73.42, 77.78, 73.42, 0, 69.3,
      73.42, 73.42, 0, 77.78, 87.31, 77.78, 73.42, 69.3,
    ],
    melody: [
      293.66, 0, 277.18, 293.66, 0, 220.0, 233.08, 0,
      311.13, 0, 293.66, 277.18, 220.0, 0, 174.61, 0,
    ],
    bass: [36.71, 38.89, 34.65, 55.0],
    leadWave: 'sawtooth',
    leadFilterHz: 1120,
    padFilterHz: 620,
    padGain: 0.2,
    reverbSend: 0.68,
    hasDrums: 'hero',
    epicBrass: true,
  },
  // Solemn, deeply warm dark-gold orchestral finale (Dm -> Bbmaj7 -> F -> C)
  finale: {
    bpmMs: 620,
    chords: [
      [146.83, 174.61, 220.0, 293.66], // Dm
      [116.54, 174.61, 220.0, 293.66], // Bbmaj7
      [174.61, 220.0, 261.63, 349.23], // F
      [130.81, 196.0, 261.63, 329.63], // C
    ],
    melody: [587.33, 0, 659.25, 698.46, 0, 587.33, 523.25, 0, 440.0, 523.25, 0, 698.46, 659.25, 0, 523.25, 0],
    bass: [73.42, 58.27, 87.31, 65.41],
    leadWave: 'sine',
    leadFilterHz: 1900,
    padFilterHz: 520,
    padGain: 0.13,
    reverbSend: 0.68,
    shimmer: true,
  },
};

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private reverbGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private chargeOsc: OscillatorNode | null = null;
  private chargeGain: GainNode | null = null;
  private muted = false;
  private currentMood: MusicMood | null = null;
  private loopTimer: number | null = null;
  private voiceAudio: HTMLAudioElement | null = null;

  public init() {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.78;
      this.masterGain.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.28;
      this.musicGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.55;
      this.sfxGain.connect(this.masterGain);

      // Build lush algorithmic stereo cathedral reverb
      this.reverbNode = this.createReverb(2.6, 2.8);
      this.reverbGain = this.ctx.createGain();
      this.reverbGain.gain.value = 0.5;
      this.reverbNode.connect(this.reverbGain);
      this.reverbGain.connect(this.musicGain);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    if (this.currentMood && this.loopTimer === null) {
      this.startMusicLoop(this.currentMood);
    }
  }

  private createReverb(durationSec: number, decay: number): ConvolverNode {
    const ctx = this.ctx!;
    const rate = ctx.sampleRate;
    const length = Math.floor(rate * durationSec);
    const impulse = ctx.createBuffer(2, length, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        const env = Math.pow(1 - i / length, decay);
        data[i] = (Math.random() * 2 - 1) * env;
      }
    }
    const convolver = ctx.createConvolver();
    convolver.buffer = impulse;
    return convolver;
  }

  public isRunning(): boolean {
    return !!this.ctx && this.ctx.state === 'running' && !this.muted;
  }

  public isMuted() {
    return this.muted;
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.78, this.ctx.currentTime, 0.08);
    }
    if (this.voiceAudio) {
      this.voiceAudio.muted = this.muted;
    }
    return this.muted;
  }

  public setDucking(ducked: boolean) {
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(ducked ? 0.02 : 0.28, this.ctx.currentTime, 0.18);
    }
  }

  public setMood(mood: MusicMood) {
    if (this.currentMood === mood && this.loopTimer !== null) return;
    this.currentMood = mood;
    if (!this.ctx) return;

    this.stopMusicLoop();
    this.startMusicLoop(mood);
  }

  private stopMusicLoop() {
    if (this.loopTimer !== null) {
      window.clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
  }

  private playPadChord(
    freqs: number[],
    bassFreq: number,
    durSec: number,
    cfg: MoodConfig
  ) {
    if (!this.ctx || !this.musicGain || !this.reverbNode) return;
    const now = this.ctx.currentTime;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = cfg.epicBrass ? 2.2 : 0.9;
    filter.frequency.setValueAtTime(cfg.padFilterHz * 0.65, now);
    filter.frequency.linearRampToValueAtTime(cfg.padFilterHz * (cfg.epicBrass ? 1.55 : 1.2), now + durSec * 0.35);
    filter.frequency.linearRampToValueAtTime(cfg.padFilterHz * 0.72, now + durSec);

    const chordGain = this.ctx.createGain();
    chordGain.gain.setValueAtTime(0.0001, now);
    chordGain.gain.linearRampToValueAtTime(cfg.padGain, now + durSec * (cfg.epicBrass ? 0.14 : 0.3));
    chordGain.gain.setValueAtTime(cfg.padGain, now + durSec * 0.72);
    chordGain.gain.exponentialRampToValueAtTime(0.0001, now + durSec + 0.45);

    filter.connect(chordGain);
    chordGain.connect(this.musicGain);
    chordGain.connect(this.reverbNode);

    // Deep sub-cello / contrabass root
    const bassOsc = this.ctx.createOscillator();
    bassOsc.type = cfg.epicBrass ? 'sawtooth' : 'triangle';
    bassOsc.frequency.value = bassFreq;
    bassOsc.connect(filter);
    bassOsc.start(now);
    bassOsc.stop(now + durSec + 0.5);

    // Rich detuned string/choir/brass pad voices
    freqs.forEach((f, idx) => {
      if (!this.ctx) return;
      const o1 = this.ctx.createOscillator();
      o1.type = cfg.epicBrass ? 'sawtooth' : idx % 2 === 0 ? 'sawtooth' : 'triangle';
      o1.frequency.value = f;
      o1.detune.value = (idx - 1.5) * (cfg.epicBrass ? 11 : 7);
      o1.connect(filter);
      o1.start(now);
      o1.stop(now + durSec + 0.5);

      if (cfg.shimmer && idx === freqs.length - 1) {
        const sh = this.ctx.createOscillator();
        const sg = this.ctx.createGain();
        sh.type = 'sine';
        sh.frequency.value = f * 2;
        sg.gain.setValueAtTime(0.0001, now);
        sg.gain.linearRampToValueAtTime(0.024, now + durSec * 0.45);
        sg.gain.exponentialRampToValueAtTime(0.0001, now + durSec + 0.4);
        sh.connect(sg);
        sg.connect(this.reverbNode!);
        sh.start(now);
        sh.stop(now + durSec + 0.45);
      }
    });
  }

  private playOstinatoPulse(freq: number, isHero: boolean) {
    if (!this.ctx || !this.musicGain || !this.reverbNode || freq <= 0) return;
    const now = this.ctx.currentTime;
    const o1 = this.ctx.createOscillator();
    const o2 = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();

    o1.type = 'sawtooth';
    o2.type = 'sawtooth';
    o1.frequency.value = freq;
    o2.frequency.value = freq * 2;
    o2.detune.value = 7;

    filter.type = 'lowpass';
    filter.Q.value = isHero ? 3.2 : 2.4;
    filter.frequency.setValueAtTime(isHero ? 620 : 880, now);
    filter.frequency.exponentialRampToValueAtTime(isHero ? 150 : 220, now + 0.21);

    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(isHero ? 0.22 : 0.18, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, now + (isHero ? 0.23 : 0.175));

    o1.connect(filter);
    o2.connect(filter);
    filter.connect(g);
    g.connect(this.musicGain);
    g.connect(this.reverbNode);

    o1.start(now);
    o2.start(now);
    o1.stop(now + 0.19);
    o2.stop(now + 0.19);
  }

  private playLeadNote(freq: number, cfg: MoodConfig) {
    if (!this.ctx || !this.musicGain || !this.reverbNode || freq <= 0) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = cfg.leadWave;
    osc.frequency.setValueAtTime(freq, now);

    // Rich overtone / unison brass body
    osc2.type = cfg.epicBrass ? 'sawtooth' : 'sine';
    osc2.frequency.setValueAtTime(cfg.epicBrass ? freq * 0.5 : cfg.shimmer ? freq * 2 : freq * 1.5, now);
    if (cfg.epicBrass) osc2.detune.value = -9;

    const overtoneGain = this.ctx.createGain();
    overtoneGain.gain.value = cfg.epicBrass ? 0.55 : cfg.shimmer ? 0.12 : 0.06;

    filter.type = 'lowpass';
    filter.Q.value = cfg.epicBrass ? 2.5 : 1.0;
    filter.frequency.setValueAtTime(cfg.leadFilterHz, now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(320, cfg.leadFilterHz * 0.42), now + 0.9);

    const dur = cfg.epicBrass ? 0.44 : cfg.shimmer ? 1.95 : 1.25;
    const peak = cfg.epicBrass ? 0.16 : 0.085;

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + (cfg.epicBrass ? 0.025 : 0.05));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(filter);
    osc2.connect(overtoneGain);
    overtoneGain.connect(filter);
    filter.connect(gain);

    gain.connect(this.musicGain);
    if (this.reverbGain) {
      this.reverbGain.gain.setTargetAtTime(cfg.reverbSend, now, 0.2);
    }
    gain.connect(this.reverbNode);

    osc.start(now);
    osc2.start(now);
    osc.stop(now + dur + 0.06);
    osc2.stop(now + dur + 0.06);
  }

  private playDrumBeat(style: 'boss' | 'tavern' | 'hero', step: number) {
    if (!this.ctx || !this.musicGain) return;
    const now = this.ctx.currentTime;
    const beatInBar = step % 8;

    if (style === 'tavern') {
      // Soft dark wooden bodhran frame drum on beat 0 & 4
      if (beatInBar === 0 || beatInBar === 4) {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(112, now);
        osc.frequency.exponentialRampToValueAtTime(42, now + 0.18);
        g.gain.setValueAtTime(0.12, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.connect(g);
        g.connect(this.musicGain);
        osc.start(now);
        osc.stop(now + 0.24);
      }
      return;
    }

    // EPIC WAR TAIKO / TIMPANI PATTERN (boss & dark overlord hero)
    const isHeavyKick =
      style === 'hero'
        ? beatInBar === 0 || beatInBar === 3 || beatInBar === 6
        : beatInBar === 0 || beatInBar === 3 || beatInBar === 4 || beatInBar === 6;

    if (isHeavyKick) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      const startF = style === 'hero' ? (beatInBar === 0 ? 96 : 74) : beatInBar === 0 ? 115 : 88;
      osc.frequency.setValueAtTime(startF, now);
      osc.frequency.exponentialRampToValueAtTime(style === 'hero' ? 22 : 32, now + (style === 'hero' ? 0.42 : 0.26));
      g.gain.setValueAtTime(beatInBar === 0 ? (style === 'hero' ? 0.52 : 0.42) : 0.3, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + (style === 'hero' ? 0.48 : 0.32));
      osc.connect(g);
      g.connect(this.musicGain);
      if (this.reverbNode) g.connect(this.reverbNode);
      osc.start(now);
      osc.stop(now + 0.5);
    }

    // Driving war snare (boss) or crushing dark iron anvil slam (hero)
    if (beatInBar === 2 || beatInBar === 6) {
      const buf = this.getNoiseBuffer();
      if (buf) {
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = style === 'hero' ? 460 : 950;
        bp.Q.value = style === 'hero' ? 2.4 : 1.2;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(style === 'hero' ? 0.24 : 0.22, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + (style === 'hero' ? 0.28 : 0.14));
        src.connect(bp);
        bp.connect(g);
        g.connect(this.musicGain);
        if (this.reverbNode) g.connect(this.reverbNode);
        src.start(now);
        src.stop(now + 0.3);
      }
    }

    // Dramatic orchestral cymbal crash on start of every 16-step phrase!
    if (step % 16 === 0) {
      const buf = this.getNoiseBuffer();
      if (buf) {
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        const hp = this.ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 4200;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.16, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 1.15);
        src.connect(hp);
        hp.connect(g);
        g.connect(this.musicGain);
        if (this.reverbNode) g.connect(this.reverbNode);
        src.start(now);
        src.stop(now + 1.2);
      }
    }
  }

  private startMusicLoop(mood: MusicMood) {
    if (!this.ctx || !this.musicGain) return;
    const cfg = MOOD_CONFIGS[mood];
    let step = 0;

    const triggerStep = () => {
      if (!this.ctx || !this.musicGain || this.muted || this.ctx.state !== 'running') return;

      // Trigger breathing pad chord every 4 beats (8 beats for fast epic themes!)
      const chordPeriod = cfg.epicBrass ? 8 : 4;
      if (step % chordPeriod === 0) {
        const chordIdx = Math.floor(step / chordPeriod) % cfg.chords.length;
        const barSec = (cfg.bpmMs * chordPeriod) / 1000;
        this.playPadChord(cfg.chords[chordIdx], cfg.bass[chordIdx], barSec, cfg);
        // Massive Hans-Zimmer / Dark Souls BWAAAM war horn on every bar for Brother (and ominous dread horn every 2 bars for Boss!)
        if (mood === 'hero') {
          this.playDoomHorn(cfg.bass[chordIdx] * 2, Math.min(1.65, barSec * 0.8), 0.2);
        } else if (mood === 'boss' && step % (chordPeriod * 2) === 0) {
          this.playDoomHorn(cfg.bass[chordIdx] * 2, Math.min(1.5, barSec * 0.75), 0.16);
        }
      }

      // Driving low cello/brass ostinato for Boss & Hero!
      if (cfg.ostinato) {
        const ostFreq = cfg.ostinato[step % cfg.ostinato.length];
        this.playOstinatoPulse(ostFreq, mood === 'hero');
      }

      // Melodic voice
      const note = cfg.melody[step % cfg.melody.length];
      if (note > 0) {
        this.playLeadNote(note, cfg);
      }

      // Percussion
      if (cfg.hasDrums) {
        this.playDrumBeat(cfg.hasDrums, step);
      }

      step++;
    };

    // Register interval BEFORE running beat 0 so any SFX calling init() inside triggerStep() cannot recurse!
    this.loopTimer = window.setInterval(triggerStep, cfg.bpmMs);
    triggerStep();
  }

  private getNoiseBuffer(): AudioBuffer | null {
    if (!this.ctx) return null;
    if (this.noiseBuffer) return this.noiseBuffer;
    const len = this.ctx.sampleRate * 2;
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buf;
    return buf;
  }

  private playFilteredNoise(
    startOffset: number,
    dur: number,
    filterType: BiquadFilterType,
    freqStart: number,
    freqEnd: number,
    q: number,
    peakGain: number,
    useReverb = false
  ) {
    if (!this.ctx || !this.sfxGain) return;
    const buf = this.getNoiseBuffer();
    if (!buf) return;
    const t = this.ctx.currentTime + startOffset;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;

    const filter = this.ctx.createBiquadFilter();
    filter.type = filterType;
    filter.Q.value = q;
    filter.frequency.setValueAtTime(freqStart, t);
    if (freqEnd !== freqStart) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), t + dur);
    }

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peakGain, t + Math.min(0.03, dur * 0.25));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    src.connect(filter);
    filter.connect(g);
    g.connect(this.sfxGain);
    if (useReverb && this.reverbNode) g.connect(this.reverbNode);
    src.start(t);
    src.stop(t + dur + 0.04);
  }

  // Soft warm parchment/wood tap
  public playClick() {
    this.init();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(320 + Math.random() * 55, now);
    osc.frequency.exponentialRampToValueAtTime(130, now + 0.055);
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.065);
  }

  // 1. PROLOGUE: Wax seal crack + parchment unfurl + mysterious warm chord
  public playWaxSealBreak() {
    this.init();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    // Crisp wax snap
    this.playFilteredNoise(0, 0.08, 'highpass', 1800, 900, 1.5, 0.32);
    // Parchment unroll whoosh
    this.playFilteredNoise(0.06, 0.42, 'bandpass', 750, 2100, 1.8, 0.16, true);
    // Deep golden mystery chord
    [220.0, 293.66, 329.63, 440.0].forEach((f, i) => {
      if (!this.ctx || !this.sfxGain) return;
      const t = this.ctx.currentTime + 0.12 + i * 0.07;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.16, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, t + 1.1);
      osc.connect(g);
      g.connect(this.sfxGain);
      if (this.reverbNode) g.connect(this.reverbNode);
      osc.start(t);
      osc.stop(t + 1.15);
    });
  }

  // 2. CLASS SELECT: Heroic mantle equip shimmer
  public playClassChoose() {
    this.init();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    this.playFilteredNoise(0, 0.3, 'bandpass', 600, 2600, 2.2, 0.14, true);
    [293.66, 369.99, 440.0, 587.33, 739.99].forEach((f, i) => {
      if (!this.ctx || !this.sfxGain) return;
      const t = this.ctx.currentTime + i * 0.055;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = i < 2 ? 'sawtooth' : 'triangle';
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 1800;
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.14, t + 0.025);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.85);
      osc.connect(lp);
      lp.connect(g);
      g.connect(this.sfxGain);
      if (this.reverbNode) g.connect(this.reverbNode);
      osc.start(t);
      osc.stop(t + 0.9);
    });
  }

  // 3. MAP: Enter location compass latch + breeze
  public playMapEnter() {
    this.init();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    this.playFilteredNoise(0, 0.25, 'bandpass', 500, 1400, 1.5, 0.12, true);
    const now = this.ctx.currentTime;
    [392.0, 587.33].forEach((f, i) => {
      if (!this.ctx || !this.sfxGain) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + i * 0.06);
      g.gain.setValueAtTime(0.14, now + i * 0.06);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.28);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now + i * 0.06);
      osc.stop(now + i * 0.06 + 0.3);
    });
  }

  // 4. CARTOGRAPHER: Paper/photo flip swoosh + wooden map pin + atlas fanfare
  public playCardFlip() {
    this.init();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    this.playFilteredNoise(0, 0.19, 'bandpass', 900, 2900, 2.2, 0.2);
  }

  public playPinPlace() {
    this.init();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(480, now);
    osc.frequency.exponentialRampToValueAtTime(165, now + 0.07);
    g.gain.setValueAtTime(0.22, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  public playCartographerWin() {
    this.init();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    // Spyglass brass click + wind across map + adventurous G-major brass/lute cadence
    this.playFilteredNoise(0, 0.38, 'bandpass', 600, 2200, 1.4, 0.14, true);
    const notes = [392.0, 493.88, 587.33, 739.99, 783.99];
    notes.forEach((f, i) => {
      if (!this.ctx || !this.sfxGain) return;
      const t = this.ctx.currentTime + 0.08 + i * 0.095;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = i === notes.length - 1 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.2, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + (i === notes.length - 1 ? 1.1 : 0.45));
      osc.connect(g);
      g.connect(this.sfxGain);
      if (this.reverbNode) g.connect(this.reverbNode);
      osc.start(t);
      osc.stop(t + 1.15);
    });
  }

  // 5. TIMEKEEPER: Mechanical pocket-watch tick + winding gears & bronze tower bell win!
  public playClockTick() {
    this.init();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    // Metallic escapement tick-tock
    [0, 0.045].forEach((off, idx) => {
      if (!this.ctx || !this.sfxGain) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'square';
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = idx === 0 ? 2400 : 1750;
      bp.Q.value = 4;
      osc.frequency.setValueAtTime(idx === 0 ? 1200 : 900, now + off);
      g.gain.setValueAtTime(0.14, now + off);
      g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.028);
      osc.connect(bp);
      bp.connect(g);
      g.connect(this.sfxGain);
      osc.start(now + off);
      osc.stop(now + off + 0.032);
    });
  }

  public playTimekeeperWin() {
    this.init();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    // Fast clockwork winding clicks
    for (let i = 0; i < 6; i++) {
      const t = this.ctx.currentTime + i * 0.065;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1100 + i * 160, t);
      g.gain.setValueAtTime(0.14, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.035);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.04);
    }
    // Resonant bronze clocktower chime (inharmonic bell partials)
    const bellStart = this.ctx.currentTime + 0.42;
    [329.63, 659.25, 987.77, 1318.5].forEach((f, idx) => {
      if (!this.ctx || !this.sfxGain) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, bellStart);
      g.gain.setValueAtTime(0.001, bellStart);
      g.gain.linearRampToValueAtTime(0.2 / (idx + 1), bellStart + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, bellStart + 1.55 / (idx * 0.4 + 1));
      osc.connect(g);
      g.connect(this.sfxGain);
      if (this.reverbNode) g.connect(this.reverbNode);
      osc.start(bellStart);
      osc.stop(bellStart + 1.65);
    });
    // Hourglass sand shimmer
    this.playFilteredNoise(0.45, 0.75, 'highpass', 3800, 5200, 1.0, 0.08, true);
  }

  // 6. TAVERN: Wooden mug clink + lively medieval lute strum!
  public playTavernCorrect() {
    this.init();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    // Cheerful mug clink
    const now = this.ctx.currentTime;
    [1680, 2340].forEach((f) => {
      if (!this.ctx || !this.sfxGain) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);
      g.gain.setValueAtTime(0.11, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.16);
    });
    // Brisk 3-note lute pluck
    [329.63, 440.0, 523.25].forEach((f, i) => {
      if (!this.ctx || !this.sfxGain) return;
      const t = now + 0.07 + i * 0.055;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.18, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.3);
    });
  }

  public playTavernWin() {
    this.init();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    // Festive medieval tavern lute jig cadence + gold coin clink
    const jig = [440, 493.88, 523.25, 587.33, 659.25, 523.25, 659.25, 880.0];
    jig.forEach((f, i) => {
      if (!this.ctx || !this.sfxGain) return;
      const t = now + i * 0.075;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.17, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + (i === jig.length - 1 ? 0.8 : 0.22));
      osc.connect(g);
      g.connect(this.sfxGain);
      if (this.reverbNode) g.connect(this.reverbNode);
      osc.start(t);
      osc.stop(t + 0.85);
    });
  }

  // 7. POTION CAULDRON: Juicy splash drop + REAL boiling bubbling simmering cauldron brew!
  public playIngredientDrop() {
    this.init();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    // Wet plop down -> pop up
    const plop = this.ctx.createOscillator();
    const pg = this.ctx.createGain();
    plop.type = 'sine';
    plop.frequency.setValueAtTime(360, now);
    plop.frequency.exponentialRampToValueAtTime(140, now + 0.055);
    plop.frequency.exponentialRampToValueAtTime(620 + Math.random() * 140, now + 0.16);
    pg.gain.setValueAtTime(0.28, now);
    pg.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
    plop.connect(pg);
    pg.connect(this.sfxGain);
    plop.start(now);
    plop.stop(now + 0.21);

    // Quick liquid fizz & 2 secondary bubbles
    this.playFilteredNoise(0.04, 0.24, 'bandpass', 1400, 3200, 2.0, 0.11);
    [0.14, 0.25].forEach((off) => {
      if (!this.ctx || !this.sfxGain) return;
      const b = this.ctx.createOscillator();
      const bg = this.ctx.createGain();
      b.type = 'sine';
      const base = 260 + Math.random() * 180;
      b.frequency.setValueAtTime(base, now + off);
      b.frequency.exponentialRampToValueAtTime(base * 2.1, now + off + 0.09);
      bg.gain.setValueAtTime(0.16, now + off);
      bg.gain.exponentialRampToValueAtTime(0.001, now + off + 0.11);
      b.connect(bg);
      bg.connect(this.sfxGain);
      b.start(now + off);
      b.stop(now + off + 0.12);
    });
  }

  public playCauldronBrew() {
    this.init();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;

    // 1) Continuous simmering steam / boiling cauldron hiss (1.5s)
    this.playFilteredNoise(0, 1.55, 'bandpass', 650, 2600, 1.3, 0.17, true);
    // Low rumbling fire under cauldron
    const fire = this.ctx.createOscillator();
    const fg = this.ctx.createGain();
    fire.type = 'triangle';
    fire.frequency.setValueAtTime(72, now);
    fire.frequency.linearRampToValueAtTime(118, now + 1.3);
    fg.gain.setValueAtTime(0.001, now);
    fg.gain.linearRampToValueAtTime(0.22, now + 0.3);
    fg.gain.exponentialRampToValueAtTime(0.001, now + 1.5);
    fire.connect(fg);
    fg.connect(this.sfxGain);
    fire.start(now);
    fire.stop(now + 1.55);

    // 2) Rapid accelerating cauldron bubbles (14 rich liquid pops!)
    const bubbleOffsets = [0.05, 0.17, 0.28, 0.37, 0.48, 0.56, 0.65, 0.72, 0.80, 0.87, 0.94, 1.02, 1.09, 1.17];
    bubbleOffsets.forEach((off, idx) => {
      if (!this.ctx || !this.sfxGain) return;
      const t = now + off;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      const startF = 180 + idx * 24 + Math.random() * 90;
      osc.frequency.setValueAtTime(startF, t);
      osc.frequency.exponentialRampToValueAtTime(startF * 2.5, t + 0.085);
      g.gain.setValueAtTime(0.22, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
      osc.connect(g);
      g.connect(this.sfxGain);
      if (this.reverbNode) g.connect(this.reverbNode);
      osc.start(t);
      osc.stop(t + 0.11);
    });

    // 3) Magical Lydian potion-ready steam burst & crystal sparkles at t=1.22s!
    this.playFilteredNoise(1.2, 0.6, 'highpass', 2400, 4800, 1.2, 0.18, true);
    [523.25, 659.25, 739.99, 987.77, 1318.5].forEach((f, i) => {
      if (!this.ctx || !this.sfxGain) return;
      const t = now + 1.22 + i * 0.06;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.18, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.95);
      osc.connect(g);
      g.connect(this.sfxGain);
      if (this.reverbNode) g.connect(this.reverbNode);
      osc.start(t);
      osc.stop(t + 1.0);
    });
  }

  public playPotionDrink() {
    this.init();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    // Refreshing rising sparkle sweep
    [392, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      if (!this.ctx || !this.sfxGain) return;
      const t = now + i * 0.045;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.16, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.38);
    });
  }

  // 8. ORACLE: Time-freeze crystal gong on pause + singing crystal bowl choir on win!
  public playOraclePause() {
    this.init();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    // Time-slowdown downward resonant crystal pulse
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(160, now + 0.55);
    g.gain.setValueAtTime(0.24, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.75);
    osc.connect(g);
    g.connect(this.sfxGain);
    if (this.reverbNode) g.connect(this.reverbNode);
    osc.start(now);
    osc.stop(now + 0.8);
  }

  public playOracleWin() {
    this.init();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    // Ethereal crystal singing-bowl chord swelling slowly
    [261.63, 392.0, 523.25, 622.25, 783.99].forEach((f, idx) => {
      if (!this.ctx || !this.sfxGain) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + idx * 0.06);
      g.gain.setValueAtTime(0.001, now + idx * 0.06);
      g.gain.linearRampToValueAtTime(0.14, now + idx * 0.06 + 0.25);
      g.gain.exponentialRampToValueAtTime(0.001, now + 1.8);
      osc.connect(g);
      g.connect(this.sfxGain);
      if (this.reverbNode) g.connect(this.reverbNode);
      osc.start(now + idx * 0.06);
      osc.stop(now + 1.85);
    });
  }

  // 9. BOSS COMBAT: Unique spell/attack sounds per VFX + Boss Roar + Thunder!
  public playHeroCast(vfx: string) {
    this.init();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;

    if (vfx === 'potion_shield') {
      // Crystalline healing barrier
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        if (!this.ctx || !this.sfxGain) return;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now + i * 0.05);
        g.gain.setValueAtTime(0.18, now + i * 0.05);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
        osc.connect(g);
        g.connect(this.sfxGain);
        if (this.reverbNode) g.connect(this.reverbNode);
        osc.start(now + i * 0.05);
        osc.stop(now + 0.7);
      });
    } else if (vfx === 'soundwave') {
      // Punchy neon bass drop + synth pulse
      const bass = this.ctx.createOscillator();
      const bg = this.ctx.createGain();
      bass.type = 'sawtooth';
      bass.frequency.setValueAtTime(160, now);
      bass.frequency.exponentialRampToValueAtTime(42, now + 0.35);
      bg.gain.setValueAtTime(0.32, now);
      bg.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
      bass.connect(bg);
      bg.connect(this.sfxGain);
      bass.start(now);
      bass.stop(now + 0.45);
      this.playFilteredNoise(0.03, 0.25, 'bandpass', 1800, 500, 3.0, 0.16);
    } else if (vfx === 'shadow') {
      // Razor steel blade slash
      this.playFilteredNoise(0, 0.22, 'highpass', 2400, 6200, 2.5, 0.28);
      const ring = this.ctx.createOscillator();
      const rg = this.ctx.createGain();
      ring.type = 'triangle';
      ring.frequency.setValueAtTime(1480, now);
      ring.frequency.exponentialRampToValueAtTime(520, now + 0.18);
      rg.gain.setValueAtTime(0.18, now);
      rg.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      ring.connect(rg);
      rg.connect(this.sfxGain);
      ring.start(now);
      ring.stop(now + 0.24);
    } else if (vfx === 'wind' || vfx === 'banana') {
      // Swirling elemental gale / petal flurry whoosh
      this.playFilteredNoise(0, 0.42, 'bandpass', 400, 2800, 2.8, 0.26, true);
      const sw = this.ctx.createOscillator();
      const sg = this.ctx.createGain();
      sw.type = 'triangle';
      sw.frequency.setValueAtTime(320, now);
      sw.frequency.exponentialRampToValueAtTime(880, now + 0.32);
      sg.gain.setValueAtTime(0.16, now);
      sg.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
      sw.connect(sg);
      sg.connect(this.sfxGain);
      sw.start(now);
      sw.stop(now + 0.4);
    } else {
      // Ultimate arcane blast
      this.playFilteredNoise(0, 0.5, 'bandpass', 300, 4200, 1.5, 0.26, true);
      [220, 440, 659.25, 880].forEach((f, i) => {
        if (!this.ctx || !this.sfxGain) return;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sawtooth';
        const lp = this.ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 1600;
        osc.frequency.setValueAtTime(f, now + i * 0.04);
        osc.frequency.exponentialRampToValueAtTime(f * 1.4, now + 0.38);
        g.gain.setValueAtTime(0.16, now + i * 0.04);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
        osc.connect(lp);
        lp.connect(g);
        g.connect(this.sfxGain);
        if (this.reverbNode) g.connect(this.reverbNode);
        osc.start(now + i * 0.04);
        osc.stop(now + 0.6);
      });
    }
  }

  public playBossRoar() {
    this.init();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    // Growling low sawtooth snarl + breath noise
    this.playFilteredNoise(0, 0.65, 'bandpass', 420, 180, 1.4, 0.24, true);
    [98, 131].forEach((f) => {
      if (!this.ctx || !this.sfxGain) return;
      const osc = this.ctx.createOscillator();
      const lp = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(620, now);
      lp.frequency.exponentialRampToValueAtTime(160, now + 0.7);
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.exponentialRampToValueAtTime(f * 0.55, now + 0.7);
      g.gain.setValueAtTime(0.28, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.75);
      osc.connect(lp);
      lp.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.78);
    });
  }

  public playThunderCrack() {
    this.init();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    // Sharp lightning crack + rolling thunder rumble
    this.playFilteredNoise(0, 0.14, 'highpass', 1800, 600, 0.8, 0.42);
    this.playFilteredNoise(0.06, 1.25, 'lowpass', 380, 75, 0.9, 0.36, true);
    this.playBossHit(true);
  }

  // 10. VAULT: Rising charge hum, Stardust wipe reveal, Heavy stone cryptograph dials & lock unlock!
  public updateChestCharge(pct: number) {
    this.init();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    if (!this.chargeOsc) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(130, now);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.18, now + 0.15);
      osc.connect(g);
      g.connect(this.sfxGain);
      if (this.reverbNode) g.connect(this.reverbNode);
      osc.start(now);
      this.chargeOsc = osc;
      this.chargeGain = g;
    }
    const targetFreq = 130 + (pct / 100) * 420;
    this.chargeOsc.frequency.setTargetAtTime(targetFreq, now, 0.04);
  }

  public stopChestCharge() {
    if (this.chargeGain && this.ctx) {
      this.chargeGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.04);
    }
    const osc = this.chargeOsc;
    this.chargeOsc = null;
    this.chargeGain = null;
    if (osc) {
      window.setTimeout(() => {
        try {
          osc.stop();
          osc.disconnect();
        } catch {}
      }, 120);
    }
  }

  public playDustReveal() {
    this.init();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    // Airy stardust swoosh + cascading high glitter chimes
    this.playFilteredNoise(0, 0.45, 'highpass', 2800, 6500, 1.4, 0.16, true);
    [1046.5, 1318.5, 1567.98, 2093.0].forEach((f, i) => {
      if (!this.ctx || !this.sfxGain) return;
      const t = this.ctx.currentTime + i * 0.06;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.14, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.75);
      osc.connect(g);
      g.connect(this.sfxGain);
      if (this.reverbNode) g.connect(this.reverbNode);
      osc.start(t);
      osc.stop(t + 0.8);
    });
  }

  public playStoneDialClick() {
    this.init();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    // Heavy stone grind + crisp tumbler lock click
    this.playFilteredNoise(0, 0.09, 'bandpass', 420, 980, 2.2, 0.22);
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(75, now + 0.075);
    g.gain.setValueAtTime(0.24, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  public playCryptographUnlock() {
    this.init();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    // 3 heavy stone tumblers clicking into alignment
    [0, 0.12, 0.24].forEach((off, idx) => {
      this.playFilteredNoise(off, 0.07, 'bandpass', 500 + idx * 250, 1100 + idx * 250, 2.5, 0.22);
    });
    // Heavy vault unlatch thud
    const thud = this.ctx.createOscillator();
    const tg = this.ctx.createGain();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(115, now + 0.36);
    thud.frequency.exponentialRampToValueAtTime(38, now + 0.65);
    tg.gain.setValueAtTime(0.36, now + 0.36);
    tg.gain.exponentialRampToValueAtTime(0.001, now + 0.7);
    thud.connect(tg);
    tg.connect(this.sfxGain);
    thud.start(now + 0.36);
    thud.stop(now + 0.72);

    // Radiant golden dragon fanfare chord
    [349.23, 440.0, 523.25, 659.25, 698.46, 1046.5].forEach((f, i) => {
      if (!this.ctx || !this.sfxGain) return;
      const t = now + 0.42 + i * 0.065;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.2, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, t + 1.65);
      osc.connect(g);
      g.connect(this.sfxGain);
      if (this.reverbNode) g.connect(this.reverbNode);
      osc.start(t);
      osc.stop(t + 1.7);
    });
  }

  // Fallback harp glissando flourish
  public playSuccess() {
    this.init();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const notes = [440.0, 554.37, 659.25, 880.0, 1108.73];
    notes.forEach((f, i) => {
      if (!this.ctx || !this.sfxGain) return;
      const now = this.ctx.currentTime + i * 0.065;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.18, now + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
      osc.connect(g);
      g.connect(this.sfxGain);
      if (this.reverbNode) g.connect(this.reverbNode);
      osc.start(now);
      osc.stop(now + 0.58);
    });
  }

  public playError() {
    this.init();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    [185, 146.83].forEach((f, i) => {
      if (!this.ctx || !this.sfxGain) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 520;
      osc.frequency.setValueAtTime(f, now + i * 0.12);
      g.gain.setValueAtTime(0.15, now + i * 0.12);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.12 + 0.25);
      osc.connect(lp);
      lp.connect(g);
      g.connect(this.sfxGain);
      osc.start(now + i * 0.12);
      osc.stop(now + i * 0.12 + 0.28);
    });
  }

  // Magical celesta achievement shimmer
  public playAchievement() {
    this.init();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const notes = [587.33, 739.99, 880.0, 1174.66];
    notes.forEach((f, i) => {
      if (!this.ctx || !this.sfxGain) return;
      const t = this.ctx.currentTime + i * 0.08;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.18, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.65);
      osc.connect(g);
      g.connect(this.sfxGain);
      if (this.reverbNode) g.connect(this.reverbNode);
      osc.start(t);
      osc.stop(t + 0.68);
    });
  }

  public playBubble() {
    this.init();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(220 + Math.random() * 140, now);
    osc.frequency.exponentialRampToValueAtTime(720 + Math.random() * 220, now + 0.15);
    g.gain.setValueAtTime(0.22, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.19);
  }

  public playDiceClatter() {
    this.init();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    [0, 0.1, 0.22, 0.36, 0.54, 0.76].forEach((offset, idx) => {
      if (!this.ctx || !this.sfxGain) return;
      const t = this.ctx.currentTime + offset;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(290 + (idx % 3) * 95, t);
      osc.frequency.exponentialRampToValueAtTime(110, t + 0.05);
      g.gain.setValueAtTime(0.22 / (1 + idx * 0.12), t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.07);
    });
  }

  public playBossHit(isCriticalWin = false) {
    this.init();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = isCriticalWin ? 'sawtooth' : 'sine';
    osc.frequency.setValueAtTime(isCriticalWin ? 200 : 120, now);
    osc.frequency.exponentialRampToValueAtTime(30, now + 0.55);
    g.gain.setValueAtTime(0.48, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.62);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.65);

    if (isCriticalWin) {
      // Apocalyptic dark power-fifth brass slam + sub-thunder (NO cheerful major third!)
      this.playDoomHorn(73.42, 1.55, 0.34);
      [73.42, 110.0, 146.83, 220.0, 293.66].forEach((f, i) => {
        if (!this.ctx || !this.sfxGain) return;
        const o2 = this.ctx.createOscillator();
        const lp = this.ctx.createBiquadFilter();
        const g2 = this.ctx.createGain();
        o2.type = 'sawtooth';
        o2.frequency.setValueAtTime(f, now + 0.03 + i * 0.03);
        o2.detune.value = (i - 2) * 8;
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(1100, now + 0.03);
        lp.frequency.exponentialRampToValueAtTime(220, now + 1.65);
        g2.gain.setValueAtTime(0.001, now + 0.03 + i * 0.03);
        g2.gain.linearRampToValueAtTime(0.18, now + 0.1 + i * 0.03);
        g2.gain.exponentialRampToValueAtTime(0.001, now + 1.75);
        o2.connect(lp);
        lp.connect(g2);
        g2.connect(this.sfxGain);
        if (this.reverbNode) g2.connect(this.reverbNode);
        o2.start(now + 0.03 + i * 0.03);
        o2.stop(now + 1.8);
      });
    }
  }

  /** Massive dark apocalyptic brass BWAAAM horn blast (Dark Souls / Hans Zimmer style) */
  public playDoomHorn(baseFreq = 73.42, durSec = 1.9, peakGain = 0.34) {
    if (!this.ctx) this.init();
    if (!this.ctx || !this.musicGain || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = 3.6;
    filter.frequency.setValueAtTime(130, now);
    filter.frequency.exponentialRampToValueAtTime(760, now + 0.18);
    filter.frequency.exponentialRampToValueAtTime(175, now + durSec);

    const master = this.ctx.createGain();
    master.gain.setValueAtTime(0.001, now);
    master.gain.linearRampToValueAtTime(peakGain, now + 0.09);
    master.gain.setValueAtTime(peakGain * 0.85, now + durSec * 0.52);
    master.gain.exponentialRampToValueAtTime(0.001, now + durSec);

    filter.connect(master);
    master.connect(this.sfxGain);
    if (this.reverbNode) master.connect(this.reverbNode);

    // Stacked detuned sub-octave + unison + fifth dark brass horn cluster
    const voices = [
      { f: baseFreq * 0.5, detune: 0 },
      { f: baseFreq, detune: -10 },
      { f: baseFreq, detune: 11 },
      { f: baseFreq * 1.498, detune: -5 },
    ];
    voices.forEach((v) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(v.f, now);
      osc.detune.value = v.detune;
      osc.connect(filter);
      osc.start(now);
      osc.stop(now + durSec + 0.08);
    });
  }

  /** Terrifying rising dark-energy power charge + sub-bass tremor for Brother transformation */
  public playDarkSummonCharge() {
    this.init();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    const dur = 4.6;

    // Rising ominous sub-sawtooth power surge
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();

    osc1.type = 'sawtooth';
    osc2.type = 'sawtooth';
    osc1.frequency.setValueAtTime(42, now);
    osc1.frequency.exponentialRampToValueAtTime(146.83, now + dur);
    osc2.frequency.setValueAtTime(42.5, now);
    osc2.frequency.exponentialRampToValueAtTime(155.56, now + dur); // sinister minor 2nd tension!

    filter.type = 'lowpass';
    filter.Q.value = 4.5;
    filter.frequency.setValueAtTime(120, now);
    filter.frequency.exponentialRampToValueAtTime(1400, now + dur);

    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.26, now + dur * 0.85);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur + 0.2);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(g);
    g.connect(this.sfxGain);
    if (this.reverbNode) g.connect(this.reverbNode);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + dur + 0.25);
    osc2.stop(now + dur + 0.25);

    // Storm thunder crackle sweep
    this.playFilteredNoise(0.2, dur * 0.9, 'bandpass', 240, 1600, 1.8, 0.16, true);
    this.playDoomHorn(55.0, 2.2, 0.3);
  }

  public playMonsterRoar() {
    this.init();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;

    // 1. Two heavy approaching earthquake footsteps (0.0s & 0.55s)
    [0, 0.55].forEach((offset, idx) => {
      if (!this.ctx || !this.sfxGain) return;
      const t = now + offset;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(idx === 0 ? 78 : 68, t);
      osc.frequency.exponentialRampToValueAtTime(24, t + 0.42);
      g.gain.setValueAtTime(0.55, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.48);
    });

    // 2. Terrifying demonic Bull-Hellhound Roar (starts at +0.95s, lasts ~2.4s)
    const rStart = now + 0.95;
    const rDur = 2.45;

    // Distorted vocal cord growl oscillators (sub + mid guttural snarl)
    const freqs = [56, 84, 118];
    freqs.forEach((baseF, idx) => {
      if (!this.ctx || !this.sfxGain) return;
      const osc = this.ctx.createOscillator();
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      const formant = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(baseF * 0.85, rStart);
      osc.frequency.linearRampToValueAtTime(baseF * 1.42, rStart + 0.42);
      osc.frequency.exponentialRampToValueAtTime(baseF * 0.58, rStart + rDur);

      // Harsh vocal-cord flutter LFO (26-38 Hz growl rasp)
      lfo.type = 'sine';
      lfo.frequency.value = 26 + idx * 7;
      lfoGain.gain.value = baseF * 0.22;
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);

      // Throat formant resonant bandpass/lowpass sweep
      formant.type = idx === 0 ? 'lowpass' : 'bandpass';
      formant.frequency.setValueAtTime(idx === 0 ? 280 : 520, rStart);
      formant.frequency.linearRampToValueAtTime(idx === 0 ? 480 : 1050, rStart + 0.55);
      formant.frequency.exponentialRampToValueAtTime(idx === 0 ? 150 : 260, rStart + rDur);
      formant.Q.value = idx === 0 ? 1.5 : 3.2;

      gain.gain.setValueAtTime(0.001, rStart);
      gain.gain.linearRampToValueAtTime(idx === 0 ? 0.42 : 0.24, rStart + 0.22);
      gain.gain.setValueAtTime(idx === 0 ? 0.38 : 0.22, rStart + 1.15);
      gain.gain.exponentialRampToValueAtTime(0.001, rStart + rDur);

      osc.connect(formant);
      formant.connect(gain);
      gain.connect(this.sfxGain);
      if (this.reverbNode) gain.connect(this.reverbNode);

      osc.start(rStart);
      lfo.start(rStart);
      osc.stop(rStart + rDur + 0.08);
      lfo.stop(rStart + rDur + 0.08);
    });

    // 3. Fiery monstrous breath/snarl noise burst
    const bufLen = Math.floor(this.ctx.sampleRate * rDur);
    const noiseBuf = this.ctx.createBuffer(1, bufLen, this.ctx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noiseSrc = this.ctx.createBufferSource();
    noiseSrc.buffer = noiseBuf;

    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(420, rStart);
    bp.frequency.linearRampToValueAtTime(1150, rStart + 0.45);
    bp.frequency.exponentialRampToValueAtTime(220, rStart + rDur);
    bp.Q.value = 1.6;

    const nGain = this.ctx.createGain();
    nGain.gain.setValueAtTime(0.001, rStart);
    nGain.gain.linearRampToValueAtTime(0.32, rStart + 0.25);
    nGain.gain.exponentialRampToValueAtTime(0.001, rStart + rDur);

    noiseSrc.connect(bp);
    bp.connect(nGain);
    nGain.connect(this.sfxGain);
    if (this.reverbNode) nGain.connect(this.reverbNode);
    noiseSrc.start(rStart);
    noiseSrc.stop(rStart + rDur + 0.05);
  }

  public playChestBurst() {
    this.init();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const chord = [261.63, 329.63, 392.0, 523.25, 659.25, 783.99, 1046.5];
    chord.forEach((f, i) => {
      if (!this.ctx || !this.sfxGain) return;
      const t = this.ctx.currentTime + i * 0.055;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.22, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, t + 1.8);
      osc.connect(g);
      g.connect(this.sfxGain);
      if (this.reverbNode) g.connect(this.reverbNode);
      osc.start(t);
      osc.stop(t + 1.85);
    });
  }

  public playEgorVoice(): Promise<void> {
    return new Promise((resolve) => {
      try {
        if (this.voiceAudio) {
          this.voiceAudio.pause();
        }
        const audio = new Audio('./audio/egor-hero.mp3');
        audio.muted = this.muted;
        audio.volume = 1.0;
        this.voiceAudio = audio;

        this.setDucking(true);

        const restore = () => {
          this.setDucking(false);
          resolve();
        };

        audio.onended = restore;
        audio.onerror = restore;
        audio.play().catch(restore);
      } catch {
        resolve();
      }
    });
  }
}

export const soundEngine = new SoundEngine();
