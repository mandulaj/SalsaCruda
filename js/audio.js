// Drift-free Web Audio API Salsa Rhythm Engine
// Synthesizes 2-3 / 3-2 Son Clave, Conga Tumbao, Cowbell (Campana), and Beat Count Pulse.
window.SalsaApp = window.SalsaApp || {};

(function () {
  const CLAVE_PATTERNS = {
    '2-3': new Set([2, 4, 8, 11, 14]),
    '3-2': new Set([0, 3, 6, 10, 12])
  };

  // Classic 8-beat (16 eighth-note) Salsa Tumbao
  const CONGA_SLAP = new Set([2, 10]);         // beats 2, 6
  const CONGA_OPEN = new Set([6, 7, 14, 15]);  // beats 4, 4&, 8, 8&
  const CONGA_PALM = new Set([0, 4, 8, 12]);   // beats 1, 3, 5, 7

  // Campana (Cowbell) groove
  const BELL_LOW = new Set([0, 4, 8, 12]);     // beats 1, 3, 5, 7
  const BELL_HIGH = new Set([3, 7, 11, 15]);   // syncopated &s

  // Dance step beats: 1-2-3, 5-6-7
  const DANCE_STEPS = new Set([0, 2, 4, 8, 10, 12]);

  class SalsaAudioEngine {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.noiseBuffer = null;

      this.isPlaying = false;
      this.bpm = 155;
      this.speed = 1;          // slow-motion factor (1, 0.5, 0.25): scales tempo, keeps sync
      this.claveType = '2-3';
      this.instruments = {
        clave: true,
        conga: true,
        cowbell: true,
        tick: false
      };

      this.stepIndex = 0;      // 0..15 (eighth notes in an 8-beat phrase)
      this.phraseIndex = 0;    // increments every 8 beats (for 16-count figures)
      this.currentBeat = 0;    // last visibly emitted beat (1..8)
      this.nextNoteTime = 0;
      this.timerId = null;
      this.uiTimeouts = new Set();
      this.listeners = new Set();
    }

    ensureContext() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.85;
        this.masterGain.connect(this.ctx.destination);
        this.noiseBuffer = this._createNoiseBuffer();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
    }

    _createNoiseBuffer() {
      const sampleRate = this.ctx.sampleRate;
      const length = Math.floor(sampleRate * 0.25);
      const buffer = this.ctx.createBuffer(1, length, sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      return buffer;
    }

    subscribe(fn) {
      this.listeners.add(fn);
      return () => this.listeners.delete(fn);
    }

    _emit(payload) {
      this.listeners.forEach((fn) => {
        try {
          fn(payload);
        } catch (err) {
          console.error('Audio listener error:', err);
        }
      });
    }

    setSpeed(speed) {
      this.speed = [1, 0.5, 0.25].includes(speed) ? speed : 1;
      this._emit({ type: 'state', isPlaying: this.isPlaying, bpm: this.bpm });
    }

    setBpm(bpm) {
      this.bpm = Math.max(90, Math.min(220, Number(bpm) || 155));
      this._emit({ type: 'state', isPlaying: this.isPlaying, bpm: this.bpm });
    }

    setClave(type) {
      if (CLAVE_PATTERNS[type]) {
        this.claveType = type;
      }
    }

    setInstrument(name, enabled) {
      if (name in this.instruments) {
        this.instruments[name] = Boolean(enabled);
      }
    }

    start(reset = false) {
      this.ensureContext();
      if (this.isPlaying) return;
      if (reset) {
        this.stepIndex = 0;
        this.phraseIndex = 0;
        this.currentBeat = 0;
      }
      this.isPlaying = true;
      this.nextNoteTime = this.ctx.currentTime + 0.05;

      this.timerId = setInterval(() => this._scheduler(), 25);
      this._emit({ type: 'state', isPlaying: true, bpm: this.bpm });
    }

    pause() {
      if (!this.isPlaying) return;
      this.isPlaying = false;
      if (this.timerId) {
        clearInterval(this.timerId);
        this.timerId = null;
      }
      this.uiTimeouts.forEach((id) => clearTimeout(id));
      this.uiTimeouts.clear();
      // Rewind lookahead so resuming continues right from the next beat after currentBeat
      if (this.currentBeat >= 1 && this.currentBeat <= 8) {
        this.stepIndex = (this.currentBeat * 2) % 16;
      }
      this._emit({ type: 'state', isPlaying: false, bpm: this.bpm });
    }

    stop() {
      if (this.timerId) {
        clearInterval(this.timerId);
        this.timerId = null;
      }
      this.uiTimeouts.forEach((id) => clearTimeout(id));
      this.uiTimeouts.clear();
      this.isPlaying = false;
      this.stepIndex = 0;
      this.phraseIndex = 0;
      this.currentBeat = 0;
      this._emit({ type: 'beat', beat: 0, phraseIndex: 0 });
      this._emit({ type: 'state', isPlaying: false, bpm: this.bpm });
    }

    seekToBeat(beat1to8) {
      const b = Math.max(1, Math.min(8, Number(beat1to8) || 1));
      this.currentBeat = b;
      this.stepIndex = (b * 2) % 16;
    }

    toggle() {
      if (this.isPlaying) this.pause();
      else this.start(false);
    }

    resetPhrase() {
      this.stepIndex = 0;
      this.phraseIndex = 0;
      this.currentBeat = 0;
    }

    _scheduler() {
      const lookahead = 0.12;
      // After a throttled timer (background tab) skip ahead instead of firing every missed note at once.
      if (this.nextNoteTime < this.ctx.currentTime - 0.1) {
        this.nextNoteTime = this.ctx.currentTime + 0.05;
      }
      while (this.nextNoteTime < this.ctx.currentTime + lookahead) {
        this._scheduleStep(this.stepIndex, this.phraseIndex, this.nextNoteTime);
        const eighthDuration = (60.0 / (this.bpm * this.speed)) / 2.0;
        this.nextNoteTime += eighthDuration;
        this.stepIndex = (this.stepIndex + 1) % 16;
        if (this.stepIndex === 0) {
          this.phraseIndex += 1;
        }
      }
    }

    _scheduleStep(step, phrase, time) {
      if (this.instruments.clave && CLAVE_PATTERNS[this.claveType].has(step)) {
        this._playClave(time);
      }
      if (this.instruments.conga) {
        if (CONGA_SLAP.has(step)) this._playCongaSlap(time);
        else if (CONGA_OPEN.has(step)) this._playCongaOpen(time, step === 7 || step === 15);
        else if (CONGA_PALM.has(step)) this._playCongaPalm(time);
      }
      if (this.instruments.cowbell) {
        if (BELL_LOW.has(step)) this._playCowbell(time, false);
        else if (BELL_HIGH.has(step)) this._playCowbell(time, true);
      }
      if (this.instruments.tick && DANCE_STEPS.has(step)) {
        this._playTick(time, step === 0, step === 8);
      }

      // Emit UI beat event on quarter-note steps (even indices => beats 1..8)
      if (step % 2 === 0) {
        const beat = (step / 2) + 1; // 1..8
        const delayMs = Math.max(0, (time - this.ctx.currentTime) * 1000);
        const tid = setTimeout(() => {
          this.uiTimeouts.delete(tid);
          if (this.isPlaying) {
            this.currentBeat = beat;
            this._emit({ type: 'beat', beat, phraseIndex: phrase });
          }
        }, delayMs);
        this.uiTimeouts.add(tid);
      }
    }

    // ---- Synthesized Percussion Voices ----

    _playClave(time) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(2450, time);
      osc.frequency.exponentialRampToValueAtTime(1950, time + 0.025);

      filter.type = 'bandpass';
      filter.frequency.value = 2300;
      filter.Q.value = 3.5;

      gain.gain.setValueAtTime(0.001, time);
      gain.gain.linearRampToValueAtTime(0.45, time + 0.003);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.045);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      osc.start(time);
      osc.stop(time + 0.055);
    }

    _playCongaOpen(time, secondHit) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const baseFreq = secondHit ? 215 : 195;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq * 1.35, time);
      osc.frequency.exponentialRampToValueAtTime(baseFreq, time + 0.04);

      gain.gain.setValueAtTime(0.001, time);
      gain.gain.linearRampToValueAtTime(0.42, time + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.19);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(time);
      osc.stop(time + 0.21);
    }

    _playCongaSlap(time) {
      // Short filtered noise burst + mid punch
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1150;
      filter.Q.value = 2.0;

      const nGain = this.ctx.createGain();
      nGain.gain.setValueAtTime(0.001, time);
      nGain.gain.linearRampToValueAtTime(0.32, time + 0.004);
      nGain.gain.exponentialRampToValueAtTime(0.001, time + 0.055);

      src.connect(filter);
      filter.connect(nGain);
      nGain.connect(this.masterGain);

      src.start(time);
      src.stop(time + 0.065);

      const osc = this.ctx.createOscillator();
      const oGain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(420, time);
      osc.frequency.exponentialRampToValueAtTime(220, time + 0.035);

      oGain.gain.setValueAtTime(0.24, time);
      oGain.gain.exponentialRampToValueAtTime(0.001, time + 0.05);

      osc.connect(oGain);
      oGain.connect(this.masterGain);

      osc.start(time);
      osc.stop(time + 0.06);
    }

    _playCongaPalm(time) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(140, time);
      osc.frequency.exponentialRampToValueAtTime(105, time + 0.04);

      gain.gain.setValueAtTime(0.16, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.06);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(time);
      osc.stop(time + 0.07);
    }

    _playCowbell(time, high) {
      // Classic metallic two-oscillator square cowbell through bandpass
      const freqs = high ? [845, 587] : [560, 815];
      const vol = high ? 0.11 : 0.16;
      const decay = high ? 0.07 : 0.11;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = high ? 1200 : 880;
      filter.Q.value = 2.6;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, time);
      gain.gain.linearRampToValueAtTime(vol, time + 0.003);
      gain.gain.exponentialRampToValueAtTime(0.001, time + decay);

      filter.connect(gain);
      gain.connect(this.masterGain);

      freqs.forEach((f) => {
        const osc = this.ctx.createOscillator();
        osc.type = 'square';
        osc.frequency.setValueAtTime(f, time);
        osc.connect(filter);
        osc.start(time);
        osc.stop(time + decay + 0.02);
      });
    }

    _playTick(time, isOne, isFive) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(isOne ? 1320 : isFive ? 1050 : 840, time);

      gain.gain.setValueAtTime(0.001, time);
      gain.gain.linearRampToValueAtTime(isOne ? 0.25 : 0.14, time + 0.002);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.04);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(time);
      osc.stop(time + 0.05);
    }
  }

  window.SalsaApp.audio = new SalsaAudioEngine();
})();
