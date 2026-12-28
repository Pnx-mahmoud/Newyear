/**
 * THE LANGUAGE OF FLOWERS — Continuous Journey Scene Orchestrator
 * Supports gentle vertical scroll gliding between Garden <-> Letter <-> Final Bloom
 * while preserving click-to-zoom petal exploration.
 */
(function () {
  window.LOF = window.LOF || {};

  var registry = {};
  var currentName = null;
  var transitioning = false;

  var SCROLL_ORDER = ["garden", "letter", "final"];
  var wheelAccum = 0;
  var lastScrollNavAt = 0;
  var touchStartY = null;

  function normalizeName(name) {
    if (name === "collection" || name === "explorer") return "garden";
    return name;
  }

  function getFadeMs() {
    if (window.LOF.testmode && window.LOF.testmode.isSkipOrReduced()) {
      return 140;
    }
    return 860;
  }

  function getSection(name) {
    return document.querySelector('section.scene[data-scene="' + name + '"]');
  }

  function focusHeading(section) {
    if (!section) return;
    var heading = section.querySelector(".scene-heading");
    if (heading) {
      try {
        heading.focus({ preventScroll: true });
      } catch (e) {
        heading.focus();
      }
    }
  }

  function canScrollStep(dir) {
    if (transitioning) return false;
    if (currentName === "envelope") return false;
    if (window.LOF.explorer && window.LOF.explorer.isInscriptionOpen && window.LOF.explorer.isInscriptionOpen()) {
      return false;
    }
    // If the letter is taller than the viewport, let the visitor scroll the letter naturally first
    if (currentName === "letter") {
      var maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      if (maxScroll > 24) {
        if (dir > 0 && window.scrollY < maxScroll - 16) return false;
        if (dir < 0 && window.scrollY > 16) return false;
      }
    }
    return true;
  }

  function stepByScroll(dir) {
    var now = Date.now();
    if (now - lastScrollNavAt < 1100) return;
    if (!canScrollStep(dir)) return;

    var idx = SCROLL_ORDER.indexOf(currentName);
    if (idx < 0) return;
    var nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= SCROLL_ORDER.length) return;

    lastScrollNavAt = now;
    wheelAccum = 0;
    window.LOF.scenes.go(SCROLL_ORDER[nextIdx]);
  }

  function bindGentleScroll() {
    window.addEventListener("wheel", function (e) {
      // Shift/Ctrl + wheel is reserved for fine-tuning petal zoom
      if (e.shiftKey || e.ctrlKey) return;
      if (!canScrollStep(e.deltaY > 0 ? 1 : -1)) {
        wheelAccum = 0;
        return;
      }
      wheelAccum += e.deltaY;
      if (wheelAccum > 68) {
        stepByScroll(1);
      } else if (wheelAccum < -68) {
        stepByScroll(-1);
      }
    }, { passive: true });

    window.addEventListener("touchstart", function (e) {
      if (e.touches.length === 1) {
        touchStartY = e.touches[0].clientY;
      } else {
        touchStartY = null;
      }
    }, { passive: true });

    window.addEventListener("touchend", function (e) {
      if (touchStartY === null || e.changedTouches.length !== 1) return;
      var dy = touchStartY - e.changedTouches[0].clientY;
      touchStartY = null;
      if (Math.abs(dy) > 72) {
        stepByScroll(dy > 0 ? 1 : -1);
      }
    }, { passive: true });
  }

  window.LOF.scenes = {
    initScroll: bindGentleScroll,

    register: function (name, handlers) {
      registry[name] = handlers || {};
    },

    current: function () {
      return currentName;
    },

    go: function (rawName, opts) {
      opts = opts || {};
      var requested = rawName;
      var name = normalizeName(rawName);
      if (!registry[name]) return;
      if (transitioning && !opts.force) return;
      if (currentName === name && !opts.force) return;

      transitioning = true;
      var prevName = currentName;
      var prevSection = prevName ? getSection(prevName) : null;
      var nextSection = getSection(name);
      var sameScene = prevName === name;
      var fadeMs = opts.instant ? 0 : sameScene ? Math.min(180, getFadeMs()) : getFadeMs();

      if (window.LOF.explorer && window.LOF.explorer.closeInscription && !opts.keepInscription) {
        window.LOF.explorer.closeInscription(true);
      }

      if (!opts.instant && window.LOF.world) {
        window.LOF.world.triggerTransitionSwirl();
      }

      function enterNext() {
        if (prevSection) {
          if (registry[prevName] && typeof registry[prevName].leave === "function") {
            registry[prevName].leave();
          }
          prevSection.classList.remove("is-active", "is-leaving");
          prevSection.hidden = true;
        }

        currentName = name;
        document.body.dataset.scene = name;

        if (window.LOF.world && !opts.keepCamera) {
          window.LOF.world.setScene(name, { instant: Boolean(opts.instant) });
        }

        if (nextSection) {
          nextSection.hidden = false;
          nextSection.classList.remove("is-leaving");
          void nextSection.offsetWidth;
          window.scrollTo(0, 0);

          window.requestAnimationFrame(function () {
            window.requestAnimationFrame(function () {
              nextSection.classList.add("is-active");
              if (registry[name] && typeof registry[name].enter === "function") {
                registry[name].enter();
              }
              // If ?scene=explorer or ?scene=collection was explicitly requested, smoothly focus a featured petal
              if ((requested === "explorer" || requested === "collection") && window.LOF.explorer) {
                window.setTimeout(function () {
                  window.LOF.explorer.selectLanguage("egyptian-arabic", true);
                }, opts.instant ? 60 : 320);
              }
              focusHeading(nextSection);
              transitioning = false;
              if (typeof opts.onEntered === "function") opts.onEntered();
            });
          });
        } else {
          transitioning = false;
          if (typeof opts.onEntered === "function") opts.onEntered();
        }
      }

      if (prevSection && fadeMs > 0) {
        prevSection.classList.remove("is-active");
        prevSection.classList.add("is-leaving");
        window.setTimeout(enterNext, fadeMs);
      } else {
        enterNext();
      }
    },

    resetAll: function () {
      var names = Object.keys(registry);
      for (var i = 0; i < names.length; i++) {
        var mod = registry[names[i]];
        if (mod && typeof mod.reset === "function") {
          mod.reset();
        }
      }
      if (window.LOF.explorer && typeof window.LOF.explorer.reset === "function") {
        window.LOF.explorer.reset();
      }
      if (window.LOF.cinema && typeof window.LOF.cinema.reset === "function") {
        window.LOF.cinema.reset();
      }
      if (window.LOF.world && typeof window.LOF.world.resetAnimationState === "function") {
        window.LOF.world.resetAnimationState();
      }
    }
  };
})();
