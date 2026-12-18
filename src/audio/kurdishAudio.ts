// Procedural Kurdish Music, Sound Effects & Funny Voice Repeater Engine

class KurdishAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private freqData: Uint8Array<ArrayBuffer> | null = null;

  private muted = false;
  private danceTimer: number | null = null;
  private speechSimEnd = 0;

  // Recording state
  private mediaRecorder: MediaRecorder | null = null;
  private mediaStream: MediaStream | null = null;
  private recordedChunks: Blob[] = [];
  private micAnalyser: AnalyserNode | null = null;
  private micData: Uint8Array<ArrayBuffer> | null = null;
  private activeSource: AudioBufferSourceNode | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.75;

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 128;
      this.freqData = new Uint8Array(new ArrayBuffer(this.analyser.frequencyBinCount));

      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.75, this.ctx.currentTime, 0.03);
    }
    if (muted) {
      this.stopDanceMusic();
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  /** Returns normalized 0..1 amplitude for real-time jaw lip-sync */
  public getPlaybackLevel(): number {
    const now = performance.now();
    if (this.analyser && this.freqData && this.activeSource) {
      this.analyser.getByteFrequencyData(this.freqData);
      let sum = 0;
      const len = Math.min(24, this.freqData.length);
      for (let i = 0; i < len; i++) {
        sum += this.freqData[i];
      }
      const norm = Math.min(1, sum / (len * 115));
      if (norm > 0.03) return norm;
    }
    if (now < this.speechSimEnd) {
      const t = now * 0.018;
      const syllable = Math.abs(Math.sin(t)) * (0.55 + 0.45 * Math.sin(t * 2.3 + 0.7));
      return Math.min(1, syllable);
    }
    return 0;
  }

  /** Returns normalized 0..1 mic input level while listening */
  public getMicLevel(): number {
    if (!this.micAnalyser || !this.micData) return 0;
    this.micAnalyser.getByteFrequencyData(this.micData);
    let sum = 0;
    const len = Math.min(20, this.micData.length);
    for (let i = 0; i < len; i++) sum += this.micData[i];
    return Math.min(1, sum / (len * 95));
  }

  /** Start microphone capture for funny voice repeat */
  public async startListening(): Promise<boolean> {
    const ctx = this.ensureContext();
    if (!navigator.mediaDevices?.getUserMedia) return false;
    try {
      this.mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (ctx) {
        const micSource = ctx.createMediaStreamSource(this.mediaStream);
        this.micAnalyser = ctx.createAnalyser();
        this.micAnalyser.fftSize = 64;
        this.micData = new Uint8Array(new ArrayBuffer(this.micAnalyser.frequencyBinCount));
        micSource.connect(this.micAnalyser);
      }

      this.recordedChunks = [];
      const recorder = new MediaRecorder(this.mediaStream);
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) this.recordedChunks.push(e.data);
      };
      recorder.start();
      this.mediaRecorder = recorder;
      return true;
    } catch {
      return false;
    }
  }

  /** Stop recording and play back with hilarious Talking Tom pitch-shift */
  public async stopAndRepeatFunnyVoice(): Promise<{ durationSec: number; hadAudio: boolean }> {
    const recorder = this.mediaRecorder;
    this.mediaRecorder = null;

    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach((t) => t.stop());
      this.mediaStream = null;
    }
    this.micAnalyser = null;

    if (!recorder) {
      return { durationSec: 0, hadAudio: false };
    }

    await new Promise<void>((resolve) => {
      recorder.onstop = () => resolve();
      if (recorder.state !== 'inactive') {
        recorder.stop();
      } else {
        resolve();
      }
    });

    const blob = new Blob(this.recordedChunks, { type: recorder.mimeType || 'audio/webm' });
    this.recordedChunks = [];
    if (blob.size < 300) {
      return { durationSec: 0, hadAudio: false };
    }

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) {
      return { durationSec: 0, hadAudio: false };
    }

    try {
      const arrayBuf = await blob.arrayBuffer();
      const decoded = await ctx.decodeAudioData(arrayBuf);

      if (this.activeSource) {
        try {
          this.activeSource.stop();
        } catch {
          // ignore already stopped
        }
      }

      const source = ctx.createBufferSource();
      source.buffer = decoded;
      // Funny high-pitched Talking Tom voice speed-up
      const rate = 1.46;
      source.playbackRate.value = rate;

      // Brighten mid-high formants for classic cartoon cat character
      const filter = ctx.createBiquadFilter();
      filter.type = 'peaking';
      filter.frequency.value = 1800;
      filter.Q.value = 1.2;
      filter.gain.value = 5.5;

      const boost = ctx.createGain();
      boost.gain.value = 1.35;

      source.connect(filter);
      filter.connect(boost);
      boost.connect(this.masterGain);

      this.activeSource = source;
      source.onended = () => {
        if (this.activeSource === source) {
          this.activeSource = null;
        }
      };
      source.start();

      const durationSec = Math.max(1.2, decoded.duration / rate);
      return { durationSec, hadAudio: true };
    } catch {
      return { durationSec: 0, hadAudio: false };
    }
  }

  /** Speak Sorani Kurdish text with lip-sync cadence + gentle funny voice synth */
  public speakKurdishPhrase(text: string): number {
    const durationMs = Math.min(4800, Math.max(1600, text.length * 75));
    this.speechSimEnd = performance.now() + durationMs;

    if (!this.muted) {
      this.playFunnyTalkSyllables(Math.min(10, Math.max(4, Math.floor(text.length / 6))));
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel();
          const utter = new SpeechSynthesisUtterance(text);
          utter.lang = 'ckb-IQ';
          utter.pitch = 1.55;
          utter.rate = 1.05;
          utter.volume = 0.8;
          window.speechSynthesis.speak(utter);
        } catch {
          // Fallback to procedural syllables already triggered above
        }
      }
    }
    return durationMs / 1000;
  }

  private playFunnyTalkSyllables(count: number) {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;
    const now = ctx.currentTime;
    const notes = [440, 523.25, 587.33, 493.88, 659.25];

    for (let i = 0; i < count; i++) {
      const start = now + i * 0.14;
      const dur = 0.1;
      const osc = ctx.createOscillator();
      const formant = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      const base = notes[i % notes.length] * (0.95 + Math.random() * 0.18);
      osc.frequency.setValueAtTime(base, start);
      osc.frequency.exponentialRampToValueAtTime(base * (i % 2 === 0 ? 1.18 : 0.86), start + dur);

      formant.type = 'bandpass';
      formant.frequency.value = 1100 + (i % 3) * 320;
      formant.Q.value = 2.5;

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.16, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + dur);

      osc.connect(formant);
      formant.connect(gain);
      gain.connect(this.masterGain);
      osc.start(start);
      osc.stop(start + dur + 0.01);
    }
  }

  public playMeow(pitchMul = 1.0) {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;
    this.speechSimEnd = performance.now() + 650;
    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(420 * pitchMul, t);
    osc.frequency.exponentialRampToValueAtTime(740 * pitchMul, t + 0.16);
    osc.frequency.exponentialRampToValueAtTime(480 * pitchMul, t + 0.55);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(950, t);
    filter.frequency.linearRampToValueAtTime(1600, t + 0.18);
    filter.frequency.linearRampToValueAtTime(850, t + 0.55);
    filter.Q.value = 2.8;

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.24, t + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.58);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.6);
  }

  public playPurr() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.value = 115;

    lfo.frequency.value = 26;
    lfoGain.gain.value = 0.08;

    gain.gain.setValueAtTime(0.01, t);
    gain.gain.linearRampToValueAtTime(0.14, t + 0.25);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 1.35);

    lfo.connect(lfoGain);
    lfoGain.connect(gain.gain);
    osc.connect(gain);
    gain.connect(this.masterGain);

    lfo.start(t);
    osc.start(t);
    lfo.stop(t + 1.4);
    osc.stop(t + 1.4);
  }

  public playLaugh() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;
    this.speechSimEnd = performance.now() + 1400;
    const t = ctx.currentTime;
    const laughs = [540, 620, 580, 660, 520, 600];
    laughs.forEach((freq, idx) => {
      const start = t + idx * 0.16;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.28, start + 0.06);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.85, start + 0.13);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.24, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.13);

      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(start);
      osc.stop(start + 0.14);
    });
  }

  public playBellyGiggle() {
    this.playLaugh();
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;
    const t = ctx.currentTime;
    const boing = ctx.createOscillator();
    const gain = ctx.createGain();
    boing.type = 'sine';
    boing.frequency.setValueAtTime(190, t);
    boing.frequency.exponentialRampToValueAtTime(420, t + 0.15);
    boing.frequency.exponentialRampToValueAtTime(220, t + 0.35);
    gain.gain.setValueAtTime(0.18, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
    boing.connect(gain);
    gain.connect(this.masterGain);
    boing.start(t);
    boing.stop(t + 0.37);
  }

  public playFootYelp() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;
    this.speechSimEnd = performance.now() + 500;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(320, t);
    osc.frequency.exponentialRampToValueAtTime(980, t + 0.12);
    osc.frequency.exponentialRampToValueAtTime(460, t + 0.32);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 2100;

    gain.gain.setValueAtTime(0.01, t);
    gain.gain.linearRampToValueAtTime(0.25, t + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.34);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.35);
  }

  public playEatCrunch() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;
    const t = ctx.currentTime;
    for (let i = 0; i < 4; i++) {
      const start = t + i * 0.25;
      const bufSize = Math.floor(ctx.sampleRate * 0.09);
      const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let j = 0; j < bufSize; j++) {
        data[j] = (Math.random() * 2 - 1) * Math.exp(-j / (bufSize * 0.35));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buf;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 900 + i * 180;
      filter.Q.value = 1.4;

      const gain = ctx.createGain();
      gain.gain.value = 0.32;

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      noise.start(start);
    }
  }

  public playTeaSip() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;
    const t = ctx.currentTime;
    // Warm rising sip + happy sigh chime
    const sip = ctx.createOscillator();
    const sipGain = ctx.createGain();
    sip.type = 'sine';
    sip.frequency.setValueAtTime(340, t + 0.2);
    sip.frequency.exponentialRampToValueAtTime(760, t + 0.75);
    sipGain.gain.setValueAtTime(0.001, t + 0.2);
    sipGain.gain.linearRampToValueAtTime(0.14, t + 0.45);
    sipGain.gain.exponentialRampToValueAtTime(0.001, t + 0.8);
    sip.connect(sipGain);
    sipGain.connect(this.masterGain);
    sip.start(t + 0.2);
    sip.stop(t + 0.82);

    // Content chime
    const chime = ctx.createOscillator();
    const chimeGain = ctx.createGain();
    chime.type = 'triangle';
    chime.frequency.setValueAtTime(587.33, t + 1.0);
    chime.frequency.setValueAtTime(880, t + 1.18);
    chimeGain.gain.setValueAtTime(0.001, t + 1.0);
    chimeGain.gain.linearRampToValueAtTime(0.18, t + 1.04);
    chimeGain.gain.exponentialRampToValueAtTime(0.001, t + 1.55);
    chime.connect(chimeGain);
    chimeGain.connect(this.masterGain);
    chime.start(t + 1.0);
    chime.stop(t + 1.58);
  }

  public playShowerBubbles() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;
    const t = ctx.currentTime;
    for (let i = 0; i < 8; i++) {
      const start = t + i * 0.19;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const base = 520 + Math.random() * 680;
      osc.frequency.setValueAtTime(base, start);
      osc.frequency.exponentialRampToValueAtTime(base * 1.9, start + 0.08);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.14, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.1);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(start);
      osc.stop(start + 0.11);
    }
  }

  public playYawnSleep() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(480, t);
    osc.frequency.linearRampToValueAtTime(560, t + 0.3);
    osc.frequency.exponentialRampToValueAtTime(210, t + 1.25);

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.16, t + 0.25);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 1.3);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 1.32);
  }

  public playDafBeat() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;
    const t = ctx.currentTime;

    // Deep frame drum resonance
    const drum = ctx.createOscillator();
    const dGain = ctx.createGain();
    drum.type = 'sine';
    drum.frequency.setValueAtTime(145, t);
    drum.frequency.exponentialRampToValueAtTime(62, t + 0.22);
    dGain.gain.setValueAtTime(0.45, t);
    dGain.gain.exponentialRampToValueAtTime(0.001, t + 0.26);
    drum.connect(dGain);
    dGain.connect(this.masterGain);
    drum.start(t);
    drum.stop(t + 0.27);

    // Metallic jingle rings of Kurdish Daf
    const ring = ctx.createOscillator();
    const rGain = ctx.createGain();
    ring.type = 'triangle';
    ring.frequency.setValueAtTime(2800, t);
    ring.frequency.exponentialRampToValueAtTime(3400, t + 0.08);
    rGain.gain.setValueAtTime(0.09, t);
    rGain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
    ring.connect(rGain);
    rGain.connect(this.masterGain);
    ring.start(t);
    ring.stop(t + 0.15);
  }

  /** Procedural Kurdish Halparke folk music loop (Dohol + Zurna Hijaz melody) */
  public startDanceMusic() {
    this.stopDanceMusic();
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;

    // Kurdish Hijaz / Halparke scale in D (D4, Eb4, F#4, G4, A4, Bb4, C5, D5)
    const melody = [
      587.33, 739.99, 783.99, 880.0,
      880.0, 783.99, 739.99, 622.25,
      587.33, 622.25, 739.99, 783.99,
      739.99, 622.25, 587.33, 587.33,
    ];
    let step = 0;

    const triggerStep = () => {
      if (this.muted || !this.ctx || !this.masterGain) return;
      const t = this.ctx.currentTime;

      // Dohol bass drum on beats 0, 2, 3, 4... (syncopated Kurdish Halparke groove)
      if (step % 2 === 0 || step % 4 === 3) {
        const kick = this.ctx.createOscillator();
        const kGain = this.ctx.createGain();
        kick.type = 'sine';
        kick.frequency.setValueAtTime(step % 4 === 0 ? 128 : 165, t);
        kick.frequency.exponentialRampToValueAtTime(48, t + 0.14);
        kGain.gain.setValueAtTime(step % 4 === 0 ? 0.38 : 0.22, t);
        kGain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
        kick.connect(kGain);
        kGain.connect(this.masterGain);
        kick.start(t);
        kick.stop(t + 0.17);
      }

      // Zurna reed melody
      const note = melody[step % melody.length];
      const zurna = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const zGain = this.ctx.createGain();

      zurna.type = 'sawtooth';
      zurna.frequency.setValueAtTime(note * 0.96, t);
      zurna.frequency.exponentialRampToValueAtTime(note, t + 0.03);

      filter.type = 'bandpass';
      filter.frequency.value = 1650;
      filter.Q.value = 2.0;

      zGain.gain.setValueAtTime(0.001, t);
      zGain.gain.linearRampToValueAtTime(0.11, t + 0.02);
      zGain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);

      zurna.connect(filter);
      filter.connect(zGain);
      zGain.connect(this.masterGain);
      zurna.start(t);
      zurna.stop(t + 0.19);

      step++;
    };

    triggerStep();
    this.danceTimer = window.setInterval(triggerStep, 195);
  }

  public stopDanceMusic() {
    if (this.danceTimer !== null) {
      clearInterval(this.danceTimer);
      this.danceTimer = null;
    }
  }
}

export const kurdishAudio = new KurdishAudioEngine();
