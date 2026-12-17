// Procedural WebAudio horror soundscape with wet-concrete convolution reverb,
// accelerating stiletto heels, ragged breathing, alarm siren, rope-cinch foley,
// mocking chuckles, gloved-hand muffles and pass-out drops.

type AudioCtor = new () => AudioContext;

interface LaughCue {
  /** start offset in seconds from laugh start */
  t: number;
  /** duration of the syllable */
  dur: number;
  /** starting pitch in Hz */
  f0: number;
  /** ending pitch in Hz */
  f1: number;
  /** relative intensity 0..1 */
  amp: number;
  /** vowel mouth shape: 0 = 'eh/he', 1 = open 'ah/ha' */
  open: number;
}

const MOCK_CHUCKLE_SCORE: LaughCue[] = [
  { t: 0.0, dur: 0.18, f0: 290, f1: 225, amp: 0.6, open: 0.35 },
  { t: 0.26, dur: 0.17, f0: 318, f1: 238, amp: 0.68, open: 0.48 },
  { t: 0.54, dur: 0.24, f0: 278, f1: 196, amp: 0.52, open: 0.3 },
];

const EVIL_LAUGH_SCORE: LaughCue[] = [
  // hånlig, langsom latter der bygger op
  { t: 0.0, dur: 0.24, f0: 248, f1: 196, amp: 0.62, open: 0.36 },
  { t: 0.30, dur: 0.22, f0: 264, f1: 206, amp: 0.70, open: 0.48 },
  { t: 0.62, dur: 0.20, f0: 312, f1: 238, amp: 0.82, open: 0.66 },
  { t: 0.92, dur: 0.19, f0: 344, f1: 258, amp: 0.90, open: 0.78 },
  { t: 1.20, dur: 0.18, f0: 396, f1: 290, amp: 1.0, open: 0.92 },
  { t: 1.44, dur: 0.17, f0: 412, f1: 300, amp: 0.96, open: 0.95 },
  { t: 1.68, dur: 0.18, f0: 380, f1: 268, amp: 0.86, open: 0.84 },
  { t: 1.94, dur: 0.22, f0: 344, f1: 232, amp: 0.72, open: 0.66 },
  { t: 2.26, dur: 0.28, f0: 312, f1: 204, amp: 0.58, open: 0.5 },
];


export class GameAudio {
  private ac: AudioContext | null = null;
  private master: GainNode | null = null;
  private dryBus: GainNode | null = null;
  private wetBus: GainNode | null = null;
  private cutsceneBus: GainNode | null = null;
  private cutsceneWet: GainNode | null = null;
  private cutsceneFilter: BiquadFilterNode | null = null;
  private cutsceneWetFilter: BiquadFilterNode | null = null;
  private cutsceneActiveNodes: Set<AudioScheduledSourceNode> = new Set();
  private white: AudioBuffer | null = null;
  private brown: AudioBuffer | null = null;
  private muted = false;
  private ambStarted = false;

  // continuous ambient references modulated in real time
  private droneGain: GainNode | null = null;
  private sirenOsc: OscillatorNode | null = null;
  private sirenGain: GainNode | null = null;
  private sirenLfo: OscillatorNode | null = null;

  // rhythmic scheduler accumulators
  private heartT = 0.6;
  private breathT = 0.9;
  private breathIn = true;
  private sirenT = 0;

  unlock(): void {
    if (!this.ac) {
      const Ctor: AudioCtor | undefined =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: AudioCtor }).webkitAudioContext;
      if (!Ctor) return;
      this.ac = new Ctor();
      const comp = this.ac.createDynamicsCompressor();
      comp.threshold.value = -12;
      comp.knee.value = 18;
      comp.ratio.value = 4.5;
      comp.attack.value = 0.004;
      comp.release.value = 0.18;

      this.master = this.ac.createGain();
      this.master.gain.value = this.muted ? 0 : 0.88;

      this.dryBus = this.ac.createGain();
      this.dryBus.gain.value = 0.92;
      this.dryBus.connect(comp);

      // Synthetic wet-concrete tunnel impulse response (1.9s echoing decay)
      this.wetBus = this.ac.createGain();
      this.wetBus.gain.value = 0.42;
      const conv = this.ac.createConvolver();
      conv.buffer = this.buildTunnelIR(this.ac, 1.85, 2.7);
      const revFilter = this.ac.createBiquadFilter();
      revFilter.type = "bandpass";
      revFilter.frequency.value = 950;
      revFilter.Q.value = 0.45;
      this.wetBus.connect(conv);
      conv.connect(revFilter);
      revFilter.connect(comp);

      this.cutsceneFilter = this.ac.createBiquadFilter();
      this.cutsceneFilter.type = "lowpass";
      this.cutsceneFilter.frequency.value = 18000;
      this.cutsceneFilter.Q.value = 0.6;

      this.cutsceneBus = this.ac.createGain();
      this.cutsceneBus.gain.value = 1;
      this.cutsceneBus.connect(this.cutsceneFilter);
      this.cutsceneFilter.connect(this.dryBus);

      this.cutsceneWetFilter = this.ac.createBiquadFilter();
      this.cutsceneWetFilter.type = "lowpass";
      this.cutsceneWetFilter.frequency.value = 18000;
      this.cutsceneWetFilter.Q.value = 0.6;

      this.cutsceneWet = this.ac.createGain();
      this.cutsceneWet.gain.value = 1;
      this.cutsceneWet.connect(this.cutsceneWetFilter);
      this.cutsceneWetFilter.connect(this.wetBus);

      comp.connect(this.master);
      this.master.connect(this.ac.destination);

      // Shared white & brown noise buffers
      const sr = this.ac.sampleRate;
      const len = Math.floor(sr * 2.5);
      const wb = this.ac.createBuffer(1, len, sr);
      const wd = wb.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        last = last * 0.28 + w * 0.72;
        wd[i] = last;
      }
      this.white = wb;

      const blen = Math.floor(sr * 4);
      const bb = this.ac.createBuffer(1, blen, sr);
      const bd = bb.getChannelData(0);
      let bLast = 0;
      for (let i = 0; i < blen; i++) {
        const w = Math.random() * 2 - 1;
        bLast = (bLast + 0.025 * w) / 1.025;
        bd[i] = bLast * 3.8;
      }
      this.brown = bb;
    }
    if (this.ac.state === "suspended") void this.ac.resume();
    if (!this.ambStarted) {
      this.ambStarted = true;
      this.startAmbience();
    }
  }

  private buildTunnelIR(ac: AudioContext, duration: number, decay: number): AudioBuffer {
    const len = Math.floor(ac.sampleRate * duration);
    const buf = ac.createBuffer(2, len, ac.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) {
        const env = Math.pow(1 - i / len, decay);
        // subtle early wall slap-back echoes typical of a concrete tunnel
        const slap =
          (i > 1200 && i < 1600 ? 1.5 : 1) *
          (i > 3600 && i < 4100 ? 1.35 : 1) *
          (i > 7800 && i < 8400 ? 1.2 : 1);
        d[i] = (Math.random() * 2 - 1) * env * slap * 0.5;
      }
    }
    return buf;
  }

  setMuted(m: boolean): void {
    this.muted = m;
    if (this.ac && this.master) {
      this.master.gain.setTargetAtTime(m ? 0 : 0.88, this.ac.currentTime, 0.06);
    }
  }

  isMuted(): boolean {
    return this.muted;
  }

  private get t(): number {
    return this.ac ? this.ac.currentTime : 0;
  }

  private route(node: AudioNode, pan = 0, wetAmt = 0.35, cutscene = false): void {
    if (!this.ac || !this.dryBus || !this.wetBus) return;
    const bus = cutscene && this.cutsceneBus ? this.cutsceneBus : this.dryBus;
    let src: AudioNode = node;
    if (Math.abs(pan) > 0.01 && this.ac.createStereoPanner) {
      const p = this.ac.createStereoPanner();
      p.pan.value = Math.max(-1, Math.min(1, pan));
      node.connect(p);
      src = p;
    }
    src.connect(bus);
    if (wetAmt > 0.01) {
      const wg = this.ac.createGain();
      wg.gain.value = wetAmt;
      src.connect(wg);
      wg.connect(cutscene && this.cutsceneWet ? this.cutsceneWet : this.wetBus);
    }
  }

  private trackCutsceneNode(node: AudioScheduledSourceNode): void {
    this.cutsceneActiveNodes.add(node);
    node.addEventListener("ended", () => this.cutsceneActiveNodes.delete(node), { once: true });
  }

  /** Smoothly muffles (0 = clear, 1 = deep underwater/blackout/inside-trunk) cutscene audio. */
  setCutsceneMuffle(amount: number): void {
    if (!this.ac || !this.cutsceneFilter || !this.cutsceneWetFilter) return;
    const a = Math.max(0, Math.min(1, amount));
    // Exponential sweep from 18 kHz down to 260 Hz
    const freq = 18000 * Math.pow(260 / 18000, a);
    const now = this.ac.currentTime;
    this.cutsceneFilter.frequency.setTargetAtTime(freq, now, 0.12);
    this.cutsceneWetFilter.frequency.setTargetAtTime(Math.max(220, freq * 0.85), now, 0.12);
  }

  /** Re-opens the cutscene dry/wet buses for a fresh capture playback. */
  resetCutsceneAudio(): void {
    if (!this.ac || !this.cutsceneBus || !this.cutsceneWet) return;
    for (const n of this.cutsceneActiveNodes) {
      try { n.stop(); } catch { /* already stopped */ }
    }
    this.cutsceneActiveNodes.clear();
    const now = this.ac.currentTime;
    this.cutsceneBus.gain.cancelScheduledValues(now);
    this.cutsceneBus.gain.setValueAtTime(1, now);
    this.cutsceneWet.gain.cancelScheduledValues(now);
    this.cutsceneWet.gain.setValueAtTime(1, now);
    if (this.cutsceneFilter) {
      this.cutsceneFilter.frequency.cancelScheduledValues(now);
      this.cutsceneFilter.frequency.setValueAtTime(18000, now);
    }
    if (this.cutsceneWetFilter) {
      this.cutsceneWetFilter.frequency.cancelScheduledValues(now);
      this.cutsceneWetFilter.frequency.setValueAtTime(18000, now);
    }
  }

  /** Cleanly fades out and halts active cutscene voices when skipping or leaving the scene. */
  stopCutsceneAudio(): void {
    if (!this.ac || !this.cutsceneBus || !this.cutsceneWet) return;
    const now = this.ac.currentTime;
    this.cutsceneBus.gain.cancelScheduledValues(now);
    this.cutsceneBus.gain.setTargetAtTime(0.0001, now, 0.06);
    this.cutsceneWet.gain.cancelScheduledValues(now);
    this.cutsceneWet.gain.setTargetAtTime(0.0001, now, 0.06);
    const toStop = Array.from(this.cutsceneActiveNodes);
    this.cutsceneActiveNodes.clear();
    for (const n of toStop) {
      try { n.stop(now + 0.18); } catch { /* already stopped */ }
    }
    if (this.droneGain) this.droneGain.gain.setTargetAtTime(0.1, now, 0.25);
  }

  private noise(rate = 1): AudioBufferSourceNode | null {
    if (!this.ac || !this.white) return null;
    const s = this.ac.createBufferSource();
    s.buffer = this.white;
    s.loop = true;
    s.playbackRate.value = rate;
    return s;
  }

  private startAmbience(): void {
    const ac = this.ac;
    if (!ac || !this.dryBus || !this.brown) return;

    // Deep concrete bunker sub-rumble
    const rSrc = ac.createBufferSource();
    rSrc.buffer = this.brown;
    rSrc.loop = true;
    const lp = ac.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 175;
    const dg = ac.createGain();
    dg.gain.value = 0.24;
    rSrc.connect(lp);
    lp.connect(dg);
    dg.connect(this.dryBus);
    rSrc.start();
    this.droneGain = dg;

    // Cold fluorescent hum (50Hz + harmonic)
    const hum = ac.createOscillator();
    hum.type = "sawtooth";
    hum.frequency.value = 50;
    const hlp = ac.createBiquadFilter();
    hlp.type = "lowpass";
    hlp.frequency.value = 140;
    const hg = ac.createGain();
    hg.gain.value = 0.025;
    hum.connect(hlp);
    hlp.connect(hg);
    hg.connect(this.dryBus);
    hum.start();

    // Distant rotating lockdown siren (starts silent, rises in Phase 2–4)
    const sOsc = ac.createOscillator();
    sOsc.type = "sawtooth";
    sOsc.frequency.value = 390;
    const sLfo = ac.createOscillator();
    sLfo.type = "sine";
    sLfo.frequency.value = 0.42;
    const sLfoG = ac.createGain();
    sLfoG.gain.value = 115;
    sLfo.connect(sLfoG);
    sLfoG.connect(sOsc.frequency);
    const sBp = ac.createBiquadFilter();
    sBp.type = "bandpass";
    sBp.frequency.value = 520;
    sBp.Q.value = 1.6;
    const sg = ac.createGain();
    sg.gain.value = 0.0;
    sOsc.connect(sBp);
    sBp.connect(sg);
    this.route(sg, -0.15, 0.8);
    sOsc.start();
    sLfo.start();
    this.sirenOsc = sOsc;
    this.sirenGain = sg;
    this.sirenLfo = sLfo;
  }

  /** Called every chase frame with tension (0..1), phase (0..3), and elapsed. */
  updateChase(dt: number, tension: number, phase: number, active: boolean): void {
    const ac = this.ac;
    if (!ac) return;
    const now = ac.currentTime;

    if (this.droneGain) {
      this.droneGain.gain.setTargetAtTime(active ? 0.22 + tension * 0.26 : 0.14, now, 0.2);
    }
    if (this.sirenGain && this.sirenLfo && this.sirenOsc) {
      const targetSiren = active && phase >= 1 ? (phase === 1 ? 0.018 : phase === 2 ? 0.032 : 0.056) : 0;
      this.sirenGain.gain.setTargetAtTime(targetSiren, now, 0.5);
      this.sirenLfo.frequency.setTargetAtTime(0.36 + phase * 0.16, now, 0.4);
      void this.sirenT;
    }

    if (!active) return;

    // Accelerating panicked heartbeat
    this.heartT -= dt;
    if (this.heartT <= 0) {
      const interval = Math.max(0.36, 0.94 - tension * 0.56);
      this.heartT = interval;
      this.playHeartbeat(0.14 + tension * 0.42);
    }

    // Ragged runner panting breaths
    this.breathT -= dt;
    if (this.breathT <= 0) {
      const dur = Math.max(0.28, 0.62 - tension * 0.30);
      this.breathT = dur + 0.04;
      this.playBreath(this.breathIn, dur, 0.05 + tension * 0.13);
      this.breathIn = !this.breathIn;
    }
  }

  setSilence(): void {
    const ac = this.ac;
    if (!ac) return;
    const now = ac.currentTime;
    this.sirenGain?.gain.setTargetAtTime(0, now, 0.2);
    this.droneGain?.gain.setTargetAtTime(0.12, now, 0.3);
  }

  private playHeartbeat(vol: number): void {
    const ac = this.ac!;
    const t0 = this.t;
    for (let i = 0; i < 2; i++) {
      const when = t0 + i * 0.135;
      const o = ac.createOscillator();
      o.type = "sine";
      o.frequency.setValueAtTime(i === 0 ? 68 : 54, when);
      o.frequency.exponentialRampToValueAtTime(30, when + 0.15);
      const g = ac.createGain();
      g.gain.setValueAtTime(0.0001, when);
      g.gain.exponentialRampToValueAtTime(vol * (i === 0 ? 1 : 0.68), when + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, when + 0.18);
      o.connect(g);
      this.route(g, 0, 0.06);
      o.start(when);
      o.stop(when + 0.22);
    }
  }

  private playBreath(inhale: boolean, dur: number, vol: number): void {
    const ac = this.ac!;
    const src = this.noise(inhale ? 1.15 : 0.85);
    if (!src) return;
    const t0 = this.t;
    const bp = ac.createBiquadFilter();
    bp.type = "bandpass";
    bp.Q.value = 1.8;
    bp.frequency.setValueAtTime(inhale ? 620 : 480, t0);
    bp.frequency.linearRampToValueAtTime(inhale ? 1150 : 320, t0 + dur * 0.8);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + dur * 0.3);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(bp);
    bp.connect(g);
    this.route(g, 0, 0.08);
    src.start(t0, Math.random() * 1.5);
    src.stop(t0 + dur + 0.03);
  }

  /** Stiletto heel click on wet concrete with splash + metallic echoing ring. */
  playHeelStep(distance: number, pan = 0, running = false): void {
    const ac = this.ac;
    if (!ac) return;
    const t0 = this.t;
    const prox = Math.max(0.08, Math.min(1, 1.35 / (1 + distance * 0.2)));
    const vol = prox * (running ? 0.82 : 0.56);

    // sharp stiletto click
    const n = this.noise(1.55);
    if (n) {
      const hp = ac.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = 1650;
      const pk = ac.createBiquadFilter();
      pk.type = "peaking";
      pk.frequency.value = running ? 3100 : 2750;
      pk.Q.value = 3.0;
      pk.gain.value = 11;
      const g = ac.createGain();
      g.gain.setValueAtTime(vol * 0.65, t0);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.048);
      n.connect(hp);
      hp.connect(pk);
      pk.connect(g);
      this.route(g, pan, 0.85);
      n.start(t0, Math.random());
      n.stop(t0 + 0.07);
    }

    // wet puddle slap
    const sp = this.noise(1.1);
    if (sp) {
      const bp = ac.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(running ? 2100 : 1400, t0);
      bp.frequency.exponentialRampToValueAtTime(600, t0 + 0.09);
      bp.Q.value = 1.2;
      const sg = ac.createGain();
      sg.gain.setValueAtTime(vol * (running ? 0.34 : 0.16), t0);
      sg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.11);
      sp.connect(bp);
      bp.connect(sg);
      this.route(sg, pan, 0.5);
      sp.start(t0, Math.random());
      sp.stop(t0 + 0.13);
    }

    // low concrete heel thud
    const o = ac.createOscillator();
    o.type = "sine";
    o.frequency.setValueAtTime(running ? 148 : 118, t0);
    o.frequency.exponentialRampToValueAtTime(48, t0 + 0.09);
    const og = ac.createGain();
    og.gain.setValueAtTime(0.0001, t0);
    og.gain.exponentialRampToValueAtTime(vol * 0.72, t0 + 0.005);
    og.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.14);
    o.connect(og);
    this.route(og, pan, 0.45);
    o.start(t0);
    o.stop(t0 + 0.16);
  }

  playPhaseHit(phase: number): void {
    const ac = this.ac;
    if (!ac) return;
    const t0 = this.t;
    const boom = ac.createOscillator();
    boom.type = "sine";
    boom.frequency.setValueAtTime(84 + phase * 10, t0);
    boom.frequency.exponentialRampToValueAtTime(26, t0 + 1.2);
    const bg = ac.createGain();
    bg.gain.setValueAtTime(0.0001, t0);
    bg.gain.exponentialRampToValueAtTime(0.38 + phase * 0.06, t0 + 0.015);
    bg.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.5);
    boom.connect(bg);
    this.route(bg, 0, 0.65);
    boom.start(t0);
    boom.stop(t0 + 1.6);

    // bowed steel dissonance
    for (const [f, p] of [[740 + phase * 80, -0.4], [784 + phase * 82, 0.4]] as Array<[number, number]>) {
      const o = ac.createOscillator();
      o.type = "sawtooth";
      o.frequency.value = f;
      const lp = ac.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(320, t0);
      lp.frequency.linearRampToValueAtTime(2200, t0 + 0.9);
      const g = ac.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.025, t0 + 0.25);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.2);
      o.connect(lp);
      lp.connect(g);
      this.route(g, p, 0.78);
      o.start(t0);
      o.stop(t0 + 2.3);
    }
  }

  playVault(): void {
    const ac = this.ac;
    if (!ac) return;
    const t0 = this.t;
    const n = this.noise(1.1);
    if (!n) return;
    const bp = ac.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(380, t0);
    bp.frequency.exponentialRampToValueAtTime(1400, t0 + 0.16);
    bp.frequency.exponentialRampToValueAtTime(420, t0 + 0.34);
    bp.Q.value = 1.1;
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(0.28, t0 + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.38);
    n.connect(bp);
    bp.connect(g);
    this.route(g, 0, 0.25);
    n.start(t0, Math.random());
    n.stop(t0 + 0.4);
  }

  playSlide(): void {
    const ac = this.ac;
    if (!ac) return;
    const t0 = this.t;
    const n = this.noise(0.95);
    if (!n) return;
    const bp = ac.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(1850, t0);
    bp.frequency.linearRampToValueAtTime(700, t0 + 0.42);
    bp.Q.value = 1.4;
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(0.26, t0 + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.48);
    n.connect(bp);
    bp.connect(g);
    this.route(g, 0, 0.35);
    n.start(t0, Math.random());
    n.stop(t0 + 0.5);
  }

  playStumble(): void {
    const ac = this.ac;
    if (!ac) return;
    const t0 = this.t;
    const boom = ac.createOscillator();
    boom.type = "triangle";
    boom.frequency.setValueAtTime(135, t0);
    boom.frequency.exponentialRampToValueAtTime(34, t0 + 0.28);
    const bg = ac.createGain();
    bg.gain.setValueAtTime(0.55, t0);
    bg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.32);
    boom.connect(bg);
    this.route(bg, 0, 0.4);
    boom.start(t0);
    boom.stop(t0 + 0.34);

    const n = this.noise(1.4);
    if (n) {
      const bp = ac.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 1400;
      bp.Q.value = 0.7;
      const g = ac.createGain();
      g.gain.setValueAtTime(0.45, t0);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.26);
      n.connect(bp);
      bp.connect(g);
      this.route(g, 0, 0.5);
      n.start(t0, Math.random());
      n.stop(t0 + 0.28);
    }
  }

  playFlash(): void {
    const ac = this.ac;
    if (!ac) return;
    const t0 = this.t;
    // sharp camera flash pop
    const n = this.noise(2.0);
    if (n) {
      const hp = ac.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = 1400;
      const g = ac.createGain();
      g.gain.setValueAtTime(0.42, t0);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.08);
      n.connect(hp);
      hp.connect(g);
      this.route(g, 0, 0.4);
      n.start(t0, Math.random());
      n.stop(t0 + 0.1);
    }
    // high capacitor recharge whine
    const w = ac.createOscillator();
    w.type = "sine";
    w.frequency.setValueAtTime(1600, t0 + 0.05);
    w.frequency.exponentialRampToValueAtTime(4800, t0 + 1.1);
    const wg = ac.createGain();
    wg.gain.setValueAtTime(0.0001, t0 + 0.05);
    wg.gain.linearRampToValueAtTime(0.025, t0 + 0.12);
    wg.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.25);
    w.connect(wg);
    this.route(wg, 0, 0.1);
    w.start(t0 + 0.05);
    w.stop(t0 + 1.3);
  }

  playSteam(): void {
    const ac = this.ac;
    if (!ac) return;
    const t0 = this.t;
    const n = this.noise(1.1);
    if (!n) return;
    const hp = ac.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 900;
    const lp = ac.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(4200, t0);
    lp.frequency.exponentialRampToValueAtTime(1100, t0 + 1.6);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(0.45, t0 + 0.06);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.75);
    n.connect(hp);
    hp.connect(lp);
    lp.connect(g);
    this.route(g, 0, 0.55);
    n.start(t0, Math.random());
    n.stop(t0 + 1.85);
  }

  playGrab(): void {
    const ac = this.ac;
    if (!ac) return;
    const t0 = this.t;
    this.setSilence();
    // massive floor tackle slam
    const boom = ac.createOscillator();
    boom.type = "sine";
    boom.frequency.setValueAtTime(110, t0);
    boom.frequency.exponentialRampToValueAtTime(24, t0 + 1.15);
    const bg = ac.createGain();
    bg.gain.setValueAtTime(0.8, t0);
    bg.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.4);
    boom.connect(bg);
    this.route(bg, 0, 0.7);
    boom.start(t0);
    boom.stop(t0 + 1.45);

    const hit = this.noise(0.85);
    if (hit) {
      const lp = ac.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(2200, t0);
      lp.frequency.exponentialRampToValueAtTime(200, t0 + 0.7);
      const hg = ac.createGain();
      hg.gain.setValueAtTime(0.6, t0);
      hg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.85);
      hit.connect(lp);
      lp.connect(hg);
      this.route(hg, 0, 0.65);
      hit.start(t0, Math.random());
      hit.stop(t0 + 0.9);
    }

    // shock ear-ringing tinnitus
    const ring = ac.createOscillator();
    ring.type = "sine";
    ring.frequency.value = 3350;
    const rg = ac.createGain();
    rg.gain.setValueAtTime(0.0001, t0 + 0.08);
    rg.gain.linearRampToValueAtTime(0.032, t0 + 0.25);
    rg.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.4);
    ring.connect(rg);
    this.route(rg, 0, 0);
    ring.start(t0 + 0.08);
    ring.stop(t0 + 2.5);
  }

  /** Realistic taut hemp rope cinch + tight leather jacket creak. */
  playRopePull(): void {
    const ac = this.ac;
    if (!ac) return;
    const t0 = this.t;
    const n = this.noise(0.8);
    if (n) {
      const bp = ac.createBiquadFilter();
      bp.type = "bandpass";
      bp.Q.value = 5.2;
      bp.frequency.setValueAtTime(420, t0);
      bp.frequency.exponentialRampToValueAtTime(1180, t0 + 0.19);
      bp.frequency.linearRampToValueAtTime(620, t0 + 0.42);
      const g = ac.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.36, t0 + 0.06);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.46);
      n.connect(bp);
      bp.connect(g);
      this.route(g, Math.random() * 0.4 - 0.2, 0.35);
      n.start(t0, Math.random());
      n.stop(t0 + 0.48);
    }
    // subtle leather creak
    const cr = this.noise(0.35);
    if (cr) {
      const bp2 = ac.createBiquadFilter();
      bp2.type = "bandpass";
      bp2.Q.value = 18;
      bp2.frequency.setValueAtTime(190, t0 + 0.05);
      bp2.frequency.linearRampToValueAtTime(340, t0 + 0.26);
      const g2 = ac.createGain();
      g2.gain.setValueAtTime(0.0001, t0 + 0.05);
      g2.gain.linearRampToValueAtTime(0.14, t0 + 0.12);
      g2.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.36);
      cr.connect(bp2);
      bp2.connect(g2);
      this.route(g2, 0.15, 0.25);
      cr.start(t0 + 0.05, Math.random());
      cr.stop(t0 + 0.38);
    }
  }

  playKnotReveal(): void {
    const ac = this.ac;
    if (!ac) return;
    const t0 = this.t;
    const sub = ac.createOscillator();
    sub.type = "sine";
    sub.frequency.setValueAtTime(58, t0);
    sub.frequency.exponentialRampToValueAtTime(32, t0 + 1.8);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(0.45, t0 + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.1);
    sub.connect(g);
    this.route(g, 0, 0.65);
    sub.start(t0);
    sub.stop(t0 + 2.2);
  }

  /** Heavy booming claustrophobic heartbeat used during the capture finale. */
  playPanicHeartbeat(vol = 0.42): void {
    if (!this.ac) return;
    this.playHeartbeat(vol);
  }

  /** Shaky, ragged male hyperventilating breath (lower resonant throat formants). */
  playMalePanicBreath(inhale: boolean, intensity = 0.7): void {
    const ac = this.ac;
    if (!ac) return;
    const t0 = this.t;
    const dur = inhale ? 0.28 + (1 - intensity) * 0.14 : 0.34 + (1 - intensity) * 0.16;
    const vol = 0.12 + intensity * 0.22;

    // Raw airflow through tense throat
    const n = this.noise(inhale ? 0.92 : 0.72);
    if (n) {
      const bp = ac.createBiquadFilter();
      bp.type = "bandpass";
      bp.Q.value = 2.6;
      bp.frequency.setValueAtTime(inhale ? 420 : 340, t0);
      bp.frequency.linearRampToValueAtTime(inhale ? 780 : 210, t0 + dur * 0.85);
      const g = ac.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(vol, t0 + dur * 0.25);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      n.connect(bp);
      bp.connect(g);
      this.route(g, 0, 0.16, true);
      n.start(t0, Math.random());
      n.stop(t0 + dur + 0.04);
    }

    // Subtle low male vocal cord tremor (110–145 Hz) on frantic exhales/gasps
    const o = ac.createOscillator();
    o.type = "sawtooth";
    const baseF = inhale ? 148 : 118;
    o.frequency.setValueAtTime(baseF, t0);
    o.frequency.linearRampToValueAtTime(inhale ? 172 : 94, t0 + dur);
    const f1 = ac.createBiquadFilter();
    f1.type = "bandpass";
    f1.frequency.value = inhale ? 520 : 410;
    f1.Q.value = 5.5;
    const og = ac.createGain();
    og.gain.setValueAtTime(0.0001, t0);
    og.gain.linearRampToValueAtTime(vol * (inhale ? 0.18 : 0.26), t0 + dur * 0.22);
    og.gain.exponentialRampToValueAtTime(0.0001, t0 + dur * 0.92);
    o.connect(f1);
    f1.connect(og);
    this.route(og, 0, 0.12, true);
    o.start(t0);
    o.stop(t0 + dur + 0.03);
  }

  /** Strained, panicked male grunt/exhale when wrenching against tight hemp ropes. */
  playMaleStruggleGrunt(): void {
    const ac = this.ac;
    if (!ac) return;
    const t0 = this.t;
    const dur = 0.24 + Math.random() * 0.1;

    const o = ac.createOscillator();
    o.type = "sawtooth";
    const f0 = 112 + Math.random() * 24;
    o.frequency.setValueAtTime(f0, t0);
    o.frequency.exponentialRampToValueAtTime(f0 * 0.72, t0 + dur);
    const f1 = ac.createBiquadFilter();
    f1.type = "bandpass";
    f1.frequency.setValueAtTime(460, t0);
    f1.frequency.linearRampToValueAtTime(320, t0 + dur);
    f1.Q.value = 5.0;
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(0.24, t0 + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(f1);
    f1.connect(g);
    this.route(g, 0, 0.22, true);
    o.start(t0);
    o.stop(t0 + dur + 0.03);

    const n = this.noise(0.75);
    if (n) {
      const bp = ac.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 640;
      bp.Q.value = 2.0;
      const ng = ac.createGain();
      ng.gain.setValueAtTime(0.0001, t0);
      ng.gain.exponentialRampToValueAtTime(0.18, t0 + 0.025);
      ng.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      n.connect(bp);
      bp.connect(ng);
      this.route(ng, 0, 0.2, true);
      n.start(t0, Math.random());
      n.stop(t0 + dur + 0.03);
    }
  }

  /** Harsh, brutal double-cinch hemp rope wrench + tight leather snap. */
  playRopeSnapTight(): void {
    const ac = this.ac;
    if (!ac) return;
    this.playRopePull();
    const t0 = this.t + 0.04;
    const n = this.noise(1.15);
    if (n) {
      const bp = ac.createBiquadFilter();
      bp.type = "bandpass";
      bp.Q.value = 7.5;
      bp.frequency.setValueAtTime(580, t0);
      bp.frequency.exponentialRampToValueAtTime(1750, t0 + 0.14);
      bp.frequency.linearRampToValueAtTime(840, t0 + 0.34);
      const g = ac.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.46, t0 + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.38);
      n.connect(bp);
      bp.connect(g);
      this.route(g, 0, 0.4, true);
      n.start(t0, Math.random());
      n.stop(t0 + 0.4);
    }
    // Deep wrist-jolt thump
    const o = ac.createOscillator();
    o.type = "triangle";
    o.frequency.setValueAtTime(98, t0);
    o.frequency.exponentialRampToValueAtTime(38, t0 + 0.18);
    const og = ac.createGain();
    og.gain.setValueAtTime(0.42, t0);
    og.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.22);
    o.connect(og);
    this.route(og, 0, 0.3, true);
    o.start(t0);
    o.stop(t0 + 0.24);
  }

  /** Heavy, authoritative stiletto boot stomp right beside your head on wet concrete. */
  playBootStomp(pan = 0): void {
    const ac = this.ac;
    if (!ac) return;
    this.playHeelStep(0.4, pan, true);
    const t0 = this.t;
    const sub = ac.createOscillator();
    sub.type = "sine";
    sub.frequency.setValueAtTime(128, t0);
    sub.frequency.exponentialRampToValueAtTime(32, t0 + 0.32);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.72, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.38);
    sub.connect(g);
    this.route(g, pan, 0.75, true);
    sub.start(t0);
    sub.stop(t0 + 0.4);
  }

  /** Metallic flashlight clatter & dying glass crackle kicked across wet concrete. */
  playFlashlightKick(): void {
    const ac = this.ac;
    if (!ac) return;
    const t0 = this.t;
    const bounces = [0, 0.16, 0.3, 0.46, 0.64];
    bounces.forEach((off, i) => {
      const when = t0 + off;
      const amp = 0.22 * Math.pow(0.68, i);
      const o = ac.createOscillator();
      o.type = "triangle";
      o.frequency.setValueAtTime(1480 + (i % 2) * 340, when);
      o.frequency.exponentialRampToValueAtTime(520, when + 0.08);
      const g = ac.createGain();
      g.gain.setValueAtTime(0.0001, when);
      g.gain.exponentialRampToValueAtTime(amp, when + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, when + 0.11);
      o.connect(g);
      this.route(g, 0.2 + i * 0.14, 0.72, true);
      o.start(when);
      o.stop(when + 0.13);
    });
    // Dying bulb crackle
    const n = this.noise(1.9);
    if (n) {
      const hp = ac.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = 2600;
      const ng = ac.createGain();
      ng.gain.setValueAtTime(0.28, t0 + 0.04);
      ng.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.24);
      n.connect(hp);
      hp.connect(ng);
      this.route(ng, 0.35, 0.5, true);
      n.start(t0 + 0.04, Math.random());
      n.stop(t0 + 0.26);
    }
  }

  /** Cold minor-second low horror sting when she delivers her strict verdict. */
  playSternSting(): void {
    const ac = this.ac;
    if (!ac) return;
    const t0 = this.t;
    for (const [f, pan] of [[55, -0.3], [58.27, 0.3], [110, 0]] as Array<[number, number]>) {
      const o = ac.createOscillator();
      o.type = "sawtooth";
      o.frequency.value = f;
      const lp = ac.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(520, t0);
      lp.frequency.exponentialRampToValueAtTime(140, t0 + 2.8);
      const g = ac.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.14, t0 + 0.06);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 3.2);
      o.connect(lp);
      lp.connect(g);
      this.route(g, pan, 0.82, true);
      o.start(t0);
      o.stop(t0 + 3.3);
    }
  }

  /** Heavy industrial breaker switch slam + descending power-down whine. */
  playLightsOutClunk(): void {
    const ac = this.ac;
    if (!ac) return;
    const t0 = this.t;
    const clunk = ac.createOscillator();
    clunk.type = "square";
    clunk.frequency.setValueAtTime(160, t0);
    clunk.frequency.exponentialRampToValueAtTime(36, t0 + 0.14);
    const lp = ac.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 420;
    const cg = ac.createGain();
    cg.gain.setValueAtTime(0.42, t0);
    cg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.2);
    clunk.connect(lp);
    lp.connect(cg);
    this.route(cg, -0.25, 0.85, true);
    clunk.start(t0);
    clunk.stop(t0 + 0.22);

    const whine = ac.createOscillator();
    whine.type = "sine";
    whine.frequency.setValueAtTime(420, t0 + 0.03);
    whine.frequency.exponentialRampToValueAtTime(42, t0 + 1.15);
    const wg = ac.createGain();
    wg.gain.setValueAtTime(0.0001, t0 + 0.03);
    wg.gain.linearRampToValueAtTime(0.08, t0 + 0.08);
    wg.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.25);
    whine.connect(wg);
    this.route(wg, 0, 0.7, true);
    whine.start(t0 + 0.03);
    whine.stop(t0 + 1.3);
  }

  /** Colossal echoing iron cell gate slam sealing him inside sublevel B5. */
  playIronGateSlam(): void {
    const ac = this.ac;
    if (!ac) return;
    const t0 = this.t;
    const freqs = [132, 278, 419, 684, 1120];
    freqs.forEach((f, idx) => {
      const o = ac.createOscillator();
      o.type = idx % 2 === 0 ? "square" : "sawtooth";
      o.frequency.setValueAtTime(f, t0);
      o.frequency.exponentialRampToValueAtTime(f * 0.88, t0 + 0.9);
      const bp = ac.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = f * 1.1;
      bp.Q.value = 4.5;
      const g = ac.createGain();
      g.gain.setValueAtTime(0.28 / (idx + 1), t0);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.35);
      o.connect(bp);
      bp.connect(g);
      this.route(g, -0.35, 0.95, true);
      o.start(t0);
      o.stop(t0 + 1.45);
    });
    const boom = ac.createOscillator();
    boom.type = "sine";
    boom.frequency.setValueAtTime(88, t0);
    boom.frequency.exponentialRampToValueAtTime(22, t0 + 1.2);
    const bg = ac.createGain();
    bg.gain.setValueAtTime(0.68, t0);
    bg.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.4);
    boom.connect(bg);
    this.route(bg, 0, 0.85, true);
    boom.start(t0);
    boom.stop(t0 + 1.5);
  }

  /** Leather-gloved hand clamping over the mouth: muffled thud, deadened air and tight leather. */
  playGlovePress(): void {
    const ac = this.ac;
    if (!ac) return;
    const t0 = this.t;

    // Heavy, closed-in pressure as the glove seals his mouth
    const thud = ac.createOscillator();
    thud.type = "sine";
    thud.frequency.setValueAtTime(126, t0);
    thud.frequency.exponentialRampToValueAtTime(38, t0 + 0.42);
    const tg = ac.createGain();
    tg.gain.setValueAtTime(0.0001, t0);
    tg.gain.exponentialRampToValueAtTime(0.6, t0 + 0.035);
    tg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.62);
    thud.connect(tg);
    this.route(tg, 0, 0.4, true);
    thud.start(t0);
    thud.stop(t0 + 0.66);

    // Airflow cut off: bright hiss collapses into a low muffled whoosh
    const n = this.noise(0.62);
    if (n) {
      const lp = ac.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(1400, t0);
      lp.frequency.exponentialRampToValueAtTime(240, t0 + 0.5);
      const bp = ac.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(430, t0);
      bp.frequency.exponentialRampToValueAtTime(160, t0 + 0.5);
      bp.Q.value = 1.5;
      const g = ac.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.4, t0 + 0.055);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.62);
      n.connect(lp);
      lp.connect(bp);
      bp.connect(g);
      this.route(g, 0, 0.25, true);
      n.start(t0, Math.random());
      n.stop(t0 + 0.66);
    }

    // Taut leather creak across the knuckles
    const cr = this.noise(0.32);
    if (cr) {
      const q = ac.createBiquadFilter();
      q.type = "bandpass";
      q.Q.value = 16;
      q.frequency.setValueAtTime(250, t0 + 0.03);
      q.frequency.linearRampToValueAtTime(470, t0 + 0.3);
      const cg = ac.createGain();
      cg.gain.setValueAtTime(0.0001, t0 + 0.03);
      cg.gain.linearRampToValueAtTime(0.13, t0 + 0.11);
      cg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.42);
      cr.connect(q);
      q.connect(cg);
      this.route(cg, 0.12, 0.3, true);
      cr.start(t0 + 0.03, Math.random());
      cr.stop(t0 + 0.45);
    }
  }

  /** A muffled, close-mouthed male gasp from behind her glove (weakens as the air runs out). */
  playMuffledGasp(strength = 0.7): void {
    const ac = this.ac;
    if (!ac) return;
    const t0 = this.t;
    const dur = 0.28 + strength * 0.14;

    const n = this.noise(0.42);
    if (n) {
      const bp = ac.createBiquadFilter();
      bp.type = "bandpass";
      bp.Q.value = 4.2;
      bp.frequency.setValueAtTime(230 + strength * 80, t0);
      bp.frequency.linearRampToValueAtTime(170 + strength * 50, t0 + dur);
      const lp = ac.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 640;
      lp.Q.value = 0.7;
      const g = ac.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.2 * strength + 0.03, t0 + 0.035);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      n.connect(bp);
      bp.connect(lp);
      lp.connect(g);
      this.route(g, 0, 0.16, true);
      n.start(t0, Math.random());
      n.stop(t0 + dur + 0.03);
    }

    const o = ac.createOscillator();
    o.type = "sawtooth";
    const f = 118 + strength * 22;
    o.frequency.setValueAtTime(f, t0);
    o.frequency.exponentialRampToValueAtTime(f * 0.72, t0 + dur);
    const f1 = ac.createBiquadFilter();
    f1.type = "bandpass";
    f1.frequency.value = 330;
    f1.Q.value = 5.5;
    const og = ac.createGain();
    og.gain.setValueAtTime(0.0001, t0);
    og.gain.exponentialRampToValueAtTime(0.1 * strength, t0 + 0.04);
    og.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(f1);
    f1.connect(og);
    this.route(og, 0, 0.14, true);
    o.start(t0);
    o.stop(t0 + dur + 0.03);
  }

  /** Blackout: quiet pressure release, a descending sub drop and a dying ear-ring. */
  playPassOut(): void {
    const ac = this.ac;
    if (!ac) return;
    const t0 = this.t;

    const sub = ac.createOscillator();
    sub.type = "sine";
    sub.frequency.setValueAtTime(68, t0);
    sub.frequency.exponentialRampToValueAtTime(24, t0 + 1.6);
    const sg = ac.createGain();
    sg.gain.setValueAtTime(0.0001, t0);
    sg.gain.exponentialRampToValueAtTime(0.4, t0 + 0.12);
    sg.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.9);
    sub.connect(sg);
    this.route(sg, 0, 0.5, true);
    sub.start(t0);
    sub.stop(t0 + 2.0);

    const ring = ac.createOscillator();
    ring.type = "sine";
    ring.frequency.setValueAtTime(1480, t0);
    ring.frequency.exponentialRampToValueAtTime(520, t0 + 1.4);
    const rg = ac.createGain();
    rg.gain.setValueAtTime(0.0001, t0);
    rg.gain.linearRampToValueAtTime(0.02, t0 + 0.35);
    rg.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.8);
    ring.connect(rg);
    this.route(rg, 0, 0, true);
    ring.start(t0);
    ring.stop(t0 + 1.9);
  }

  /** Vintage instant-camera flash, motor whirr and shutter clack. */
  playCameraClick(): void {
    const ac = this.ac;
    if (!ac) return;
    const t0 = this.t;
    // shutter clack
    const n = this.noise(1.7);
    if (n) {
      const hp = ac.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = 1800;
      const g = ac.createGain();
      g.gain.setValueAtTime(0.32, t0);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.055);
      n.connect(hp);
      hp.connect(g);
      this.route(g, 0.1, 0.3, true);
      this.trackCutsceneNode(n);
      n.start(t0, Math.random());
      n.stop(t0 + 0.07);
    }
    // little motor whirr ejecting the photo
    const o = ac.createOscillator();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(340, t0 + 0.1);
    o.frequency.exponentialRampToValueAtTime(220, t0 + 0.65);
    const lp = ac.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 900;
    const g2 = ac.createGain();
    g2.gain.setValueAtTime(0.0001, t0 + 0.1);
    g2.gain.linearRampToValueAtTime(0.12, t0 + 0.16);
    g2.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.7);
    o.connect(lp);
    lp.connect(g2);
    this.route(g2, -0.1, 0.28, true);
    this.trackCutsceneNode(o);
    o.start(t0 + 0.1);
    o.stop(t0 + 0.72);
  }

  /** Fountain pen scratching a fresh entry into a heavy leather ledger. */
  playPenScratch(): void {
    const ac = this.ac;
    if (!ac) return;
    const t0 = this.t;
    const n = this.noise(1.1);
    if (!n) return;
    const bp = ac.createBiquadFilter();
    bp.type = "bandpass";
    bp.Q.value = 3.4;
    bp.frequency.setValueAtTime(1800, t0);
    bp.frequency.linearRampToValueAtTime(2600, t0 + 0.3);
    bp.frequency.linearRampToValueAtTime(1500, t0 + 0.75);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(0.2, t0 + 0.06);
    g.gain.setValueAtTime(0.14, t0 + 0.55);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.86);
    n.connect(bp);
    bp.connect(g);
    this.route(g, 0.15, 0.22, true);
    this.trackCutsceneNode(n);
    n.start(t0, Math.random());
    n.stop(t0 + 0.9);
  }

  /** Rhythmic cloth rubbing gold studs on leather with squeak and metal clink. */
  playPolishStud(): void {
    const ac = this.ac;
    if (!ac) return;
    const t0 = this.t;
    // Rubbing texture (filtered noise burst)
    const n = this.noise(0.85);
    if (n) {
      const bp = ac.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(800, t0);
      bp.frequency.linearRampToValueAtTime(1400, t0 + 0.12);
      bp.frequency.linearRampToValueAtTime(950, t0 + 0.24);
      bp.Q.value = 2.4;
      const g = ac.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.24, t0 + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.26);
      n.connect(bp);
      bp.connect(g);
      this.route(g, 0.1, 0.25, true);
      this.trackCutsceneNode(n);
      n.start(t0, Math.random());
      n.stop(t0 + 0.28);
    }
    // High metal glint ping on gold dome stud
    const ping = ac.createOscillator();
    ping.type = "sine";
    const f = 2400 + Math.random() * 600;
    ping.frequency.setValueAtTime(f, t0 + 0.04);
    ping.frequency.exponentialRampToValueAtTime(f * 0.9, t0 + 0.18);
    const pg = ac.createGain();
    pg.gain.setValueAtTime(0.0001, t0 + 0.04);
    pg.gain.linearRampToValueAtTime(0.08, t0 + 0.05);
    pg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.2);
    ping.connect(pg);
    this.route(pg, 0.15, 0.35, true);
    this.trackCutsceneNode(ping);
    ping.start(t0 + 0.04);
    ping.stop(t0 + 0.22);
  }

  /** Close, cold, breathy "shhhh..." whisper when she covers his mouth and nose. */
  playWhisperShh(dur = 1.05): void {
    const ac = this.ac;
    if (!ac) return;
    const t0 = this.t;
    const n = this.noise(1.25);
    if (!n) return;
    const bp1 = ac.createBiquadFilter();
    bp1.type = "bandpass";
    bp1.frequency.setValueAtTime(3400, t0);
    bp1.frequency.linearRampToValueAtTime(2700, t0 + dur);
    bp1.Q.value = 2.8;
    const hp = ac.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 1800;
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(0.18, t0 + 0.14);
    g.gain.setValueAtTime(0.15, t0 + dur * 0.55);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    n.connect(hp);
    hp.connect(bp1);
    bp1.connect(g);
    this.route(g, 0.22, 0.42, true);
    this.trackCutsceneNode(n);
    n.start(t0, Math.random());
    n.stop(t0 + dur + 0.05);
  }

  /** Crisp heavy brass padlock click + short latch clink. */
  playPadlockClick(): void {
    const ac = this.ac;
    if (!ac) return;
    const t0 = this.t;
    for (const [off, f, amp] of [[0, 1950, 0.26], [0.09, 2680, 0.34], [0.18, 920, 0.16]] as Array<[number, number, number]>) {
      const when = t0 + off;
      const o = ac.createOscillator();
      o.type = "square";
      o.frequency.setValueAtTime(f, when);
      o.frequency.exponentialRampToValueAtTime(f * 0.58, when + 0.07);
      const bp = ac.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = f;
      bp.Q.value = 5.5;
      const g = ac.createGain();
      g.gain.setValueAtTime(amp, when);
      g.gain.exponentialRampToValueAtTime(0.0001, when + 0.14);
      o.connect(bp);
      bp.connect(g);
      this.route(g, 0.28, 0.72, true);
      o.start(when);
      o.stop(when + 0.16);
    }
  }

  /** Metallic iron-bar rattle when shaking a locked cell gate. */
  playBarRattle(): void {
    const ac = this.ac;
    if (!ac) return;
    const t0 = this.t;
    for (let i = 0; i < 3; i++) {
      const when = t0 + i * 0.065;
      const f = 310 + i * 190 + Math.random() * 80;
      const o = ac.createOscillator();
      o.type = "sawtooth";
      o.frequency.setValueAtTime(f, when);
      o.frequency.exponentialRampToValueAtTime(f * 0.86, when + 0.22);
      const bp = ac.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = f * 1.4;
      bp.Q.value = 7;
      const g = ac.createGain();
      g.gain.setValueAtTime(0.22 * (1 - i * 0.2), when);
      g.gain.exponentialRampToValueAtTime(0.0001, when + 0.26);
      o.connect(bp);
      bp.connect(g);
      this.route(g, (i - 1) * 0.2, 0.82, true);
      o.start(when);
      o.stop(when + 0.28);
    }
  }

  /** Heavy metal chair scraping and thumping on damp concrete. */
  playChairScrape(): void {
    const ac = this.ac;
    if (!ac) return;
    const t0 = this.t;
    const n = this.noise(0.58);
    if (n) {
      const bp = ac.createBiquadFilter();
      bp.type = "bandpass";
      bp.Q.value = 9.5;
      bp.frequency.setValueAtTime(520, t0);
      bp.frequency.linearRampToValueAtTime(980, t0 + 0.16);
      bp.frequency.linearRampToValueAtTime(420, t0 + 0.32);
      const g = ac.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.28, t0 + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.34);
      n.connect(bp);
      bp.connect(g);
      this.route(g, -0.15, 0.62, true);
      n.start(t0, Math.random());
      n.stop(t0 + 0.36);
    }
    const o = ac.createOscillator();
    o.type = "triangle";
    o.frequency.setValueAtTime(115, t0 + 0.14);
    o.frequency.exponentialRampToValueAtTime(44, t0 + 0.28);
    const og = ac.createGain();
    og.gain.setValueAtTime(0.38, t0 + 0.14);
    og.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.3);
    o.connect(og);
    this.route(og, -0.1, 0.5, true);
    o.start(t0 + 0.14);
    o.stop(t0 + 0.32);
  }

  /** Hollow, booming sedan trunk lid slam + crisp lock latch. */
  playTrunkSlam(): void {
    const ac = this.ac;
    if (!ac) return;
    const t0 = this.t;
    const boom = ac.createOscillator();
    boom.type = "sine";
    boom.frequency.setValueAtTime(138, t0);
    boom.frequency.exponentialRampToValueAtTime(28, t0 + 0.68);
    const bg = ac.createGain();
    bg.gain.setValueAtTime(0.82, t0);
    bg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.85);
    boom.connect(bg);
    this.route(bg, 0, 0.6, true);
    boom.start(t0);
    boom.stop(t0 + 0.9);

    const n = this.noise(0.95);
    if (n) {
      const lp = ac.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(1600, t0);
      lp.frequency.exponentialRampToValueAtTime(220, t0 + 0.35);
      const ng = ac.createGain();
      ng.gain.setValueAtTime(0.55, t0);
      ng.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.42);
      n.connect(lp);
      lp.connect(ng);
      this.route(ng, 0, 0.45, true);
      n.start(t0, Math.random());
      n.stop(t0 + 0.45);
    }
    // Latch snap
    const latch = ac.createOscillator();
    latch.type = "square";
    latch.frequency.setValueAtTime(1500, t0 + 0.08);
    latch.frequency.exponentialRampToValueAtTime(620, t0 + 0.16);
    const lg = ac.createGain();
    lg.gain.setValueAtTime(0.22, t0 + 0.08);
    lg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.2);
    latch.connect(lg);
    this.route(lg, 0, 0.3, true);
    latch.start(t0 + 0.08);
    latch.stop(t0 + 0.22);
  }

  /** Twin heavy cargo-van rear doors slamming shut one after the other + bolt lock. */
  playVanDoorSlam(): void {
    const ac = this.ac;
    if (!ac) return;
    const t0 = this.t;
    for (const [off, pan] of [[0, -0.45], [0.28, 0.45]] as Array<[number, number]>) {
      const when = t0 + off;
      const o = ac.createOscillator();
      o.type = "sine";
      o.frequency.setValueAtTime(124, when);
      o.frequency.exponentialRampToValueAtTime(29, when + 0.52);
      const g = ac.createGain();
      g.gain.setValueAtTime(0.72, when);
      g.gain.exponentialRampToValueAtTime(0.0001, when + 0.65);
      o.connect(g);
      this.route(g, pan, 0.55, true);
      o.start(when);
      o.stop(when + 0.68);

      const n = this.noise(1.0);
      if (n) {
        const bp = ac.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.value = 680;
        bp.Q.value = 1.2;
        const ng = ac.createGain();
        ng.gain.setValueAtTime(0.45, when);
        ng.gain.exponentialRampToValueAtTime(0.0001, when + 0.3);
        n.connect(bp);
        bp.connect(ng);
        this.route(ng, pan, 0.45, true);
        n.start(when, Math.random());
        n.stop(when + 0.32);
      }
    }
    // Exterior deadbolt slide
    const bolt = ac.createOscillator();
    bolt.type = "square";
    bolt.frequency.setValueAtTime(1180, t0 + 0.62);
    bolt.frequency.exponentialRampToValueAtTime(480, t0 + 0.72);
    const blp = ac.createBiquadFilter();
    blp.type = "lowpass";
    blp.frequency.value = 1400;
    const bg = ac.createGain();
    bg.gain.setValueAtTime(0.24, t0 + 0.62);
    bg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.76);
    bolt.connect(blp);
    blp.connect(bg);
    this.route(bg, 0, 0.35, true);
    bolt.start(t0 + 0.62);
    bolt.stop(t0 + 0.78);
  }

  /** Dull, desperate muffled thump against a closed trunk lid or van door. */
  playMuffledThump(): void {
    const ac = this.ac;
    if (!ac) return;
    const t0 = this.t;
    const o = ac.createOscillator();
    o.type = "sine";
    o.frequency.setValueAtTime(108, t0);
    o.frequency.exponentialRampToValueAtTime(38, t0 + 0.18);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.55, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.24);
    o.connect(g);
    this.route(g, (Math.random() - 0.5) * 0.3, 0.2, true);
    o.start(t0);
    o.stop(t0 + 0.26);
  }

  /** Dark car/van ignition crank, throaty rev, and steady wet-highway rumble. */
  playEngineDrive(durationSec = 7.5): void {
    const ac = this.ac;
    if (!ac) return;
    const t0 = this.t;
    const dur = Math.max(2, durationSec);

    const eng = ac.createOscillator();
    const eng2 = ac.createOscillator();
    eng.type = "sawtooth";
    eng2.type = "triangle";
    // starter kick -> rev -> cruising highway drone
    eng.frequency.setValueAtTime(42, t0);
    eng.frequency.linearRampToValueAtTime(86, t0 + 0.65);
    eng.frequency.exponentialRampToValueAtTime(58, t0 + 1.4);
    eng.frequency.linearRampToValueAtTime(74, t0 + 3.4);
    eng.frequency.linearRampToValueAtTime(68, t0 + dur);

    eng2.frequency.setValueAtTime(84, t0);
    eng2.frequency.linearRampToValueAtTime(172, t0 + 0.65);
    eng2.frequency.exponentialRampToValueAtTime(116, t0 + 1.4);
    eng2.frequency.linearRampToValueAtTime(148, t0 + 3.4);

    const lp = ac.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(210, t0);
    lp.frequency.linearRampToValueAtTime(360, t0 + 0.7);
    lp.frequency.linearRampToValueAtTime(220, t0 + 2.0);

    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(0.24, t0 + 0.45);
    g.gain.setValueAtTime(0.18, t0 + dur - 1.2);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    eng.connect(lp);
    eng2.connect(lp);
    lp.connect(g);
    this.route(g, 0, 0.25, true);
    this.trackCutsceneNode(eng);
    this.trackCutsceneNode(eng2);
    eng.start(t0);
    eng2.start(t0);
    eng.stop(t0 + dur + 0.08);
    eng2.stop(t0 + dur + 0.08);

    // Wet tire hiss on asphalt
    const road = this.noise(0.75);
    if (road) {
      const rbp = ac.createBiquadFilter();
      rbp.type = "bandpass";
      rbp.frequency.value = 540;
      rbp.Q.value = 0.7;
      const rg = ac.createGain();
      rg.gain.setValueAtTime(0.0001, t0 + 0.6);
      rg.gain.linearRampToValueAtTime(0.14, t0 + 2.2);
      rg.gain.setValueAtTime(0.14, t0 + dur - 1.0);
      rg.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      road.connect(rbp);
      rbp.connect(rg);
      this.route(rg, 0, 0.15, true);
      this.trackCutsceneNode(road);
      road.start(t0 + 0.6, Math.random());
      road.stop(t0 + dur + 0.08);
    }
  }

  /** Pouring night rain bed for the loading dock & highway abduction scenes. */
  playRainBed(durationSec = 8.0, intensity = 0.22): void {
    const ac = this.ac;
    if (!ac) return;
    const t0 = this.t;
    const n = this.noise(1.05);
    if (!n) return;
    const bp = ac.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 1650;
    bp.Q.value = 0.48;
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(intensity, t0 + 0.45);
    g.gain.setValueAtTime(intensity, t0 + Math.max(0.6, durationSec - 0.9));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + durationSec);
    n.connect(bp);
    bp.connect(g);
    this.route(g, 0, 0.2, true);
    this.trackCutsceneNode(n);
    n.start(t0, Math.random());
    n.stop(t0 + durationSec + 0.08);
  }

  /** Low rolling distant thunder over the rainy loading dock. */
  playThunderDistant(): void {
    const ac = this.ac;
    if (!ac || !this.brown) return;
    const t0 = this.t;
    const s = ac.createBufferSource();
    s.buffer = this.brown;
    s.loop = true;
    const lp = ac.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(280, t0);
    lp.frequency.exponentialRampToValueAtTime(75, t0 + 2.6);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(0.45, t0 + 0.18);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.8);
    s.connect(lp);
    lp.connect(g);
    this.route(g, -0.25, 0.7, true);
    this.trackCutsceneNode(s);
    s.start(t0, Math.random() * 2);
    s.stop(t0 + 2.9);
  }

  /** Kold, hånlig latter (~2.5 s) til prologen og de onde scener. */
  playCruelLaugh(): void {
    this.synthLaughScore(EVIL_LAUGH_SCORE);
  }

  /** Lyden af kraftig gaffatape der trækkes af rullen og rives over. */
  playTapeRip(): void {
    const ac = this.ac;
    if (!ac) return;
    const t0 = this.t;
    const n = this.noise(1.25);
    if (!n) return;
    const bp = ac.createBiquadFilter();
    bp.type = "bandpass";
    bp.Q.value = 3.6;
    bp.frequency.setValueAtTime(620, t0);
    bp.frequency.exponentialRampToValueAtTime(1900, t0 + 0.34);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(0.3, t0 + 0.09);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.52);
    n.connect(bp); bp.connect(g);
    this.route(g, 0.05, 0.3, true);
    this.trackCutsceneNode(n);
    n.start(t0, Math.random()); n.stop(t0 + 0.55);
    // riveklak
    const k = ac.createOscillator();
    k.type = "triangle";
    k.frequency.setValueAtTime(1500, t0 + 0.46);
    k.frequency.exponentialRampToValueAtTime(380, t0 + 0.56);
    const kg = ac.createGain();
    kg.gain.setValueAtTime(0.18, t0 + 0.46);
    kg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.6);
    k.connect(kg); this.route(kg, 0.1, 0.3, true);
    this.trackCutsceneNode(k);
    k.start(t0 + 0.46); k.stop(t0 + 0.62);
  }

  /** Tung, isoleret frysedør der smækker i + isnende luft der siver ud. */
  playFreezerSlam(): void {
    const ac = this.ac;
    if (!ac) return;
    const t0 = this.t;
    const boom = ac.createOscillator();
    boom.type = "sine";
    boom.frequency.setValueAtTime(96, t0);
    boom.frequency.exponentialRampToValueAtTime(27, t0 + 0.9);
    const bg = ac.createGain();
    bg.gain.setValueAtTime(0.76, t0);
    bg.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.05);
    boom.connect(bg); this.route(bg, 0, 0.7, true);
    this.trackCutsceneNode(boom);
    boom.start(t0); boom.stop(t0 + 1.1);
    const hiss = this.noise(1.5);
    if (hiss) {
      const hp = ac.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = 2600;
      const Hg = ac.createGain();
      Hg.gain.setValueAtTime(0.0001, t0 + 0.1);
      Hg.gain.linearRampToValueAtTime(0.2, t0 + 0.3);
      Hg.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.6);
      hiss.connect(hp); hp.connect(Hg);
      this.route(Hg, 0.1, 0.55, true);
      this.trackCutsceneNode(hiss);
      hiss.start(t0 + 0.1, Math.random()); hiss.stop(t0 + 2.7);
    }
  }

  /** Kort telefon-summen (to toner) fra en mobil der ringes op. */
  playPhoneRing(): void {
    const ac = this.ac;
    if (!ac) return;
    const t0 = this.t;
    for (const [off, f, d] of [[0, 1320, 0.22], [0.28, 990, 0.28], [0.8, 1320, 0.22], [1.08, 990, 0.28]] as Array<[number, number, number]>) {
      const o = ac.createOscillator();
      o.type = "triangle";
      o.frequency.value = f;
      const g = ac.createGain();
      g.gain.setValueAtTime(0.0001, t0 + off);
      g.gain.linearRampToValueAtTime(0.08, t0 + off + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + off + d);
      o.connect(g); this.route(g, 0.12, 0.2, true);
      this.trackCutsceneNode(o);
      o.start(t0 + off); o.stop(t0 + off + d + 0.02);
    }
  }

  /** Dæmpet, tungt løbetrin på vådt beton (til first-person flugten i prologen). */
  playPlayerRunStep(vol = 0.5): void {
    const ac = this.ac;
    if (!ac) return;
    const t0 = this.t;
    const n = this.noise(0.7);
    if (n) {
      const lp = ac.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 620;
      const g = ac.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol * 0.5, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.18);
      n.connect(lp); lp.connect(g);
      this.route(g, 0, 0.2);
      n.start(t0, Math.random()); n.stop(t0 + 0.2);
    }
    const o = ac.createOscillator();
    o.type = "sine";
    o.frequency.setValueAtTime(92, t0);
    o.frequency.exponentialRampToValueAtTime(44, t0 + 0.11);
    const og = ac.createGain();
    og.gain.setValueAtTime(vol * 0.55, t0);
    og.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.15);
    o.connect(og); this.route(og, 0, 0.2);
    o.start(t0); o.stop(t0 + 0.17);
  }

  /** Short, dismissive, cruel 3-syllable chuckle fired when she catches him struggling. */
  playMockingChuckle(): void {
    this.synthLaughScore(MOCK_CHUCKLE_SCORE);
  }

  private synthLaughScore(score: LaughCue[]): void {
    const ac = this.ac;
    if (!ac) return;
    const tBase = ac.currentTime;

    for (const cue of score) {
      const t0 = tBase + cue.t;
      const t1 = t0 + cue.dur;

      // Dual slightly detuned glottal pulse sources for rich adult female vocal warmth
      const glot1 = ac.createOscillator();
      const glot2 = ac.createOscillator();
      glot1.type = "sawtooth";
      glot2.type = "sawtooth";
      glot1.frequency.setValueAtTime(cue.f0, t0);
      glot1.frequency.exponentialRampToValueAtTime(cue.f1, t1);
      glot2.frequency.setValueAtTime(cue.f0 * 1.012, t0);
      glot2.frequency.exponentialRampToValueAtTime(cue.f1 * 0.992, t1);

      // Vibrato wobble makes the chuckle feel menacingly human instead of robotic
      const vib = ac.createOscillator();
      vib.frequency.value = 6.2 + Math.random() * 1.8;
      const vibG = ac.createGain();
      vibG.gain.value = 9.5;
      vib.connect(vibG);
      vibG.connect(glot1.frequency);
      vibG.connect(glot2.frequency);

      const mix = ac.createGain();
      mix.gain.value = 0.55;
      glot1.connect(mix);
      glot2.connect(mix);

      // Aspirated breathy 'h' onset noise before each syllable
      const br = this.noise(1.15);
      if (br) {
        const bhp = ac.createBiquadFilter();
        bhp.type = "bandpass";
        bhp.frequency.value = 1850;
        bhp.Q.value = 1.1;
        const bg = ac.createGain();
        bg.gain.setValueAtTime(0.0001, t0);
        bg.gain.linearRampToValueAtTime(cue.amp * 0.24, t0 + 0.025);
        bg.gain.exponentialRampToValueAtTime(0.0001, t0 + cue.dur * 0.9);
        br.connect(bhp);
        bhp.connect(bg);
        this.route(bg, 0, 0.72, true);
        br.start(t0, Math.random());
        br.stop(t1 + 0.05);
      }

      // Parallel vocal tract formant filters (adult female 'ah'/'eh' vowel space)
      const f1 = ac.createBiquadFilter();
      f1.type = "bandpass";
      f1.frequency.setValueAtTime(650 + cue.open * 240, t0);
      f1.frequency.linearRampToValueAtTime(520 + cue.open * 160, t1);
      f1.Q.value = 5.5;

      const f2 = ac.createBiquadFilter();
      f2.type = "bandpass";
      f2.frequency.setValueAtTime(1450 - cue.open * 220, t0);
      f2.frequency.linearRampToValueAtTime(1280, t1);
      f2.Q.value = 6.2;

      const f3 = ac.createBiquadFilter();
      f3.type = "bandpass";
      f3.frequency.value = 2850;
      f3.Q.value = 7.5;

      const fg1 = ac.createGain(); fg1.gain.value = 1.0;
      const fg2 = ac.createGain(); fg2.gain.value = 0.65;
      const fg3 = ac.createGain(); fg3.gain.value = 0.24;

      const env = ac.createGain();
      env.gain.setValueAtTime(0.0001, t0);
      env.gain.exponentialRampToValueAtTime(cue.amp * 0.34, t0 + 0.028);
      env.gain.exponentialRampToValueAtTime(cue.amp * 0.22, t0 + cue.dur * 0.6);
      env.gain.exponentialRampToValueAtTime(0.0001, t1 + 0.03);

      mix.connect(f1); mix.connect(f2); mix.connect(f3);
      f1.connect(fg1); f2.connect(fg2); f3.connect(fg3);
      fg1.connect(env); fg2.connect(env); fg3.connect(env);
      this.route(env, 0, 0.88, true);

      vib.start(t0); glot1.start(t0); glot2.start(t0);
      vib.stop(t1 + 0.06); glot1.stop(t1 + 0.06); glot2.stop(t1 + 0.06);
    }
  }

  ui(): void {
    const ac = this.ac;
    if (!ac) return;
    const t0 = this.t;
    const o = ac.createOscillator();
    o.type = "triangle";
    o.frequency.value = 540;
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(0.055, t0 + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.08);
    o.connect(g);
    this.route(g, 0, 0.15);
    o.start(t0);
    o.stop(t0 + 0.1);
  }
}
