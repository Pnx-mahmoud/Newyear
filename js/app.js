/**
 * THE LANGUAGE OF FLOWERS — Application Bootstrap
 */
(function () {
  window.LOF = window.LOF || {};

  var STORAGE_KEY = "lof.discovered";

  function applyPersonalization() {
    var get = window.LOF.content ? window.LOF.content.get : function (k) { return (window.LOF_PERSONALIZATION || {})[k] || ""; };

    var caption = document.getElementById("envelope-caption");
    if (caption) caption.textContent = get("ENVELOPE_CAPTION");

    var title = document.getElementById("garden-title");
    var siteTitle = get("SITE_TITLE");
    if (title && siteTitle) {
      title.textContent = siteTitle;
      document.title = siteTitle;
    }

    var subtitle = document.getElementById("garden-subtitle");
    if (subtitle) subtitle.textContent = get("GARDEN_SUBTITLE");

    var finalMsg = document.getElementById("final-message");
    if (finalMsg) finalMsg.textContent = get("FINAL_PERSONAL_MESSAGE");
  }

  function clearStorage() {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch (e) {
      // Ignore storage errors
    }
  }

  function replay() {
    clearStorage();
    if (window.LOF.explorer && window.LOF.explorer.closeInscription) {
      window.LOF.explorer.closeInscription(true);
    }
    window.LOF.scenes.resetAll();
    if (window.LOF.world) {
      window.LOF.world.clearFocus();
    }
    window.LOF.scenes.go("envelope", { force: true });
  }

  window.LOF.app = {
    STORAGE_KEY: STORAGE_KEY,
    replay: replay,
    clearStorage: clearStorage
  };

  function boot() {
    var cfg = window.LOF.testmode.init();
    applyPersonalization();

    if (cfg.reset) clearStorage();

    window.LOF.world.init(document.getElementById("garden-world"), {
      particleLevel: cfg.particles,
      skip: cfg.skip
    });

    window.LOF.audio.init(
      document.getElementById("ambient-audio"),
      document.getElementById("music-toggle"),
      {
        enabled: cfg.music,
        showImmediately: cfg.scene !== "envelope"
      }
    );

    if (window.LOF.explorer && typeof window.LOF.explorer.init === "function") {
      window.LOF.explorer.init();
    }

    var sceneModules = ["envelope", "garden", "letter", "final"];
    sceneModules.forEach(function (name) {
      var mod = window.LOF[name];
      if (mod) {
        if (typeof mod.init === "function") mod.init();
        window.LOF.scenes.register(name, mod);
      }
    });

    if (window.LOF.scenes && window.LOF.scenes.initScroll) {
      window.LOF.scenes.initScroll();
    }

    // Global Escape steps back from zoomed petal
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        if (window.LOF.explorer && window.LOF.explorer.isInscriptionOpen && window.LOF.explorer.isInscriptionOpen()) {
          window.LOF.explorer.closeInscription();
        }
      }
    });

    window.LOF.scenes.go(cfg.scene || "envelope", { instant: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
