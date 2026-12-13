/**
 * FONKSİYON FABRİKASI — Web Audio API Fabrika Ses Motoru
 * Harici ses dosyası gerekmeden anında çalışan sentezlenmiş ses efektleri.
 */
window.FF = window.FF || {};

window.FF.Sound = (function () {
  let ctx = null;
  let muted = false;

  function ensureContext() {
    if (muted) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, duration, type = "sine", volume = 0.14, startOffset = 0, endFreq = null) {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime + startOffset;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function noiseBurst(duration, volume = 0.08, startOffset = 0, filterFreq = 1200) {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime + startOffset;
    const bufferSize = Math.floor(c.sampleRate * duration);
    const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const source = c.createBufferSource();
    source.buffer = buffer;

    const filter = c.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(filterFreq, now);
    filter.Q.setValueAtTime(1.2, now);

    const gain = c.createGain();
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    source.start(now);
    source.stop(now + duration + 0.02);
  }

  return {
    isMuted() {
      return muted;
    },

    toggleMute() {
      muted = !muted;
      return muted;
    },

    playClick() {
      tone(520, 0.06, "triangle", 0.08, 0, 660);
    },

    playConveyorDrop() {
      // Bant kayma + huniye düşme sesi
      tone(220, 0.14, "sine", 0.07, 0, 340);
      tone(480, 0.12, "triangle", 0.11, 0.18, 290);
      tone(620, 0.08, "sine", 0.08, 0.30, 740);
    },

    playGearsSpin(fast = false) {
      const steps = fast ? 7 : 4;
      const gap = fast ? 0.045 : 0.075;
      for (let i = 0; i < steps; i++) {
        tone(170 + (i % 2) * 55, 0.04, "sawtooth", 0.045, i * gap, 210);
      }
      if (fast) {
        // Buhar tıslaması
        noiseBurst(0.28, 0.06, 0.18, 2600);
      }
    },

    playCorrect(streak = 1) {
      // Dişli hızlanma + parlak "ding!" sesi (komboya göre ton yükselir)
      this.playGearsSpin(true);
      const boost = Math.min(streak - 1, 5) * 45;
      tone(587.33 + boost, 0.16, "triangle", 0.16, 0.12);
      tone(880 + boost, 0.32, "sine", 0.18, 0.22);
      tone(1174.66 + boost, 0.38, "sine", 0.12, 0.30);
    },

    playTurboActivate() {
      // Kombo Ateşi güçlenme sesi
      const notes = [440, 554.37, 659.25, 880, 1108.73];
      notes.forEach((n, idx) => {
        tone(n, 0.18, "sawtooth", 0.08, idx * 0.055);
      });
    },

    playWrong() {
      // Kısa devre "bzzzt!" + uyarı tonu
      noiseBurst(0.32, 0.12, 0, 1800);
      tone(145, 0.24, "sawtooth", 0.15, 0, 95);
      tone(118, 0.28, "square", 0.11, 0.12, 72);
      noiseBurst(0.18, 0.09, 0.22, 900);
    },

    playShieldBlock() {
      // Sigorta Kalkanı enerji engelleme sesi
      tone(320, 0.18, "sine", 0.14, 0, 640);
      tone(640, 0.25, "triangle", 0.14, 0.10, 480);
      noiseBurst(0.15, 0.05, 0.05, 2200);
    },

    playXray() {
      // X-Ray Tarayıcı bilim-kurgu tarama sesi
      tone(900, 0.26, "sine", 0.10, 0, 320);
      tone(420, 0.24, "triangle", 0.09, 0.16, 1250);
    },

    playVictory() {
      // Zafer fanfarı
      const melody = [
        { f: 523.25, t: 0.00, d: 0.16 },
        { f: 659.25, t: 0.14, d: 0.16 },
        { f: 783.99, t: 0.28, d: 0.18 },
        { f: 1046.5, t: 0.44, d: 0.45 },
        { f: 783.99, t: 0.62, d: 0.16 },
        { f: 1046.5, t: 0.78, d: 0.65 }
      ];
      melody.forEach(m => {
        tone(m.f, m.d, "triangle", 0.16, m.t);
        tone(m.f * 0.5, m.d, "sine", 0.08, m.t);
      });
      // Sentezlenmiş alkış patlamaları
      for (let i = 0; i < 12; i++) {
        noiseBurst(0.09, 0.055, 0.55 + i * 0.095 + Math.random() * 0.03, 1400 + Math.random() * 900);
      }
    }
  };
})();
