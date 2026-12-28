/**
 * THE LANGUAGE OF FLOWERS — Scene 01: The Arrival
 * Coordinates the live Canvas glowing particle-and-character envelope
 * (with luminous tulip wax seal), caption, touch-to-open interaction,
 * particle burst dissolve, and seamless transition into the awakening garden.
 */
(function () {
  window.LOF = window.LOF || {};

  var hitboxBtn = null;
  var footerEl = null;
  var openBtn = null;
  var timers = [];
  var opening = false;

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

  function handleOpen() {
    if (opening) return;
    opening = true;

    if (openBtn) openBtn.disabled = true;
    if (hitboxBtn) hitboxBtn.disabled = true;
    if (window.LOF.audio) window.LOF.audio.start();

    var instant = window.LOF.testmode && window.LOF.testmode.isSkipOrReduced();
    if (instant) {
      if (window.LOF.world) window.LOF.world.awakenGarden(true);
      window.LOF.scenes.go("garden");
      return;
    }

    if (footerEl) footerEl.classList.remove("is-visible");
    if (window.LOF.world) window.LOF.world.playEnvelopeOpen();

    // Let the wax seal break, flap open, and glowing particles sweep into the garden
    schedule(function () {
      if (window.LOF.world) window.LOF.world.awakenGarden(false);
      window.LOF.scenes.go("garden");
    }, 1550);
  }

  window.LOF.envelope = {
    init: function () {
      hitboxBtn = document.getElementById("envelope-hitbox");
      footerEl = document.getElementById("envelope-footer");
      openBtn = document.getElementById("open-envelope-btn");

      if (openBtn) openBtn.addEventListener("click", handleOpen);
      if (hitboxBtn) hitboxBtn.addEventListener("click", handleOpen);
      if (window.LOF.world) window.LOF.world.onEnvelopeOpenRequest(handleOpen);
    },

    enter: function () {
      clearTimers();
      opening = false;
      if (openBtn) openBtn.disabled = false;
      if (hitboxBtn) hitboxBtn.disabled = false;

      var instant = window.LOF.testmode && window.LOF.testmode.isSkipOrReduced();
      if (instant) {
        if (footerEl) footerEl.classList.add("is-visible");
      } else {
        if (footerEl) footerEl.classList.remove("is-visible");
        schedule(function () {
          if (footerEl) footerEl.classList.add("is-visible");
        }, 550);
      }
    },

    leave: function () {
      clearTimers();
    },

    reset: function () {
      clearTimers();
      opening = false;
      if (openBtn) openBtn.disabled = false;
      if (hitboxBtn) hitboxBtn.disabled = false;
      if (footerEl) footerEl.classList.remove("is-visible");
    }
  };
})();
