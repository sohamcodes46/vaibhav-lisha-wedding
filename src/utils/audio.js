export async function playTempleBell(ctx) {
  await ctx.resume();
  const now = ctx.currentTime;
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.23, now);

  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -14;
  master.connect(comp);
  comp.connect(ctx.destination);

  const partials = [
    [1, 1, 3.8],
    [2.01, 0.55, 2.9],
    [2.76, 0.28, 2.2],
    [4.07, 0.18, 1.5],
    [5.43, 0.09, 1.1],
    [7.9, 0.035, 0.65],
  ];

  partials.forEach(([ratio, amp, dur]) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520 * ratio, now);
    osc.frequency.exponentialRampToValueAtTime(518 * ratio, now + dur);

    gain.gain.setValueAtTime(1e-4, now);
    gain.gain.exponentialRampToValueAtTime(amp, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(1e-4, now + dur);

    osc.connect(gain);
    gain.connect(master);
    osc.start(now);
    osc.stop(now + dur + 0.08);
    osc.onended = () => {
      osc.disconnect();
      gain.disconnect();
    };
  });

  // Metallic strike transient
  const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.035), ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.006));
  }
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.value = 1800;
  const strikeGain = ctx.createGain();
  strikeGain.gain.value = 0.065;

  src.connect(hp);
  hp.connect(strikeGain);
  strikeGain.connect(master);
  src.start(now);
  src.onended = () => {
    src.disconnect();
    hp.disconnect();
    strikeGain.disconnect();
  };

  setTimeout(() => {
    master.disconnect();
    comp.disconnect();
  }, 4300);
}

/**
 * Gentle, soothing Web Audio API Indian Raga Bhupali bansuri-inspired ambient loop
 * used as fallback when no external music URL is supplied in wedding.json.
 */
export class AmbientFlutePlayer {
  constructor() {
    this.ctx = null;
    this.timer = null;
    this.playing = false;
    this.master = null;
    this.droneOscs = [];
    this.step = 0;
  }

  async start() {
    if (this.playing) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!this.ctx) this.ctx = new AudioCtx();
    await this.ctx.resume();

    this.playing = true;
    const now = this.ctx.currentTime;
    this.master = this.ctx.createGain();
    this.master.gain.setValueAtTime(1e-4, now);
    this.master.gain.exponentialRampToValueAtTime(0.14, now + 1.5);
    this.master.connect(this.ctx.destination);

    // Soft Tanpura-like drone (Sa - Pa)
    [130.81, 196.0, 261.63].forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = idx === 0 ? 'triangle' : 'sine';
      osc.frequency.value = freq;
      g.gain.value = idx === 0 ? 0.09 : 0.045;
      osc.connect(g);
      g.connect(this.master);
      osc.start(now);
      this.droneOscs.push({ osc, g });
    });

    // Raga Bhupali (C D E G A C) gentle melodic phrase
    const phrase = [
      { f: 523.25, d: 1.4 },
      { f: 587.33, d: 1.0 },
      { f: 659.25, d: 1.8 },
      { f: 783.99, d: 1.4 },
      { f: 880.0, d: 1.8 },
      { f: 783.99, d: 1.2 },
      { f: 659.25, d: 1.5 },
      { f: 587.33, d: 1.2 },
      { f: 523.25, d: 2.4 },
    ];

    const playNext = () => {
      if (!this.playing || !this.ctx) return;
      const note = phrase[this.step % phrase.length];
      this.step += 1;

      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();
      const env = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(note.f * 0.985, t);
      osc.frequency.exponentialRampToValueAtTime(note.f, t + 0.16);

      lfo.frequency.value = 4.6;
      lfoGain.gain.value = 3.2;
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);

      filter.type = 'lowpass';
      filter.frequency.value = 1400;

      env.gain.setValueAtTime(1e-4, t);
      env.gain.exponentialRampToValueAtTime(0.24, t + 0.25);
      env.gain.exponentialRampToValueAtTime(1e-4, t + note.d + 0.2);

      osc.connect(filter);
      filter.connect(env);
      env.connect(this.master);

      osc.start(t);
      lfo.start(t);
      osc.stop(t + note.d + 0.3);
      lfo.stop(t + note.d + 0.3);

      this.timer = setTimeout(playNext, note.d * 1000);
    };

    playNext();
  }

  pause() {
    this.playing = false;
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    this.droneOscs.forEach(({ osc, g }) => {
      try {
        osc.stop();
        osc.disconnect();
        g.disconnect();
      } catch {}
    });
    this.droneOscs = [];
    if (this.master) {
      try {
        this.master.disconnect();
      } catch {}
      this.master = null;
    }
  }
}
