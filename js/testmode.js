/**
 * THE LANGUAGE OF FLOWERS — Hidden Developer & Offline Testing Mode
 * Remains completely hidden for normal visitors unless ?test=1 is present.
 */
(function () {
  window.LOF = window.LOF || {};

  var VALID_SCENES = ["envelope", "garden", "explorer", "letter", "final"];
  var VALID_PARTICLES = ["0", "low", "full"];

  var config = {
    test: false,
    music: true,
    particles: "full",
    skip: false,
    reset: false,
    scene: "envelope"
  };

  function parseParams() {
    var base = window.LOF_CONFIG || {};
    config.test = Boolean(base.test);
    config.music = base.music !== false;
    config.particles = VALID_PARTICLES.indexOf(String(base.particles)) >= 0 ? String(base.particles) : "full";
    config.skip = Boolean(base.skip);
    config.reset = Boolean(base.reset);
    var baseScene = base.scene === "collection" ? "explorer" : base.scene;
    config.scene = VALID_SCENES.indexOf(baseScene) >= 0 ? baseScene : "envelope";

    var params;
    try {
      params = new URLSearchParams(window.location.search || "");
    } catch (e) {
      return config;
    }

    if (params.has("test")) {
      config.test = params.get("test") === "1" || params.get("test") === "true";
    }
    if (params.has("music")) {
      config.music = params.get("music") !== "0" && params.get("music") !== "false";
    }
    if (params.has("particles")) {
      var pv = params.get("particles");
      if (VALID_PARTICLES.indexOf(pv) >= 0) config.particles = pv;
    }
    if (params.has("skip")) {
      config.skip = params.get("skip") === "1" || params.get("skip") === "true";
    }
    if (params.has("reset")) {
      config.reset = params.get("reset") === "1" || params.get("reset") === "true";
    }
    if (params.has("scene")) {
      var sv = params.get("scene");
      if (sv === "collection") sv = "explorer";
      if (VALID_SCENES.indexOf(sv) >= 0) config.scene = sv;
    }

    return config;
  }

  function isReducedMotion() {
    return Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  function mountPanel() {
    if (!config.test) return;

    var panel = document.createElement("aside");
    panel.className = "dev-panel";
    panel.setAttribute("aria-label", "Offline test controls");

    var title = document.createElement("p");
    title.className = "dev-panel-title";
    title.textContent = "Test Mode";
    panel.appendChild(title);

    if (window.LOF.content) {
      var unset = window.LOF.content.unconfigured();
      var badge = document.createElement("p");
      badge.className = "dev-panel-badge";
      badge.textContent = "Personalization: " + unset.length + " fields using fallback";
      panel.appendChild(badge);
    }

    var sceneRow = document.createElement("div");
    sceneRow.className = "dev-panel-row";
    ["envelope", "garden", "petal", "letter", "final"].forEach(function (name) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = name;
      b.addEventListener("click", function () {
        if (name === "petal") {
          window.LOF.scenes.go("explorer", { force: true });
        } else {
          window.LOF.scenes.go(name, { force: true });
        }
      });
      sceneRow.appendChild(b);
    });
    panel.appendChild(sceneRow);

    var actionRow = document.createElement("div");
    actionRow.className = "dev-panel-row";

    var replaySceneBtn = document.createElement("button");
    replaySceneBtn.type = "button";
    replaySceneBtn.textContent = "Replay scene";
    replaySceneBtn.addEventListener("click", function () {
      var cur = window.LOF.scenes.current();
      if (cur === "garden" && window.LOF.world) {
        window.LOF.world.awakenGarden(false);
      }
      if (cur) window.LOF.scenes.go(cur, { force: true });
    });
    actionRow.appendChild(replaySceneBtn);

    var resetBtn = document.createElement("button");
    resetBtn.type = "button";
    resetBtn.textContent = "Reset";
    resetBtn.addEventListener("click", function () {
      if (window.LOF.app && window.LOF.app.replay) {
        window.LOF.app.replay();
      }
    });
    actionRow.appendChild(resetBtn);

    var partBtn = document.createElement("button");
    partBtn.type = "button";
    partBtn.textContent = "Particles: " + config.particles;
    partBtn.addEventListener("click", function () {
      var cur = window.LOF.world.getParticleLevel();
      var next = cur === "full" ? "low" : cur === "low" ? "0" : "full";
      window.LOF.world.setParticleLevel(next);
      partBtn.textContent = "Particles: " + next;
    });
    actionRow.appendChild(partBtn);

    var musicBtn = document.createElement("button");
    musicBtn.type = "button";
    musicBtn.textContent = "Audio on/off";
    musicBtn.addEventListener("click", function () {
      if (window.LOF.audio) window.LOF.audio.toggle();
    });
    actionRow.appendChild(musicBtn);

    panel.appendChild(actionRow);
    document.body.appendChild(panel);
  }

  window.LOF.testmode = {
    init: function () {
      parseParams();
      if (config.skip) {
        document.body.classList.add("is-skip");
      }
      mountPanel();
      return config;
    },

    getConfig: function () {
      return config;
    },

    isReducedMotion: isReducedMotion,

    isSkipOrReduced: function () {
      return Boolean(config.skip || isReducedMotion());
    }
  };
})();
