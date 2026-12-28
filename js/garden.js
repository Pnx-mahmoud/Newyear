/**
 * THE LANGUAGE OF FLOWERS — Scene 02: The Garden Awakens
 * Asymmetric cinematic composition with quiet poetic cues.
 */
(function () {
  window.LOF = window.LOF || {};

  var headerEl = null;
  var whispersBarEl = null;
  var letterBtn = null;

  var timers = [];
  var hasAwakened = false;

  function schedule(fn, ms) {
    var id = window.setTimeout(fn, ms);
    timers.push(id);
    return id;
  }

  function clearTimers() {
    for (var i = 0; i < timers.length; i++) {
      window.clearTimeout(timers[i]);
    }
    timers = [];
  }

  window.LOF.garden = {
    init: function () {
      headerEl = document.getElementById("garden-header");
      whispersBarEl = document.getElementById("garden-whispers-bar");
      letterBtn = document.getElementById("garden-letter-btn");

      if (letterBtn) {
        letterBtn.addEventListener("click", function () {
          window.LOF.scenes.go("letter");
        });
      }
    },

    enter: function () {
      clearTimers();
      if (window.LOF.audio) window.LOF.audio.revealControl();

      var instant = window.LOF.testmode && window.LOF.testmode.isSkipOrReduced();
      if (!hasAwakened) {
        hasAwakened = true;
        if (window.LOF.world) window.LOF.world.awakenGarden(instant);
      }

      if (instant) {
        if (headerEl) headerEl.classList.add("is-visible");
        if (whispersBarEl) whispersBarEl.classList.add("is-visible");
        return;
      }

      if (headerEl) headerEl.classList.remove("is-visible");
      if (whispersBarEl) whispersBarEl.classList.remove("is-visible");

      schedule(function () {
        if (headerEl) headerEl.classList.add("is-visible");
      }, 650);

      schedule(function () {
        if (whispersBarEl) whispersBarEl.classList.add("is-visible");
      }, 950);
    },

    leave: function () {
      clearTimers();
      if (window.LOF.explorer && window.LOF.explorer.hideWhispers) {
        window.LOF.explorer.hideWhispers();
      }
    },

    reset: function () {
      clearTimers();
      hasAwakened = false;
      if (headerEl) headerEl.classList.remove("is-visible");
      if (whispersBarEl) whispersBarEl.classList.remove("is-visible");
    }
  };
})();
