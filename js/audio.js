/**
 * THE LANGUAGE OF FLOWERS — Local Audio Controller with Graceful Ambient Fallback
 *
 * Primary local soundtrack: Adele_-_Lovesong_(mp3.pm).mp3 (via relative <source> path).
 * Fallback chain:
 *   1. Local MP3 (Adele — Lovesong)
 *   2. Local ambient WAV (assets/audio/ambient.wav)
 *   3. Built-in Web Audio API ambient pad synthesizer (if HTML audio files are unavailable)
 *
 * Behavior guarantees:
 *   - Never autoplays before the visitor's first interaction.
 *   - Smooth fade-in and fade-out via requestAnimationFrame.
 *   - Preserves playback state and position seamlessly across scene transitions & replay.
 */
(function () {
  window.LOF = window.LOF || {};

  var audioEl = null;
  var toggleBtn = null;
  var available = true;
  var enabled = true;
  var playing = false;
  var startedOnce = false;
  var usingFallbackSynth = false;
  var fadeRaf = null;
  var TARGET_VOLUME = 0.52;

  // ---- Lightweight Web Audio Ambient Pad Fallback (only instantiated if local files fail) ----
  var synth = (function () {
    var ctx = null;
    var masterGain = null;
    var padBus = null;
    var timerId = null;
    var pauseTimer = null;
    var token = 0;
    var nextChordTime = 0;
    var chordIdx = 0;
    var CHORDS = [
      [146.83, 220.00, 277.18, 369.99, 440.00],
      [123.47, 185.00, 220.00, 277.18, 293.66],
      [98.00, 146.83, 185.00, 246.94, 293.66],
      [110.00, 164.81, 220.00, 246.94, 329.63]
    ];

    function supported() {
      return Boolean(window.AudioContext || window.webkitAudioContext);
    }

    function ensure() {
      if (ctx) return true;
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      try {
        ctx = new AC();
      } catch (e) {
        return false;
      }
      padBus = ctx.createGain();
      padBus.gain.value = 0.9;
      var lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 920;
      masterGain = ctx.createGain();
      masterGain.gain.value = 0.0001;
      padBus.connect(lp);
      lp.connect(masterGain);
      masterGain.connect(ctx.destination);
      nextChordTime = ctx.currentTime + 0.05;
      chordIdx = 0;
      return true;
    }

    function schedule() {
      if (!ctx || ctx.state !== "running") return;
      var now = ctx.currentTime;
      if (nextChordTime < now - 0.1) nextChordTime = now + 0.05;
      while (nextChordTime < now + 4.0) {
        var freqs = CHORDS[chordIdx % CHORDS.length];
        var t0 = nextChordTime;
        var tEnd = t0 + 14.5;
        for (var v = 0; v < freqs.length; v++) {
          var amp = v === 0 ? 0.08 : (v < 3 ? 0.06 : 0.04);
          var env = ctx.createGain();
          env.gain.setValueAtTime(0.0001, t0);
          env.gain.linearRampToValueAtTime(amp, t0 + 3.0);
          env.gain.setValueAtTime(amp, tEnd - 3.6);
          env.gain.linearRampToValueAtTime(0.0001, tEnd);
          env.connect(padBus);
          var osc = ctx.createOscillator();
          osc.type = "sine";
          osc.frequency.setValueAtTime(freqs[v], t0);
          osc.connect(env);
          osc.start(t0);
          osc.stop(tEnd + 0.05);
        }
        nextChordTime += 12.0;
        chordIdx = (chordIdx + 1) % CHORDS.length;
      }
    }

    return {
      supported: supported,
      play: function (fadeSec, onStarted) {
        if (!ensure()) return false;
        token++;
        var myTok = token;
        if (pauseTimer) { window.clearTimeout(pauseTimer); pauseTimer = null; }
        var p = ctx.state === "running" ? Promise.resolve() : ctx.resume();
        p.then(function () {
          if (myTok !== token) return;
          schedule();
          if (timerId) window.clearInterval(timerId);
          timerId = window.setInterval(schedule, 1500);
          var now = ctx.currentTime;
          masterGain.gain.cancelScheduledValues(now);
          masterGain.gain.setValueAtTime(Math.max(0.0001, masterGain.gain.value), now);
          masterGain.gain.linearRampToValueAtTime(TARGET_VOLUME, now + fadeSec);
          if (onStarted) onStarted();
        }).catch(function () {});
        return true;
      },
      pause: function (fadeSec) {
        if (!ctx || !masterGain) return;
        token++;
        var myTok = token;
        if (timerId) { window.clearInterval(timerId); timerId = null; }
        var now = ctx.currentTime;
        masterGain.gain.cancelScheduledValues(now);
        masterGain.gain.setValueAtTime(Math.max(0.0001, masterGain.gain.value), now);
        masterGain.gain.linearRampToValueAtTime(0.0001, now + fadeSec);
        if (pauseTimer) window.clearTimeout(pauseTimer);
        pauseTimer = window.setTimeout(function () {
          pauseTimer = null;
          if (myTok === token && ctx && ctx.state === "running") {
            ctx.suspend().catch(function () {});
          }
        }, Math.round(fadeSec * 1000) + 80);
      }
    };
  })();

  function cancelFade() {
    if (fadeRaf !== null) {
      window.cancelAnimationFrame(fadeRaf);
      fadeRaf = null;
    }
  }

  function rampVolume(from, to, durationMs, onDone) {
    cancelFade();
    if (!audioEl) {
      if (onDone) onDone();
      return;
    }
    var start = performance.now();
    try {
      audioEl.volume = Math.max(0, Math.min(1, from));
    } catch (e) {
      if (onDone) onDone();
      return;
    }

    function tick(now) {
      var t = Math.min(1, (now - start) / Math.max(1, durationMs));
      var eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      try {
        audioEl.volume = Math.max(0, Math.min(1, from + (to - from) * eased));
      } catch (e) {
        fadeRaf = null;
        if (onDone) onDone();
        return;
      }
      if (t < 1) {
        fadeRaf = window.requestAnimationFrame(tick);
      } else {
        fadeRaf = null;
        if (onDone) onDone();
      }
    }

    fadeRaf = window.requestAnimationFrame(tick);
  }

  function updateUI() {
    if (!toggleBtn) return;
    if (!available) {
      toggleBtn.hidden = true;
      return;
    }
    toggleBtn.setAttribute("aria-pressed", playing ? "true" : "false");
    toggleBtn.classList.toggle("is-playing", playing);
    toggleBtn.setAttribute("aria-label", playing ? "Pause music" : "Play music");
  }

  function activateFallbackSynth(startPlayingNow) {
    if (synth.supported()) {
      usingFallbackSynth = true;
      available = true;
      if (startPlayingNow) {
        synth.play(2.4, function () {
          playing = true;
          updateUI();
        });
      }
      updateUI();
    } else {
      available = false;
      playing = false;
      cancelFade();
      if (toggleBtn) toggleBtn.hidden = true;
    }
  }

  function playHtmlAudio(fadeMs) {
    try {
      audioEl.volume = 0;
    } catch (e) {}

    var playPromise;
    try {
      playPromise = audioEl.play();
    } catch (err) {
      activateFallbackSynth(true);
      return;
    }

    if (playPromise && typeof playPromise.then === "function") {
      playPromise
        .then(function () {
          if (!available || usingFallbackSynth) return;
          playing = true;
          updateUI();
          rampVolume(0, TARGET_VOLUME, fadeMs);
        })
        .catch(function (err) {
          if (err && (err.name === "NotSupportedError" || audioEl.error)) {
            activateFallbackSynth(true);
          } else {
            playing = false;
            updateUI();
          }
        });
    } else {
      playing = true;
      updateUI();
      rampVolume(0, TARGET_VOLUME, fadeMs);
    }
  }

  // ---- Gentle Harmonic Celesta Chimes (Key of C minor / Eb major for Adele's Lovesong) ----
  var chimeEngine = (function () {
    var cCtx = null;
    var cBus = null;
    var lastChimeMs = 0;

    // Consonant across every chord of Adele — Lovesong (Cm / Gm / Fm / Ab / Eb)
    var LOVESONG_SCALE = [523.25, 622.25, 698.46, 783.99, 932.33, 1046.50, 1174.66, 1244.51];
    // Consonant with fallback Dmaj7 -> Bm9 -> Gmaj7 -> Asus2 synth pad
    var FALLBACK_SCALE = [587.33, 659.25, 739.99, 880.00, 987.77, 1174.66, 1318.51, 1479.98];

    function ensureChimeCtx() {
      if (cCtx) return true;
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      try {
        cCtx = new AC();
      } catch (e) {
        return false;
      }
      var lp = cCtx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 2650;
      lp.Q.value = 0.5;

      cBus = cCtx.createGain();
      cBus.gain.value = 0.85;

      // Soft stereo-like feedback echo tap for airy nocturnal decay
      var delay = cCtx.createDelay(0.6);
      delay.delayTime.value = 0.24;
      var fb = cCtx.createGain();
      fb.gain.value = 0.22;
      var wet = cCtx.createGain();
      wet.gain.value = 0.28;

      cBus.connect(lp);
      cBus.connect(delay);
      delay.connect(fb);
      fb.connect(delay);
      delay.connect(wet);
      wet.connect(lp);

      lp.connect(cCtx.destination);
      return true;
    }

    function strikeNote(freq, delaySec, durSec, peakGain, warmGold) {
      if (!cCtx || !cBus) return;
      var t0 = cCtx.currentTime + Math.max(0.005, delaySec || 0);
      var tEnd = t0 + durSec;

      var env = cCtx.createGain();
      env.gain.setValueAtTime(0.0001, t0);
      env.gain.linearRampToValueAtTime(peakGain, t0 + 0.018);
      env.gain.exponentialRampToValueAtTime(0.0001, tEnd);
      env.connect(cBus);

      var osc1 = cCtx.createOscillator();
      osc1.type = "sine";
      osc1.frequency.setValueAtTime(freq, t0);
      osc1.connect(env);
      osc1.start(t0);
      osc1.stop(tEnd + 0.04);

      var osc2 = cCtx.createOscillator();
      var g2 = cCtx.createGain();
      osc2.type = warmGold ? "triangle" : "sine";
      osc2.frequency.setValueAtTime(freq * 2.0, t0);
      g2.gain.value = warmGold ? 0.18 : 0.10;
      osc2.connect(g2);
      g2.connect(env);
      osc2.start(t0);
      osc2.stop(tEnd + 0.04);
    }

    return {
      play: function (kind, seedIdx) {
        if (!enabled || !playing || !available) return;
        var nowMs = performance.now();
        if (kind === "flower" && nowMs - lastChimeMs < 75) return;
        lastChimeMs = nowMs;

        if (!ensureChimeCtx()) return;
        if (cCtx.state === "suspended") {
          cCtx.resume().catch(function () {});
        }

        var scale = usingFallbackSynth ? FALLBACK_SCALE : LOVESONG_SCALE;
        var idx = Math.abs(typeof seedIdx === "number" ? seedIdx : Math.floor(Math.random() * scale.length));

        if (kind === "constellation") {
          // Radiant 4-note ascending golden arpeggio when all hidden memories are found
          var chordIdxs = [0, 1, 3, 5];
          for (var i = 0; i < chordIdxs.length; i++) {
            strikeNote(scale[chordIdxs[i] % scale.length], i * 0.13, 2.5, 0.052, true);
          }
        } else if (kind === "memory") {
          // Warm golden 2-note fifth/octave chime for a Date Flower or Constellation Star
          var base = scale[idx % 5];
          var upper = scale[(idx % 5) + 3];
          strikeNote(base, 0, 1.9, 0.048, true);
          strikeNote(upper, 0.11, 2.2, 0.042, true);
        } else if (kind === "wish") {
          // Airy high starlight shimmer for a sky shooting-star wish
          strikeNote(scale[5], 0, 1.25, 0.030, false);
          strikeNote(scale[7], 0.08, 1.55, 0.026, false);
        } else {
          // Soft single celesta droplet for regular meadow flowers
          strikeNote(scale[idx % scale.length], 0, 1.35, 0.034, false);
        }
      }
    };
  })();

  window.LOF.audio = {
    init: function (el, btn, opts) {
      audioEl = el;
      toggleBtn = btn;
      opts = opts || {};
      enabled = opts.enabled !== false;

      if (!audioEl) {
        activateFallbackSynth(false);
      } else {
        // Only fall back to built-in synthesizer if the LAST <source> (ambient.wav) also fails
        var sources = audioEl.querySelectorAll("source");
        if (sources.length > 0) {
          sources[sources.length - 1].addEventListener("error", function () {
            activateFallbackSynth(playing);
          });
        }
        audioEl.addEventListener("error", function () {
          if (audioEl.networkState === 3) {
            activateFallbackSynth(playing);
          }
        });
        audioEl.addEventListener("ended", function () {
          if (!audioEl.loop) {
            playing = false;
            updateUI();
          }
        });
      }

      if (toggleBtn) {
        toggleBtn.addEventListener("click", function () {
          window.LOF.audio.toggle();
        });
        if (opts.showImmediately && enabled && available) {
          toggleBtn.hidden = false;
        }
      }

      updateUI();
    },

    revealControl: function () {
      if (available && toggleBtn && enabled) {
        toggleBtn.hidden = false;
      }
    },

    start: function () {
      if (!available || !enabled) return;
      // Never restart if already started or currently playing across scenes/replay!
      if (startedOnce) {
        if (toggleBtn) toggleBtn.hidden = false;
        return;
      }
      startedOnce = true;

      if (toggleBtn) {
        toggleBtn.hidden = false;
      }

      if (usingFallbackSynth || !audioEl) {
        synth.play(2.4, function () {
          playing = true;
          updateUI();
        });
        return;
      }

      playHtmlAudio(2400);
    },

    toggle: function () {
      if (!available) return;
      enabled = true;
      if (toggleBtn) toggleBtn.hidden = false;

      if (usingFallbackSynth || !audioEl) {
        if (playing) {
          playing = false;
          updateUI();
          synth.pause(0.95);
        } else {
          startedOnce = true;
          synth.play(1.1, function () {
            playing = true;
            updateUI();
          });
        }
        return;
      }

      if (playing && !audioEl.paused) {
        var currentVol = typeof audioEl.volume === "number" ? audioEl.volume : TARGET_VOLUME;
        playing = false;
        updateUI();
        rampVolume(currentVol, 0, 950, function () {
          try {
            audioEl.pause();
          } catch (e) {}
        });
      } else {
        startedOnce = true;
        playHtmlAudio(1100);
      }
    },

    isAvailable: function () {
      return available;
    },

    isPlaying: function () {
      return playing;
    },

    playChime: function (kind, seedIdx) {
      chimeEngine.play(kind, seedIdx);
    },

    getActiveSource: function () {
      if (usingFallbackSynth) return "webaudio-ambient-fallback";
      if (!audioEl) return "none";
      return audioEl.currentSrc || (audioEl.querySelector("source") && audioEl.querySelector("source").getAttribute("src")) || "none";
    }
  };
})();
