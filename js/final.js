/**
 * THE LANGUAGE OF FLOWERS — Scene 05: The Final Bloom
 * Panoramic nocturnal finale: the 143-language Main Tulip and entire surrounding
 * garden illuminate together in a synchronized wave while fireflies spiral upward.
 */
(function () {
  window.LOF = window.LOF || {};

  var eyebrowEl = null;
  var messageEl = null;
  var actionsEl = null;
  var replayBtn = null;
  var timers = [];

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

  window.LOF.final = {
    init: function () {
      eyebrowEl = document.querySelector("#scene-final .final-eyebrow");
      messageEl = document.getElementById("final-message");
      actionsEl = document.getElementById("final-actions");
      replayBtn = document.getElementById("replay-btn");

      if (replayBtn) {
        replayBtn.addEventListener("click", function () {
          if (window.LOF.app && window.LOF.app.replay) {
            window.LOF.app.replay();
          }
        });
      }
    },

    enter: function () {
      clearTimers();
      if (window.LOF.audio) window.LOF.audio.revealControl();
      if (messageEl && window.LOF.content) {
        messageEl.textContent = window.LOF.content.get("FINAL_PERSONAL_MESSAGE");
      }

      var instant = window.LOF.testmode && window.LOF.testmode.isSkipOrReduced();

      if (instant) {
        if (eyebrowEl) eyebrowEl.classList.add("is-visible");
        if (messageEl) messageEl.classList.add("is-visible");
        if (actionsEl) actionsEl.classList.add("is-visible");
        return;
      }

      if (eyebrowEl) eyebrowEl.classList.remove("is-visible");
      if (messageEl) messageEl.classList.remove("is-visible");
      if (actionsEl) actionsEl.classList.remove("is-visible");

      // Radiant celebration burst around the centerpiece flower
      schedule(function () {
        if (window.LOF.world) {
          window.LOF.world.triggerBurst(window.innerWidth * 0.5, window.innerHeight * 0.44, 34, [
            "#FFF9FB", "#F0B9C6", "#DB91A5", "#A77BAE"
          ]);
        }
      }, 450);

      schedule(function () {
        if (eyebrowEl) eyebrowEl.classList.add("is-visible");
      }, 850);

      schedule(function () {
        if (messageEl) messageEl.classList.add("is-visible");
      }, 1350);

      schedule(function () {
        if (actionsEl) actionsEl.classList.add("is-visible");
      }, 2200);
    },

    leave: function () {
      clearTimers();
    },

    reset: function () {
      clearTimers();
      if (eyebrowEl) eyebrowEl.classList.remove("is-visible");
      if (messageEl) messageEl.classList.remove("is-visible");
      if (actionsEl) actionsEl.classList.remove("is-visible");
    }
  };
})();
