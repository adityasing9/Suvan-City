import { RadioStationId } from './types';

export const RADIO_STATIONS: Record<RadioStationId, string> = {
  0: 'Radio Off',
  1: 'Radio Suvan · West Coast G-Funk',
  2: 'Bounce FM · Funk & Disco',
  3: 'K-Desert · Highway Rock',
  4: 'Suvan Nights · 80s Synthwave',
  5: 'Club Suvan · Deep House',
  6: 'Sunset Lo-Fi · Coastal Chill',
};

const STATION_COUNT = 7;

interface StationPattern {
  ms: number;
  kick: number[];
  snare: number[];
  hat: number[]; // 0 = off, 1 = closed, 2 = open
  bass: number[];
  lead: number[];
  chords: Record<number, number[]>;
  leadWave: OscillatorType;
  bassWave: OscillatorType;
  bassCutoff: number;
  leadCutoff: number;
  chordWave: OscillatorType;
  swingMs?: number;
}

export class GameAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;

  // Cached noise buffers (zero per-shot allocation)
  private whiteNoiseBuf: AudioBuffer | null = null;
  private pinkNoiseBuf: AudioBuffer | null = null;

  // Multi-layered realistic vehicle engine
  private engineOsc1: OscillatorNode | null = null;
  private engineOsc2: OscillatorNode | null = null;
  private engineSubOsc: OscillatorNode | null = null;
  private engineShaper: WaveShaperNode | null = null;
  private engineGain: GainNode | null = null;
  private engineFilter: BiquadFilterNode | null = null;
  private exhaustNoiseGain: GainNode | null = null;
  private exhaustNoiseFilter: BiquadFilterNode | null = null;

  // Helicopter rotor wash + turbine
  private rotorNoiseGain: GainNode | null = null;
  private rotorTurbineOsc: OscillatorNode | null = null;
  private rotorTurbineGain: GainNode | null = null;

  // Dual-tone LSPD siren
  private sirenOsc1: OscillatorNode | null = null;
  private sirenOsc2: OscillatorNode | null = null;
  private sirenGain: GainNode | null = null;

  // Tire screech & rain ambience
  private driftGain: GainNode | null = null;
  private driftFilter: BiquadFilterNode | null = null;
  private rainGain: GainNode | null = null;

  // Dedicated adjustable volume buses
  private vehicleBus: GainNode | null = null;
  private radioGain: GainNode | null = null;

  private muted = false;
  private musicVolume = 0.75;
  private vehicleVolume = 0.8;
  private radioStation: RadioStationId = 0;
  private radioTimer: number | null = null;
  private radioStep = 0;
  private sirenPhase = 0;
  private rotorPhase = 0;
  private prevGear = 1;
  private gearShiftTimer = 0;
  private lastVehicleSoundKind = '';
  private initialized = false;

  public unlock(): void {
    if (this.initialized) {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    try {
      const ctx = new AudioCtx();
      this.ctx = ctx;

      // Dynamics compressor for punchy, realistic cinematic mix without clipping
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -14;
      comp.knee.value = 18;
      comp.ratio.value = 5.5;
      comp.attack.value = 0.004;
      comp.release.value = 0.16;

      const master = ctx.createGain();
      master.gain.value = this.muted ? 0 : 0.88;
      comp.connect(master);
      master.connect(ctx.destination);
      this.compressor = comp;
      this.masterGain = master;

      // Build reusable 2-second white & pink noise buffers once
      const len = Math.floor(ctx.sampleRate * 2.0);
      const whiteBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const wData = whiteBuf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        wData[i] = Math.random() * 2 - 1;
      }
      this.whiteNoiseBuf = whiteBuf;

      const pinkBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const pData = pinkBuf.getChannelData(0);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      let b3 = 0;
      let b4 = 0;
      let b5 = 0;
      let b6 = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        pData[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11));
        b6 = white * 0.115926;
      }
      this.pinkNoiseBuf = pinkBuf;

      // Dedicated Vehicle Sound Bus (Engine, Exhaust, Chopper Rotor, Tire Screech, Horn, Hydraulics)
      const vehBus = ctx.createGain();
      vehBus.gain.value = this.vehicleVolume;
      vehBus.connect(comp);
      this.vehicleBus = vehBus;

      // 1) Multi-harmonic Vehicle Engine + Exhaust Rumble
      const engFilter = ctx.createBiquadFilter();
      engFilter.type = 'lowpass';
      engFilter.frequency.value = 210;
      engFilter.Q.value = 2.8;

      const engGain = ctx.createGain();
      engGain.gain.value = 0;

      const osc1 = ctx.createOscillator();
      osc1.type = 'sawtooth';
      osc1.frequency.value = 52;

      const osc2 = ctx.createOscillator();
      osc2.type = 'sawtooth';
      osc2.frequency.value = 104.5;
      const osc2Gain = ctx.createGain();
      osc2Gain.gain.value = 0.52;

      const subOsc = ctx.createOscillator();
      subOsc.type = 'triangle';
      subOsc.frequency.value = 26;
      const subGain = ctx.createGain();
      subGain.gain.value = 0.65;

      const engShaper = ctx.createWaveShaper();
      engShaper.oversample = '2x';
      const shaperCurve = new Float32Array(256);
      for (let i = 0; i < 256; i++) {
        const x = (i * 2) / 256 - 1;
        shaperCurve[i] = Math.tanh(x * 2.4);
      }
      engShaper.curve = shaperCurve;

      osc1.connect(engShaper);
      osc2.connect(osc2Gain);
      osc2Gain.connect(engShaper);
      subOsc.connect(subGain);
      subGain.connect(engFilter);
      engShaper.connect(engFilter);
      engFilter.connect(engGain);
      engGain.connect(vehBus);
      osc1.start();
      osc2.start();
      subOsc.start();

      this.engineOsc1 = osc1;
      this.engineOsc2 = osc2;
      this.engineSubOsc = subOsc;
      this.engineShaper = engShaper;
      this.engineFilter = engFilter;
      this.engineGain = engGain;

      // Continuous exhaust / intake air noise layered onto engine
      const exNoise = ctx.createBufferSource();
      exNoise.buffer = pinkBuf;
      exNoise.loop = true;
      const exFilter = ctx.createBiquadFilter();
      exFilter.type = 'bandpass';
      exFilter.frequency.value = 180;
      exFilter.Q.value = 1.4;
      const exGain = ctx.createGain();
      exGain.gain.value = 0;
      exNoise.connect(exFilter);
      exFilter.connect(exGain);
      exGain.connect(vehBus);
      exNoise.start();
      this.exhaustNoiseFilter = exFilter;
      this.exhaustNoiseGain = exGain;

      // 2) Helicopter Rotor Blade Wash + Jet Turbine Whine
      const rotorNoise = ctx.createBufferSource();
      rotorNoise.buffer = pinkBuf;
      rotorNoise.loop = true;
      const rotorFilt = ctx.createBiquadFilter();
      rotorFilt.type = 'lowpass';
      rotorFilt.frequency.value = 210;
      rotorFilt.Q.value = 1.8;
      const rNoiseGain = ctx.createGain();
      rNoiseGain.gain.value = 0;
      rotorNoise.connect(rotorFilt);
      rotorFilt.connect(rNoiseGain);
      rNoiseGain.connect(vehBus);
      rotorNoise.start();
      this.rotorNoiseGain = rNoiseGain;

      const turbOsc = ctx.createOscillator();
      turbOsc.type = 'sine';
      turbOsc.frequency.value = 390;
      const turbGain = ctx.createGain();
      turbGain.gain.value = 0;
      turbOsc.connect(turbGain);
      turbGain.connect(vehBus);
      turbOsc.start();
      this.rotorTurbineOsc = turbOsc;
      this.rotorTurbineGain = turbGain;

      // 3) Dual-Harmonic LSPD Police Siren (Megaphone Filtered)
      const sirenBand = ctx.createBiquadFilter();
      sirenBand.type = 'bandpass';
      sirenBand.frequency.value = 1050;
      sirenBand.Q.value = 1.1;

      const sGain = ctx.createGain();
      sGain.gain.value = 0;

      const sOsc1 = ctx.createOscillator();
      sOsc1.type = 'sawtooth';
      sOsc1.frequency.value = 680;
      const sOsc2 = ctx.createOscillator();
      sOsc2.type = 'triangle';
      sOsc2.frequency.value = 1020;
      const sOsc2Gain = ctx.createGain();
      sOsc2Gain.gain.value = 0.28;

      sOsc1.connect(sirenBand);
      sOsc2.connect(sOsc2Gain);
      sOsc2Gain.connect(sirenBand);
      sirenBand.connect(sGain);
      sGain.connect(comp);
      sOsc1.start();
      sOsc2.start();
      this.sirenOsc1 = sOsc1;
      this.sirenOsc2 = sOsc2;
      this.sirenGain = sGain;

      // 4) Realistic Tire Screech (Resonant Bandpass White Noise)
      const driftSrc = ctx.createBufferSource();
      driftSrc.buffer = whiteBuf;
      driftSrc.loop = true;
      const driftFilter = ctx.createBiquadFilter();
      driftFilter.type = 'bandpass';
      driftFilter.frequency.value = 1950;
      driftFilter.Q.value = 9.0;
      const dGain = ctx.createGain();
      dGain.gain.value = 0;
      driftSrc.connect(driftFilter);
      driftFilter.connect(dGain);
      dGain.connect(vehBus);
      driftSrc.start();
      this.driftFilter = driftFilter;
      this.driftGain = dGain;

      // 5) Coastal Rainstorm Ambience
      const rainSrc = ctx.createBufferSource();
      rainSrc.buffer = pinkBuf;
      rainSrc.loop = true;
      const rainHigh = ctx.createBiquadFilter();
      rainHigh.type = 'highpass';
      rainHigh.frequency.value = 720;
      const rainLow = ctx.createBiquadFilter();
      rainLow.type = 'lowpass';
      rainLow.frequency.value = 4200;
      const rGain = ctx.createGain();
      rGain.gain.value = 0;
      rainSrc.connect(rainHigh);
      rainHigh.connect(rainLow);
      rainLow.connect(rGain);
      rGain.connect(comp);
      rainSrc.start();
      this.rainGain = rGain;

      // 6) Car Radio / Music Bus
      const radGain = ctx.createGain();
      radGain.gain.value = 0.34 * this.musicVolume;
      radGain.connect(comp);
      this.radioGain = radGain;

      this.initialized = true;
      if (this.radioStation !== 0) {
        this.startRadioLoop();
      }
    } catch {
      // Audio unavailable
    }
  }

  private get outBus(): AudioNode | null {
    return this.compressor ?? this.masterGain;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.88, this.ctx.currentTime, 0.04);
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMusicVolume(pct: number): void {
    const clamped = Math.max(0, Math.min(100, Math.round(pct)));
    this.musicVolume = clamped / 100;
    if (this.radioGain && this.ctx) {
      this.radioGain.gain.setTargetAtTime(0.34 * this.musicVolume, this.ctx.currentTime, 0.03);
    }
  }

  public getMusicVolumePct(): number {
    return Math.round(this.musicVolume * 100);
  }

  public setVehicleVolume(pct: number): void {
    const clamped = Math.max(0, Math.min(100, Math.round(pct)));
    this.vehicleVolume = clamped / 100;
    if (this.vehicleBus && this.ctx) {
      this.vehicleBus.gain.setTargetAtTime(this.vehicleVolume, this.ctx.currentTime, 0.03);
    }
  }

  public getVehicleVolumePct(): number {
    return Math.round(this.vehicleVolume * 100);
  }

  public setRadioStation(station: RadioStationId): RadioStationId {
    this.radioStation = station;
    if (this.radioStation !== 0) {
      this.unlock();
      if (this.radioGain && this.ctx) {
        const now = this.ctx.currentTime;
        this.radioGain.gain.cancelScheduledValues(now);
        this.radioGain.gain.setTargetAtTime(0.34 * this.musicVolume, now, 0.02);
      }
      this.radioStep = 0;
      this.startRadioLoop();
    } else {
      this.stopRadioLoop();
      if (this.radioGain && this.ctx) {
        const now = this.ctx.currentTime;
        this.radioGain.gain.cancelScheduledValues(now);
        this.radioGain.gain.setValueAtTime(0, now);
      }
    }
    return this.radioStation;
  }

  public silenceContinuous(): void {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const zeroNode = (g: GainNode | null) => {
      if (!g) return;
      g.gain.cancelScheduledValues(now);
      g.gain.setValueAtTime(0, now);
    };
    zeroNode(this.engineGain);
    zeroNode(this.exhaustNoiseGain);
    zeroNode(this.rotorNoiseGain);
    zeroNode(this.rotorTurbineGain);
    zeroNode(this.sirenGain);
    zeroNode(this.driftGain);
    zeroNode(this.rainGain);
    this.prevGear = 1;
    this.gearShiftTimer = 0;
  }

  public stopAllSounds(stopRadio = true): void {
    this.silenceContinuous();
    if (stopRadio) {
      this.radioStation = 0;
      this.stopRadioLoop();
      if (this.radioGain && this.ctx) {
        const now = this.ctx.currentTime;
        this.radioGain.gain.cancelScheduledValues(now);
        this.radioGain.gain.setValueAtTime(0, now);
      }
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore speech cancel errors
      }
    }
  }

  public setPaused(paused: boolean): void {
    if (paused) {
      this.silenceContinuous();
      this.stopRadioLoop();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // Ignore
        }
      }
      if (this.ctx && this.ctx.state === 'running') {
        this.ctx.suspend().catch(() => {});
      }
    } else {
      this.silenceContinuous();
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      if (this.radioStation !== 0 && !this.muted) {
        if (this.radioGain && this.ctx) {
          const now = this.ctx.currentTime;
          this.radioGain.gain.cancelScheduledValues(now);
          this.radioGain.gain.setTargetAtTime(0.34 * this.musicVolume, now, 0.02);
        }
        this.startRadioLoop();
      }
    }
  }

  public cycleRadioStation(): RadioStationId {
    const next = (((this.radioStation + 1) % STATION_COUNT) as RadioStationId);
    return this.setRadioStation(next);
  }

  public getRadioStation(): RadioStationId {
    return this.radioStation;
  }

  private spawnNoiseBurst(
    startTime: number,
    duration: number,
    gainPeak: number,
    filterType: BiquadFilterType,
    freqStart: number,
    freqEnd: number,
    q = 1.0,
    usePink = false,
    dest?: AudioNode
  ): void {
    if (!this.ctx) return;
    const buf = usePink ? this.pinkNoiseBuf : this.whiteNoiseBuf;
    const out = dest ?? this.outBus;
    if (!buf || !out) return;

    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const maxOffset = Math.max(0.01, buf.duration - duration - 0.05);
    const offset = Math.random() * maxOffset;

    const filt = this.ctx.createBiquadFilter();
    filt.type = filterType;
    filt.Q.value = q;
    filt.frequency.setValueAtTime(Math.max(30, freqStart), startTime);
    if (freqEnd !== freqStart) {
      filt.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), startTime + duration);
    }

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, startTime);
    g.gain.linearRampToValueAtTime(gainPeak, startTime + Math.min(0.006, duration * 0.15));
    g.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    src.connect(filt);
    filt.connect(g);
    g.connect(out);
    src.start(startTime, offset, duration + 0.03);
  }

  public updateContinuous(
    dt: number,
    inVehicle: boolean,
    isHelicopter: boolean,
    speedNorm: number,
    drifting: boolean,
    policeProximity: number,
    isBike = false,
    isRaining = false,
    isTractor = false,
    vehicleKind?: string
  ): void {
    if (
      !this.ctx ||
      !this.engineGain ||
      !this.engineOsc1 ||
      !this.engineOsc2 ||
      !this.engineSubOsc ||
      !this.engineFilter
    ) {
      return;
    }
    const now = this.ctx.currentTime;
    const s = Math.max(0, Math.min(1.25, speedNorm));
    const kind = vehicleKind ?? (isTractor ? 'tractor' : isBike ? 'nrg500' : 'kuruma');

    // Distinct, real-life acoustic profile for every single vehicle
    if (inVehicle && !isHelicopter) {
      interface VehicleSoundProfile {
        baseHz: number;
        revSpanHz: number;
        gearStepHz: number;
        gears: number;
        harmRatio: number;
        filterMin: number;
        filterSpan: number;
        filterQ: number;
        drive: number;
        gainBase: number;
        gainSpan: number;
        exFreqMin: number;
        exFreqSpan: number;
        exGainBase: number;
        exGainSpan: number;
        osc1Type?: OscillatorType;
        osc2Type?: OscillatorType;
        lopeAmp?: number;
        lopeRate?: number;
        chugRateBase?: number;
        chugRateSpan?: number;
        turboWhine?: boolean;
        isCycle?: boolean;
      }

      const PROFILES: Record<string, VehicleSoundProfile> = {
        ferrari: {
          baseHz: 118, revSpanHz: 295, gearStepHz: 32, gears: 7, harmRatio: 1.502,
          filterMin: 780, filterSpan: 2800, filterQ: 3.4, drive: 2.8, gainBase: 0.34, gainSpan: 0.18,
          exFreqMin: 540, exFreqSpan: 1500, exGainBase: 0.16, exGainSpan: 0.18,
        },
        diablo: {
          baseHz: 96, revSpanHz: 235, gearStepHz: 26, gears: 6, harmRatio: 1.494,
          filterMin: 640, filterSpan: 2300, filterQ: 4.1, drive: 3.4, gainBase: 0.36, gainSpan: 0.18,
          exFreqMin: 440, exFreqSpan: 1250, exGainBase: 0.18, exGainSpan: 0.18,
          lopeAmp: 3.4, lopeRate: 28,
        },
        infernus: {
          baseHz: 108, revSpanHz: 255, gearStepHz: 28, gears: 7, harmRatio: 1.667,
          filterMin: 720, filterSpan: 2500, filterQ: 3.1, drive: 2.4, gainBase: 0.33, gainSpan: 0.17,
          exFreqMin: 560, exFreqSpan: 1450, exGainBase: 0.15, exGainSpan: 0.18,
          turboWhine: true,
        },
        aston: {
          baseHz: 78, revSpanHz: 175, gearStepHz: 20, gears: 6, harmRatio: 1.252,
          filterMin: 540, filterSpan: 1850, filterQ: 3.5, drive: 3.0, gainBase: 0.34, gainSpan: 0.17,
          exFreqMin: 380, exFreqSpan: 1050, exGainBase: 0.17, exGainSpan: 0.17,
          turboWhine: true,
        },
        c63: {
          baseHz: 62, revSpanHz: 138, gearStepHz: 17, gears: 6, harmRatio: 1.505,
          filterMin: 460, filterSpan: 1550, filterQ: 3.8, drive: 3.6, gainBase: 0.36, gainSpan: 0.17,
          exFreqMin: 280, exFreqSpan: 820, exGainBase: 0.2, exGainSpan: 0.17,
          lopeAmp: 4.8, lopeRate: 29,
        },
        hellcat: {
          baseHz: 56, revSpanHz: 118, gearStepHz: 15, gears: 7, harmRatio: 4.65,
          filterMin: 480, filterSpan: 1950, filterQ: 4.0, drive: 3.5, gainBase: 0.36, gainSpan: 0.18,
          exFreqMin: 320, exFreqSpan: 980, exGainBase: 0.2, exGainSpan: 0.18,
          osc1Type: 'sawtooth', osc2Type: 'sine', lopeAmp: 4.5, lopeRate: 25, turboWhine: true,
        },
        cuda: {
          baseHz: 52, revSpanHz: 105, gearStepHz: 14, gears: 4, harmRatio: 1.502,
          filterMin: 390, filterSpan: 1250, filterQ: 4.3, drive: 4.2, gainBase: 0.38, gainSpan: 0.18,
          exFreqMin: 220, exFreqSpan: 640, exGainBase: 0.22, exGainSpan: 0.17,
          lopeAmp: 7.5, lopeRate: 17,
        },
        muscle: {
          baseHz: 58, revSpanHz: 112, gearStepHz: 13, gears: 4, harmRatio: 2.01,
          filterMin: 420, filterSpan: 1350, filterQ: 3.6, drive: 3.8, gainBase: 0.36, gainSpan: 0.17,
          exFreqMin: 240, exFreqSpan: 680, exGainBase: 0.2, exGainSpan: 0.16,
          lopeAmp: 5.5, lopeRate: 22,
        },
        dominator: {
          baseHz: 68, revSpanHz: 148, gearStepHz: 16, gears: 6, harmRatio: 1.508,
          filterMin: 500, filterSpan: 1680, filterQ: 3.2, drive: 3.1, gainBase: 0.35, gainSpan: 0.17,
          exFreqMin: 310, exFreqSpan: 860, exGainBase: 0.18, exGainSpan: 0.16,
          lopeAmp: 3.6, lopeRate: 27,
        },
        sabre: {
          baseHz: 54, revSpanHz: 108, gearStepHz: 13, gears: 4, harmRatio: 1.335,
          filterMin: 380, filterSpan: 1200, filterQ: 3.5, drive: 3.7, gainBase: 0.35, gainSpan: 0.16,
          exFreqMin: 230, exFreqSpan: 620, exGainBase: 0.2, exGainSpan: 0.16,
          lopeAmp: 5.2, lopeRate: 20,
        },
        voodoo: {
          baseHz: 46, revSpanHz: 85, gearStepHz: 11, gears: 4, harmRatio: 2.02,
          filterMin: 340, filterSpan: 950, filterQ: 2.8, drive: 2.4, gainBase: 0.34, gainSpan: 0.15,
          exFreqMin: 200, exFreqSpan: 520, exGainBase: 0.18, exGainSpan: 0.14,
          osc1Type: 'triangle', osc2Type: 'sawtooth', lopeAmp: 4.5, lopeRate: 15,
        },
        banshee: {
          baseHz: 86, revSpanHz: 195, gearStepHz: 21, gears: 6, harmRatio: 1.67,
          filterMin: 580, filterSpan: 1950, filterQ: 3.2, drive: 2.7, gainBase: 0.34, gainSpan: 0.16,
          exFreqMin: 420, exFreqSpan: 1120, exGainBase: 0.16, exGainSpan: 0.16,
          turboWhine: true,
        },
        comet: {
          baseHz: 92, revSpanHz: 202, gearStepHz: 22, gears: 6, harmRatio: 1.334,
          filterMin: 620, filterSpan: 2100, filterQ: 4.6, drive: 2.9, gainBase: 0.34, gainSpan: 0.16,
          exFreqMin: 440, exFreqSpan: 1180, exGainBase: 0.15, exGainSpan: 0.15,
        },
        kuruma: {
          baseHz: 74, revSpanHz: 165, gearStepHz: 18, gears: 5, harmRatio: 2.005,
          filterMin: 520, filterSpan: 1750, filterQ: 3.7, drive: 3.0, gainBase: 0.33, gainSpan: 0.16,
          exFreqMin: 360, exFreqSpan: 980, exGainBase: 0.16, exGainSpan: 0.16,
          turboWhine: true,
        },
        taxi: {
          baseHz: 68, revSpanHz: 112, gearStepHz: 12, gears: 5, harmRatio: 1.503,
          filterMin: 410, filterSpan: 1150, filterQ: 2.1, drive: 1.5, gainBase: 0.28, gainSpan: 0.14,
          exFreqMin: 260, exFreqSpan: 640, exGainBase: 0.12, exGainSpan: 0.13,
          osc1Type: 'triangle', osc2Type: 'sawtooth',
        },
        cruiser: {
          baseHz: 64, revSpanHz: 140, gearStepHz: 15, gears: 5, harmRatio: 1.506,
          filterMin: 460, filterSpan: 1450, filterQ: 2.9, drive: 2.5, gainBase: 0.33, gainSpan: 0.16,
          exFreqMin: 290, exFreqSpan: 780, exGainBase: 0.16, exGainSpan: 0.15,
          lopeAmp: 2.5, lopeRate: 30,
        },
        rancher: {
          baseHz: 55, revSpanHz: 95, gearStepHz: 11, gears: 5, harmRatio: 1.498,
          filterMin: 360, filterSpan: 980, filterQ: 3.1, drive: 3.0, gainBase: 0.34, gainSpan: 0.15,
          exFreqMin: 220, exFreqSpan: 580, exGainBase: 0.18, exGainSpan: 0.14,
          lopeAmp: 3.4, lopeRate: 21,
        },
        tractor: {
          baseHz: 58, revSpanHz: 75, gearStepHz: 0, gears: 1, harmRatio: 1.5,
          filterMin: 480, filterSpan: 920, filterQ: 3.6, drive: 4.4, gainBase: 0.42, gainSpan: 0.18,
          exFreqMin: 280, exFreqSpan: 480, exGainBase: 0.26, exGainSpan: 0.16,
          osc1Type: 'sawtooth', osc2Type: 'square', chugRateBase: 7.5, chugRateSpan: 17,
        },
        kamaz: {
          baseHz: 50, revSpanHz: 95, gearStepHz: 10, gears: 6, harmRatio: 3.2,
          filterMin: 400, filterSpan: 1350, filterQ: 3.8, drive: 4.0, gainBase: 0.38, gainSpan: 0.17,
          exFreqMin: 260, exFreqSpan: 760, exGainBase: 0.24, exGainSpan: 0.17,
          osc1Type: 'sawtooth', osc2Type: 'square', turboWhine: true,
        },
        truck: {
          baseHz: 48, revSpanHz: 78, gearStepHz: 8, gears: 6, harmRatio: 1.26,
          filterMin: 340, filterSpan: 880, filterQ: 3.2, drive: 3.6, gainBase: 0.37, gainSpan: 0.16,
          exFreqMin: 210, exFreqSpan: 540, exGainBase: 0.22, exGainSpan: 0.15,
          osc1Type: 'square', osc2Type: 'sawtooth', lopeAmp: 2.8, lopeRate: 18,
        },
        bus: {
          baseHz: 140, revSpanHz: 320, gearStepHz: 0, gears: 1, harmRatio: 2.0,
          filterMin: 720, filterSpan: 1850, filterQ: 2.0, drive: 1.2, gainBase: 0.3, gainSpan: 0.15,
          exFreqMin: 560, exFreqSpan: 960, exGainBase: 0.14, exGainSpan: 0.13,
          osc1Type: 'triangle', osc2Type: 'sine',
        },
        nrg500: {
          baseHz: 130, revSpanHz: 295, gearStepHz: 30, gears: 6, harmRatio: 2.005,
          filterMin: 820, filterSpan: 2900, filterQ: 3.8, drive: 2.6, gainBase: 0.34, gainSpan: 0.17,
          exFreqMin: 680, exFreqSpan: 1550, exGainBase: 0.16, exGainSpan: 0.17,
        },
        sanchez: {
          baseHz: 98, revSpanHz: 190, gearStepHz: 20, gears: 5, harmRatio: 1.25,
          filterMin: 620, filterSpan: 1850, filterQ: 4.5, drive: 4.0, gainBase: 0.35, gainSpan: 0.16,
          exFreqMin: 520, exFreqSpan: 1120, exGainBase: 0.18, exGainSpan: 0.16,
          osc1Type: 'square', osc2Type: 'sawtooth',
        },
        cycle: {
          baseHz: 520, revSpanHz: 420, gearStepHz: 0, gears: 1, harmRatio: 1.8,
          filterMin: 1200, filterSpan: 1600, filterQ: 2.4, drive: 1.1, gainBase: 0.08, gainSpan: 0.11,
          exFreqMin: 850, exFreqSpan: 1400, exGainBase: 0.09, exGainSpan: 0.15,
          osc1Type: 'triangle', osc2Type: 'sine', isCycle: true,
        },
        ship: {
          baseHz: 46, revSpanHz: 56, gearStepHz: 0, gears: 1, harmRatio: 1.5,
          filterMin: 310, filterSpan: 620, filterQ: 2.6, drive: 2.2, gainBase: 0.35, gainSpan: 0.15,
          exFreqMin: 380, exFreqSpan: 860, exGainBase: 0.2, exGainSpan: 0.2,
          osc1Type: 'triangle', osc2Type: 'sawtooth',
        },
        aeroplane: {
          baseHz: 105, revSpanHz: 220, gearStepHz: 0, gears: 1, harmRatio: 2.8,
          filterMin: 740, filterSpan: 2400, filterQ: 2.6, drive: 2.0, gainBase: 0.32, gainSpan: 0.17,
          exFreqMin: 880, exFreqSpan: 1950, exGainBase: 0.26, exGainSpan: 0.24,
          turboWhine: true,
        },
        train: {
          baseHz: 54, revSpanHz: 62, gearStepHz: 0, gears: 1, harmRatio: 1.5,
          filterMin: 360, filterSpan: 720, filterQ: 3.0, drive: 3.2, gainBase: 0.36, gainSpan: 0.15,
          exFreqMin: 320, exFreqSpan: 680, exGainBase: 0.18, exGainSpan: 0.18,
          chugRateBase: 3.2, chugRateSpan: 11,
        },
        metro: {
          baseHz: 160, revSpanHz: 380, gearStepHz: 0, gears: 1, harmRatio: 1.5,
          filterMin: 820, filterSpan: 2200, filterQ: 2.2, drive: 1.1, gainBase: 0.3, gainSpan: 0.15,
          exFreqMin: 680, exFreqSpan: 1350, exGainBase: 0.12, exGainSpan: 0.14,
          osc1Type: 'triangle', osc2Type: 'sine',
        },
      };

      const prof = PROFILES[kind] ?? PROFILES.kuruma;

      // Switch oscillator waveforms & overdrive character when entering a different vehicle
      if (this.lastVehicleSoundKind !== kind) {
        this.lastVehicleSoundKind = kind;
        this.engineOsc1.type = prof.osc1Type ?? 'sawtooth';
        this.engineOsc2.type = prof.osc2Type ?? 'sawtooth';
        this.engineFilter.Q.setTargetAtTime(prof.filterQ, now, 0.04);
        if (this.engineShaper) {
          const curve = new Float32Array(256);
          for (let i = 0; i < 256; i++) {
            const x = (i * 2) / 256 - 1;
            curve[i] = Math.tanh(x * prof.drive);
          }
          this.engineShaper.curve = curve;
        }
      }

      const gears = prof.gears;
      const gear = gears > 1 ? Math.min(gears, Math.max(1, Math.floor(s * (gears - 0.5)) + 1)) : 1;
      if (gears > 1 && gear > this.prevGear && s > 0.2) {
        this.gearShiftTimer = 0.13;
        if (s > 0.52 && !this.muted && this.vehicleVolume > 0.01) {
          this.spawnNoiseBurst(
            now,
            prof.turboWhine ? 0.09 : 0.065,
            0.22,
            prof.turboWhine ? 'bandpass' : 'lowpass',
            prof.turboWhine ? 2400 : 420,
            prof.turboWhine ? 1100 : 120,
            prof.turboWhine ? 2.6 : 1.4,
            true,
            this.vehicleBus ?? undefined
          );
        }
      }
      this.prevGear = gear;
      if (this.gearShiftTimer > 0) this.gearShiftTimer = Math.max(0, this.gearShiftTimer - dt);

      const gearSpan = gears > 1 ? 1 / (gears - 0.5) : 1;
      const inGearPct =
        gears > 1 ? Math.max(0, Math.min(1.15, (s - (gear - 1) * gearSpan) / gearSpan)) : s;
      const shiftDip = this.gearShiftTimer > 0 ? 0.84 : 1.0;

      const lope =
        prof.lopeAmp && prof.lopeRate
          ? Math.sin(now * prof.lopeRate) * (1 - Math.min(1, s * 1.9)) * prof.lopeAmp
          : 0;

      let chugPulse = 1;
      let chugFreqJitter = 0;
      if (prof.chugRateBase && prof.chugRateSpan) {
        const chugRate = prof.chugRateBase + s * prof.chugRateSpan;
        chugPulse = 0.68 + 0.32 * Math.sin(now * chugRate * Math.PI * 2);
        chugFreqJitter = Math.sin(now * chugRate * Math.PI) * 3.6;
      } else if (prof.isCycle) {
        chugPulse = s > 0.04 && Math.sin(now * (14 + s * 38)) > 0.72 ? 1 : 0.15;
      }

      const baseFreq =
        (prof.baseHz + inGearPct * prof.revSpanHz + (gear - 1) * prof.gearStepHz) * shiftDip +
        lope +
        chugFreqJitter;
      const turboSpool = prof.turboWhine ? s * 0.12 : 0;

      this.engineOsc1.frequency.setTargetAtTime(baseFreq, now, 0.04);
      this.engineOsc2.frequency.setTargetAtTime(
        baseFreq * (prof.harmRatio + turboSpool),
        now,
        0.04
      );
      this.engineSubOsc.frequency.setTargetAtTime(
        prof.isCycle ? 55 : baseFreq * 0.5,
        now,
        0.045
      );
      this.engineFilter.frequency.setTargetAtTime(
        prof.filterMin + inGearPct * prof.filterSpan + s * 220,
        now,
        0.045
      );
      this.engineGain.gain.setTargetAtTime(
        (prof.gainBase + s * prof.gainSpan) * chugPulse,
        now,
        0.03
      );

      if (this.exhaustNoiseGain && this.exhaustNoiseFilter) {
        this.exhaustNoiseFilter.frequency.setTargetAtTime(
          prof.exFreqMin + s * prof.exFreqSpan,
          now,
          0.06
        );
        this.exhaustNoiseGain.gain.setTargetAtTime(
          (prof.exGainBase + s * prof.exGainSpan) * (prof.isCycle ? 1 : chugPulse),
          now,
          0.05
        );
      }
    } else {
      this.prevGear = 1;
      this.lastVehicleSoundKind = '';
      this.engineGain.gain.setTargetAtTime(0, now, 0.08);
      if (this.exhaustNoiseGain) {
        this.exhaustNoiseGain.gain.setTargetAtTime(0, now, 0.08);
      }
    }

    // Helicopter twin-blade wash + turbine
    if (this.rotorNoiseGain && this.rotorTurbineOsc && this.rotorTurbineGain) {
      if (inVehicle && isHelicopter) {
        this.rotorPhase += dt * (31 + s * 13);
        const bladeWave = 0.5 + 0.5 * Math.sin(this.rotorPhase);
        const chop = 0.24 + Math.pow(bladeWave, 2.2) * 0.34;
        this.rotorNoiseGain.gain.setTargetAtTime(chop, now, 0.015);
        this.rotorTurbineOsc.frequency.setTargetAtTime(360 + s * 140, now, 0.08);
        this.rotorTurbineGain.gain.setTargetAtTime(0.075 + s * 0.04, now, 0.08);
      } else {
        this.rotorNoiseGain.gain.setTargetAtTime(0, now, 0.09);
        this.rotorTurbineGain.gain.setTargetAtTime(0, now, 0.09);
      }
    }

    // Tire screech with dynamic frequency warble
    if (this.driftGain && this.driftFilter) {
      const screeching = inVehicle && !isHelicopter && drifting;
      if (screeching) {
        this.driftFilter.frequency.setTargetAtTime(1750 + Math.sin(now * 19) * 260, now, 0.04);
      }
      this.driftGain.gain.setTargetAtTime(screeching ? 0.17 : 0, now, 0.045);
    }

    // Dual-mode LSPD Police Siren (Wail when far, rapid Yelp when closing in!)
    if (this.sirenOsc1 && this.sirenOsc2 && this.sirenGain) {
      if (policeProximity > 0.05) {
        const yelpMode = policeProximity > 0.58;
        this.sirenPhase += dt * (yelpMode ? 11.5 : 3.2);
        const sweep = 0.5 + 0.5 * Math.sin(this.sirenPhase);
        const freq = yelpMode ? 680 + sweep * 780 : 620 + sweep * 660;
        this.sirenOsc1.frequency.setTargetAtTime(freq, now, 0.025);
        this.sirenOsc2.frequency.setTargetAtTime(freq * 1.5, now, 0.025);
        this.sirenGain.gain.setTargetAtTime(0.095 * Math.min(1, policeProximity), now, 0.07);
      } else {
        this.sirenGain.gain.setTargetAtTime(0, now, 0.1);
      }
    }

    // Rainstorm ambience
    if (this.rainGain) {
      this.rainGain.gain.setTargetAtTime(isRaining ? (inVehicle ? 0.04 : 0.075) : 0, now, 0.3);
    }
  }

  public playGunshot(kind: 'pistol' | 'smg' | 'shotgun' | 'rifle' | 'rpg' = 'pistol'): void {
    this.unlock();
    if (!this.ctx || !this.outBus || this.muted) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    const now = this.ctx.currentTime;
    const jitter = 0.94 + Math.random() * 0.12;

    // Loud, full-range tractor diesel chug-bark for all weapons (audible on all speakers!)
    const chugCount = kind === 'rpg' ? 4 : kind === 'shotgun' ? 3 : kind === 'smg' ? 2 : 3;
    const step = kind === 'rpg' ? 0.08 : kind === 'smg' ? 0.045 : 0.062;
    const peakGain =
      kind === 'rpg' ? 0.72 : kind === 'shotgun' ? 0.68 : kind === 'rifle' ? 0.58 : 0.55;

    for (let i = 0; i < chugCount; i++) {
      const t = now + i * step;
      // Audible diesel exhaust bark / pop (380..1500 Hz)
      this.spawnNoiseBurst(
        t,
        0.095,
        peakGain * (i === 0 ? 1 : 0.78),
        'bandpass',
        1450 * jitter,
        420,
        1.4,
        true
      );

      // Tractor diesel cylinder thump (115 Hz -> 48 Hz through open 1500 Hz lowpass)
      const chug = this.ctx.createOscillator();
      const chugFilter = this.ctx.createBiquadFilter();
      const chugGain = this.ctx.createGain();
      chug.type = i % 2 === 0 ? 'sawtooth' : 'square';
      chug.frequency.setValueAtTime((115 - i * 10) * jitter, t);
      chug.frequency.exponentialRampToValueAtTime(48, t + 0.11);

      chugFilter.type = 'lowpass';
      chugFilter.frequency.setValueAtTime(1550, t);
      chugFilter.frequency.exponentialRampToValueAtTime(340, t + 0.11);
      chugFilter.Q.value = 2.6;

      chugGain.gain.setValueAtTime(peakGain * (i === 0 ? 0.92 : 0.72), t);
      chugGain.gain.exponentialRampToValueAtTime(0.001, t + 0.125);

      chug.connect(chugFilter);
      chugFilter.connect(chugGain);
      chugGain.connect(this.outBus);
      chug.start(t);
      chug.stop(t + 0.13);
    }
  }

  public playExplosion(): void {
    if (!this.ctx || !this.outBus || this.muted) return;
    const now = this.ctx.currentTime;

    // 1) Initial detonation flash crack
    this.spawnNoiseBurst(now, 0.22, 0.72, 'highpass', 950, 220, 0.6, false);
    // 2) Rolling fiery rumble tail
    this.spawnNoiseBurst(now + 0.02, 1.25, 0.68, 'lowpass', 1400, 110, 0.85, true);
    // 3) Falling debris crackle
    this.spawnNoiseBurst(now + 0.18, 0.65, 0.22, 'bandpass', 2400, 850, 1.8, false);

    // 4) Sub-bass shockwave punch
    const sub = this.ctx.createOscillator();
    const sg = this.ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(92, now);
    sub.frequency.exponentialRampToValueAtTime(18, now + 0.85);
    sg.gain.setValueAtTime(0.62, now);
    sg.gain.exponentialRampToValueAtTime(0.001, now + 0.95);
    sub.connect(sg);
    sg.connect(this.outBus);
    sub.start(now);
    sub.stop(now + 1.0);
  }

  public playCharacterSwitch(): void {
    if (!this.ctx || !this.outBus || this.muted) return;
    const now = this.ctx.currentTime;
    // Iconic GTA V 3-step zoom bass thump
    [0, 0.24, 0.5].forEach((offset, i) => {
      const osc = this.ctx!.createOscillator();
      const g = this.ctx!.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(90 + i * 24, now + offset);
      osc.frequency.exponentialRampToValueAtTime(32, now + offset + 0.18);
      g.gain.setValueAtTime(0.32, now + offset);
      g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.22);
      osc.connect(g);
      g.connect(this.outBus!);
      osc.start(now + offset);
      osc.stop(now + offset + 0.24);
      this.spawnNoiseBurst(now + offset, 0.08, 0.12, 'lowpass', 420, 140, 1.0, true);
    });
  }

  public playSpecialAbility(activate: boolean): void {
    if (!this.ctx || !this.outBus || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(activate ? 420 : 190, now);
    osc.frequency.exponentialRampToValueAtTime(activate ? 140 : 380, now + 0.34);
    g.gain.setValueAtTime(0.24, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    osc.connect(g);
    g.connect(this.outBus);
    osc.start(now);
    osc.stop(now + 0.4);
  }

  public playPhoneBeep(): void {
    if (!this.ctx || !this.outBus || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.exponentialRampToValueAtTime(1180, now + 0.06);
    g.gain.setValueAtTime(0.1, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.connect(g);
    g.connect(this.outBus);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  public playCheatChime(): void {
    if (!this.ctx || !this.outBus || this.muted) return;
    const now = this.ctx.currentTime;
    [440, 554.37, 659.25, 880].forEach((freq, i) => {
      const osc = this.ctx!.createOscillator();
      const g = this.ctx!.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.06);
      g.gain.setValueAtTime(0.14, now + i * 0.06);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.26);
      osc.connect(g);
      g.connect(this.outBus!);
      osc.start(now + i * 0.06);
      osc.stop(now + i * 0.06 + 0.28);
    });
  }

  public playHydraulics(): void {
    const dest = this.vehicleBus ?? this.outBus;
    if (!this.ctx || !dest || this.muted || this.vehicleVolume <= 0.01) return;
    const now = this.ctx.currentTime;
    this.spawnNoiseBurst(now, 0.2, 0.2, 'bandpass', 1400, 3200, 3.0, false, dest);
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.1);
    osc.frequency.exponentialRampToValueAtTime(200, now + 0.22);
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.connect(g);
    g.connect(dest);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  public playHorn(): void {
    const dest = this.vehicleBus ?? this.outBus;
    if (!this.ctx || !dest || this.muted || this.vehicleVolume <= 0.01) return;
    const now = this.ctx.currentTime;
    const filt = this.ctx.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.value = 920;
    filt.Q.value = 1.1;
    filt.connect(dest);

    [349.23, 440].forEach((freq) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.14, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
      osc.connect(gain);
      gain.connect(filt);
      osc.start(now);
      osc.stop(now + 0.38);
    });
  }

  public playImpact(strength = 0.6): void {
    if (!this.ctx || !this.outBus || this.muted) return;
    const now = this.ctx.currentTime;
    const s = Math.max(0.2, Math.min(1, strength));

    // 1) Heavy chassis thud
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(105 + s * 45, now);
    osc.frequency.exponentialRampToValueAtTime(28, now + 0.18);
    gain.gain.setValueAtTime(0.18 + s * 0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.21);
    osc.connect(gain);
    gain.connect(this.outBus);
    osc.start(now);
    osc.stop(now + 0.22);

    // 2) Realistic sheet-metal crunch noise
    this.spawnNoiseBurst(now, 0.14 + s * 0.12, 0.22 + s * 0.28, 'bandpass', 1200, 320, 1.3, false);

    // 3) Glass/debris tinkle on hard crashes
    if (s > 0.55) {
      this.spawnNoiseBurst(now + 0.03, 0.18, 0.12 * s, 'highpass', 3800, 2600, 1.5, false);
    }
  }

  public playDoorSlam(): void {
    const dest = this.vehicleBus ?? this.outBus;
    if (!this.ctx || !dest || this.muted || this.vehicleVolume <= 0.01) return;
    const now = this.ctx.currentTime;
    // Two-stage realistic car door: metallic latch click -> cushioned heavy cabin thud
    this.spawnNoiseBurst(now, 0.028, 0.14, 'bandpass', 2600, 1500, 3.0, false, dest);

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(118, now + 0.026);
    osc.frequency.exponentialRampToValueAtTime(36, now + 0.12);
    gain.gain.setValueAtTime(0.26, now + 0.026);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.135);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(now + 0.026);
    osc.stop(now + 0.145);

    this.spawnNoiseBurst(now + 0.026, 0.08, 0.16, 'lowpass', 480, 140, 1.1, true, dest);
  }

  public playPickup(): void {
    if (!this.ctx || !this.outBus || this.muted) return;
    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.055);
      gain.gain.setValueAtTime(0.13, now + i * 0.055);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.055 + 0.22);
      osc.connect(gain);
      gain.connect(this.outBus!);
      osc.start(now + i * 0.055);
      osc.stop(now + i * 0.055 + 0.24);
    });
  }

  public playRomanceChime(): void {
    if (!this.ctx || !this.outBus || this.muted) return;
    const now = this.ctx.currentTime;
    // Warm romantic major-7th harp arpeggio
    [392.0, 493.88, 587.33, 739.99, 783.99].forEach((freq, i) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.075);
      gain.gain.setValueAtTime(0.001, now + i * 0.075);
      gain.gain.linearRampToValueAtTime(0.14, now + i * 0.075 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.075 + 0.55);
      osc.connect(gain);
      gain.connect(this.outBus!);
      osc.start(now + i * 0.075);
      osc.stop(now + i * 0.075 + 0.58);
    });
  }

  public playMissionPassed(): void {
    if (!this.ctx || !this.outBus || this.muted) return;
    const now = this.ctx.currentTime;
    const notes = [
      { f: 220, t: 0, d: 0.25 },
      { f: 261.63, t: 0.14, d: 0.25 },
      { f: 329.63, t: 0.28, d: 0.35 },
      { f: 392.0, t: 0.44, d: 0.65 },
      { f: 523.25, t: 0.44, d: 0.65 },
    ];
    notes.forEach(({ f, t, d }) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = 'sawtooth';
      const filter = this.ctx!.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 1450;

      osc.frequency.setValueAtTime(f, now + t);
      gain.gain.setValueAtTime(0.001, now + t);
      gain.gain.linearRampToValueAtTime(0.14, now + t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + t + d);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.outBus!);
      osc.start(now + t);
      osc.stop(now + t + d + 0.05);
    });
  }

  public playSpray(): void {
    if (!this.ctx || !this.outBus || this.muted) return;
    const now = this.ctx.currentTime;
    // Realistic aerosol spray hiss + chime
    this.spawnNoiseBurst(now, 0.48, 0.26, 'bandpass', 3400, 2600, 1.2, false);
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.35);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
    osc.connect(gain);
    gain.connect(this.outBus);
    osc.start(now);
    osc.stop(now + 0.42);
  }

  public playFootstep(): void {
    if (!this.ctx || !this.outBus || this.muted) return;
    const now = this.ctx.currentTime;
    const pitch = 0.88 + Math.random() * 0.24;
    // Crisp asphalt sneaker scuff + soft heel impact
    this.spawnNoiseBurst(now, 0.048, 0.075, 'bandpass', 950 * pitch, 420, 1.4, true);
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(92 * pitch, now);
    osc.frequency.exponentialRampToValueAtTime(36, now + 0.042);
    gain.gain.setValueAtTime(0.065, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.048);
    osc.connect(gain);
    gain.connect(this.outBus);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  private startRadioLoop(): void {
    this.stopRadioLoop();

    const configs: Record<Exclude<RadioStationId, 0>, StationPattern> = {
      1: {
        // Radio Los Palma: 94 BPM West Coast G-Funk
        ms: 158,
        kick: [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 1],
        snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
        hat: [1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 2, 0],
        bass: [65.41, 0, 0, 65.41, 77.78, 0, 87.31, 0, 98.0, 0, 87.31, 0, 77.78, 0, 73.42, 0],
        lead: [0, 0, 523.25, 0, 0, 0, 622.25, 587.33, 0, 0, 523.25, 0, 466.16, 0, 392.0, 0],
        chords: {
          0: [261.63, 311.13, 392.0],
          8: [233.08, 293.66, 349.23],
        },
        leadWave: 'sine',
        bassWave: 'sawtooth',
        bassCutoff: 340,
        leadCutoff: 2400,
        chordWave: 'triangle',
      },
      2: {
        // Bounce FM: 116 BPM Funk & Disco Groove
        ms: 129,
        kick: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0],
        snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
        hat: [1, 1, 2, 1, 1, 1, 2, 1, 1, 1, 2, 1, 1, 1, 2, 1],
        bass: [82.41, 0, 164.81, 0, 98.0, 0, 110.0, 0, 73.42, 0, 146.83, 0, 82.41, 98.0, 110.0, 0],
        lead: [329.63, 0, 392.0, 440.0, 0, 392.0, 0, 329.63, 293.66, 0, 329.63, 392.0, 0, 440.0, 493.88, 0],
        chords: {
          0: [329.63, 392.0, 493.88],
          6: [329.63, 392.0, 493.88],
          8: [293.66, 369.99, 440.0],
          14: [329.63, 392.0, 493.88],
        },
        leadWave: 'triangle',
        bassWave: 'sawtooth',
        bassCutoff: 520,
        leadCutoff: 2600,
        chordWave: 'sawtooth',
      },
      3: {
        // K-Desert: 108 BPM Driving Highway Rock
        ms: 138,
        kick: [1, 0, 1, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0],
        snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1],
        hat: [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 2, 0],
        bass: [73.42, 73.42, 110.0, 73.42, 73.42, 0, 110.0, 98.0, 82.41, 82.41, 123.47, 82.41, 82.41, 0, 98.0, 0],
        lead: [293.66, 0, 369.99, 0, 440.0, 369.99, 0, 293.66, 329.63, 0, 392.0, 0, 493.88, 0, 440.0, 0],
        chords: {
          0: [146.83, 220.0, 293.66],
          4: [146.83, 220.0, 293.66],
          8: [164.81, 246.94, 329.63],
          12: [196.0, 293.66, 392.0],
        },
        leadWave: 'sawtooth',
        bassWave: 'sawtooth',
        bassCutoff: 440,
        leadCutoff: 1900,
        chordWave: 'sawtooth',
      },
      4: {
        // Vinewood FM: 118 BPM 80s Neon Synthwave
        ms: 127,
        kick: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0],
        snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
        hat: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1],
        bass: [55.0, 55.0, 110.0, 55.0, 55.0, 55.0, 110.0, 55.0, 65.41, 65.41, 130.81, 65.41, 73.42, 73.42, 146.83, 73.42],
        lead: [440.0, 523.25, 659.25, 523.25, 440.0, 523.25, 659.25, 783.99, 523.25, 659.25, 783.99, 659.25, 587.33, 659.25, 783.99, 880.0],
        chords: {
          0: [220.0, 261.63, 329.63],
          8: [261.63, 329.63, 392.0],
          12: [293.66, 349.23, 440.0],
        },
        leadWave: 'sawtooth',
        bassWave: 'sawtooth',
        bassCutoff: 580,
        leadCutoff: 2800,
        chordWave: 'triangle',
      },
      5: {
        // Club Palma: 124 BPM Deep House
        ms: 121,
        kick: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0],
        snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
        hat: [0, 0, 2, 0, 0, 0, 2, 0, 0, 0, 2, 0, 0, 0, 2, 1],
        bass: [61.74, 0, 0, 61.74, 0, 0, 73.42, 0, 82.41, 0, 0, 73.42, 0, 0, 65.41, 0],
        lead: [0, 0, 0, 392.0, 0, 0, 369.99, 0, 0, 0, 329.63, 0, 0, 293.66, 0, 0],
        chords: {
          0: [246.94, 293.66, 369.99, 440.0],
          3: [246.94, 293.66, 369.99, 440.0],
          6: [220.0, 261.63, 329.63, 392.0],
          10: [220.0, 261.63, 329.63, 392.0],
        },
        leadWave: 'sine',
        bassWave: 'triangle',
        bassCutoff: 320,
        leadCutoff: 1900,
        chordWave: 'triangle',
      },
      6: {
        // Sunset Lo-Fi: 84 BPM Coastal Chill Beats
        ms: 178,
        kick: [1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0],
        snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
        hat: [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1],
        bass: [65.41, 0, 0, 0, 0, 0, 73.42, 0, 87.31, 0, 0, 0, 0, 0, 73.42, 0],
        lead: [523.25, 0, 0, 659.25, 0, 587.33, 0, 0, 440.0, 0, 0, 523.25, 0, 392.0, 0, 0],
        chords: {
          0: [261.63, 329.63, 392.0, 493.88],
          8: [220.0, 261.63, 329.63, 392.0],
        },
        leadWave: 'sine',
        bassWave: 'sine',
        bassCutoff: 280,
        leadCutoff: 1400,
        chordWave: 'sine',
      },
    };

    const st = this.radioStation;
    if (st === 0) return;
    const cfg = configs[st];

    this.radioTimer = window.setInterval(() => {
      if (!this.ctx || !this.radioGain || this.muted || this.radioStation === 0) return;
      const now = this.ctx.currentTime;
      const step = this.radioStep % 16;
      const bar = Math.floor(this.radioStep / 16) % 4;
      this.radioStep++;

      // 1) Punchy Kick Drum
      if (cfg.kick[step]) {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(st === 5 ? 128 : 118, now);
        osc.frequency.exponentialRampToValueAtTime(38, now + 0.12);
        g.gain.setValueAtTime(0.36, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.145);
        osc.connect(g);
        g.connect(this.radioGain);
        osc.start(now);
        osc.stop(now + 0.16);
      }

      // 2) Crisp Noise-Layered Snare / Clap
      if (cfg.snare[step]) {
        const snareTone = this.ctx.createOscillator();
        const sg = this.ctx.createGain();
        snareTone.type = 'triangle';
        snareTone.frequency.setValueAtTime(215, now);
        snareTone.frequency.exponentialRampToValueAtTime(115, now + 0.07);
        sg.gain.setValueAtTime(0.14, now);
        sg.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        snareTone.connect(sg);
        sg.connect(this.radioGain);
        snareTone.start(now);
        snareTone.stop(now + 0.09);

        this.spawnNoiseBurst(
          now,
          st === 4 ? 0.18 : 0.11,
          st === 6 ? 0.13 : 0.21,
          'bandpass',
          st === 3 ? 1900 : 2500,
          1200,
          0.9,
          false,
          this.radioGain
        );
      }

      // 3) Hi-Hats (Closed & Open Shimmer)
      const hatVal = cfg.hat[step];
      if (hatVal > 0) {
        this.spawnNoiseBurst(
          now,
          hatVal === 2 ? 0.13 : 0.032,
          hatVal === 2 ? 0.085 : 0.055,
          'highpass',
          7200,
          6400,
          1.2,
          false,
          this.radioGain
        );
      }

      // 4) Warm Chords / Pads
      const chord = cfg.chords[step];
      if (chord) {
        const chordDur = st === 6 ? 0.85 : st === 4 ? 0.65 : st === 2 ? 0.18 : 0.36;
        chord.forEach((freq) => {
          const osc = this.ctx!.createOscillator();
          const filt = this.ctx!.createBiquadFilter();
          const g = this.ctx!.createGain();
          osc.type = cfg.chordWave;
          osc.frequency.setValueAtTime(freq, now);
          filt.type = 'lowpass';
          filt.frequency.value = st === 3 ? 1200 : st === 6 ? 950 : 1650;
          g.gain.setValueAtTime(0.001, now);
          g.gain.linearRampToValueAtTime(0.048, now + 0.018);
          g.gain.exponentialRampToValueAtTime(0.001, now + chordDur);
          osc.connect(filt);
          filt.connect(g);
          g.connect(this.radioGain!);
          osc.start(now);
          osc.stop(now + chordDur + 0.03);
        });
      }

      // 5) Groove Bassline
      const bassFreq = cfg.bass[step];
      if (bassFreq > 0) {
        const osc = this.ctx.createOscillator();
        const filt = this.ctx.createBiquadFilter();
        const g = this.ctx.createGain();
        osc.type = cfg.bassWave;
        // Subtle 4-bar transposition on bar 3 for musical progression!
        const barShift = bar === 3 && (st === 1 || st === 4) ? 0.9438 : 1.0;
        osc.frequency.setValueAtTime(bassFreq * barShift, now);
        filt.type = 'lowpass';
        filt.frequency.setValueAtTime(cfg.bassCutoff * 1.4, now);
        filt.frequency.exponentialRampToValueAtTime(cfg.bassCutoff * 0.65, now + 0.2);
        g.gain.setValueAtTime(0.24, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        osc.connect(filt);
        filt.connect(g);
        g.connect(this.radioGain);
        osc.start(now);
        osc.stop(now + 0.26);
      }

      // 6) Signature Lead Melody
      const leadFreq = cfg.lead[step];
      if (leadFreq > 0 && (bar % 2 === 1 || st === 4 || st === 2 || st === 3)) {
        const osc = this.ctx.createOscillator();
        const filt = this.ctx.createBiquadFilter();
        const g = this.ctx.createGain();
        osc.type = cfg.leadWave;
        osc.frequency.setValueAtTime(st === 1 ? leadFreq * 0.94 : leadFreq, now);
        if (st === 1) {
          osc.frequency.exponentialRampToValueAtTime(leadFreq, now + 0.08);
        }
        filt.type = 'lowpass';
        filt.frequency.value = cfg.leadCutoff;
        g.gain.setValueAtTime(st === 4 ? 0.065 : 0.085, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + (st === 4 ? 0.14 : 0.25));
        osc.connect(filt);
        filt.connect(g);
        g.connect(this.radioGain);
        osc.start(now);
        osc.stop(now + 0.27);
      }
    }, cfg.ms);
  }

  public playGlassClink(): void {
    if (!this.ctx || !this.outBus || this.muted) return;
    const now = this.ctx.currentTime;
    // Sparkling crystal glass clink harmonics + soft fizz
    const freqs = [2420, 3680, 5120];
    freqs.forEach((f, idx) => {
      const osc = this.ctx!.createOscillator();
      const g = this.ctx!.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.exponentialRampToValueAtTime(f * 0.992, now + 0.45);
      const peak = idx === 0 ? 0.14 : idx === 1 ? 0.09 : 0.05;
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(peak, now + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 0.48);
      osc.connect(g);
      g.connect(this.outBus!);
      osc.start(now);
      osc.stop(now + 0.52);
    });
    // Second celebratory clink tap 140ms later
    const osc2 = this.ctx.createOscillator();
    const g2 = this.ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(2680, now + 0.14);
    g2.gain.setValueAtTime(0.001, now + 0.14);
    g2.gain.linearRampToValueAtTime(0.11, now + 0.145);
    g2.gain.exponentialRampToValueAtTime(0.0008, now + 0.55);
    osc2.connect(g2);
    g2.connect(this.outBus);
    osc2.start(now + 0.14);
    osc2.stop(now + 0.58);
  }

  public speakGirlfriendLine(text: string, girlfriendId: 'riya' | 'camila' | 'ananya'): void {
    if (this.muted || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      const synth = window.speechSynthesis;
      synth.cancel();
      const utt = new SpeechSynthesisUtterance(text);
      const voices = synth.getVoices();
      const preferred =
        voices.find(
          (v) =>
            v.lang.startsWith('en') &&
            /female|samantha|victoria|karen|zira|google us english|aria|jenny|veena/i.test(v.name)
        ) || voices.find((v) => v.lang.startsWith('en'));
      if (preferred) utt.voice = preferred;
      utt.pitch = girlfriendId === 'riya' ? 1.18 : girlfriendId === 'camila' ? 1.08 : 1.24;
      utt.rate = girlfriendId === 'camila' ? 1.03 : 0.96;
      utt.volume = 0.85;
      synth.speak(utt);
    } catch {
      // Ignore speech synthesis errors on restricted platforms
    }
  }

  private stopRadioLoop(): void {
    if (this.radioTimer !== null) {
      window.clearInterval(this.radioTimer);
      this.radioTimer = null;
    }
  }

  public dispose(): void {
    this.stopRadioLoop();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
