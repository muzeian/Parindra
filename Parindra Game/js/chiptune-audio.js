(() => {
  'use strict';

  // Always-on Web Audio 1930s chiptune soundtrack and SFX engine shared across all chapters.

  const NOTE_HZ = {
    F2: 87.31, G2: 98.00, A2: 110.00, Bb2: 116.54, B2: 123.47,
    C3: 130.81, Cs3: 138.59, D3: 146.83, Ds3: 155.56, E3: 164.81, F3: 174.61, Fs3: 185.00, G3: 196.00, A3: 220.00, Bb3: 233.08, B3: 246.94,
    C4: 261.63, Cs4: 277.18, D4: 293.66, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.00, A4: 440.00, Bb4: 466.16, B4: 493.88,
    C5: 523.25, Cs5: 554.37, D5: 587.33, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, A5: 880.00,
  };

  // Opening 2-bar bugle fanfare for Homepage bumper.
  const FANFARE_LEAD = [
    ['D4', 3], null, null, ['G4', 1], ['B4', 3], null, null, ['D5', 1],
    ['D5', 3], null, null, ['C5', 1], ['B4', 2], null, ['A4', 2], null,
    ['G4', 4], null, null, null, ['B4', 3], null, null, ['D5', 1],
    ['G5', 6], null, null, null, null, null, ['D5', 2], null,
  ];
  const FANFARE_BASS = [
    ['G2', 4], null, null, null, ['D3', 4], null, null, null,
    ['G2', 4], null, null, null, ['D3', 4], null, null, null,
    ['G2', 4], null, null, null, ['B2', 4], null, null, null,
    ['G2', 4], null, null, null, ['D3', 4], null, null, null,
  ];

  // Track 1: Homepage Bumper — 1930s Alla Marcia in G major (116 BPM, 16 bars).
  const BUMPER_LEAD = [
    ['G4', 3], null, null, ['A4', 1], ['B4', 3], null, null, ['G4', 1], ['C5', 4], null, null, null, ['B4', 2], null, ['A4', 2], null,
    ['B4', 3], null, null, ['G4', 1], ['D5', 4], null, null, null, ['B4', 6], null, null, null, null, null, ['D4', 2], null,
    ['E5', 3], null, null, ['D5', 1], ['C5', 3], null, null, ['B4', 1], ['A4', 3], null, null, ['B4', 1], ['C5', 4], null, null, null,
    ['D5', 3], null, null, ['B4', 1], ['A4', 3], null, null, ['Fs4', 1], ['D4', 6], null, null, null, null, null, ['D4', 2], null,
    ['G4', 3], null, null, ['A4', 1], ['B4', 3], null, null, ['D5', 1], ['E5', 4], null, null, null, ['D5', 2], null, ['C5', 2], null,
    ['B4', 3], null, null, ['A4', 1], ['G4', 3], null, null, ['B4', 1], ['A4', 6], null, null, null, null, null, ['A4', 2], null,
    ['B4', 2], null, ['C5', 2], null, ['D5', 3], null, null, ['E5', 1], ['D5', 2], null, ['B4', 2], null, ['A4', 3], null, null, ['Fs4', 1],
    ['G4', 8], null, null, null, null, null, null, null, ['G4', 3], null, null, ['A4', 1], ['B4', 4], null, null, null,
    ['C5', 6], null, null, null, null, null, ['B4', 2], null, ['A4', 3], null, null, ['G4', 1], ['E4', 4], null, null, null,
    ['D4', 3], null, null, ['G4', 1], ['B4', 3], null, null, ['D5', 1], ['B4', 6], null, null, null, null, null, ['B4', 2], null,
    ['C5', 3], null, null, ['D5', 1], ['E5', 4], null, null, null, ['D5', 3], null, null, ['B4', 1], ['G4', 4], null, null, null,
    ['A4', 3], null, null, ['B4', 1], ['A4', 3], null, null, ['G4', 1], ['D5', 6], null, null, null, null, null, ['D4', 2], null,
    ['G4', 3], null, null, ['B4', 1], ['D5', 3], null, null, ['B4', 1], ['E5', 4], null, null, null, ['C5', 4], null, null, null,
    ['D5', 3], null, null, ['E5', 1], ['D5', 2], null, ['B4', 2], null, ['A4', 6], null, null, null, null, null, ['D4', 2], null,
    ['G4', 2], null, ['A4', 2], null, ['B4', 2], null, ['C5', 2], null, ['D5', 3], null, null, ['B4', 1], ['A4', 3], null, null, ['Fs4', 1],
    ['G4', 8], null, null, null, null, null, null, null, ['G4', 4], null, null, null, null, null, null, null,
  ];
  const BUMPER_HARMONY = [
    null, null, null, null, ['D4', 2], null, null, null, null, null, null, null, ['E4', 2], null, null, null,
    null, null, null, null, ['G4', 2], null, null, null, null, null, null, null, ['D4', 2], null, null, null,
    null, null, null, null, ['G4', 2], null, null, null, null, null, null, null, ['E4', 2], null, null, null,
    null, null, null, null, ['D4', 2], null, null, null, ['A3', 4], null, null, null, ['D4', 2], null, null, null,
    null, null, null, null, ['D4', 2], null, null, null, null, null, null, null, ['G4', 2], null, null, null,
    null, null, null, null, ['D4', 2], null, null, null, null, null, null, null, ['Fs4', 2], null, null, null,
    null, null, null, null, ['G4', 2], null, null, null, null, null, null, null, ['Fs4', 2], null, null, null,
    ['B3', 4], null, null, null, ['D4', 2], null, null, null, ['B3', 3], null, null, null, ['D4', 3], null, null, null,
    null, null, null, null, ['E4', 2], null, null, null, null, null, null, null, ['C4', 2], null, null, null,
    null, null, null, null, ['D4', 2], null, null, null, null, null, null, null, ['G4', 2], null, null, null,
    null, null, null, null, ['G4', 2], null, null, null, null, null, null, null, ['D4', 2], null, null, null,
    null, null, null, null, ['E4', 2], null, null, null, ['Fs4', 4], null, null, null, ['A4', 2], null, null, null,
    null, null, null, null, ['D4', 2], null, null, null, null, null, null, null, ['G4', 2], null, null, null,
    null, null, null, null, ['G4', 2], null, null, null, null, null, null, null, ['Fs4', 2], null, null, null,
    ['B3', 2], null, ['C4', 2], null, ['D4', 2], null, ['E4', 2], null, ['G4', 3], null, null, null, ['Fs4', 3], null, null, null,
    ['B3', 4], null, null, null, ['D4', 2], null, null, null, ['B3', 4], null, null, null, null, null, null, null,
  ];
  const BUMPER_BASS = [
    ['G2', 'D3', 'C3', 'G2'], ['G2', 'D3', 'G2', 'B2'], ['C3', 'G2', 'A2', 'C3'], ['D3', 'A2', 'D3', 'Fs3'],
    ['G2', 'D3', 'C3', 'G2'], ['G2', 'B2', 'D3', 'A2'], ['G2', 'B2', 'D3', 'D3'], ['G2', 'D3', 'G2', 'D3'],
    ['C3', 'G2', 'C3', 'G2'], ['G2', 'D3', 'G2', 'B2'], ['C3', 'G2', 'G2', 'D3'], ['A2', 'E3', 'D3', 'Fs3'],
    ['G2', 'D3', 'C3', 'G2'], ['G2', 'D3', 'D3', 'Fs3'], ['G2', 'B2', 'D3', 'D3'], ['G2', 'D3', 'G2', 'G2'],
  ];

  // Track 2: Homepage Prologue — Reflective 1935 chronicle hymn in G major (84 BPM, 8 bars).
  const PROLOGUE_LEAD = [
    ['D4', 4], null, null, null, ['G4', 6], null, null, null, null, null, ['A4', 2], null, ['B4', 4], null, null, null,
    ['C5', 6], null, null, null, null, null, ['B4', 2], null, ['A4', 8], null, null, null, null, null, null, null,
    ['B4', 4], null, null, null, ['D5', 6], null, null, null, null, null, ['B4', 2], null, ['A4', 4], null, null, null,
    ['G4', 8], null, null, null, null, null, null, null, ['D4', 4], null, null, null, null, null, null, null,
    ['E5', 6], null, null, null, null, null, ['D5', 2], null, ['C5', 4], null, null, null, ['B4', 4], null, null, null,
    ['A4', 6], null, null, null, null, null, ['B4', 2], null, ['C5', 4], null, null, null, ['A4', 4], null, null, null,
    ['B4', 4], null, null, null, ['G4', 4], null, null, null, ['A4', 4], null, null, null, ['Fs4', 4], null, null, null,
    ['G4', 12], null, null, null, null, null, null, null, null, null, null, null, null, null, null, null,
  ];
  const PROLOGUE_BASS = [
    ['G2', 'D3', 'G2', 'B2'], ['C3', 'G2', 'D3', 'A2'], ['G2', 'B2', 'D3', 'Fs3'], ['G2', 'D3', 'G2', 'D3'],
    ['C3', 'G2', 'E3', 'B2'], ['A2', 'E3', 'C3', 'D3'], ['G2', 'B2', 'D3', 'A2'], ['G2', 'D3', 'G2', 'D3'],
  ];

  // Track 3: Arc 1 Outside (Halaman GNI) — Warm strolling 1935 town-square chiptune in C major (98 BPM, 8 bars).
  const ARC1_OUT_LEAD = [
    ['E4', 4], null, null, null, ['G4', 2], null, ['A4', 2], null, ['C5', 4], null, null, null, ['A4', 2], null, ['G4', 2], null,
    ['E4', 2], null, ['D4', 2], null, ['E4', 4], null, null, null, ['G4', 6], null, null, null, null, null, ['E4', 2], null,
    ['F4', 4], null, null, null, ['A4', 2], null, ['G4', 2], null, ['E4', 4], null, null, null, ['D4', 2], null, ['C4', 2], null,
    ['D4', 4], null, null, null, ['E4', 2], null, ['D4', 2], null, ['G4', 6], null, null, null, null, null, null, null,
    ['C5', 4], null, null, null, ['B4', 2], null, ['A4', 2], null, ['G4', 4], null, null, null, ['E4', 2], null, ['G4', 2], null,
    ['A4', 4], null, null, null, ['G4', 2], null, ['F4', 2], null, ['E4', 6], null, null, null, null, null, ['D4', 2], null,
    ['C4', 2], null, ['D4', 2], null, ['E4', 2], null, ['G4', 2], null, ['A4', 4], null, null, null, ['G4', 2], null, ['D4', 2], null,
    ['C4', 10], null, null, null, null, null, null, null, null, null, ['E4', 2], null, ['G4', 4], null, null, null,
  ];
  const ARC1_OUT_BASS = [
    ['C3', 'G2', 'C3', 'G2'], ['C3', 'G2', 'E3', 'G2'], ['F3', 'C3', 'C3', 'G2'], ['D3', 'A2', 'G2', 'B2'],
    ['C3', 'G2', 'E3', 'B2'], ['F3', 'C3', 'C3', 'G2'], ['A2', 'E3', 'F3', 'G2'], ['C3', 'G2', 'C3', 'G2'],
  ];

  // Track 4: Arc 1 Inside (Kongres Fusi) — Dignified historic congress hall chiptune in D major (104 BPM, 8 bars).
  const ARC1_IN_LEAD = [
    ['D4', 4], null, null, null, ['Fs4', 3], null, null, ['G4', 1], ['A4', 4], null, null, null, ['Fs4', 4], null, null, null,
    ['G4', 4], null, null, null, ['B4', 3], null, null, ['A4', 1], ['A4', 6], null, null, null, null, null, ['Fs4', 2], null,
    ['B4', 4], null, null, null, ['A4', 2], null, ['G4', 2], null, ['Fs4', 4], null, null, null, ['E4', 2], null, ['D4', 2], null,
    ['E4', 4], null, null, null, ['Fs4', 2], null, ['G4', 2], null, ['A4', 6], null, null, null, null, null, ['A4', 2], null,
    ['D5', 4], null, null, null, ['Cs5', 2], null, ['B4', 2], null, ['A4', 4], null, null, null, ['Fs4', 4], null, null, null,
    ['G4', 3], null, null, ['A4', 1], ['B4', 4], null, null, null, ['A4', 6], null, null, null, null, null, ['G4', 2], null,
    ['Fs4', 2], null, ['G4', 2], null, ['A4', 4], null, null, null, ['G4', 2], null, ['Fs4', 2], null, ['E4', 4], null, null, null,
    ['D4', 10], null, null, null, null, null, null, null, null, null, ['A3', 2], null, ['D4', 4], null, null, null,
  ];
  const ARC1_IN_BASS = [
    ['D3', 'A2', 'D3', 'A2'], ['G2', 'D3', 'D3', 'A2'], ['G2', 'B2', 'D3', 'Fs3'], ['A2', 'E3', 'A2', 'Cs3'],
    ['D3', 'A2', 'B2', 'Fs3'], ['G2', 'D3', 'D3', 'A2'], ['B2', 'Fs3', 'G2', 'A2'], ['D3', 'A2', 'D3', 'A2'],
  ];

  // Track 5: Arc 2 (Rapat Akbar Pendopo GNI 1936) — Spirited rallying chiptune march in F major (112 BPM, 8 bars).
  const ARC2_LEAD = [
    ['C4', 3], null, null, ['F4', 1], ['A4', 3], null, null, ['G4', 1], ['F4', 4], null, null, null, ['C5', 4], null, null, null,
    ['D5', 3], null, null, ['C5', 1], ['Bb4', 2], null, ['A4', 2], null, ['G4', 6], null, null, null, null, null, ['C4', 2], null,
    ['G4', 3], null, null, ['A4', 1], ['Bb4', 3], null, null, ['A4', 1], ['G4', 4], null, null, null, ['C5', 4], null, null, null,
    ['A4', 3], null, null, ['G4', 1], ['F4', 2], null, ['A4', 2], null, ['C5', 6], null, null, null, null, null, ['C5', 2], null,
    ['D5', 4], null, null, null, ['C5', 2], null, ['Bb4', 2], null, ['A4', 4], null, null, null, ['F4', 2], null, ['A4', 2], null,
    ['Bb4', 3], null, null, ['A4', 1], ['G4', 2], null, ['A4', 2], null, ['C5', 6], null, null, null, null, null, ['A4', 2], null,
    ['G4', 2], null, ['A4', 2], null, ['Bb4', 2], null, ['C5', 2], null, ['A4', 3], null, null, ['F4', 1], ['G4', 3], null, null, ['E4', 1],
    ['F4', 10], null, null, null, null, null, null, null, null, null, ['C4', 2], null, ['F4', 4], null, null, null,
  ];
  const ARC2_BASS = [
    ['F2', 'C3', 'F2', 'A2'], ['Bb2', 'F2', 'C3', 'G2'], ['C3', 'G2', 'C3', 'E3'], ['F2', 'C3', 'F2', 'A2'],
    ['Bb2', 'F2', 'F2', 'C3'], ['G2', 'D3', 'C3', 'G2'], ['Bb2', 'C3', 'F2', 'C3'], ['F2', 'C3', 'F2', 'C3'],
  ];

  const TRACKS = {
    bumper: { bpm: 116, lead: BUMPER_LEAD, harmony: BUMPER_HARMONY, bass: BUMPER_BASS, drums: 'march', leadVol: 0.22, bassVol: 0.28 },
    prologue: { bpm: 84, lead: PROLOGUE_LEAD, harmony: null, bass: PROLOGUE_BASS, drums: 'none', leadVol: 0.12, bassVol: 0.21, arp: ['D4', 'B3'] },
    'arc1-outside': { bpm: 98, lead: ARC1_OUT_LEAD, harmony: null, bass: ARC1_OUT_BASS, drums: 'soft', leadVol: 0.13, bassVol: 0.20, arp: ['G4', 'E4'] },
    'arc1-inside': { bpm: 104, lead: ARC1_IN_LEAD, harmony: null, bass: ARC1_IN_BASS, drums: 'stately', leadVol: 0.14, bassVol: 0.22, arp: ['A4', 'Fs4'] },
    arc2: { bpm: 112, lead: ARC2_LEAD, harmony: null, bass: ARC2_BASS, drums: 'rally', leadVol: 0.15, bassVol: 0.23, arp: ['C5', 'A4'] },
  };

  function createNoiseBuffer(ctx) {
    const length = Math.floor(ctx.sampleRate * 0.25);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lfsr = 0x7fff;
    for (let i = 0; i < length; i += 1) {
      if (i % 3 === 0) {
        const bit = ((lfsr >> 0) ^ (lfsr >> 1)) & 1;
        lfsr = (lfsr >> 1) | (bit << 14);
      }
      data[i] = (lfsr & 1) ? 0.65 : -0.65;
    }
    return buffer;
  }

  function createPulseWave(ctx, duty) {
    const harmonics = 24;
    const real = new Float32Array(harmonics);
    const imag = new Float32Array(harmonics);
    for (let n = 1; n < harmonics; n += 1) {
      imag[n] = (2 / (n * Math.PI)) * Math.sin(n * Math.PI * duty);
    }
    return ctx.createPeriodicWave(real, imag, { disableNormalization: false });
  }

  function createEngine() {
    let ctx = null;
    let masterGain = null;
    let noiseBuffer = null;
    let pulse25 = null;
    let pulse50 = null;
    let timerId = null;

    let running = false;
    let currentTrack = 'bumper';
    let playingFanfare = false;
    let fanfareStep = 0;
    let stepIndex = 0;
    let nextNoteTime = 0;
    let lastBeatTime = 0;
    let unlockBound = false;
    const unlockListeners = new Set();

    function getTrackConfig() {
      return TRACKS[currentTrack] || TRACKS.bumper;
    }

    function getStepDuration() {
      return 60 / getTrackConfig().bpm / 4;
    }

    function notifyUnlocked() {
      unlockListeners.forEach((cb) => {
        try { cb(); } catch {}
      });
    }

    function ensureContext() {
      if (!ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        ctx = new AudioCtx();
        masterGain = ctx.createGain();
        masterGain.gain.value = 0.30;
        masterGain.connect(ctx.destination);
        noiseBuffer = createNoiseBuffer(ctx);
        pulse25 = createPulseWave(ctx, 0.25);
        pulse50 = createPulseWave(ctx, 0.5);
        ctx.addEventListener('statechange', () => {
          if (ctx && ctx.state === 'running') {
            startScheduler();
            notifyUnlocked();
          }
        });
      }
      return ctx;
    }

    function playTone(freq, time, duration, { wave = 'pulse25', volume = 0.18, attack = 0.008, release = 0.04, detune = 0 } = {}) {
      if (!ctx || !masterGain || !freq) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      if (wave === 'pulse25' && pulse25) osc.setPeriodicWave(pulse25);
      else if (wave === 'pulse50' && pulse50) osc.setPeriodicWave(pulse50);
      else osc.type = wave;

      osc.frequency.setValueAtTime(freq, time);
      if (detune) osc.detune.setValueAtTime(detune, time);

      const peak = Math.max(0.0001, volume);
      const end = time + Math.max(0.03, duration);
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(peak, time + attack);
      gain.gain.setValueAtTime(peak * 0.85, Math.max(time + attack, end - release));
      gain.gain.exponentialRampToValueAtTime(0.0001, end);

      osc.connect(gain);
      gain.connect(masterGain);
      osc.start(time);
      osc.stop(end + 0.01);
    }

    function playKick(time, volume = 0.26) {
      if (!ctx || !masterGain) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(140, time);
      osc.frequency.exponentialRampToValueAtTime(42, time + 0.09);

      gain.gain.setValueAtTime(volume, time);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.11);

      osc.connect(gain);
      gain.connect(masterGain);
      osc.start(time);
      osc.stop(time + 0.12);
    }

    function playSnare(time, volume = 0.14, length = 0.075) {
      if (!ctx || !masterGain || !noiseBuffer) return;
      const src = ctx.createBufferSource();
      src.buffer = noiseBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1950, time);
      filter.Q.setValueAtTime(0.9, time);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(volume, time);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + length);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(masterGain);
      src.start(time);
      src.stop(time + length + 0.01);
    }

    function scheduleStep(time, stepDur) {
      if (currentTrack === 'bumper' && playingFanfare) {
        const lead = FANFARE_LEAD[fanfareStep];
        const bass = FANFARE_BASS[fanfareStep];
        if (lead) playTone(NOTE_HZ[lead[0]], time, lead[1] * stepDur * 0.88, { wave: 'pulse25', volume: 0.22 });
        if (bass) playTone(NOTE_HZ[bass[0]], time, bass[1] * stepDur * 0.9, { wave: 'triangle', volume: 0.26 });
        if (fanfareStep % 4 === 0) {
          playKick(time, 0.26);
          lastBeatTime = time;
        }
        if (fanfareStep % 4 === 2 || fanfareStep % 8 === 7) playSnare(time, 0.13, 0.06);

        fanfareStep += 1;
        if (fanfareStep >= FANFARE_LEAD.length) {
          playingFanfare = false;
          stepIndex = 0;
        }
        return;
      }

      const cfg = getTrackConfig();
      const idx = stepIndex % cfg.lead.length;
      const beatInBar = Math.floor((idx % 16) / 4);
      const subStep = idx % 4;
      const bar = Math.floor(idx / 16);

      const lead = cfg.lead[idx];
      if (lead) {
        const soft = currentTrack !== 'bumper';
        playTone(NOTE_HZ[lead[0]], time, lead[1] * stepDur * (soft ? 0.92 : 0.86), {
          wave: soft ? 'pulse50' : 'pulse25',
          volume: cfg.leadVol,
          attack: soft ? 0.014 : 0.008,
          release: soft ? 0.08 : 0.04,
        });
      }

      if (cfg.harmony) {
        const harm = cfg.harmony[idx];
        if (harm) {
          playTone(NOTE_HZ[harm[0]], time, harm[1] * stepDur * 0.78, { wave: 'pulse50', volume: 0.10, detune: -4 });
        }
      }

      if (cfg.arp && subStep === 2) {
        const arpNote = cfg.arp[beatInBar % cfg.arp.length];
        playTone(NOTE_HZ[arpNote], time, stepDur * 1.6, {
          wave: 'pulse25',
          volume: 0.048,
          attack: 0.012,
          release: 0.06,
        });
      }

      if (subStep === 0) {
        const bassNote = cfg.bass[bar][beatInBar];
        playTone(NOTE_HZ[bassNote], time, stepDur * 3.3, {
          wave: 'triangle',
          volume: cfg.bassVol,
          attack: 0.01,
          release: 0.07,
        });
        lastBeatTime = time;
      }

      if (cfg.drums === 'march') {
        if (subStep === 0 && (beatInBar === 0 || beatInBar === 2)) playKick(time, 0.28);
        if (subStep === 0 && (beatInBar === 1 || beatInBar === 3)) playSnare(time, 0.14, 0.08);
        if (beatInBar === 3 && subStep === 3) playSnare(time, 0.09, 0.045);
        if (bar % 4 === 3 && beatInBar === 3 && (subStep === 1 || subStep === 2)) playSnare(time, 0.10, 0.045);
      } else if (cfg.drums === 'rally') {
        if (subStep === 0 && (beatInBar === 0 || beatInBar === 2)) playKick(time, 0.18);
        if (subStep === 0 && (beatInBar === 1 || beatInBar === 3)) playSnare(time, 0.085, 0.065);
        if (beatInBar === 3 && subStep === 3) playSnare(time, 0.055, 0.04);
      } else if (cfg.drums === 'stately') {
        if (subStep === 0 && beatInBar === 0) playKick(time, 0.14);
        if (subStep === 0 && beatInBar === 2) playSnare(time, 0.055, 0.055);
      } else if (cfg.drums === 'soft') {
        if (subStep === 0 && (beatInBar === 0 || beatInBar === 2)) playKick(time, 0.11);
        if (subStep === 2 && (beatInBar === 1 || beatInBar === 3)) playSnare(time, 0.04, 0.035);
      }

      stepIndex = (stepIndex + 1) % cfg.lead.length;
    }

    function scheduler() {
      if (!ctx || !running) return;
      const lookahead = 0.14;
      // Hindari lonjakan ratusan node audio sekaligus setelah tab tidak aktif atau jeda singkat.
      if (nextNoteTime < ctx.currentTime - 0.25) {
        nextNoteTime = ctx.currentTime + 0.02;
      }
      while (nextNoteTime < ctx.currentTime + lookahead) {
        const stepDur = getStepDuration();
        scheduleStep(nextNoteTime, stepDur);
        nextNoteTime += stepDur;
      }
    }

    function startScheduler() {
      if (running || !ctx || ctx.state !== 'running') return;
      running = true;
      nextNoteTime = ctx.currentTime + 0.015;
      lastBeatTime = ctx.currentTime;
      scheduler();
      timerId = window.setInterval(scheduler, 25);
    }

    function unlock() {
      const audio = ensureContext();
      if (!audio) return Promise.resolve(false);

      if (audio.state === 'running') {
        startScheduler();
        notifyUnlocked();
        return Promise.resolve(true);
      }

      // Synchronous resume + 1-sample silent buffer satisfies Safari/Chrome gesture unlock rules.
      try {
        const warm = audio.createBuffer(1, 1, audio.sampleRate);
        const src = audio.createBufferSource();
        src.buffer = warm;
        src.connect(audio.destination);
        src.start(0);
      } catch {}

      try {
        const p = audio.resume();
        if (p && typeof p.then === 'function') {
          return p.then(() => {
            if (audio.state === 'running') {
              startScheduler();
              notifyUnlocked();
              return true;
            }
            return false;
          }).catch(() => false);
        }
      } catch {
        return Promise.resolve(false);
      }
      return Promise.resolve(audio.state === 'running');
    }

    function isRunning() {
      return Boolean(ctx && ctx.state === 'running');
    }

    function onUnlock(cb) {
      if (typeof cb !== 'function') return () => {};
      unlockListeners.add(cb);
      if (isRunning()) cb();
      return () => unlockListeners.delete(cb);
    }

    function bindAutoUnlock() {
      if (unlockBound) return;
      unlockBound = true;
      const wake = () => {
        if (!isRunning()) void unlock();
      };
      // Capture phase unlocks audio before stage click/key handlers run.
      window.addEventListener('pointerdown', wake, { capture: true, passive: true });
      window.addEventListener('mousedown', wake, { capture: true, passive: true });
      window.addEventListener('click', wake, { capture: true, passive: true });
      window.addEventListener('keydown', wake, { capture: true, passive: true });
      window.addEventListener('touchstart', wake, { capture: true, passive: true });
      window.addEventListener('focus', wake, { passive: true });
      window.addEventListener('pageshow', wake, { passive: true });
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden) wake();
      });
    }

    function start(trackName, { fanfare = false } = {}) {
      currentTrack = TRACKS[trackName] ? trackName : 'bumper';
      stepIndex = 0;
      playingFanfare = currentTrack === 'bumper' && fanfare;
      fanfareStep = 0;
      if (ctx && running) {
        nextNoteTime = ctx.currentTime + 0.05;
      }
      bindAutoUnlock();
      void unlock();
    }

    function setTrack(trackName, { fanfare = false } = {}) {
      currentTrack = TRACKS[trackName] ? trackName : 'bumper';
      stepIndex = 0;
      playingFanfare = currentTrack === 'bumper' && fanfare;
      fanfareStep = 0;
      if (ctx && running) {
        nextNoteTime = ctx.currentTime + 0.05;
      }
    }

    function getBeatPulse() {
      if (!ctx || !running) return 0;
      const beatDur = getStepDuration() * 4;
      const elapsed = Math.max(0, ctx.currentTime - lastBeatTime);
      const t = Math.min(1, elapsed / beatDur);
      return Math.pow(1 - t, 2.2);
    }

    function playTransitionSfx() {
      if (!ctx || ctx.state !== 'running') return;
      const now = ctx.currentTime;
      const notes = [587.33, 493.88, 392.00, 329.63, 293.66, 392.00, 493.88];
      notes.forEach((freq, i) => {
        playTone(freq, now + i * 0.055, 0.07, { wave: 'pulse25', volume: 0.13, attack: 0.005, release: 0.03 });
      });
      playSnare(now + 0.02, 0.10, 0.11);
    }

    function playStartSfx() {
      if (!ctx || ctx.state !== 'running') return;
      const now = ctx.currentTime;
      const chord = [392.00, 493.88, 587.33, 783.99];
      chord.forEach((freq, i) => {
        playTone(freq, now + i * 0.075, i === chord.length - 1 ? 0.42 : 0.11, {
          wave: 'pulse25',
          volume: 0.20,
          attack: 0.005,
          release: 0.08,
        });
      });
      playTone(196.00, now, 0.48, { wave: 'triangle', volume: 0.25, release: 0.12 });
    }

    function playTypeTick() {
      if (!ctx || ctx.state !== 'running') return;
      const now = ctx.currentTime;
      playTone(680 + Math.random() * 90, now, 0.025, {
        wave: 'pulse50',
        volume: 0.028,
        attack: 0.002,
        release: 0.015,
      });
    }

    return {
      start,
      setTrack,
      unlock,
      isRunning,
      onUnlock,
      getBeatPulse,
      playTransitionSfx,
      playStartSfx,
      playTypeTick,
    };
  }

  window.ParindraAudio = createEngine();
})();
