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

interface ActiveGunshotVoice {
  src: AudioBufferSourceNode;
  gain: GainNode;
  startedAt: number;
  targetGain: number;
  isContinuous: boolean;
  stopScheduled: boolean;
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
  private engineOsc2Gain: GainNode | null = null;
  private engineSubOsc: OscillatorNode | null = null;
  private engineSubGain: GainNode | null = null;
  private engineLfo: OscillatorNode | null = null;
  private engineLfoFreqGain: GainNode | null = null;
  private engineLfoAmpGain: GainNode | null = null;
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

  // Custom gunshot sample buffer & active channel voices
  private rawGunshotPromise: Promise<ArrayBuffer | null> | null = null;
  private gunshotBuffer: AudioBuffer | null = null;
  private gunshotDecodeStarted = false;
  private activeGunshotVoices: Partial<Record<'player' | 'npc', ActiveGunshotVoice>> = {};

  private muted = false;
  private musicVolume = 0.9;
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

  constructor() {
    this.prefetchGunshotSample();
  }

  private prefetchGunshotSample(): void {
    if (typeof window === 'undefined' || this.rawGunshotPromise) return;
    this.rawGunshotPromise = fetch('/sounds/gunshot.mp3')
      .then((res) => (res.ok ? res.arrayBuffer() : null))
      .catch(() => null);
  }

  private ensureGunshotBuffer(): void {
    if (this.gunshotBuffer || this.gunshotDecodeStarted || !this.ctx) return;
    this.prefetchGunshotSample();
    if (!this.rawGunshotPromise) return;
    this.gunshotDecodeStarted = true;
    this.rawGunshotPromise
      .then(async (bytes) => {
        if (!bytes) {
          this.rawGunshotPromise = null;
          this.gunshotDecodeStarted = false;
          return;
        }
        if (!this.ctx) {
          this.gunshotDecodeStarted = false;
          return;
        }
        const decoded = await this.ctx.decodeAudioData(bytes.slice(0));
        this.gunshotBuffer = decoded;
      })
      .catch(() => {
        this.gunshotDecodeStarted = false;
      });
  }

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

      // Dynamics compressor for punchy, loud music & realistic cinematic mix without clipping
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -9;
      comp.knee.value = 16;
      comp.ratio.value = 3.8;
      comp.attack.value = 0.004;
      comp.release.value = 0.16;

      const master = ctx.createGain();
      master.gain.value = this.muted ? 0 : 0.95;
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

      const engLfo = ctx.createOscillator();
      engLfo.type = 'triangle';
      engLfo.frequency.value = 14;
      const engLfoFreqGain = ctx.createGain();
      engLfoFreqGain.gain.value = 0;
      const engLfoAmpGain = ctx.createGain();
      engLfoAmpGain.gain.value = 0;

      engLfo.connect(engLfoFreqGain);
      engLfoFreqGain.connect(osc1.frequency);
      engLfo.connect(engLfoAmpGain);
      engLfoAmpGain.connect(engGain.gain);
      engLfo.start();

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
      this.engineOsc2Gain = osc2Gain;
      this.engineSubOsc = subOsc;
      this.engineSubGain = subGain;
      this.engineLfo = engLfo;
      this.engineLfoFreqGain = engLfoFreqGain;
      this.engineLfoAmpGain = engLfoAmpGain;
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
      radGain.gain.value = this.getRadioTargetGain();
      radGain.connect(comp);
      this.radioGain = radGain;

      this.initialized = true;
      this.ensureGunshotBuffer();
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

  private getRadioTargetGain(): number {
    return 0.95 * this.musicVolume;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.95, this.ctx.currentTime, 0.04);
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMusicVolume(pct: number): void {
    const clamped = Math.max(0, Math.min(100, Math.round(pct)));
    this.musicVolume = clamped / 100;
    if (this.radioGain && this.ctx) {
      this.radioGain.gain.setTargetAtTime(this.getRadioTargetGain(), this.ctx.currentTime, 0.03);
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
        this.radioGain.gain.setTargetAtTime(this.getRadioTargetGain(), now, 0.02);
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
    this.stopVoice('player', true);
    this.stopVoice('npc', true);
  }

  private stopVoice(channel: 'player' | 'npc', immediate = false): void {
    const voice = this.activeGunshotVoices[channel];
    if (!voice || !this.ctx || voice.stopScheduled) return;
    const now = this.ctx.currentTime;
    if (!immediate && !voice.isContinuous) return;

    voice.stopScheduled = true;
    try {
      if (immediate) {
        voice.gain.gain.cancelScheduledValues(now);
        voice.gain.gain.setValueAtTime(Math.max(voice.gain.gain.value, 0.001), now);
        voice.gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.022);
        voice.src.stop(now + 0.026);
      } else {
        const minEnd = voice.startedAt + 0.125;
        const fadeStart = Math.max(now, minEnd - 0.03);
        const stopTime = fadeStart + 0.032;
        voice.gain.gain.cancelScheduledValues(fadeStart);
        voice.gain.gain.setValueAtTime(Math.max(voice.targetGain, 0.001), fadeStart);
        voice.gain.gain.exponentialRampToValueAtTime(0.0008, stopTime);
        voice.src.stop(stopTime + 0.006);
      }
    } catch {
      // Ignore already stopped source
    }
  }

  public stopPlayerGunshot(immediate = false): void {
    this.stopVoice('player', immediate);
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
          this.radioGain.gain.setTargetAtTime(this.getRadioTargetGain(), now, 0.02);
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
        osc2Mix: number;
        subMix: number;
        filterType?: BiquadFilterType;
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
        lfoType?: OscillatorType;
        lfoHzBase?: number;
        lfoHzSpan?: number;
        lfoFreqDepth?: number;
        lfoAmpDepth?: number;
        turbineBaseHz?: number;
        turbineSpanHz?: number;
        turbineGain?: number;
        turboBlowOff?: boolean;
        isCycle?: boolean;
      }

      const PROFILES: Record<string, VehicleSoundProfile> = {
        // High-pitched 6.5L Italian V12 F1 scream (very clean high fifth harmonics!)
        ferrari: {
          baseHz: 195, revSpanHz: 460, gearStepHz: 52, gears: 7, harmRatio: 1.5, osc2Mix: 0.72, subMix: 0.22,
          filterType: 'bandpass', filterMin: 950, filterSpan: 3100, filterQ: 1.8, drive: 1.6,
          gainBase: 0.38, gainSpan: 0.2, exFreqMin: 750, exFreqSpan: 1800, exGainBase: 0.14, exGainSpan: 0.16,
        },
        // Aggressive raw 2000 Lamborghini Diablo V12 snarl
        diablo: {
          baseHz: 145, revSpanHz: 330, gearStepHz: 38, gears: 6, harmRatio: 1.493, osc2Mix: 0.8, subMix: 0.4,
          filterType: 'lowpass', filterMin: 820, filterSpan: 2500, filterQ: 4.8, drive: 3.6,
          lfoHzBase: 26, lfoHzSpan: 45, lfoFreqDepth: 5,
          gainBase: 0.36, gainSpan: 0.18, exFreqMin: 520, exFreqSpan: 1350, exGainBase: 0.17, exGainSpan: 0.18,
        },
        // Twin-turbo hypercar V10 + piercing turbo whistle
        infernus: {
          baseHz: 165, revSpanHz: 360, gearStepHz: 40, gears: 7, harmRatio: 1.667, osc2Mix: 0.65, subMix: 0.35,
          filterType: 'lowpass', filterMin: 880, filterSpan: 2600, filterQ: 3.2, drive: 2.2,
          turbineBaseHz: 1800, turbineSpanHz: 2600, turbineGain: 0.085, turboBlowOff: true,
          gainBase: 0.34, gainSpan: 0.18, exFreqMin: 620, exFreqSpan: 1500, exGainBase: 0.15, exGainSpan: 0.17,
        },
        // 2020 Aston Martin Vantage GTE Le Mans GT3 flat-plane V8 metallic bark
        aston: {
          baseHz: 118, revSpanHz: 235, gearStepHz: 28, gears: 6, harmRatio: 1.252, osc2Mix: 0.78, subMix: 0.5,
          filterType: 'bandpass', filterMin: 620, filterSpan: 1850, filterQ: 2.4, drive: 3.2,
          lfoHzBase: 24, lfoHzSpan: 36, lfoAmpDepth: 0.06, turbineBaseHz: 1350, turbineSpanHz: 1900, turbineGain: 0.055, turboBlowOff: true,
          gainBase: 0.38, gainSpan: 0.19, exFreqMin: 420, exFreqSpan: 1050, exGainBase: 0.16, exGainSpan: 0.16,
        },
        // 2017 AMG C63 4.0/6.2L deep German V8 wet exhaust burble
        c63: {
          baseHz: 78, revSpanHz: 155, gearStepHz: 20, gears: 6, harmRatio: 1.506, osc2Mix: 0.68, subMix: 0.85,
          filterType: 'lowpass', filterMin: 540, filterSpan: 1450, filterQ: 4.0, drive: 3.8,
          lfoType: 'sawtooth', lfoHzBase: 19, lfoHzSpan: 28, lfoFreqDepth: 7, lfoAmpDepth: 0.09,
          gainBase: 0.36, gainSpan: 0.18, exFreqMin: 260, exFreqSpan: 780, exGainBase: 0.22, exGainSpan: 0.17,
        },
        // 2015 Dodge Hellcat V8 + unmistakable screaming supercharger whine!
        hellcat: {
          baseHz: 72, revSpanHz: 135, gearStepHz: 18, gears: 7, harmRatio: 2.01, osc2Mix: 0.55, subMix: 0.8,
          filterType: 'lowpass', filterMin: 520, filterSpan: 1550, filterQ: 3.4, drive: 3.4,
          lfoHzBase: 16, lfoHzSpan: 24, lfoFreqDepth: 6,
          turbineBaseHz: 1450, turbineSpanHz: 2950, turbineGain: 0.135, turboBlowOff: true,
          gainBase: 0.36, gainSpan: 0.18, exFreqMin: 310, exFreqSpan: 920, exGainBase: 0.18, exGainSpan: 0.16,
        },
        // 1971 Plymouth Hemi 'Cuda: heavy cammy 12 Hz big-block chop!
        cuda: {
          baseHz: 62, revSpanHz: 112, gearStepHz: 16, gears: 4, harmRatio: 1.5, osc2Mix: 0.72, subMix: 0.92,
          filterType: 'lowpass', filterMin: 440, filterSpan: 1150, filterQ: 4.6, drive: 4.5,
          lfoType: 'square', lfoHzBase: 11, lfoHzSpan: 24, lfoFreqDepth: 9, lfoAmpDepth: 0.15,
          gainBase: 0.38, gainSpan: 0.18, exFreqMin: 220, exFreqSpan: 580, exGainBase: 0.23, exGainSpan: 0.17,
        },
        // Classic twin-carb muscle V8
        muscle: {
          baseHz: 68, revSpanHz: 122, gearStepHz: 15, gears: 4, harmRatio: 2.015, osc2Mix: 0.62, subMix: 0.85,
          filterType: 'lowpass', filterMin: 480, filterSpan: 1280, filterQ: 3.5, drive: 3.9,
          lfoHzBase: 14, lfoHzSpan: 22, lfoFreqDepth: 6.5, lfoAmpDepth: 0.1,
          gainBase: 0.36, gainSpan: 0.17, exFreqMin: 250, exFreqSpan: 640, exGainBase: 0.2, exGainSpan: 0.16,
        },
        // Modern Coyote 5.0L V8 pony rasp
        dominator: {
          baseHz: 88, revSpanHz: 185, gearStepHz: 22, gears: 6, harmRatio: 1.508, osc2Mix: 0.68, subMix: 0.62,
          filterType: 'bandpass', filterMin: 560, filterSpan: 1680, filterQ: 2.2, drive: 3.0,
          lfoHzBase: 22, lfoHzSpan: 30, lfoFreqDepth: 4,
          gainBase: 0.37, gainSpan: 0.18, exFreqMin: 340, exFreqSpan: 860, exGainBase: 0.17, exGainSpan: 0.16,
        },
        // 70s Sabre GT glasspack rumble
        sabre: {
          baseHz: 66, revSpanHz: 118, gearStepHz: 14, gears: 4, harmRatio: 1.335, osc2Mix: 0.74, subMix: 0.82,
          filterType: 'lowpass', filterMin: 420, filterSpan: 1120, filterQ: 3.8, drive: 3.7,
          lfoHzBase: 13, lfoHzSpan: 22, lfoAmpDepth: 0.11,
          gainBase: 0.36, gainSpan: 0.17, exFreqMin: 230, exFreqSpan: 590, exGainBase: 0.21, exGainSpan: 0.16,
        },
        // Smooth lowrider hydraulic cruiser V8
        voodoo: {
          baseHz: 54, revSpanHz: 88, gearStepHz: 12, gears: 4, harmRatio: 2.0, osc2Mix: 0.38, subMix: 1.0,
          osc1Type: 'triangle', osc2Type: 'sine', filterType: 'lowpass', filterMin: 320, filterSpan: 760, filterQ: 2.0, drive: 1.4,
          lfoHzBase: 9.5, lfoHzSpan: 15, lfoAmpDepth: 0.08,
          gainBase: 0.35, gainSpan: 0.15, exFreqMin: 180, exFreqSpan: 420, exGainBase: 0.16, exGainSpan: 0.12,
        },
        // Twin-turbo V10 roadster
        banshee: {
          baseHz: 132, revSpanHz: 265, gearStepHz: 29, gears: 6, harmRatio: 1.667, osc2Mix: 0.65, subMix: 0.42,
          filterType: 'bandpass', filterMin: 700, filterSpan: 2100, filterQ: 2.5, drive: 2.5,
          turbineBaseHz: 1600, turbineSpanHz: 2200, turbineGain: 0.065, turboBlowOff: true,
          gainBase: 0.36, gainSpan: 0.17, exFreqMin: 460, exFreqSpan: 1150, exGainBase: 0.15, exGainSpan: 0.15,
        },
        // Air-cooled Flat-6 Boxer howling buzz
        comet: {
          baseHz: 138, revSpanHz: 280, gearStepHz: 30, gears: 6, harmRatio: 1.334, osc2Mix: 0.85, subMix: 0.35,
          filterType: 'bandpass', filterMin: 680, filterSpan: 2250, filterQ: 5.2, drive: 2.6,
          gainBase: 0.36, gainSpan: 0.18, exFreqMin: 480, exFreqSpan: 1200, exGainBase: 0.14, exGainSpan: 0.15,
        },
        // AWD Turbo Rally Boxer-4 + loud turbo blow-off flutter
        kuruma: {
          baseHz: 102, revSpanHz: 215, gearStepHz: 24, gears: 5, harmRatio: 2.005, osc2Mix: 0.7, subMix: 0.52,
          filterType: 'lowpass', filterMin: 580, filterSpan: 1750, filterQ: 3.9, drive: 3.1,
          lfoHzBase: 17, lfoHzSpan: 26, lfoFreqDepth: 5,
          turbineBaseHz: 1500, turbineSpanHz: 2400, turbineGain: 0.08, turboBlowOff: true,
          gainBase: 0.34, gainSpan: 0.16, exFreqMin: 380, exFreqSpan: 980, exGainBase: 0.16, exGainSpan: 0.15,
        },
        // Mild everyday V6 city taxi hum (soft triangle)
        taxi: {
          baseHz: 82, revSpanHz: 125, gearStepHz: 15, gears: 5, harmRatio: 1.502, osc2Mix: 0.4, subMix: 0.5,
          osc1Type: 'triangle', osc2Type: 'triangle', filterType: 'lowpass', filterMin: 380, filterSpan: 950, filterQ: 1.5, drive: 1.1,
          gainBase: 0.28, gainSpan: 0.14, exFreqMin: 240, exFreqSpan: 580, exGainBase: 0.11, exGainSpan: 0.11,
        },
        // LSPD Police Interceptor V8
        cruiser: {
          baseHz: 84, revSpanHz: 165, gearStepHz: 19, gears: 5, harmRatio: 1.506, osc2Mix: 0.62, subMix: 0.72,
          filterType: 'lowpass', filterMin: 510, filterSpan: 1450, filterQ: 2.8, drive: 2.6,
          lfoHzBase: 20, lfoHzSpan: 25, lfoFreqDepth: 3.5,
          gainBase: 0.34, gainSpan: 0.16, exFreqMin: 290, exFreqSpan: 760, exGainBase: 0.15, exGainSpan: 0.14,
        },
        // 4x4 Pickup Rancher
        rancher: {
          baseHz: 65, revSpanHz: 105, gearStepHz: 13, gears: 5, harmRatio: 1.498, osc2Mix: 0.58, subMix: 0.85,
          filterType: 'lowpass', filterMin: 380, filterSpan: 920, filterQ: 3.2, drive: 3.1,
          lfoHzBase: 14, lfoHzSpan: 18, lfoAmpDepth: 0.09,
          gainBase: 0.35, gainSpan: 0.15, exFreqMin: 210, exFreqSpan: 540, exGainBase: 0.18, exGainSpan: 0.14,
        },
        // Swaraj 855 Indian Diesel Tractor: unmistakable heavy 7..19 Hz duk-duk-duk thump!
        tractor: {
          baseHz: 78, revSpanHz: 95, gearStepHz: 0, gears: 1, harmRatio: 1.5, osc2Mix: 0.85, subMix: 0.9,
          osc1Type: 'square', osc2Type: 'sawtooth', filterType: 'bandpass', filterMin: 420, filterSpan: 680, filterQ: 2.6, drive: 4.2,
          lfoType: 'square', lfoHzBase: 6.5, lfoHzSpan: 14, lfoFreqDepth: 16, lfoAmpDepth: 0.28,
          gainBase: 0.44, gainSpan: 0.18, exFreqMin: 280, exFreqSpan: 440, exGainBase: 0.25, exGainSpan: 0.15,
        },
        // Kamaz-Master Dakar Rally 16L Twin-Turbo Diesel Truck
        kamaz: {
          baseHz: 64, revSpanHz: 112, gearStepHz: 13, gears: 6, harmRatio: 1.25, osc2Mix: 0.8, subMix: 0.95,
          osc1Type: 'sawtooth', osc2Type: 'square', filterType: 'lowpass', filterMin: 460, filterSpan: 1320, filterQ: 3.9, drive: 4.1,
          lfoType: 'sawtooth', lfoHzBase: 12, lfoHzSpan: 22, lfoAmpDepth: 0.13,
          turbineBaseHz: 980, turbineSpanHz: 1850, turbineGain: 0.11, turboBlowOff: true,
          gainBase: 0.39, gainSpan: 0.17, exFreqMin: 260, exFreqSpan: 720, exGainBase: 0.24, exGainSpan: 0.17,
        },
        // Heavy Semi Hauler Truck
        truck: {
          baseHz: 56, revSpanHz: 86, gearStepHz: 10, gears: 6, harmRatio: 1.26, osc2Mix: 0.72, subMix: 0.95,
          osc1Type: 'square', osc2Type: 'sawtooth', filterType: 'lowpass', filterMin: 350, filterSpan: 850, filterQ: 3.3, drive: 3.6,
          lfoType: 'square', lfoHzBase: 10, lfoHzSpan: 16, lfoAmpDepth: 0.15,
          gainBase: 0.38, gainSpan: 0.16, exFreqMin: 200, exFreqSpan: 520, exGainBase: 0.22, exGainSpan: 0.15,
        },
        // Brisbane Electric-Articulated Transit Bus: pure electric inverter hum + high IGBT whine!
        bus: {
          baseHz: 180, revSpanHz: 340, gearStepHz: 0, gears: 1, harmRatio: 2.0, osc2Mix: 0.5, subMix: 0.25,
          osc1Type: 'sine', osc2Type: 'triangle', filterType: 'lowpass', filterMin: 820, filterSpan: 1800, filterQ: 1.4, drive: 1.0,
          turbineBaseHz: 1750, turbineSpanHz: 1550, turbineGain: 0.085,
          gainBase: 0.3, gainSpan: 0.14, exFreqMin: 580, exFreqSpan: 920, exGainBase: 0.15, exGainSpan: 0.12,
        },
        // 15,000 RPM Inline-4 Superbike Scream!
        nrg500: {
          baseHz: 240, revSpanHz: 540, gearStepHz: 62, gears: 6, harmRatio: 2.005, osc2Mix: 0.76, subMix: 0.18,
          filterType: 'bandpass', filterMin: 1100, filterSpan: 3400, filterQ: 2.2, drive: 2.5,
          gainBase: 0.36, gainSpan: 0.18, exFreqMin: 740, exFreqSpan: 1700, exGainBase: 0.14, exGainSpan: 0.16,
        },
        // Elita-1 Cyber Superbike: screaming 17,000 RPM Italian V4 + cyber turbine whine!
        elita: {
          baseHz: 270, revSpanHz: 610, gearStepHz: 68, gears: 6, harmRatio: 1.498, osc2Mix: 0.8, subMix: 0.2,
          osc1Type: 'sawtooth', osc2Type: 'triangle', filterType: 'bandpass', filterMin: 1300, filterSpan: 3800, filterQ: 2.5, drive: 2.2,
          turbineBaseHz: 2100, turbineSpanHz: 2200, turbineGain: 0.065,
          gainBase: 0.37, gainSpan: 0.18, exFreqMin: 820, exFreqSpan: 1850, exGainBase: 0.15, exGainSpan: 0.16,
        },
        // 2-Stroke Dirt Bike Braap!
        sanchez: {
          baseHz: 128, revSpanHz: 235, gearStepHz: 26, gears: 5, harmRatio: 1.25, osc2Mix: 0.85, subMix: 0.22,
          osc1Type: 'square', osc2Type: 'sawtooth', filterType: 'bandpass', filterMin: 700, filterSpan: 1850, filterQ: 4.8, drive: 4.1,
          lfoType: 'square', lfoHzBase: 18, lfoHzSpan: 32, lfoAmpDepth: 0.16,
          gainBase: 0.36, gainSpan: 0.17, exFreqMin: 540, exFreqSpan: 1150, exGainBase: 0.18, exGainSpan: 0.16,
        },
        // Bicycle: crisp freewheel cassette ratchet + rushing wind (no motor!)
        cycle: {
          baseHz: 680, revSpanHz: 520, gearStepHz: 0, gears: 1, harmRatio: 1.75, osc2Mix: 0.4, subMix: 0.0,
          osc1Type: 'triangle', osc2Type: 'sine', filterType: 'bandpass', filterMin: 1400, filterSpan: 1800, filterQ: 3.2, drive: 1.0,
          gainBase: 0.07, gainSpan: 0.11, exFreqMin: 950, exFreqSpan: 1500, exGainBase: 0.09, exGainSpan: 0.16,
          isCycle: true,
        },
        // Harbor Cruiser Marine Diesel + Water Wake
        ship: {
          baseHz: 54, revSpanHz: 64, gearStepHz: 0, gears: 1, harmRatio: 1.5, osc2Mix: 0.5, subMix: 0.95,
          osc1Type: 'triangle', osc2Type: 'sawtooth', filterType: 'lowpass', filterMin: 320, filterSpan: 620, filterQ: 2.2, drive: 2.0,
          lfoHzBase: 8, lfoHzSpan: 12, lfoAmpDepth: 0.12,
          gainBase: 0.36, gainSpan: 0.15, exFreqMin: 420, exFreqSpan: 920, exGainBase: 0.22, exGainSpan: 0.22,
        },
        // Pacific Prop Jet Aeroplane: roaring jet turbine + airframe thrust
        aeroplane: {
          baseHz: 115, revSpanHz: 245, gearStepHz: 0, gears: 1, harmRatio: 2.5, osc2Mix: 0.65, subMix: 0.6,
          filterType: 'lowpass', filterMin: 780, filterSpan: 2400, filterQ: 2.0, drive: 1.8,
          turbineBaseHz: 1100, turbineSpanHz: 1850, turbineGain: 0.12,
          gainBase: 0.32, gainSpan: 0.17, exFreqMin: 900, exFreqSpan: 2100, exGainBase: 0.28, exGainSpan: 0.24,
        },
        // F-22 Suvan Fighter Jet: supersonic afterburner roar + high twin-spool whine!
        fighterjet: {
          baseHz: 145, revSpanHz: 390, gearStepHz: 0, gears: 1, harmRatio: 2.6, osc2Mix: 0.78, subMix: 0.55,
          filterType: 'bandpass', filterMin: 980, filterSpan: 3100, filterQ: 1.9, drive: 2.8,
          turbineBaseHz: 1650, turbineSpanHz: 3100, turbineGain: 0.16,
          gainBase: 0.36, gainSpan: 0.2, exFreqMin: 1200, exFreqSpan: 2600, exGainBase: 0.32, exGainSpan: 0.28,
        },
        // Suvan AT-400 Jumbo Jet: thunderous 4-engine widebody high-bypass turbofan roar + deep spool rumble!
        jumbojet: {
          baseHz: 52, revSpanHz: 115, gearStepHz: 0, gears: 1, harmRatio: 1.503, osc2Mix: 0.72, subMix: 1.0,
          osc1Type: 'sawtooth', osc2Type: 'triangle', filterType: 'lowpass', filterMin: 480, filterSpan: 2200, filterQ: 2.2, drive: 2.9,
          lfoHzBase: 14, lfoHzSpan: 18, lfoAmpDepth: 0.08,
          turbineBaseHz: 620, turbineSpanHz: 1480, turbineGain: 0.145,
          gainBase: 0.42, gainSpan: 0.22, exFreqMin: 520, exFreqSpan: 1750, exGainBase: 0.34, exGainSpan: 0.32,
        },
        // Rhino Army Battle Tank: 1500 HP turbine + armored track clank
        tank: {
          baseHz: 52, revSpanHz: 95, gearStepHz: 0, gears: 1, harmRatio: 1.25, osc2Mix: 0.85, subMix: 1.0,
          osc1Type: 'square', osc2Type: 'sawtooth', filterType: 'lowpass', filterMin: 360, filterSpan: 860, filterQ: 3.4, drive: 4.1,
          lfoType: 'square', lfoHzBase: 13, lfoHzSpan: 26, lfoAmpDepth: 0.22,
          turbineBaseHz: 780, turbineSpanHz: 1150, turbineGain: 0.085,
          gainBase: 0.4, gainSpan: 0.18, exFreqMin: 240, exFreqSpan: 580, exGainBase: 0.24, exGainSpan: 0.18,
        },
        // Army Humvee 4x4: tactical 6.6L Duramax turbo-diesel knock
        humvee: {
          baseHz: 60, revSpanHz: 118, gearStepHz: 14, gears: 5, harmRatio: 1.33, osc2Mix: 0.72, subMix: 0.88,
          osc1Type: 'sawtooth', osc2Type: 'square', filterType: 'lowpass', filterMin: 430, filterSpan: 1150, filterQ: 3.5, drive: 3.4,
          lfoHzBase: 15, lfoHzSpan: 22, lfoAmpDepth: 0.1,
          turbineBaseHz: 1150, turbineSpanHz: 1500, turbineGain: 0.065, turboBlowOff: true,
          gainBase: 0.36, gainSpan: 0.16, exFreqMin: 230, exFreqSpan: 640, exGainBase: 0.2, exGainSpan: 0.15,
        },
        // Suvan EMS Ambulance: responsive commercial PowerStroke diesel van + turbo whine
        ambulance: {
          baseHz: 70, revSpanHz: 138, gearStepHz: 16, gears: 5, harmRatio: 1.504, osc2Mix: 0.6, subMix: 0.72,
          osc1Type: 'triangle', osc2Type: 'sawtooth', filterType: 'lowpass', filterMin: 480, filterSpan: 1320, filterQ: 2.7, drive: 2.3,
          lfoHzBase: 18, lfoHzSpan: 24, lfoFreqDepth: 3,
          turbineBaseHz: 1300, turbineSpanHz: 1450, turbineGain: 0.055,
          gainBase: 0.34, gainSpan: 0.16, exFreqMin: 280, exFreqSpan: 680, exGainBase: 0.16, exGainSpan: 0.14,
        },
        // Suvan LSFD Fire Engine: booming 12L pump-truck diesel + pressurized foam pump whine
        firetruck: {
          baseHz: 56, revSpanHz: 108, gearStepHz: 16, gears: 6, harmRatio: 1.498, osc2Mix: 0.8, subMix: 0.95,
          osc1Type: 'square', osc2Type: 'sawtooth', filterType: 'lowpass', filterMin: 400, filterSpan: 980, filterQ: 3.1, drive: 3.6,
          lfoType: 'square', lfoHzBase: 11, lfoHzSpan: 17, lfoAmpDepth: 0.14,
          turbineBaseHz: 960, turbineSpanHz: 1280, turbineGain: 0.06, turboBlowOff: true,
          gainBase: 0.4, gainSpan: 0.18, exFreqMin: 205, exFreqSpan: 540, exGainBase: 0.24, exGainSpan: 0.17,
        },
        // Suvan Dairy Milk Tanker: heavy 8.5L chilled dairy inline-6 diesel drone
        milktanker: {
          baseHz: 58, revSpanHz: 94, gearStepHz: 11, gears: 6, harmRatio: 1.335, osc2Mix: 0.72, subMix: 0.92,
          osc1Type: 'square', osc2Type: 'sawtooth', filterType: 'lowpass', filterMin: 390, filterSpan: 920, filterQ: 3.1, drive: 3.4,
          lfoType: 'triangle', lfoHzBase: 11, lfoHzSpan: 17, lfoAmpDepth: 0.11,
          turbineBaseHz: 960, turbineSpanHz: 1150, turbineGain: 0.045,
          gainBase: 0.37, gainSpan: 0.16, exFreqMin: 220, exFreqSpan: 560, exGainBase: 0.21, exGainSpan: 0.15,
        },
        // Bharat Fuel Oil Tanker: deep 15L V8 twin-turbo fuel hauler + exhaust jake brake roar
        oiltanker: {
          baseHz: 48, revSpanHz: 82, gearStepHz: 9.5, gears: 6, harmRatio: 1.25, osc2Mix: 0.82, subMix: 1.0,
          osc1Type: 'square', osc2Type: 'sawtooth', filterType: 'lowpass', filterMin: 340, filterSpan: 880, filterQ: 3.6, drive: 4.0,
          lfoType: 'square', lfoHzBase: 9.5, lfoHzSpan: 16, lfoAmpDepth: 0.15,
          turbineBaseHz: 880, turbineSpanHz: 1450, turbineGain: 0.09, turboBlowOff: true,
          gainBase: 0.4, gainSpan: 0.17, exFreqMin: 190, exFreqSpan: 510, exGainBase: 0.24, exGainSpan: 0.17,
        },
        // Zepto 10-Min EV Delivery Van: crisp electric inverter zip
        zepto: {
          baseHz: 195, revSpanHz: 390, gearStepHz: 0, gears: 1, harmRatio: 1.5, osc2Mix: 0.56, subMix: 0.18,
          osc1Type: 'triangle', osc2Type: 'sine', filterType: 'lowpass', filterMin: 900, filterSpan: 2100, filterQ: 1.5, drive: 1.0,
          turbineBaseHz: 720, turbineSpanHz: 1400, turbineGain: 0.065,
          gainBase: 0.24, gainSpan: 0.14, exFreqMin: 560, exFreqSpan: 1100, exGainBase: 0.09, exGainSpan: 0.11,
        },
        // Jio True 5G Express Van: high-efficiency 5G EV inverter hum + frequency sweep
        jio: {
          baseHz: 215, revSpanHz: 425, gearStepHz: 0, gears: 1, harmRatio: 1.498, osc2Mix: 0.62, subMix: 0.2,
          osc1Type: 'sine', osc2Type: 'triangle', filterType: 'lowpass', filterMin: 960, filterSpan: 2200, filterQ: 1.7, drive: 1.1,
          turbineBaseHz: 840, turbineSpanHz: 1520, turbineGain: 0.072,
          gainBase: 0.26, gainSpan: 0.15, exFreqMin: 610, exFreqSpan: 1180, exGainBase: 0.1, exGainSpan: 0.12,
        },
        // Airtel 5G Plus Fleet Van: punchy turbo-diesel 5G service Sprinter with blow-off
        airtel: {
          baseHz: 94, revSpanHz: 195, gearStepHz: 22, gears: 6, harmRatio: 1.503, osc2Mix: 0.65, subMix: 0.58,
          osc1Type: 'sawtooth', osc2Type: 'triangle', filterType: 'lowpass', filterMin: 540, filterSpan: 1480, filterQ: 2.8, drive: 2.4,
          lfoHzBase: 17, lfoHzSpan: 25, turbineBaseHz: 1340, turbineSpanHz: 1620, turbineGain: 0.06, turboBlowOff: true,
          gainBase: 0.33, gainSpan: 0.16, exFreqMin: 330, exFreqSpan: 760, exGainBase: 0.16, exGainSpan: 0.14,
        },
        // Blinkit Express Courier Van: peppy 3-cylinder turbo courier buzz
        blinkit: {
          baseHz: 108, revSpanHz: 210, gearStepHz: 24, gears: 5, harmRatio: 1.5, osc2Mix: 0.68, subMix: 0.44,
          osc1Type: 'sawtooth', osc2Type: 'triangle', filterType: 'bandpass', filterMin: 640, filterSpan: 1750, filterQ: 3.0, drive: 2.4,
          lfoHzBase: 19, lfoHzSpan: 28, turbineBaseHz: 1380, turbineSpanHz: 1650, turbineGain: 0.055,
          gainBase: 0.32, gainSpan: 0.16, exFreqMin: 420, exFreqSpan: 950, exGainBase: 0.14, exGainSpan: 0.14,
        },
        // BigBasket Fresh Refrigerated Truck: commercial reefer-van diesel + cooling compressor whir
        bigbasket: {
          baseHz: 74, revSpanHz: 128, gearStepHz: 15, gears: 5, harmRatio: 1.503, osc2Mix: 0.58, subMix: 0.7,
          osc1Type: 'triangle', osc2Type: 'sawtooth', filterType: 'lowpass', filterMin: 440, filterSpan: 1180, filterQ: 2.5, drive: 2.2,
          lfoHzBase: 15, lfoHzSpan: 21, lfoAmpDepth: 0.09,
          turbineBaseHz: 650, turbineSpanHz: 850, turbineGain: 0.04,
          gainBase: 0.33, gainSpan: 0.15, exFreqMin: 260, exFreqSpan: 620, exGainBase: 0.16, exGainSpan: 0.13,
        },
        // Amazon Prime Courier Van: Sprinter V6 turbo-diesel with crisp blow-off shift
        amazon: {
          baseHz: 72, revSpanHz: 135, gearStepHz: 16, gears: 6, harmRatio: 1.502, osc2Mix: 0.62, subMix: 0.74,
          osc1Type: 'sawtooth', osc2Type: 'triangle', filterType: 'lowpass', filterMin: 470, filterSpan: 1280, filterQ: 2.7, drive: 2.5,
          lfoHzBase: 16, lfoHzSpan: 23, turbineBaseHz: 1220, turbineSpanHz: 1400, turbineGain: 0.05, turboBlowOff: true,
          gainBase: 0.33, gainSpan: 0.15, exFreqMin: 275, exFreqSpan: 640, exGainBase: 0.15, exGainSpan: 0.13,
        },
        // Flipkart Ekart Express Truck: punchy Indian LCV parcel hauler diesel knock
        flipkart: {
          baseHz: 68, revSpanHz: 122, gearStepHz: 14, gears: 5, harmRatio: 1.334, osc2Mix: 0.7, subMix: 0.82,
          osc1Type: 'sawtooth', osc2Type: 'square', filterType: 'lowpass', filterMin: 420, filterSpan: 1120, filterQ: 3.1, drive: 3.0,
          lfoType: 'square', lfoHzBase: 14, lfoHzSpan: 22, lfoAmpDepth: 0.12,
          gainBase: 0.35, gainSpan: 0.16, exFreqMin: 245, exFreqSpan: 600, exGainBase: 0.18, exGainSpan: 0.14,
        },
        // Tata Safari Dark SUV: refined 2.0L Kryotec turbo-diesel purr
        tata: {
          baseHz: 76, revSpanHz: 148, gearStepHz: 18, gears: 6, harmRatio: 1.504, osc2Mix: 0.6, subMix: 0.72,
          osc1Type: 'triangle', osc2Type: 'sawtooth', filterType: 'lowpass', filterMin: 490, filterSpan: 1420, filterQ: 2.5, drive: 2.3,
          lfoHzBase: 17, lfoHzSpan: 25, turbineBaseHz: 1320, turbineSpanHz: 1550, turbineGain: 0.045,
          gainBase: 0.34, gainSpan: 0.16, exFreqMin: 290, exFreqSpan: 720, exGainBase: 0.15, exGainSpan: 0.14,
        },
        // Mahindra Thar 4x4 ROXX: punchy mHawk 2.2L off-road turbo-diesel growl + blow-off
        mahindra: {
          baseHz: 69, revSpanHz: 140, gearStepHz: 17, gears: 6, harmRatio: 1.334, osc2Mix: 0.74, subMix: 0.88,
          osc1Type: 'sawtooth', osc2Type: 'square', filterType: 'lowpass', filterMin: 440, filterSpan: 1320, filterQ: 3.3, drive: 3.2,
          lfoHzBase: 16, lfoHzSpan: 24, lfoAmpDepth: 0.11,
          turbineBaseHz: 1280, turbineSpanHz: 1750, turbineGain: 0.065, turboBlowOff: true,
          gainBase: 0.36, gainSpan: 0.17, exFreqMin: 250, exFreqSpan: 690, exGainBase: 0.19, exGainSpan: 0.16,
        },
        // JCB 3DX Backhoe Excavator: Perkins 4.4L heavy yellow-iron diesel chug + hydraulic pump whine!
        jcb: {
          baseHz: 60, revSpanHz: 96, gearStepHz: 0, gears: 1, harmRatio: 1.498, osc2Mix: 0.84, subMix: 0.96,
          osc1Type: 'square', osc2Type: 'sawtooth', filterType: 'lowpass', filterMin: 410, filterSpan: 860, filterQ: 3.1, drive: 3.9,
          lfoType: 'square', lfoHzBase: 10, lfoHzSpan: 15, lfoAmpDepth: 0.16,
          turbineBaseHz: 940, turbineSpanHz: 1120, turbineGain: 0.065,
          gainBase: 0.4, gainSpan: 0.17, exFreqMin: 230, exFreqSpan: 560, exGainBase: 0.23, exGainSpan: 0.16,
        },
        // Suvan Bigfoot 4x4 Monster Truck: unmuffled 8.8L supercharged big-block V8 roar!
        monstertruck: {
          baseHz: 46, revSpanHz: 132, gearStepHz: 20, gears: 4, harmRatio: 1.498, osc2Mix: 0.9, subMix: 1.1,
          osc1Type: 'sawtooth', osc2Type: 'square', filterType: 'lowpass', filterMin: 460, filterSpan: 1450, filterQ: 3.8, drive: 4.8,
          lfoHzBase: 14, lfoHzSpan: 24, lfoAmpDepth: 0.18,
          turbineBaseHz: 1480, turbineSpanHz: 2100, turbineGain: 0.09, turboBlowOff: true,
          gainBase: 0.44, gainSpan: 0.19, exFreqMin: 185, exFreqSpan: 640, exGainBase: 0.3, exGainSpan: 0.2,
        },
        // Freight Express Locomotive: heavy prime mover + clack-clack track pulse!
        train: {
          baseHz: 62, revSpanHz: 68, gearStepHz: 0, gears: 1, harmRatio: 1.5, osc2Mix: 0.65, subMix: 0.95,
          osc1Type: 'square', osc2Type: 'sawtooth', filterType: 'lowpass', filterMin: 380, filterSpan: 720, filterQ: 2.8, drive: 3.1,
          lfoType: 'square', lfoHzBase: 3.5, lfoHzSpan: 11, lfoAmpDepth: 0.22,
          gainBase: 0.38, gainSpan: 0.15, exFreqMin: 320, exFreqSpan: 680, exGainBase: 0.2, exGainSpan: 0.18,
        },
        // Sky Metro Monorail: clean VVVF electric chord sweep!
        metro: {
          baseHz: 220, revSpanHz: 520, gearStepHz: 0, gears: 1, harmRatio: 1.5, osc2Mix: 0.72, subMix: 0.2,
          osc1Type: 'sine', osc2Type: 'triangle', filterType: 'lowpass', filterMin: 950, filterSpan: 2600, filterQ: 1.6, drive: 1.0,
          turbineBaseHz: 480, turbineSpanHz: 1150, turbineGain: 0.095,
          gainBase: 0.32, gainSpan: 0.16, exFreqMin: 680, exFreqSpan: 1350, exGainBase: 0.12, exGainSpan: 0.13,
        },
      };

      const prof = PROFILES[kind] ?? PROFILES.kuruma;

      // Reconfigure oscillator waveforms, filter topology, harmonic mix & overdrive per vehicle
      if (this.lastVehicleSoundKind !== kind) {
        this.lastVehicleSoundKind = kind;
        this.engineOsc1.type = prof.osc1Type ?? 'sawtooth';
        this.engineOsc2.type = prof.osc2Type ?? 'sawtooth';
        this.engineFilter.type = prof.filterType ?? 'lowpass';
        this.engineFilter.Q.setTargetAtTime(prof.filterQ, now, 0.04);
        if (this.engineOsc2Gain) {
          this.engineOsc2Gain.gain.setTargetAtTime(prof.osc2Mix, now, 0.04);
        }
        if (this.engineSubGain) {
          this.engineSubGain.gain.setTargetAtTime(prof.subMix, now, 0.04);
        }
        if (this.engineLfo) {
          this.engineLfo.type = prof.lfoType ?? 'triangle';
        }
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
        if (s > 0.5 && !this.muted && this.vehicleVolume > 0.01) {
          this.spawnNoiseBurst(
            now,
            prof.turboBlowOff ? 0.11 : 0.065,
            prof.turboBlowOff ? 0.28 : 0.22,
            prof.turboBlowOff ? 'bandpass' : 'lowpass',
            prof.turboBlowOff ? 2800 : 480,
            prof.turboBlowOff ? 950 : 140,
            prof.turboBlowOff ? 3.2 : 1.4,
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

      // Sample-accurate Web Audio LFO cylinder chop/knock/burble
      if (this.engineLfo && this.engineLfoFreqGain && this.engineLfoAmpGain) {
        const lfoHz = (prof.lfoHzBase ?? 16) + s * (prof.lfoHzSpan ?? 20);
        this.engineLfo.frequency.setTargetAtTime(lfoHz, now, 0.04);
        this.engineLfoFreqGain.gain.setTargetAtTime(prof.lfoFreqDepth ?? 0, now, 0.04);
        this.engineLfoAmpGain.gain.setTargetAtTime(prof.lfoAmpDepth ?? 0, now, 0.04);
      }

      const pulseFactor = prof.isCycle
        ? s > 0.04 && Math.sin(now * (14 + s * 38)) > 0.72
          ? 1
          : 0.15
        : 1;

      const baseFreq =
        (prof.baseHz + inGearPct * prof.revSpanHz + (gear - 1) * prof.gearStepHz) * shiftDip;

      this.engineOsc1.frequency.setTargetAtTime(baseFreq, now, 0.04);
      this.engineOsc2.frequency.setTargetAtTime(baseFreq * prof.harmRatio, now, 0.04);
      this.engineSubOsc.frequency.setTargetAtTime(
        prof.isCycle ? 55 : Math.max(28, baseFreq * 0.5),
        now,
        0.045
      );
      this.engineFilter.frequency.setTargetAtTime(
        prof.filterMin + inGearPct * prof.filterSpan + s * 220,
        now,
        0.045
      );
      this.engineGain.gain.setTargetAtTime(
        (prof.gainBase + s * prof.gainSpan) * pulseFactor,
        now,
        0.03
      );

      // Shared turbine/supercharger/electric-inverter oscillator for non-helicopter vehicles
      if (this.rotorTurbineOsc && this.rotorTurbineGain) {
        if (prof.turbineBaseHz && prof.turbineGain) {
          this.rotorTurbineOsc.frequency.setTargetAtTime(
            prof.turbineBaseHz + s * (prof.turbineSpanHz ?? 1200),
            now,
            0.05
          );
          this.rotorTurbineGain.gain.setTargetAtTime(
            prof.turbineGain * (0.25 + 0.75 * s),
            now,
            0.05
          );
        } else {
          this.rotorTurbineGain.gain.setTargetAtTime(0, now, 0.06);
        }
      }

      if (this.exhaustNoiseGain && this.exhaustNoiseFilter) {
        this.exhaustNoiseFilter.frequency.setTargetAtTime(
          prof.exFreqMin + s * prof.exFreqSpan,
          now,
          0.06
        );
        this.exhaustNoiseGain.gain.setTargetAtTime(
          prof.exGainBase + s * prof.exGainSpan,
          now,
          0.05
        );
      }
    } else {
      this.prevGear = 1;
      this.lastVehicleSoundKind = '';
      this.engineGain.gain.setTargetAtTime(0, now, 0.08);
      if (this.engineLfoFreqGain) this.engineLfoFreqGain.gain.setTargetAtTime(0, now, 0.06);
      if (this.engineLfoAmpGain) this.engineLfoAmpGain.gain.setTargetAtTime(0, now, 0.06);
      if (this.exhaustNoiseGain) {
        this.exhaustNoiseGain.gain.setTargetAtTime(0, now, 0.08);
      }
      if (this.rotorTurbineGain && !isHelicopter) {
        this.rotorTurbineGain.gain.setTargetAtTime(0, now, 0.08);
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

  public playGunshot(
    kind: 'pistol' | 'smg' | 'shotgun' | 'rifle' | 'rpg' = 'pistol',
    isPlayer = true,
    held = false
  ): void {
    this.unlock();
    if (!this.ctx || !this.outBus || this.muted) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    this.ensureGunshotBuffer();

    const now = this.ctx.currentTime;
    const jitter = 0.97 + Math.random() * 0.06;

    if (this.gunshotBuffer) {
      const channel: 'player' | 'npc' = isPlayer ? 'player' : 'npc';
      const isAutoContinuous = isPlayer && held && (kind === 'smg' || kind === 'rifle');
      const prev = this.activeGunshotVoices[channel];
      if (isAutoContinuous && prev && prev.isContinuous && !prev.stopScheduled) {
        return;
      }

      if (prev) {
        try {
          prev.gain.gain.cancelScheduledValues(now);
          prev.gain.gain.setValueAtTime(Math.max(prev.gain.gain.value, 0.001), now);
          prev.gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.018);
          prev.src.stop(now + 0.022);
        } catch {
          // Ignore already stopped source
        }
      }

      const src = this.ctx.createBufferSource();
      src.buffer = this.gunshotBuffer;
      const baseRate =
        kind === 'rpg'
          ? 0.78
          : kind === 'shotgun'
            ? 0.9
            : kind === 'smg'
              ? 1.08
              : kind === 'rifle'
                ? 1.02
                : 1.0;
      src.playbackRate.value = baseRate * jitter;

      const targetGain = isPlayer
        ? kind === 'rpg'
          ? 1.0
          : kind === 'shotgun'
            ? 0.96
            : kind === 'rifle'
              ? 0.92
              : kind === 'smg'
                ? 0.86
                : 0.9
        : 0.42;

      const gain = this.ctx.createGain();
      const onsetOffset = Math.min(0.021, Math.max(0, this.gunshotBuffer.duration - 0.08));

      src.connect(gain);
      gain.connect(this.outBus);
      src.onended = () => {
        if (this.activeGunshotVoices[channel]?.src === src) {
          delete this.activeGunshotVoices[channel];
        }
      };
      this.activeGunshotVoices[channel] = {
        src,
        gain,
        startedAt: now,
        targetGain,
        isContinuous: isAutoContinuous,
        stopScheduled: false,
      };

      if (isAutoContinuous) {
        src.loop = true;
        src.loopStart = onsetOffset;
        src.loopEnd = Math.max(onsetOffset + 0.35, Math.min(1.52, this.gunshotBuffer.duration - 0.08));
        gain.gain.setValueAtTime(targetGain, now);
        src.start(now, onsetOffset);
      } else {
        const shotDur =
          kind === 'rpg' ? 0.22 : kind === 'shotgun' ? 0.17 : kind === 'rifle' ? 0.14 : 0.125;
        const clampedDur = Math.min(
          shotDur,
          Math.max(0.05, (this.gunshotBuffer.duration - onsetOffset) / src.playbackRate.value)
        );
        const fadeLen = Math.min(0.035, clampedDur * 0.28);
        gain.gain.setValueAtTime(targetGain, now);
        gain.gain.setValueAtTime(targetGain, now + clampedDur - fadeLen);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + clampedDur);
        src.start(now, onsetOffset);
        src.stop(now + clampedDur + 0.01);
      }
      return;
    }

    // Immediate procedural fallback only if sample buffer is still decoding on first frame
    const chugCount = kind === 'rpg' ? 4 : kind === 'shotgun' ? 3 : kind === 'smg' ? 2 : 3;
    const step = kind === 'rpg' ? 0.08 : kind === 'smg' ? 0.045 : 0.062;
    const peakGain =
      kind === 'rpg' ? 0.72 : kind === 'shotgun' ? 0.68 : kind === 'rifle' ? 0.58 : 0.55;

    for (let i = 0; i < chugCount; i++) {
      const t = now + i * step;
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

  public playExtinguisherSpray(): void {
    this.unlock();
    if (!this.ctx || !this.outBus || this.muted) return;
    const now = this.ctx.currentTime;
    this.spawnNoiseBurst(now, 0.22, 0.34, 'bandpass', 2200, 1400, 1.4, false);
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
        g.gain.setValueAtTime(0.58, now);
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
        sg.gain.setValueAtTime(0.28, now);
        sg.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        snareTone.connect(sg);
        sg.connect(this.radioGain);
        snareTone.start(now);
        snareTone.stop(now + 0.09);

        this.spawnNoiseBurst(
          now,
          st === 4 ? 0.18 : 0.11,
          st === 6 ? 0.24 : 0.34,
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
          hatVal === 2 ? 0.16 : 0.11,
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
          filt.frequency.value = st === 3 ? 1650 : st === 6 ? 1350 : 2300;
          g.gain.setValueAtTime(0.001, now);
          g.gain.linearRampToValueAtTime(0.16, now + 0.018);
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
        filt.frequency.setValueAtTime(cfg.bassCutoff * 1.65, now);
        filt.frequency.exponentialRampToValueAtTime(cfg.bassCutoff * 0.75, now + 0.2);
        g.gain.setValueAtTime(0.44, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        osc.connect(filt);
        filt.connect(g);
        g.connect(this.radioGain);
        osc.start(now);
        osc.stop(now + 0.26);
      }

      // 6) Signature Lead Melody
      const leadFreq = cfg.lead[step];
      if (leadFreq > 0) {
        const osc = this.ctx.createOscillator();
        const filt = this.ctx.createBiquadFilter();
        const g = this.ctx.createGain();
        const isMainPhrase = bar % 2 === 1 || st === 4 || st === 2 || st === 3;
        osc.type = cfg.leadWave;
        osc.frequency.setValueAtTime(st === 1 ? leadFreq * 0.94 : leadFreq, now);
        if (st === 1) {
          osc.frequency.exponentialRampToValueAtTime(leadFreq, now + 0.08);
        }
        filt.type = 'lowpass';
        filt.frequency.value = Math.min(4800, cfg.leadCutoff * 1.25);
        const leadGain = (st === 4 ? 0.19 : 0.23) * (isMainPhrase ? 1.0 : 0.68);
        g.gain.setValueAtTime(leadGain, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + (st === 4 ? 0.16 : 0.27));
        osc.connect(filt);
        filt.connect(g);
        g.connect(this.radioGain);
        osc.start(now);
        osc.stop(now + 0.29);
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
    for (const ch of ['player', 'npc'] as const) {
      const v = this.activeGunshotVoices[ch];
      if (v) {
        try {
          v.src.stop();
        } catch {
          // Ignore
        }
        delete this.activeGunshotVoices[ch];
      }
    }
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
