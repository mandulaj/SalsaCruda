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
  // Closed (high) strokes of the bongo bell: 2 | 4, 4& | 6, 6& | 8, 8&. The bar without the "&" after 2
  // is the 2-side of the clave, so the pattern turns round with the clave direction.
  const BELL_HIGH = {
    '2-3': new Set([2, 6, 7, 10, 11, 14, 15]),
    '3-2': new Set([2, 3, 6, 7, 10, 14, 15])
  };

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
      this.muted = false;      // drums silent, beat clock still runs (a song is playing instead)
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
      this.currentPhrase = 0;  // phrase of the last visibly emitted beat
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
        this.masterGain.gain.value = this.muted ? 0 : 0.85;
        this.masterGain.connect(this.ctx.destination);
        this.bus = this.masterGain;
        // The browser can suspend audio on its own (phone call, lock screen): show that as paused.
        this.ctx.onstatechange = () => {
          if (this.ctx.state !== 'running' && this.isPlaying && this.timerId) this.pause();
        };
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
      this.bpm = Math.max(70, Math.min(250, Number(bpm) || 155));
      this._emit({ type: 'state', isPlaying: this.isPlaying, bpm: this.bpm });
    }

    setMuted(muted) {
      this.muted = Boolean(muted);
      if (this.masterGain) this.masterGain.gain.value = this.muted ? 0 : 0.85;
    }

    _eighth() {
      return (60.0 / (this.bpm * this.speed)) / 2.0;
    }

    // Where the count is right now, as heard: eighth notes into the 8-beat phrase (0 = beat 1, 2 = beat 2 ... <16).
    getPosition() {
      if (!this.ctx || !this.isPlaying || !this.timerId) return ((this.currentBeat || 1) - 1) * 2;
      const pos = this.stepIndex - (this.nextNoteTime + this._outputLatency() - this.ctx.currentTime) / this._eighth();
      return ((pos % 16) + 16) % 16;
    }

    // Move the count so that `pos` (eighth notes, see getPosition) is what is heard and shown right now.
    // Used to lock the count to a song: tap on the beat, "this is 1", or follow the song's own clock.
    alignTo(pos) {
      pos = ((Number(pos) || 0) % 16 + 16) % 16;
      const phrase = this.currentPhrase;
      const beat = Math.floor(pos / 2 + 1e-6) + 1;
      if (!this.ctx || !this.isPlaying || !this.timerId) {
        this.currentBeat = beat;
        this.stepIndex = (beat - 1) * 2;
        this.phraseIndex = phrase;
        this._emit({ type: 'beat', beat, phraseIndex: phrase });
        return;
      }
      const e = this._eighth();
      const lat = this._outputLatency();
      this.uiTimeouts.forEach((id) => clearTimeout(id));
      this.uiTimeouts.clear();
      this._cutBus();
      this.bus = this.ctx.createGain();
      this.bus.connect(this.masterGain);

      // Sounds must be handed over `lat` early, so the scheduler resumes that far ahead of the heard position.
      const sched = pos + lat / e;
      const next = Math.ceil(sched - 1e-6);
      this.stepIndex = next % 16;
      this.phraseIndex = phrase + Math.floor(next / 16);
      this.nextNoteTime = this.ctx.currentTime + (next - sched) * e;
      // Beats that fall inside that head start get no sound, but must still be shown on time.
      for (let k = Math.floor(pos) + 1; k < next; k++) {
        if (k % 2 === 0) this._queueBeatUi((k % 16) / 2 + 1, phrase + Math.floor(k / 16), (k - pos) * e * 1000);
      }
      if (beat !== this.currentBeat) {
        this.currentBeat = beat;
        this._emit({ type: 'beat', beat, phraseIndex: phrase });
      }
    }

    _queueBeatUi(beat, phrase, delayMs) {
      const tid = setTimeout(() => {
        this.uiTimeouts.delete(tid);
        if (this.isPlaying) {
          this.currentBeat = beat;
          this.currentPhrase = phrase;
          this._emit({ type: 'beat', beat, phraseIndex: phrase });
        }
      }, Math.max(0, delayMs));
      this.uiTimeouts.add(tid);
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
      const begin = () => {
        if (!this.isPlaying || this.timerId) return;
        this._lat = this._rawLatency();
        // Fresh bus per run: pause disconnects the old one, cutting notes still queued in the lookahead.
        this.bus = this.ctx.createGain();
        this.bus.connect(this.masterGain);
        this.nextNoteTime = this.ctx.currentTime + 0.05;
        this.timerId = setInterval(() => this._scheduler(), 25);
      };
      // A context that is still waking up has a frozen clock: start counting only once it really runs,
      // otherwise the first beats are shown before they sound.
      if (this.ctx.state === 'running' || typeof this.ctx.resume !== 'function') begin();
      else this.ctx.resume().then(begin, begin);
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
      this._cutBus();
      // Rewind lookahead so resuming continues right from the next beat after currentBeat,
      // in the right bar (the scheduler may or may not have wrapped the phrase already).
      if (this.currentBeat >= 1 && this.currentBeat <= 8) {
        this.stepIndex = (this.currentBeat * 2) % 16;
        this.phraseIndex = this.currentPhrase + (this.currentBeat === 8 ? 1 : 0);
      }
      this._emit({ type: 'state', isPlaying: false, bpm: this.bpm });
    }

    _cutBus() {
      if (this.bus && this.bus !== this.masterGain) {
        try { this.bus.disconnect(); } catch (err) { /* already disconnected */ }
      }
    }

    // Seconds between scheduling a sound and hearing it (large on Bluetooth).
    _rawLatency() {
      const lat = (this.ctx && (this.ctx.outputLatency || this.ctx.baseLatency)) || 0;
      return Math.max(0, Math.min(0.5, lat));
    }

    // Followed gradually (10 ms per scheduled step), so a sudden change of output device
    // can never show two beats in the wrong order.
    _outputLatency() {
      return this._lat || 0;
    }

    stop() {
      this._cutBus();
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
      this.currentPhrase = 0;
      this._emit({ type: 'beat', beat: 0, phraseIndex: 0 });
      this._emit({ type: 'state', isPlaying: false, bpm: this.bpm });
    }

    // Jump to a beat (and optionally a bar). The chosen beat is the next one heard, playing or paused.
    seekToBeat(beat1to8, phraseIdx) {
      const b = Math.max(1, Math.min(8, Number(beat1to8) || 1));
      // Stay in the bar being shown; a queued-ahead scheduler may already point at the next one.
      let phrase = this.currentBeat >= 1 ? this.currentPhrase : this.phraseIndex;
      if (Number.isFinite(phraseIdx)) phrase = Math.max(0, Math.floor(phraseIdx));
      this.currentBeat = b;
      this.currentPhrase = phrase;
      this.stepIndex = (b - 1) * 2;
      this.phraseIndex = phrase;
      if (this.isPlaying && this.timerId) {
        // Drop notes queued for the old position and restart the clock from the new beat.
        this.uiTimeouts.forEach((id) => clearTimeout(id));
        this.uiTimeouts.clear();
        this._cutBus();
        this.bus = this.ctx.createGain();
        this.bus.connect(this.masterGain);
        this.nextNoteTime = this.ctx.currentTime + 0.05;
      }
    }

    toggle() {
      if (this.isPlaying) this.pause();
      else this.start(false);
    }

    resetPhrase() {
      this.stepIndex = 0;
      this.phraseIndex = 0;
      this.currentBeat = 0;
      this.currentPhrase = 0;
    }

    _scheduler() {
      const lookahead = 0.12;
      // After a throttled timer (background tab) skip ahead instead of firing every missed note at once.
      if (this.nextNoteTime < this.ctx.currentTime - 0.1) {
        this.nextNoteTime = this.ctx.currentTime + 0.05;
      }
      while (this.nextNoteTime < this.ctx.currentTime + lookahead) {
        this._lat = (this._lat || 0) + Math.max(-0.01, Math.min(0.01, this._rawLatency() - (this._lat || 0)));
        this._scheduleStep(this.stepIndex, this.phraseIndex, this.nextNoteTime);
        this.nextNoteTime += this._eighth();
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
        else if (BELL_HIGH[this.claveType].has(step)) this._playCowbell(time, true);
      }
      if (this.instruments.tick && DANCE_STEPS.has(step)) {
        this._playTick(time, step === 0, step === 8);
      }

      // Emit UI beat event on quarter-note steps (even indices => beats 1..8)
      if (step % 2 === 0) {
        // Show the beat when it is heard, not when it is handed to the audio device.
        this._queueBeatUi((step / 2) + 1, phrase, (time - this.ctx.currentTime + this._outputLatency()) * 1000);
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
      gain.connect(this.bus);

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
      gain.connect(this.bus);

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
      nGain.connect(this.bus);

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
      oGain.connect(this.bus);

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
      gain.connect(this.bus);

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
      gain.connect(this.bus);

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
      gain.connect(this.bus);

      osc.start(time);
      osc.stop(time + 0.05);
    }
  }

  window.SalsaApp.audio = new SalsaAudioEngine();
})();
