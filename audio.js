/**
 * Pure Web Audio API sound engine:
 * - Zero external audio files required
 * - Soft dreamy lo-fi music-box arpeggio loop
 * - Bubble pops, lantern whooshes, kawaii boings, countdown ticks,
 *   firework whistles/bursts, chaos fanfare, envelope rustle & card flip
 */
(function () {
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.noiseBuffer = null;
      this.isMuted = false;
      this.unlocked = false;
      this.musicTimer = null;
      this.stepIndex = 0;

      // Dreamy pastel pentatonic progression (Hz)
      // Fmaj7 -> G6 -> Em7 -> Am9 vibe
      this.sequence = [
        349.23, 440.0, 523.25, 659.25,
        392.0, 493.88, 587.33, 659.25,
        329.63, 392.0, 493.88, 587.33,
        440.0, 523.25, 659.25, 783.99,
      ];
      this.bassNotes = [174.61, 196.0, 164.81, 220.0];
    }

    unlock() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.isMuted ? 0 : 0.34;
        this.master.connect(this.ctx.destination);
        this.noiseBuffer = this._createNoiseBuffer();
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      if (!this.unlocked) {
        this.unlocked = true;
        this._startMusicBox();
      }
    }

    toggleMute() {
      this.unlock();
      this.isMuted = !this.isMuted;
      if (this.master && this.ctx) {
        const now = this.ctx.currentTime;
        this.master.gain.cancelScheduledValues(now);
        this.master.gain.setTargetAtTime(this.isMuted ? 0 : 0.34, now, 0.05);
      }
      return this.isMuted;
    }

    _createNoiseBuffer() {
      const length = this.ctx.sampleRate * 1.6;
      const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      return buffer;
    }

    _startMusicBox() {
      if (this.musicTimer) return;
      const playNote = () => {
        if (!this.ctx || this.isMuted || this.ctx.state !== "running") return;
        const now = this.ctx.currentTime;
        const freq = this.sequence[this.stepIndex % this.sequence.length];

        // Warm low-pass filtered music-box bell
        const osc = this.ctx.createOscillator();
        const overtone = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();

        osc.type = "triangle";
        osc.frequency.value = freq;
        overtone.type = "sine";
        overtone.frequency.value = freq * 2;

        filter.type = "lowpass";
        filter.frequency.value = 1750;

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.08, now + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);

        const overGain = this.ctx.createGain();
        overGain.gain.value = 0.25;

        osc.connect(filter);
        overtone.connect(overGain);
        overGain.connect(filter);
        filter.connect(gain);
        gain.connect(this.master);

        osc.start(now);
        overtone.start(now);
        osc.stop(now + 1.2);
        overtone.stop(now + 1.2);

        // Soft warm bass pad every 4 notes
        if (this.stepIndex % 4 === 0) {
          const bassFreq = this.bassNotes[Math.floor(this.stepIndex / 4) % this.bassNotes.length];
          const bOsc = this.ctx.createOscillator();
          const bGain = this.ctx.createGain();
          const bFilter = this.ctx.createBiquadFilter();
          bOsc.type = "sine";
          bOsc.frequency.value = bassFreq;
          bFilter.type = "lowpass";
          bFilter.frequency.value = 500;
          bGain.gain.setValueAtTime(0.0001, now);
          bGain.gain.exponentialRampToValueAtTime(0.075, now + 0.18);
          bGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.3);
          bOsc.connect(bFilter);
          bFilter.connect(bGain);
          bGain.connect(this.master);
          bOsc.start(now);
          bOsc.stop(now + 2.4);
        }

        this.stepIndex++;
      };

      playNote();
      this.musicTimer = setInterval(playNote, 620);
    }

    _canPlay() {
      return this.ctx && !this.isMuted && this.ctx.state === "running";
    }

    playBubblePop() {
      if (!this._canPlay()) return;
      const now = this.ctx.currentTime;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(1120, now + 0.085);
      gain.gain.setValueAtTime(0.28, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.12);

      // Tiny high sparkle ping
      const ping = this.ctx.createOscillator();
      const pGain = this.ctx.createGain();
      ping.type = "triangle";
      ping.frequency.value = 1568;
      pGain.gain.setValueAtTime(0.09, now + 0.04);
      pGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      ping.connect(pGain);
      pGain.connect(this.master);
      ping.start(now + 0.04);
      ping.stop(now + 0.26);
    }

    playLanternRelease() {
      if (!this._canPlay()) return;
      const now = this.ctx.currentTime;

      // Gentle rising air whoosh
      if (this.noiseBuffer) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const filter = this.ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(380, now);
        filter.frequency.exponentialRampToValueAtTime(1350, now + 0.55);
        filter.Q.value = 2.0;
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.16, now + 0.15);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
        src.connect(filter);
        filter.connect(gain);
        gain.connect(this.master);
        src.start(now);
        src.stop(now + 0.7);
      }

      // Warm ascending chord shimmer
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        const t = now + i * 0.065;
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.exponentialRampToValueAtTime(0.14, t + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.65);
        osc.connect(gain);
        gain.connect(this.master);
        osc.start(t);
        osc.stop(t + 0.7);
      });
    }

    playBoing() {
      if (!this._canPlay()) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(320 + Math.random() * 90, now);
      osc.frequency.exponentialRampToValueAtTime(760 + Math.random() * 140, now + 0.09);
      osc.frequency.exponentialRampToValueAtTime(480, now + 0.19);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.2, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.24);
    }

    playCountdownTick(isFinal = false) {
      if (!this._canPlay()) return;
      const now = this.ctx.currentTime;

      if (!isFinal) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(880, now);
        osc.frequency.exponentialRampToValueAtTime(660, now + 0.12);
        gain.gain.setValueAtTime(0.28, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.connect(gain);
        gain.connect(this.master);
        osc.start(now);
        osc.stop(now + 0.24);
      } else {
        // Lush major-9th celebration swell on 2027 reveal!
        [261.63, 392.0, 493.88, 587.33, 659.25, 1046.5].forEach((freq, i) => {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = i < 2 ? "triangle" : "sine";
          osc.frequency.value = freq;
          const t = now + i * 0.03;
          gain.gain.setValueAtTime(0.001, t);
          gain.gain.exponentialRampToValueAtTime(0.14, t + 0.08);
          gain.gain.exponentialRampToValueAtTime(0.001, t + 1.5);
          osc.connect(gain);
          gain.connect(this.master);
          osc.start(t);
          osc.stop(t + 1.6);
        });
      }
    }

    playFireworkLaunch() {
      if (!this._canPlay() || !this.noiseBuffer) return;
      const now = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(700, now);
      filter.frequency.exponentialRampToValueAtTime(2200, now + 0.36);
      filter.Q.value = 5.0;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.075, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.master);
      src.start(now);
      src.stop(now + 0.4);
    }

    playFireworkBurst(isBig = false) {
      if (!this._canPlay()) return;
      const now = this.ctx.currentTime;

      // Soft low thump
      const thump = this.ctx.createOscillator();
      const tGain = this.ctx.createGain();
      thump.type = "sine";
      thump.frequency.setValueAtTime(isBig ? 140 : 165, now);
      thump.frequency.exponentialRampToValueAtTime(42, now + (isBig ? 0.34 : 0.22));
      tGain.gain.setValueAtTime(isBig ? 0.32 : 0.2, now);
      tGain.gain.exponentialRampToValueAtTime(0.001, now + (isBig ? 0.36 : 0.24));
      thump.connect(tGain);
      tGain.connect(this.master);
      thump.start(now);
      thump.stop(now + 0.38);

      // Filtered noise crackle
      if (this.noiseBuffer) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const filter = this.ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(isBig ? 1400 : 1800, now);
        filter.Q.value = 0.85;
        const nGain = this.ctx.createGain();
        nGain.gain.setValueAtTime(isBig ? 0.24 : 0.14, now);
        nGain.gain.exponentialRampToValueAtTime(0.001, now + (isBig ? 0.58 : 0.38));
        src.connect(filter);
        filter.connect(nGain);
        nGain.connect(this.master);
        src.start(now);
        src.stop(now + 0.62);
      }

      // Shimmering pastel bell sparkles
      const count = isBig ? 4 : 2;
      for (let i = 0; i < count; i++) {
        const sp = this.ctx.createOscillator();
        const sGain = this.ctx.createGain();
        sp.type = "sine";
        sp.frequency.value = 1150 + Math.random() * 1100;
        const t = now + 0.04 + Math.random() * 0.22;
        sGain.gain.setValueAtTime(0.055, t);
        sGain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
        sp.connect(sGain);
        sGain.connect(this.master);
        sp.start(t);
        sp.stop(t + 0.3);
      }
    }

    playChaosFanfare() {
      if (!this._canPlay()) return;
      const now = this.ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5, 1174.66, 1318.5, 1567.98];
      notes.forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "triangle";
        osc.frequency.value = f;
        const t = now + i * 0.045;
        gain.gain.setValueAtTime(0.14, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
        osc.connect(gain);
        gain.connect(this.master);
        osc.start(t);
        osc.stop(t + 0.4);
      });
    }

    playEnvelopeOpen() {
      if (!this._canPlay()) return;
      const now = this.ctx.currentTime;

      // Crisp paper rustle
      if (this.noiseBuffer) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const filter = this.ctx.createBiquadFilter();
        filter.type = "highpass";
        filter.frequency.value = 2100;
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.12, now + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        src.connect(filter);
        filter.connect(gain);
        gain.connect(this.master);
        src.start(now);
        src.stop(now + 0.26);
      }

      // Magical harp glissando
      [523.25, 659.25, 783.99, 987.77, 1174.66, 1567.98].forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = f;
        const t = now + 0.06 + i * 0.055;
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.exponentialRampToValueAtTime(0.12, t + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.8);
        osc.connect(gain);
        gain.connect(this.master);
        osc.start(t);
        osc.stop(t + 0.85);
      });
    }

    playCardFlip() {
      if (!this._canPlay() || !this.noiseBuffer) return;
      const now = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(900, now);
      filter.frequency.exponentialRampToValueAtTime(2400, now + 0.12);
      filter.Q.value = 1.6;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.13, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.master);
      src.start(now);
      src.stop(now + 0.18);
    }
  }

  window.SoundEngine = new SoundEngine();
})();
