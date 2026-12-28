/**
 * THE LANGUAGE OF FLOWERS — High-Performance Living Dark-Botanical Canvas Engine
 *
 * Architecture:
 *   - Unified single-RAF rendering scheduler (window.LOF.scheduler) shared across
 *     the botanical world, Scene 05 fireworks, and star-date constellations.
 *   - Three adaptive quality tiers (High / Balanced / Performance) initialized from
 *     device capabilities and auto-tuned continuously from measured frame times.
 *   - Zero per-frame createRadialGradient(), zero per-frame DOM layout reflows,
 *     pre-baked offscreen sky/background/flower/particle sprites, and object pools.
 *   - Scene 01: Particle-and-character arrival envelope with luminous tulip wax seal.
 *   - Scenes 02–05: Prominent 7-rose sculpted 3D bouquet holding all 143 authentic
 *     native-script languages (direct in-flower petal discovery, zero external panel)
 *     surrounded by an expanded 3-layer interactive botanical garden (60–75 desktop /
 *     30–40 mobile supporting flowers; 30–36 / 16–22 interactive with 6 varied behaviors).
 */
(function () {
  window.LOF = window.LOF || {};

  // =========================================================================
  // 1. UNIFIED RENDERING SCHEDULER (SINGLE RAF LOOP FOR ENTIRE SITE)
  // =========================================================================

  var schedulerTasks = Object.create(null);
  var schedulerKeys = [];
  var rafId = null;
  var lastTime = 0;
  var paused = false;

  function rebuildSchedulerKeys() {
    schedulerKeys = Object.keys(schedulerTasks);
  }

  function startSchedulerLoop() {
    if (paused || rafId !== null || schedulerKeys.length === 0) return;
    lastTime = 0;
    rafId = window.requestAnimationFrame(masterTick);
  }

  function stopSchedulerLoop() {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function masterTick(ts) {
    rafId = null;
    if (paused || schedulerKeys.length === 0) return;
    if (!lastTime) lastTime = ts;
    var rawDt = ts - lastTime;
    var dt = Math.min(0.05, Math.max(0.001, rawDt / 1000));
    lastTime = ts;

    for (var i = 0; i < schedulerKeys.length; i++) {
      var fn = schedulerTasks[schedulerKeys[i]];
      if (fn) fn(ts, dt, rawDt);
    }

    if (!paused && schedulerKeys.length > 0) {
      rafId = window.requestAnimationFrame(masterTick);
    }
  }

  window.LOF.scheduler = {
    register: function (id, fn) {
      if (!id || typeof fn !== "function") return;
      schedulerTasks[id] = fn;
      rebuildSchedulerKeys();
      startSchedulerLoop();
    },
    unregister: function (id) {
      if (schedulerTasks[id]) {
        delete schedulerTasks[id];
        rebuildSchedulerKeys();
        if (schedulerKeys.length === 0) stopSchedulerLoop();
      }
    },
    activeCount: function () {
      return schedulerKeys.length;
    }
  };

  // =========================================================================
  // 2. ENGINE STATE, ADAPTIVE QUALITY TIERS & PERFORMANCE TELEMETRY
  // =========================================================================

  var canvas = null;
  var ctx = null;
  var width = 0;
  var height = 0;
  var dpr = 1;
  var cachedRect = { left: 0, top: 0, width: 1280, height: 720 };

  var elapsed = 0;
  var sinceT = null;
  var reducedMotion = false;
  var particleLevel = "full"; // "0" | "low" | "full"

  // Scene state
  var currentScene = "envelope";
  var finalRadiance = 0;
  var letterCalm = 0;
  var envelopeVisibility = 1;

  // Adaptive quality tiers: High (0) | Balanced (1) | Performance (2)
  var TIER_NAMES = ["High", "Balanced", "Performance"];
  var TIER_CONFIGS = [
    { name: "High",        dprCap: 1.60, maxBackingW: 2048, particleScale: 1.00, flowersDesktop: 68, interactiveDesktop: 34, flowersMobile: 38, interactiveMobile: 20, ribbons: true },
    { name: "Balanced",    dprCap: 1.25, maxBackingW: 1680, particleScale: 0.70, flowersDesktop: 60, interactiveDesktop: 30, flowersMobile: 36, interactiveMobile: 18, ribbons: true },
    { name: "Performance", dprCap: 1.10, maxBackingW: 1280, particleScale: 0.48, flowersDesktop: 52, interactiveDesktop: 26, flowersMobile: 34, interactiveMobile: 18, ribbons: false }
  ];
  var qualityIdx = 0;

  var perf = {
    lastRenderMs: 0,
    avgRenderMs: 1.5,
    avgFrameMs: 16.6,
    slowStreak: 0,
    fastStreak: 0,
    cooldownFrames: 120,
    activeParticles: 0
  };

  var pointer = {
    x: 0.5,
    y: 0.5,
    px: 0,
    py: 0,
    active: false,
    clientX: -9999,
    clientY: -9999,
    prevClientX: -9999,
    prevClientY: -9999,
    vx: 0,
    vy: 0,
    breezeSporeTimer: 0
  };

  // DOM style write-cache to eliminate per-frame layout thrashing
  var domCache = {
    moonLeft: -9999,
    moonTop: -9999,
    tagLeft: -9999,
    tagTop: -9999,
    tagOpacity: -1,
    tagPointer: ""
  };

  var hoveredPhraseEntry = null;
  var focusedPhraseId = null;
  var hoveredGardenIdx = -1;
  var hoveredConstellationIdx = -1;

  // Persistent memory-date treasure hunt & awakened flower state across resizes & mobile tab reloads
  var STORAGE_KEY = "lof.discovered";
  var persistedDates = Object.create(null);
  var discoveredMemories = Object.create(null);
  var awakenedFlowers = Object.create(null);
  var allMemoriesCelebrated = false;
  var constellationFinaleTimer = 0;
  var moonPulseBoost = 0;
  var wishCount = 0;

  function pulseHaptic(pattern) {
    try {
      if (navigator && typeof navigator.vibrate === "function" && !reducedMotion) {
        navigator.vibrate(pattern);
      }
    } catch (e) {}
  }

  function loadPersistedMemories() {
    persistedDates = Object.create(null);
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      var parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.dates)) {
        for (var i = 0; i < parsed.dates.length; i++) {
          if (typeof parsed.dates[i] === "string" && parsed.dates[i]) {
            persistedDates[parsed.dates[i]] = true;
          }
        }
      }
    } catch (e) {}
  }

  function savePersistedMemories() {
    try {
      var list = Object.keys(persistedDates);
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ dates: list }));
    } catch (e) {}
  }

  var callbacks = {
    onHoverPhrase: null,
    onSelectPhrase: null,
    onSelectGardenFlower: null,
    onSelectMemoryFlower: null,
    onSkyWish: null,
    onHoverConstellation: null,
    onMemoryProgressChange: null,
    onBackgroundClick: null
  };

  // Scene 01 Arrival Envelope state
  var envState = {
    phase: "forming", // "forming" | "idle" | "opening" | "dissolving" | "gone"
    phaseTime: 0,
    formProgress: 0,
    openProgress: 0,
    dissolveProgress: 0,
    hover: false,
    particles: [],
    rect: { cx: 0, cy: 0, w: 0, h: 0 },
    onOpenCallback: null
  };

  // Pre-baked sprites & static background caches
  var glowSprites = {};
  var envBgCache = { canvas: null, w: 0, h: 0 };
  var nightBgCache = { canvas: null, w: 0, h: 0 };

  // Bouquet & Expanded Garden World State
  var MULTILINGUAL_FONT = "'LOF Serif', 'Segoe UI', 'Noto Sans', 'Yu Gothic', 'Malgun Gothic', 'Microsoft YaHei', sans-serif";
  var WORDS = "I love you \u2665 ";

  var night = {
    S: 0,
    W: 0,
    H: 0,
    tier: -1,
    roses: [],           // Pre-sorted back-to-front by z!
    buds: [],
    base: null,
    flowerSprites: {},   // crimsonFull, ivoryFull, blushFull, rubyHalf, crimsonBud
    haloSparks: [],
    terrainPts: [],
    grassWisps: [],
    groundPetals: [],
    flowers: [],         // All supporting garden flowers (horizon + dunes + mounds + canopy pendants)
    pendantAnchors: [],  // Upper vine-arch anchor points for hanging bioluminescent blossoms
    skyStars: [],        // Living multi-size twinkling starfield + 4-point cross-glint stars
    skyFireflies: [],    // High-altitude drifting golden/rose/emerald starlight dust
    mistWisps: [],       // Slow gossamer night-mist wisps drifting across upper sky & moon
    constellationStars: [], // Auto-scaling golden constellation stars for discovered dates
    memoryFlowers: [],   // Flowers hosting hidden milestone dates
    ambientRippleTimer: 1.2,
    ambientStarTimer: 4.5,
    interactiveCount: 0,
    bouquetHitAreas: [], // Pre-allocated 7 slots (zero per-frame alloc!)
    langToEntry: Object.create(null)
  };

  // Pre-allocated Object Pools (zero per-frame GC allocation!)
  var MAX_BURSTS = 220;
  var burstPool = new Array(MAX_BURSTS);
  var burstCount = 0;

  var MAX_RIPPLES = 22;
  var ripplePool = new Array(MAX_RIPPLES);
  var rippleCount = 0;

  var MAX_PETALS = 64;
  var driftingPetals = new Array(MAX_PETALS);

  var MAX_SWARM = 72;
  var swarmPool = new Array(MAX_SWARM);
  var swarmCount = 0;

  var MAX_SHOOTING_STARS = 6;
  var shootingStars = new Array(MAX_SHOOTING_STARS);
  var shootingStarCount = 0;

  function initPools() {
    var i;
    for (i = 0; i < MAX_BURSTS; i++) {
      burstPool[i] = { alive: false, x: 0, y: 0, vx: 0, vy: 0, r: 2, sprite: null, life: 0, maxLife: 1 };
    }
    for (i = 0; i < MAX_RIPPLES; i++) {
      ripplePool[i] = { alive: false, x: 0, y: 0, r: 8, maxR: 90, life: 0, tint: 0, ground: false };
    }
    for (i = 0; i < MAX_SWARM; i++) {
      swarmPool[i] = { alive: false, x: 0, y: 0, cx: 0, angle: 0, rad: 8, vy: -32, life: 0, maxLife: 1.6, sprite: null, r: 6 };
    }
    for (i = 0; i < MAX_SHOOTING_STARS; i++) {
      shootingStars[i] = { alive: false, x: 0, y: 0, vx: 0, vy: 0, life: 0, maxLife: 1.2, gold: false, sparkTimer: 0 };
    }
    var rand = mulberry32(314159);
    for (i = 0; i < MAX_PETALS; i++) {
      driftingPetals[i] = {
        xFrac: rand(),
        yFrac: rand(),
        phase: rand() * Math.PI * 2,
        speed: 0.016 + rand() * 0.018,
        scale: 0.55 + rand() * 0.65,
        kind: i % 4 === 0 ? 2 : (i % 2 === 0 ? 0 : 1),
        free: false, // true when temporarily released by a flower's petalDance
        fx: 0,
        fy: 0,
        vx: 0,
        vy: 0,
        rot: rand() * Math.PI * 2,
        vrot: (rand() - 0.5) * 2.2
      };
    }
  }

  // =========================================================================
  // 3. MATH & HARDWARE HELPERS
  // =========================================================================

  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function clamp(v, mn, mx) {
    return v < mn ? mn : v > mx ? mx : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function ease(v) {
    v = clamp(v, 0, 1);
    return v * v * (3 - 2 * v);
  }

  function easeOutCubic(t) {
    t = clamp(t, 0, 1);
    return 1 - Math.pow(1 - t, 3);
  }

  function easeInOutSine(t) {
    t = clamp(t, 0, 1);
    return -(Math.cos(Math.PI * t) - 1) / 2;
  }

  function isMobileLayout() {
    return width < 820;
  }

  function detectInitialQualityTier() {
    var cores = navigator.hardwareConcurrency || 4;
    var mem = navigator.deviceMemory || 4;
    var w = window.innerWidth || 1280;
    if (w < 680 || cores <= 2 || mem <= 2) return 2; // Performance (mobile / low-spec)
    if (w < 1024 || cores <= 4 || mem <= 4) return 1; // Balanced (tablet / average)
    return 0; // High (capable desktop)
  }

  function getTierCfg() {
    return TIER_CONFIGS[qualityIdx];
  }

  function getParticleMultiplier() {
    if (particleLevel === "0") return 0;
    var base = particleLevel === "low" ? 0.45 : 1.0;
    return base * getTierCfg().particleScale;
  }

  function computeNightScale(W, H, mobile) {
    return mobile
      ? Math.min(W * 0.43, H * 0.242)
      : Math.min(W * 0.272, H * 0.312);
  }

  function mixRGB(a, b, t) {
    t = clamp(t, 0, 1);
    return [
      Math.round(a[0] + (b[0] - a[0]) * t),
      Math.round(a[1] + (b[1] - a[1]) * t),
      Math.round(a[2] + (b[2] - a[2]) * t)
    ];
  }

  function rgbStr(c, alpha) {
    if (alpha === undefined || alpha >= 0.999) {
      return "rgb(" + c[0] + "," + c[1] + "," + c[2] + ")";
    }
    return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + clamp(alpha, 0, 1).toFixed(3) + ")";
  }

  function makeSprite(w, h, scale, paint) {
    var k = document.createElement("canvas");
    k.width = Math.max(2, Math.ceil(w * scale));
    k.height = Math.max(2, Math.ceil(h * scale));
    var g = k.getContext("2d");
    g.scale(scale, scale);
    g.translate(w * 0.5, h * 0.5);
    g.textAlign = "center";
    g.textBaseline = "middle";
    paint(g, w, h);
    return k;
  }

  // =========================================================================
  // 4. PRE-BAKED GLOW, PARTICLE, PETAL & MOON SPRITES (ZERO PER-FRAME GRADIENTS)
  // =========================================================================

  function makeRadialSprite(size, stops) {
    var c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    var g = c.getContext("2d");
    var half = size * 0.5;
    var grad = g.createRadialGradient(half, half, 0, half, half, half);
    for (var i = 0; i < stops.length; i++) {
      grad.addColorStop(stops[i][0], stops[i][1]);
    }
    g.fillStyle = grad;
    g.fillRect(0, 0, size, size);
    return c;
  }

  function makePetalSprite(c1, c2, c3) {
    var pc = document.createElement("canvas");
    pc.width = 36;
    pc.height = 24;
    var g = pc.getContext("2d");
    g.translate(18, 12);
    var grad = g.createLinearGradient(-14, 0, 14, 0);
    grad.addColorStop(0, c1);
    grad.addColorStop(0.55, c2);
    grad.addColorStop(1, c3);
    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(-14, 0);
    g.bezierCurveTo(-5, -10, 9, -8, 14, 0);
    g.bezierCurveTo(9, 8, -5, 10, -14, 0);
    g.closePath();
    g.fill();
    return pc;
  }

  function buildGlowSprites() {
    glowSprites.pink = makeRadialSprite(96, [
      [0.0, "rgba(255, 240, 248, 0.96)"],
      [0.26, "rgba(244, 152, 194, 0.62)"],
      [0.58, "rgba(214, 72, 134, 0.20)"],
      [1.0, "rgba(16, 6, 14, 0)"]
    ]);
    glowSprites.gold = makeRadialSprite(64, [
      [0.0, "rgba(255, 250, 232, 0.98)"],
      [0.28, "rgba(255, 218, 168, 0.68)"],
      [0.62, "rgba(240, 164, 178, 0.18)"],
      [1.0, "rgba(16, 6, 14, 0)"]
    ]);
    glowSprites.crimson = makeRadialSprite(72, [
      [0.0, "rgba(255, 76, 108, 0.72)"],
      [0.42, "rgba(218, 28, 66, 0.28)"],
      [1.0, "rgba(16, 6, 14, 0)"]
    ]);
    glowSprites.ivory = makeRadialSprite(72, [
      [0.0, "rgba(255, 248, 252, 0.66)"],
      [0.42, "rgba(232, 212, 224, 0.24)"],
      [1.0, "rgba(16, 6, 14, 0)"]
    ]);
    glowSprites.blush = makeRadialSprite(72, [
      [0.0, "rgba(255, 166, 202, 0.68)"],
      [0.44, "rgba(224, 76, 134, 0.24)"],
      [1.0, "rgba(16, 6, 14, 0)"]
    ]);
    glowSprites.orchid = makeRadialSprite(72, [
      [0.0, "rgba(252, 168, 236, 0.70)"],
      [0.44, "rgba(198, 46, 166, 0.26)"],
      [1.0, "rgba(16, 6, 14, 0)"]
    ]);
    glowSprites.sage = makeRadialSprite(64, [
      [0.0, "rgba(216, 255, 230, 0.92)"],
      [0.36, "rgba(92, 214, 146, 0.42)"],
      [1.0, "rgba(16, 6, 14, 0)"]
    ]);
    glowSprites.aura = makeRadialSprite(192, [
      [0.0, "rgba(240, 146, 184, 0.80)"],
      [0.36, "rgba(182, 74, 128, 0.34)"],
      [0.70, "rgba(110, 36, 84, 0.10)"],
      [1.0, "rgba(16, 6, 14, 0)"]
    ]);
    glowSprites.mound = makeRadialSprite(96, [
      [0.0, "rgba(255, 72, 110, 0.42)"],
      [0.45, "rgba(68, 202, 132, 0.24)"],
      [1.0, "rgba(0, 0, 0, 0)"]
    ]);

    // Tiny crisp pre-baked luminous particle dots (batch-fast via drawImage!)
    glowSprites.dotCrimson = makeRadialSprite(16, [
      [0.0, "rgba(255, 118, 142, 1)"],
      [0.45, "rgba(232, 28, 66, 0.72)"],
      [1.0, "rgba(232, 28, 66, 0)"]
    ]);
    glowSprites.dotRose = makeRadialSprite(16, [
      [0.0, "rgba(255, 178, 208, 1)"],
      [0.45, "rgba(248, 72, 122, 0.72)"],
      [1.0, "rgba(248, 72, 122, 0)"]
    ]);
    glowSprites.dotIvory = makeRadialSprite(16, [
      [0.0, "rgba(255, 250, 253, 1)"],
      [0.45, "rgba(255, 224, 236, 0.68)"],
      [1.0, "rgba(255, 224, 236, 0)"]
    ]);
    glowSprites.dotEmerald = makeRadialSprite(16, [
      [0.0, "rgba(162, 255, 202, 1)"],
      [0.45, "rgba(66, 206, 132, 0.70)"],
      [1.0, "rgba(66, 206, 132, 0)"]
    ]);
    glowSprites.dotGold = makeRadialSprite(18, [
      [0.0, "rgba(255, 250, 220, 1)"],
      [0.42, "rgba(248, 202, 104, 0.80)"],
      [1.0, "rgba(242, 168, 68, 0)"]
    ]);

    // Pre-baked 4-point celestial cross-glint stars (for twinkling sky stars & memory constellation)
    function makeStarCrossSprite(sz, coreCol, midCol, spikeCol) {
      var sc = document.createElement("canvas");
      sc.width = sz;
      sc.height = sz;
      var sg = sc.getContext("2d");
      var h = sz * 0.5;
      var rg = sg.createRadialGradient(h, h, 0, h, h, h * 0.86);
      rg.addColorStop(0.0, coreCol);
      rg.addColorStop(0.24, midCol);
      rg.addColorStop(1.0, "rgba(16, 6, 14, 0)");
      sg.fillStyle = rg;
      sg.fillRect(0, 0, sz, sz);

      sg.save();
      sg.translate(h, h);
      for (var arm = 0; arm < 2; arm++) {
        if (arm === 1) sg.rotate(Math.PI * 0.5);
        var lg = sg.createLinearGradient(-h * 0.94, 0, h * 0.94, 0);
        lg.addColorStop(0.0, "rgba(255,255,255,0)");
        lg.addColorStop(0.42, spikeCol);
        lg.addColorStop(0.5, coreCol);
        lg.addColorStop(0.58, spikeCol);
        lg.addColorStop(1.0, "rgba(255,255,255,0)");
        sg.fillStyle = lg;
        sg.beginPath();
        sg.ellipse(0, 0, h * 0.94, sz * 0.036, 0, 0, Math.PI * 2);
        sg.fill();
      }
      sg.restore();
      return sc;
    }

    glowSprites.starCrossIvory = makeStarCrossSprite(
      44,
      "rgba(255, 252, 255, 0.98)",
      "rgba(248, 216, 236, 0.36)",
      "rgba(255, 236, 248, 0.72)"
    );
    glowSprites.starCrossRose = makeStarCrossSprite(
      44,
      "rgba(255, 244, 250, 0.96)",
      "rgba(244, 132, 184, 0.38)",
      "rgba(255, 192, 222, 0.72)"
    );
    glowSprites.starCrossGold = makeStarCrossSprite(
      56,
      "rgba(255, 252, 234, 1)",
      "rgba(250, 206, 112, 0.48)",
      "rgba(255, 226, 152, 0.86)"
    );

    // Pre-baked silky aurora curtain ribbons (feathered smoothly on all 4 edges for zero-alloc live sky drift!)
    function makeAuroraRibbonSprite(w, h, r1, g1, b1, r2, g2, b2, phaseSeed) {
      var ac = document.createElement("canvas");
      ac.width = w;
      ac.height = h;
      var ag = ac.getContext("2d");
      for (var col = 0; col < w; col++) {
        var u = col / (w - 1);
        var edgeFade = Math.pow(Math.sin(u * Math.PI), 1.35);
        var fold = 0.48 + 0.52 * Math.sin(u * 13.0 + phaseSeed + Math.cos(u * 5.4 + phaseSeed) * 1.6);
        var alpha = edgeFade * (0.045 + fold * 0.14);
        if (alpha < 0.004) continue;
        var base = h * (0.86 + Math.sin(u * 4.5 + phaseSeed) * 0.04);
        var top = base - h * (0.38 + fold * 0.44);
        var mix = 0.5 + 0.5 * Math.sin(u * 7.2 + phaseSeed * 0.7);
        var rr = Math.round(lerp(r1, r2, mix));
        var gg = Math.round(lerp(g1, g2, mix));
        var bb = Math.round(lerp(b1, b2, mix));
        var vg = ag.createLinearGradient(col, base, col, top);
        vg.addColorStop(0.0, "rgba(" + rr + "," + gg + "," + bb + ",0)");
        vg.addColorStop(0.18, "rgba(" + rr + "," + gg + "," + bb + "," + alpha.toFixed(3) + ")");
        vg.addColorStop(0.62, "rgba(" + rr + "," + gg + "," + bb + "," + (alpha * 0.48).toFixed(3) + ")");
        vg.addColorStop(1.0, "rgba(0,0,0,0)");
        ag.fillStyle = vg;
        ag.fillRect(col, top, 1.6, base - top);
      }
      return ac;
    }

    glowSprites.auroraRuby   = makeAuroraRibbonSprite(240, 140, 232, 28, 86,  196, 42, 152, 0.7);
    glowSprites.auroraOrchid = makeAuroraRibbonSprite(240, 140, 198, 48, 174, 244, 96, 158, 2.4);
    glowSprites.auroraJade   = makeAuroraRibbonSprite(240, 140, 62, 206, 148, 178, 56, 156, 4.1);

    // Pre-baked gossamer night-mist cloud wisp for upper sky & lunar veil
    var mistCv = document.createElement("canvas");
    mistCv.width = 256;
    mistCv.height = 84;
    var mistCtx = mistCv.getContext("2d");
    mistCtx.save();
    mistCtx.scale(1, 84 / 256);
    var mistG = mistCtx.createRadialGradient(128, 128, 6, 128, 128, 124);
    mistG.addColorStop(0.0, "rgba(232, 186, 216, 0.16)");
    mistG.addColorStop(0.48, "rgba(156, 98, 148, 0.07)");
    mistG.addColorStop(1.0, "rgba(16, 6, 14, 0)");
    mistCtx.fillStyle = mistG;
    mistCtx.fillRect(0, 0, 256, 256);
    mistCtx.restore();
    glowSprites.nightMist = mistCv;

    // Pre-baked sculpted drifting petals
    glowSprites.petalCrimson = makePetalSprite("rgba(150,14,42,0.85)", "rgba(234,34,82,0.92)", "rgba(255,134,162,0.88)");
    glowSprites.petalBlush   = makePetalSprite("rgba(182,42,98,0.82)", "rgba(248,118,168,0.88)", "rgba(255,212,230,0.88)");
    glowSprites.petalIvory   = makePetalSprite("rgba(196,178,188,0.78)", "rgba(248,236,242,0.88)", "rgba(255,255,255,0.92)");

    // Pre-baked 3-lobed bioluminescent point-cloud leaf sprite (inspired by passiflora.html leaf3!)
    glowSprites.pointLeaf = buildPointLeafSprite(64);

    // Pre-baked radiant full moon + soft lunar halo
    var mc = document.createElement("canvas");
    mc.width = 240;
    mc.height = 240;
    var mctx = mc.getContext("2d");
    var mh = 120;
    var mr = 34;
    var halo = mctx.createRadialGradient(mh, mh, mr * 0.4, mh, mh, mh);
    halo.addColorStop(0.0, "rgba(255, 224, 238, 0.44)");
    halo.addColorStop(0.32, "rgba(219, 145, 180, 0.16)");
    halo.addColorStop(0.68, "rgba(167, 123, 174, 0.05)");
    halo.addColorStop(1.0, "rgba(16, 6, 14, 0)");
    mctx.fillStyle = halo;
    mctx.fillRect(0, 0, 240, 240);

    var disc = mctx.createRadialGradient(mh - 8, mh - 8, 3, mh, mh, mr);
    disc.addColorStop(0.0, "#FFF9FC");
    disc.addColorStop(0.72, "#F6DCE8");
    disc.addColorStop(1.0, "#D9AEC4");
    mctx.fillStyle = disc;
    mctx.beginPath();
    mctx.arc(mh, mh, mr, 0, Math.PI * 2);
    mctx.fill();
    glowSprites.moon = mc;
  }

  // =========================================================================
  // 5. ADDITIVE POINT-CLOUD ENGINE, 3D DUNE TERRAIN, VINE CANOPY & SPRITES
  // Directly inspired by examples/192112.mp4 (3D crimson/ivory point-cloud
  // roses, undulating particle dunes, moss mounds) and examples/003211.mp4
  // (bioluminescent filament star-blossoms, arching vine canopy, coiled
  // tendrils, stippled 3-lobed leaves, aurora mist & foreshortened ripples).
  // =========================================================================

  function createPointCloudBuffer(w, h) {
    var cw = Math.max(2, Math.ceil(w));
    var ch = Math.max(2, Math.ceil(h));
    var c = document.createElement("canvas");
    c.width = cw;
    c.height = ch;
    var g = c.getContext("2d");
    // Accumulate premultiplied linear light so Canvas drawImage never squares alpha (no wgt^2 darkening!)
    var accum = new Float32Array(cw * ch * 4);

    function addPx(ix, iy, r, gr, b, wgt) {
      if (ix < 0 || ix >= cw || iy < 0 || iy >= ch) return;
      var idx = (iy * cw + ix) * 4;
      accum[idx]     += r * wgt;
      accum[idx + 1] += gr * wgt;
      accum[idx + 2] += b * wgt;
      accum[idx + 3] += 255 * wgt;
    }

    function splat(x, y, r, gr, b, alpha, sharp) {
      var ix = x | 0;
      var iy = y | 0;
      if (ix < 1 || ix >= cw - 1 || iy < 1 || iy >= ch - 1) return;
      addPx(ix, iy, r, gr, b, alpha);
      if (!sharp) {
        var side = alpha * 0.30;
        addPx(ix - 1, iy, r, gr, b, side);
        addPx(ix + 1, iy, r, gr, b, side);
        addPx(ix, iy - 1, r, gr, b, side);
        addPx(ix, iy + 1, r, gr, b, side);
      }
    }

    function flush() {
      var img = g.createImageData(cw, ch);
      var data = img.data;
      var total = cw * ch * 4;
      for (var i = 0; i < total; i += 4) {
        var pa = accum[i + 3];
        if (pa <= 0.5) continue;
        var aOut = pa > 255 ? 255 : pa;
        var invA = 255 / aOut;
        var rOut = accum[i] * invA;
        var gOut = accum[i + 1] * invA;
        var bOut = accum[i + 2] * invA;
        data[i]     = rOut > 255 ? 255 : rOut;
        data[i + 1] = gOut > 255 ? 255 : gOut;
        data[i + 2] = bOut > 255 ? 255 : bOut;
        data[i + 3] = aOut;
      }
      g.putImageData(img, 0, 0);
      return c;
    }

    return { canvas: c, ctx: g, w: cw, h: ch, splat: splat, flush: flush };
  }

  function buildPointLeafSprite(sz) {
    var buf = createPointCloudBuffer(sz, sz);
    var rand = mulberry32(77123);
    var cx = sz * 0.5;
    var cy = sz * 0.86;
    var lobes = [
      { ang: -Math.PI * 0.5, len: sz * 0.72, wid: sz * 0.19 },
      { ang: -Math.PI * 0.5 - 0.68, len: sz * 0.48, wid: sz * 0.14 },
      { ang: -Math.PI * 0.5 + 0.68, len: sz * 0.48, wid: sz * 0.14 }
    ];
    for (var l = 0; l < lobes.length; l++) {
      var lb = lobes[l];
      var ca = Math.cos(lb.ang);
      var sa = Math.sin(lb.ang);
      var dots = l === 0 ? 420 : 240;
      for (var i = 0; i < dots; i++) {
        var t = Math.pow(rand(), 0.82);
        var hw = lb.wid * Math.sin(Math.PI * Math.pow(t, 0.72));
        var u = (rand() * 2 - 1);
        // Bias points toward outer serrated rim & central midrib (just like passiflora.html!)
        if (rand() < 0.48) u = u < 0 ? -1 + rand() * 0.18 : 1 - rand() * 0.18;
        else if (rand() < 0.25) u *= 0.14;
        var w = u * hw;
        var d = t * lb.len;
        var px = cx + ca * d - sa * w;
        var py = cy + sa * d + ca * w;
        var edge = Math.abs(u) > 0.82 || Math.abs(u) < 0.12;
        if (edge) {
          buf.splat(px, py, 120, 248, 178, 0.52, false);
        } else {
          buf.splat(px, py, 34, 152, 96, 0.30, true);
        }
      }
    }
    return buf.flush();
  }

  /**
   * Builds a 3D three-quarter-profile bioluminescent point-cloud rose sprite
   * matching the crimson & crystalline-white point-cloud roses in 192112.mp4.
   */
  function buildPointCloudRoseSprite(size, pal, seed) {
    var sz = Math.max(48, Math.ceil(size));
    var c = document.createElement("canvas");
    c.width = sz;
    c.height = sz;
    var g = c.getContext("2d");
    var rand = mulberry32(seed || 5150);

    var r = sz * 0.35;
    var cx = sz * 0.5;
    var cy = sz * 0.52;
    var tilt = 0.76; // 3D side-three-quarter viewing angle (not a flat top-down disc!)
    var sinT = Math.sin(tilt);
    var cosT = Math.cos(tilt);
    var petalCount = 24;
    var golden = 2.39996323;

    var petals = [];
    for (var i = 0; i < petalCount; i++) {
      var frac = i / (petalCount - 1);
      var ang = i * golden + (seed % 7) * 0.4;
      var baseR = r * (0.04 + Math.pow(frac, 0.92) * 0.36);
      var len = r * (0.34 + Math.pow(frac, 0.74) * 0.66);
      var halfSpan = 0.74 - frac * 0.14;
      var flare = 0.18 + Math.pow(frac, 0.85) * 0.86;
      var liftZ = r * (0.32 - frac * 0.26);

      var makePt = (function (pAng, pBase, pLen, pSpan, pFlare, pLift, pFrac, pIdx) {
        return function (u, v) {
          var wp = Math.sin(Math.pow(v, 0.74) * Math.PI * 0.9);
          var theta = pAng + u * pSpan * (0.32 + 0.68 * wp);
          var lip = v > 0.68 ? Math.pow((v - 0.68) / 0.32, 2) * (0.16 + pFrac * 0.20) : 0;
          var ruf = Math.sin(u * Math.PI * 2.4 + pIdx) * 0.045 * v * v * pFrac;
          var rad = pBase + pLen * v * (0.44 + 0.56 * pFlare) + lip * r * 0.28;
          var cup = (1 - u * u) * 0.24 * v * pLen;
          var z = pLift + pLen * v * (0.82 - 0.54 * pFlare) - lip * r * 0.20 + ruf * r + cup * 0.22;
          var x3 = Math.cos(theta) * rad;
          var y3 = Math.sin(theta) * rad;
          return [cx + x3, cy + y3 * sinT - z * cosT, y3 * cosT + z * sinT];
        };
      })(ang, baseR, len, halfSpan, flare, liftZ, frac, i);

      var mid = makePt(0, 0.6);
      petals.push({ idx: i, frac: frac, ang: ang, depth: mid[2], at: makePt });
    }
    petals.sort(function (a, b) { return a.depth - b.depth; });

    // Subtle translucent velvet-dark core occlusion + additive stipple point cloud per petal!
    for (var pi = 0; pi < petals.length; pi++) {
      var pt = petals[pi];
      var f = pt.frac;
      var light = clamp(0.38 + 0.36 * Math.sin(pt.ang - 0.4) + 0.26 * f, 0.14, 1.0);

      // Soft dark-velvet translucent inner backing so front petals layer cleanly over back petals
      g.save();
      g.beginPath();
      var b0 = pt.at(0, 0.04);
      g.moveTo(b0[0], b0[1]);
      for (var s = 0; s <= 8; s++) { var pL = pt.at(-1, s / 8); g.lineTo(pL[0], pL[1]); }
      for (var s2 = -8; s2 <= 8; s2++) { var pT = pt.at(s2 / 8, 1); g.lineTo(pT[0], pT[1]); }
      for (var s3 = 8; s3 >= 0; s3--) { var pR = pt.at(1, s3 / 8); g.lineTo(pR[0], pR[1]); }
      g.closePath();
      var ocCol = mixRGB(pal.shadow, pal.core, 0.25 + light * 0.25);
      g.fillStyle = rgbStr(ocCol, 0.58);
      g.fill();
      g.restore();

      // Additive glowing stipple dots across petal bowl & concentrated along curled rim!
      g.save();
      g.globalCompositeOperation = "lighter";
      var dots = 125;
      for (var d = 0; d < dots; d++) {
        var isRim = d < 46;
        var v = isRim ? (0.88 + rand() * 0.12) : Math.pow(rand(), 0.72) * 0.92;
        var u = (rand() * 2 - 1);
        if (!isRim && rand() < 0.36) {
          u = u < 0 ? -1 + rand() * 0.16 : 1 - rand() * 0.16;
        }
        var pos = pt.at(u, v);
        var col = isRim
          ? mixRGB(pal.outer, pal.rim, 0.45 + light * 0.55)
          : mixRGB(pal.core, pal.mid, clamp(v * 0.85 + light * 0.3, 0, 1));
        var a = isRim ? (0.42 + rand() * 0.45) : (0.16 + v * 0.28);
        g.fillStyle = rgbStr(col, a);
        var dSz = isRim ? (1.35 + rand() * 0.9) : (1.05 + rand() * 0.75);
        g.fillRect(pos[0] - dSz * 0.5, pos[1] - dSz * 0.5, dSz, dSz);
      }
      g.restore();
    }
    return c;
  }

  /**
   * Builds a radiant bioluminescent filament & point-cloud star/passionflower
   * blossom directly inspired by examples/003211.mp4 (passiflora.html)!
   */
  function buildFilamentStarSprite(size, pal, petalN, seed) {
    var sz = Math.max(56, Math.ceil(size));
    var buf = createPointCloudBuffer(sz, sz);
    var rand = mulberry32(seed || 8808);
    var cx = sz * 0.5;
    var cy = sz * 0.5;
    var R = sz * 0.45;
    var perspY = 0.86;

    // 1. Two offset whorls of pointed stippled petals (hw = W * sin(PI * t^0.7))
    for (var p = 0; p < petalN; p++) {
      var isInner = p % 2 === 1;
      var ang = (p / petalN) * Math.PI * 2 - Math.PI * 0.5 + (seed % 5) * 0.12;
      var pLen = R * (isInner ? 0.88 : 1.0);
      var pWid = R * (isInner ? 0.21 : 0.24);
      var ca = Math.cos(ang);
      var sa = Math.sin(ang);

      var dots = 310;
      for (var i = 0; i < dots; i++) {
        var t = Math.pow(rand(), 0.78);
        var hw = pWid * Math.sin(Math.PI * Math.pow(t, 0.7));
        var u = rand() * 2 - 1;
        // Concentrate glowing dots along outer edges & delicate midrib!
        var rPick = rand();
        if (rPick < 0.46) u = u < 0 ? -1 + rand() * 0.14 : 1 - rand() * 0.14;
        else if (rPick < 0.60) u *= 0.10;

        var d = R * 0.14 + t * (pLen - R * 0.14);
        var w = u * hw;
        var curve = Math.sin(t * Math.PI) * R * 0.025 * (isInner ? -1 : 1);
        var px = cx + ca * d - sa * (w + curve);
        var py = cy + (sa * d + ca * (w + curve)) * perspY;

        var isEdge = Math.abs(u) > 0.85;
        var isMidrib = Math.abs(u) < 0.10;
        var col = isEdge
          ? mixRGB(pal.mid, pal.rim, 0.35 + t * 0.55)
          : (isMidrib ? mixRGB(pal.mid, pal.outer, 0.55) : mixRGB(pal.core, pal.mid, 0.30 + t * 0.68));
        buf.splat(px, py, col[0], col[1], col[2], isEdge ? 0.42 : (isMidrib ? 0.34 : 0.24), !isEdge);
      }
    }

    // 2. Radiant inner corona of wavy bioluminescent white-blush silk filaments!
    var filCount = 46;
    for (var f = 0; f < filCount; f++) {
      var fAng = (f / filCount) * Math.PI * 2 + rand() * 0.06;
      var fLen = R * (0.44 + (f % 3) * 0.075);
      var fSteps = 26;
      for (var fs = 0; fs <= fSteps; fs++) {
        var q = fs / fSteps;
        var d2 = R * 0.13 + q * fLen;
        var wave = Math.sin(q * 7.5 + f) * R * 0.025 * q;
        var fx = cx + Math.cos(fAng) * d2 - Math.sin(fAng) * wave;
        var fy = cy + (Math.sin(fAng) * d2 + Math.cos(fAng) * wave) * perspY;
        var fCol = mixRGB(pal.rim, [255, 255, 255], 0.45 + (1 - q) * 0.5);
        buf.splat(fx, fy, fCol[0], fCol[1], fCol[2], (1 - q * 0.55) * 0.48, false);
      }
    }

    // 3. Glowing central corona ring + 5 golden-champagne stamens/anthers
    for (var cIdx = 0; cIdx < 90; cIdx++) {
      var ca2 = (cIdx / 90) * Math.PI * 2;
      var cr = R * (0.13 + (rand() - 0.5) * 0.025);
      buf.splat(cx + Math.cos(ca2) * cr, cy + Math.sin(ca2) * cr * perspY, 255, 240, 250, 0.62, false);
    }
    for (var st = 0; st < 5; st++) {
      var sa2 = (st / 5) * Math.PI * 2 - 0.3;
      for (var ss = 0; ss <= 14; ss++) {
        var sq = ss / 14;
        var sx = cx + Math.cos(sa2) * R * 0.19 * sq;
        var sy = cy + Math.sin(sa2) * R * 0.19 * sq * perspY - sq * R * 0.03;
        buf.splat(sx, sy, 255, 224, 152, 0.52, true);
      }
      var ax = cx + Math.cos(sa2) * R * 0.20;
      var ay = cy + Math.sin(sa2) * R * 0.20 * perspY - R * 0.03;
      for (var ad = 0; ad < 12; ad++) {
        buf.splat(ax + (rand() - 0.5) * 3.5, ay + (rand() - 0.5) * 2.5, 255, 236, 164, 0.68, false);
      }
    }

    return buf.flush();
  }

  /**
   * Builds a side-profile bioluminescent point-cloud cupped tulip / blossom goblet
   * and a delicate hanging pendant point-cloud bud (matching 003211.mp4 & 192112.mp4).
   */
  function buildPointGobletSprite(size, pal, isPendantBud, seed) {
    var sz = Math.max(40, Math.ceil(size));
    var buf = createPointCloudBuffer(sz, sz);
    var rand = mulberry32(seed || 3311);
    var cx = sz * 0.5;
    var baseY = isPendantBud ? sz * 0.20 : sz * 0.80;
    var dirY = isPendantBud ? 1 : -1;
    var H = sz * (isPendantBud ? 0.58 : 0.62);
    var W = sz * (isPendantBud ? 0.20 : 0.34);
    var lobes = isPendantBud ? 3 : 5;

    for (var l = 0; l < lobes; l++) {
      var uOff = lobes === 1 ? 0 : (l / (lobes - 1) - 0.5) * 2;
      var pSpread = uOff * W * 0.72;
      var pH = H * (1 - Math.abs(uOff) * 0.10);
      var pW = W * (isPendantBud ? 0.52 : 0.48);
      var dots = isPendantBud ? 150 : 260;

      for (var i = 0; i < dots; i++) {
        var t = Math.pow(rand(), 0.76);
        var cupProfile = Math.sin(Math.pow(t, 0.65) * Math.PI * 0.94);
        var flare = t > 0.72 ? Math.pow((t - 0.72) / 0.28, 2) * 0.22 : 0;
        var u = rand() * 2 - 1;
        if (rand() < 0.48) u = u < 0 ? -1 + rand() * 0.16 : 1 - rand() * 0.16;

        var px = cx + pSpread * Math.pow(t, 0.75) * (1 + flare) + u * pW * cupProfile;
        var py = baseY + dirY * (t * pH - (1 - Math.abs(u)) * H * 0.04 * t);
        var isEdge = Math.abs(u) > 0.82 || t > 0.90;
        var col = isEdge
          ? mixRGB(pal.outer, pal.rim, 0.55 + t * 0.45)
          : mixRGB(pal.core, pal.mid, 0.25 + t * 0.65);
        buf.splat(px, py, col[0], col[1], col[2], isEdge ? 0.56 : 0.25, !isEdge);
      }
    }

    // Stippled emerald calyx clasping the base of pendant buds & goblets
    for (var c = 0; c < 85; c++) {
      var ct = rand() * 0.26;
      var cu = (rand() * 2 - 1) * W * 0.42 * (0.4 + ct * 2.2);
      buf.splat(cx + cu, baseY + dirY * ct * H * 0.85, 82, 224, 148, 0.46, true);
    }

    return buf.flush();
  }

  /**
   * Builds the full-screen 3D Bioluminescent Point-Cloud Nocturnal Environment:
   *   1. Pitch-velvet night sky + distant mountain silhouette + soft vertical aurora mist (003211.mp4)
   *   2. 3D perspective undulating crimson & pearl-rose point-cloud terrain dunes (192112.mp4)
   *   3. 3D stippled dome moss mounds + creeping emerald & ruby ground root vines (192112.mp4)
   *   4. Left & right overarching 3D particle vine canopy + coiled tendrils + stippled leaves (003211.mp4)
   */
  function buildStaticBackgrounds() {
    var W = width;
    var H = height;
    var mobile = isMobileLayout();
    var tierCfg = getTierCfg();
    var rand = mulberry32(202701);

    // A. Scene 01 Arrival Sky Cache (preserved untouched!)
    var ec = document.createElement("canvas");
    ec.width = W;
    ec.height = H;
    var eg = ec.getContext("2d");
    var eGrad = eg.createRadialGradient(W * 0.5, H * 0.46, 0, W * 0.5, H * 0.5, Math.max(W, H) * 0.78);
    eGrad.addColorStop(0.0, "#381228");
    eGrad.addColorStop(0.42, "#1E0B1A");
    eGrad.addColorStop(0.78, "#110712");
    eGrad.addColorStop(1.0, "#08030A");
    eg.fillStyle = eGrad;
    eg.fillRect(0, 0, W, H);
    for (var es = 0; es < 90; es++) {
      eg.fillStyle = "rgba(255,232,242," + (0.14 + rand() * 0.45).toFixed(2) + ")";
      eg.beginPath();
      eg.arc(rand() * W, rand() * H, 0.6 + rand() * 1.3, 0, Math.PI * 2);
      eg.fill();
    }
    envBgCache = { canvas: ec, w: W, h: H };

    // B. Scenes 02–05 Bioluminescent 3D Point-Cloud Garden Environment Cache
    var nc = document.createElement("canvas");
    nc.width = W;
    nc.height = H;
    var ng = nc.getContext("2d");

    // 1. Deep obsidian-crimson night sky
    var skyG = ng.createLinearGradient(0, 0, 0, H);
    skyG.addColorStop(0.00, "#040104");
    skyG.addColorStop(0.38, "#12020A");
    skyG.addColorStop(0.62, "#220411");
    skyG.addColorStop(0.80, "#0D0207");
    skyG.addColorStop(1.00, "#030103");
    ng.fillStyle = skyG;
    ng.fillRect(0, 0, W, H);

    // Warm subtle sanctuary glow behind center bouquet
    var cGlow = ng.createRadialGradient(W * 0.5, H * 0.45, 0, W * 0.5, H * 0.46, Math.max(W, H) * 0.52);
    cGlow.addColorStop(0.0, "rgba(150, 14, 52, 0.24)");
    cGlow.addColorStop(0.55, "rgba(68, 6, 28, 0.10)");
    cGlow.addColorStop(1.0, "rgba(0, 0, 0, 0)");
    ng.fillStyle = cGlow;
    ng.fillRect(0, 0, W, H);

    // 2. Silky volumetric vertical aurora curtains above distant horizon hills (upscaled smoothly = zero stripes!)
    var acv = document.createElement("canvas");
    acv.width = 160;
    acv.height = 96;
    var ag = acv.getContext("2d");
    for (var ac = 0; ac < 160; ac++) {
      var uA = ac / 160;
      var flankMask = Math.pow(Math.sin(uA * Math.PI), 0.65) * (0.38 + 0.62 * Math.pow(Math.abs(uA - 0.5) * 2, 0.85));
      var waveA = 0.5 + 0.5 * Math.sin(uA * 15.0 + Math.cos(uA * 6.0) * 1.9);
      var intensity = flankMask * (0.022 + waveA * 0.055);
      if (intensity < 0.012) continue;
      var baseH = 96 * (0.61 + Math.sin(uA * 5.2) * 0.025);
      var topH = baseH - 96 * (0.16 + waveA * 0.20);
      var aGrad = ag.createLinearGradient(ac, baseH, ac, topH);
      var orchidMix = 0.5 + 0.5 * Math.sin(uA * 9.5);
      var rAu = Math.round(lerp(220, 188, orchidMix));
      var gAu = Math.round(lerp(24, 42, orchidMix));
      var bAu = Math.round(lerp(76, 152, orchidMix));
      aGrad.addColorStop(0.0, "rgba(" + rAu + "," + gAu + "," + bAu + "," + intensity.toFixed(3) + ")");
      aGrad.addColorStop(0.55, "rgba(" + rAu + "," + gAu + "," + bAu + "," + (intensity * 0.42).toFixed(3) + ")");
      aGrad.addColorStop(1.0, "rgba(0,0,0,0)");
      ag.fillStyle = aGrad;
      ag.fillRect(ac, topH, 1.5, baseH - topH);
    }
    ng.save();
    ng.globalCompositeOperation = "lighter";
    ng.drawImage(acv, 0, 0, W, H);
    ng.restore();

    // Dark distant mountain ridge silhouette grounding the aurora
    ng.fillStyle = "#080105";
    ng.beginPath();
    ng.moveTo(0, H);
    ng.lineTo(0, H * 0.61);
    for (var mx = 0; mx <= 48; mx++) {
      var mu = mx / 48;
      var my = H * (0.605 - Math.sin(mu * 4.2 + 0.4) * 0.022 - Math.cos(mu * 11.5) * 0.008 + Math.exp(-Math.pow((mu - 0.5) / 0.24, 2)) * 0.025);
      ng.lineTo(mu * W, my);
    }
    ng.lineTo(W, H);
    ng.closePath();
    ng.fill();

    // Faint deep-space star dust bed (foreground twinkling starfield & cross-glint stars animate live!)
    for (var ns = 0; ns < 38; ns++) {
      var sx2 = rand() * W;
      var sy2 = rand() * H * 0.54;
      ng.fillStyle = "rgba(255,234,244," + (0.07 + rand() * 0.18).toFixed(2) + ")";
      ng.fillRect(sx2, sy2, 1.0, 1.0);
    }

    // 3. Additive Point-Cloud Buffer for 3D Undulating Terrain Dunes, Moss Mounds & Arching Vine Canopy!
    var cloud = createPointCloudBuffer(W, H);

    // 3A. 3D Projected Rolling Crimson, Pearl & Emerald Particle Dunes (192112.mp4!)
    var zRows = Math.round((mobile ? 78 : 118) * Math.max(0.70, tierCfg.particleScale));
    var xCols = Math.round((mobile ? 155 : 265) * Math.max(0.70, tierCfg.particleScale));
    var horizonY = H * 0.575;
    var camH = 1.42;
    var focalX = W * (mobile ? 0.62 : 0.52);
    var focalY = H * 0.44;

    for (var zr = 0; zr < zRows; zr++) {
      var zFrac = zr / zRows;
      var z = 1.12 + Math.pow(zFrac, 1.32) * 5.6; // closer rows packed smoothly, receding deep to horizon
      for (var xc = 0; xc < xCols; xc++) {
        var uX = (xc / xCols) * 2 - 1;
        var x3 = uX * (2.6 + z * 0.55) + (rand() - 0.5) * 0.055;
        var zJ = z + (rand() - 0.5) * 0.065;

        // Organic 3D rolling dune heightfield
        var h1 = Math.sin(x3 * 1.75 + zJ * 1.35) * 0.23;
        var h2 = Math.cos(x3 * 2.90 - zJ * 0.92) * 0.13;
        var h3 = Math.sin((x3 - zJ) * 1.15) * 0.10;
        var y3 = h1 + h2 + h3;

        var px = W * 0.5 + (x3 / zJ) * focalX;
        var py = horizonY + ((camH - y3) / zJ) * focalY;
        if (px < 2 || px >= W - 2 || py < H * 0.56 || py >= H - 2) continue;

        // Calm dark mirror-pond clearing in the central foreground so ribbon/tag & text float over dark water
        var centerPond = Math.exp(-Math.pow((px - W * 0.5) / (W * (mobile ? 0.25 : 0.175)), 2))
          * clamp((py - H * 0.71) / (H * 0.16), 0, 1);
        if (rand() < centerPond * 0.88) continue;

        var crest = clamp((y3 + 0.34) / 0.72, 0, 1);
        var distFade = clamp(1.18 - z / 6.8, 0.24, 1.0);
        // Deep velvet valleys + luminous 3D sculpted crimson & pearl wave crests!
        var alpha = (0.10 + Math.pow(crest, 2.05) * 0.64) * distFade * (1 - centerPond * 0.78);

        if (crest > 0.77 && rand() < 0.42) {
          // Crystalline pearl-blush wave-crest ribbon highlights (exact 192112.mp4 look!)
          cloud.splat(px, py, 255, 228, 240, alpha * 1.05, false);
        } else if (crest > 0.44) {
          // Rich crimson-ruby undulating particle dune ridges
          cloud.splat(px, py, 242, 26, 72, alpha, crest < 0.64);
        } else if (rand() < 0.48) {
          // Bioluminescent emerald-jade moss valleys
          cloud.splat(px, py, 52, 208, 134, alpha * 0.88, true);
        } else {
          cloud.splat(px, py, 168, 16, 52, alpha * 0.85, true);
        }
      }
    }

    // Helper: splat a thick 3D organic particle vine with glowing core & scattered halo motes
    function splatParticleVine(pts, rCol, gCol, bCol, r2, g2, b2, radiusBase, density) {
      for (var i = 0; i < pts.length - 1; i++) {
        var p0 = pts[i];
        var p1 = pts[i + 1];
        var segLen = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
        var steps = Math.max(2, Math.ceil(segLen * 0.85));
        var taper = 1 - (i / pts.length) * 0.58;
        var rad = radiusBase * taper;
        for (var s = 0; s < steps; s++) {
          var q = s / steps;
          var vx = p0[0] + (p1[0] - p0[0]) * q;
          var vy = p0[1] + (p1[1] - p0[1]) * q;
          var dots = Math.max(2, Math.round(density * taper));
          for (var d = 0; d < dots; d++) {
            var a = rand() * Math.PI * 2;
            var rr = Math.pow(rand(), 0.65) * rad;
            var twist = (d % 3 === 0);
            cloud.splat(
              vx + Math.cos(a) * rr,
              vy + Math.sin(a) * rr,
              twist ? r2 : rCol,
              twist ? g2 : gCol,
              twist ? b2 : bCol,
              (1 - rr / (rad + 0.1)) * 0.42 + 0.12,
              rr > rad * 0.45
            );
          }
          // Subtle glowing spore halo every few steps (gp() in passiflora.html!)
          if (s % 5 === 0 && rand() < 0.45) {
            var ha = rand() * Math.PI * 2;
            var hr = rad * (1.4 + rand() * 2.2);
            cloud.splat(vx + Math.cos(ha) * hr, vy + Math.sin(ha) * hr, 255, 210, 232, 0.36, false);
          }
        }
      }
    }

    // Helper: splat a coiled helical botanical tendril (tendril() from 003211.mp4!)
    function splatCoiledTendril(startX, startY, baseAng, len, dirSign) {
      var M = 56;
      var cxT = startX;
      var cyT = startY;
      for (var i = 1; i <= M; i++) {
        var t = i / M;
        var curAng;
        var stepL = len / M;
        if (t < 0.38) {
          curAng = baseAng + Math.sin(t * 4) * 0.25 * dirSign;
        } else {
          var s = (t - 0.38) / 0.62;
          curAng = baseAng + dirSign * s * s * 13.5;
          stepL *= (1 - s * 0.62);
        }
        cxT += Math.cos(curAng) * stepL;
        cyT += Math.sin(curAng) * stepL;
        var isEmerald = i % 3 !== 0;
        cloud.splat(cxT, cyT, isEmerald ? 96 : 255, isEmerald ? 236 : 148, isEmerald ? 162 : 196, 0.48 * (1 - t * 0.35), false);
      }
    }

    // 3B. Sculpted 3D Stippled Dome Moss Mounds & Creeping Ground Root Vines (192112.mp4 + 003211.mp4!)
    var moundCenters = mobile
      ? [
          { x: W * 0.16, y: H * 0.90, rx: W * 0.16, ry: H * 0.042 },
          { x: W * 0.84, y: H * 0.90, rx: W * 0.16, ry: H * 0.042 }
        ]
      : [
          { x: W * 0.17, y: H * 0.89, rx: W * 0.115, ry: H * 0.046 },
          { x: W * 0.83, y: H * 0.89, rx: W * 0.115, ry: H * 0.046 },
          { x: W * 0.31, y: H * 0.84, rx: W * 0.075, ry: H * 0.030 },
          { x: W * 0.69, y: H * 0.84, rx: W * 0.075, ry: H * 0.030 }
        ];

    for (var mi = 0; mi < moundCenters.length; mi++) {
      var md = moundCenters[mi];
      var mDots = Math.round((mobile ? 950 : 1400) * Math.max(0.6, tierCfg.particleScale));
      for (var d2 = 0; d2 < mDots; d2++) {
        // 3D upper hemisphere projection -> tactile glowing stippled moss hillock!
        var th = rand() * Math.PI * 2;
        var phi = Math.acos(rand()); // hemisphere
        var sinP = Math.sin(phi);
        var mx3 = Math.cos(th) * sinP;
        var mz3 = Math.sin(th) * sinP;
        var my3 = Math.cos(phi);
        var pxM = md.x + mx3 * md.rx;
        var pyM = md.y + mz3 * md.ry * 0.85 - my3 * md.ry * 1.15;
        var rimBias = 1 - my3 * 0.52;
        var pick = rand();
        if (pick < 0.44) {
          cloud.splat(pxM, pyM, 74, 218, 142, 0.13 * rimBias, true);
        } else if (pick < 0.80) {
          cloud.splat(pxM, pyM, 228, 38, 84, 0.13 * rimBias, true);
        } else {
          cloud.splat(pxM, pyM, 248, 224, 236, 0.15 * rimBias, true);
        }
      }

      // Spreading creeping root filaments radiating across the dark ground from each mound
      var rootTendrils = mobile ? 4 : 6;
      for (var rt = 0; rt < rootTendrils; rt++) {
        var rAng = (mi % 2 === 0 ? -0.35 : Math.PI + 0.35) + (rt / rootTendrils - 0.5) * 1.5;
        var rPts = [];
        var rxC = md.x;
        var ryC = md.y + md.ry * 0.2;
        var rLen = W * (0.09 + rand() * 0.11);
        for (var rs = 0; rs <= 14; rs++) {
          var rq = rs / 14;
          rPts.push([
            rxC + Math.cos(rAng) * rLen * rq + Math.sin(rq * 5 + rt) * 14,
            ryC + Math.sin(rAng) * rLen * rq * 0.26 + Math.cos(rq * 4 + mi) * 4
          ]);
        }
        splatParticleVine(rPts, 54, 206, 132, 232, 46, 96, 2.6, 3);
      }
    }

    // 3C. Organic Branching Botanical Vine Boughs (from 003211.mp4 — sweeping natural catenary curves,
    // zero sharp rectangular corners, and cleanly routing around the top-right Moon!)
    night.pendantAnchors = [];
    var archLeafPlacements = [];
    var moonX = mobile ? W * 0.79 : W * 0.86;
    var moonY = mobile ? Math.max(92, H * 0.115) : Math.max(88, H * 0.145);

    [-1, 1].forEach(function (side) {
      var isLeft = side < 0;
      // Primary sweeping upper canopy bough emerging organically from outer mid-upper margin
      var startX = isLeft ? -W * 0.01 : W * 1.01;
      var startY = isLeft ? H * (mobile ? 0.38 : 0.52) : H * (mobile ? 0.42 : 0.54);
      // Route right canopy bough gracefully BELOW/OUTSIDE moon on narrow screens or smoothly above-left on desktop
      var ctrl1X = isLeft ? W * 0.03 : W * 0.97;
      var ctrl1Y = isLeft ? H * (mobile ? 0.16 : 0.15) : H * (mobile ? 0.23 : 0.22);
      var ctrl2X = isLeft ? W * (mobile ? 0.11 : 0.13) : W * (mobile ? 0.93 : 0.84);
      var ctrl2Y = isLeft ? H * (mobile ? 0.10 : 0.05) : H * (mobile ? 0.18 : 0.04);
      var endX   = isLeft ? W * (mobile ? 0.19 : 0.27) : W * (mobile ? 0.87 : 0.72);
      var endY   = isLeft ? H * (mobile ? 0.12 : 0.08) : H * (mobile ? 0.18 : 0.07);

      var mainBough = [];
      var segs = 30;
      for (var s = 0; s <= segs; s++) {
        var tB = s / segs;
        var it = 1 - tB;
        var bx = it * it * it * startX + 3 * it * it * tB * ctrl1X + 3 * it * tB * tB * ctrl2X + tB * tB * tB * endX
          + Math.sin(tB * 8.5 + side) * 5;
        var by = it * it * it * startY + 3 * it * it * tB * ctrl1Y + 3 * it * tB * tB * ctrl2Y + tB * tB * tB * endY
          + Math.cos(tB * 7.0) * 4;

        // Keep bough gently clear of moon halo if passing nearby
        var dMoon = Math.hypot(bx - moonX, by - moonY);
        if (dMoon < 62 && !isLeft) {
          var pushAng = Math.atan2(by - moonY, bx - moonX);
          bx = moonX + Math.cos(pushAng) * 62;
          by = moonY + Math.sin(pushAng) * 62;
        }
        mainBough.push([bx, by]);

        if (s > 3 && s < segs - 1 && s % 5 === 0) {
          var tAng = (isLeft ? 0.4 : Math.PI - 0.4) + (rand() - 0.5) * 0.6;
          splatCoiledTendril(bx, by, tAng, (mobile ? 22 : 34) * (0.8 + rand() * 0.35), -side);
          archLeafPlacements.push({
            x: bx,
            y: by,
            rot: (isLeft ? 0.85 : -0.85) + (rand() - 0.5) * 0.45,
            sz: (mobile ? 22 : 31) * (0.80 + rand() * 0.35)
          });
        }

        // Record natural hanging pendant blossom anchors along the sweeping upper bough
        var pickAnchor = mobile ? (s === 14 || s === 25) : (s === 10 || s === 17 || s === 23 || s === 29);
        if (pickAnchor) {
          night.pendantAnchors.push({
            x: bx,
            y: by,
            side: side,
            drop: H * (0.075 + rand() * (mobile ? 0.065 : 0.105)),
            isHero: mobile ? (s === 25) : (s === 23)
          });
        }
      }
      splatParticleVine(mainBough, 62, 212, 140, 224, 58, 148, mobile ? 2.6 : 3.6, mobile ? 3 : 5);

      // Secondary lower margin climbing tendril vine rooting the outer corner into the moss mounds
      var lowerVine = [];
      for (var ls = 0; ls <= 18; ls++) {
        var lq = ls / 18;
        var lxV = (isLeft ? W * 0.012 : W * 0.988) - side * Math.sin(lq * Math.PI * 1.3) * W * 0.032;
        var lyV = lerp(H * 0.93, startY - H * 0.04, lq);
        lowerVine.push([lxV, lyV]);
        if (ls > 2 && ls < 16 && ls % 5 === 0) {
          splatCoiledTendril(lxV, lyV, isLeft ? -0.3 : Math.PI + 0.3, mobile ? 20 : 30, -side);
          archLeafPlacements.push({
            x: lxV,
            y: lyV,
            rot: (isLeft ? 0.72 : -0.72) + (rand() - 0.5) * 0.35,
            sz: (mobile ? 21 : 28) * (0.8 + rand() * 0.3)
          });
        }
      }
      splatParticleVine(lowerVine, 54, 198, 128, 214, 46, 122, mobile ? 2.2 : 3.0, mobile ? 3 : 4);
    });

    // Composite the additive point-cloud layer onto the nocturnal garden background!
    var cloudCanvas = cloud.flush();
    ng.save();
    ng.globalCompositeOperation = "lighter";
    ng.drawImage(cloudCanvas, 0, 0);

    // Stamp stippled 3-lobed point-cloud leaves along the overarching vine canopy
    if (glowSprites.pointLeaf) {
      for (var lp = 0; lp < archLeafPlacements.length; lp++) {
        var lf = archLeafPlacements[lp];
        ng.save();
        ng.translate(lf.x, lf.y);
        ng.rotate(lf.rot);
        ng.globalAlpha = 0.78;
        ng.drawImage(glowSprites.pointLeaf, -lf.sz * 0.5, -lf.sz * 0.86, lf.sz, lf.sz);
        ng.restore();
      }
    }
    ng.restore();

    nightBgCache = { canvas: nc, w: W, h: H };
  }

  // =========================================================================
  // 6. FAST HIGH-CRAFT SCULPTED 3D ROSE & BOUQUET SPRITE BUILDERS (< 200ms!)
  // =========================================================================

  var ROSE_PALETTES = {
    pink:     { shadow: [42, 4, 22],   core: [142, 12, 66],  mid: [224, 44, 130],  outer: [255, 136, 196], rim: [255, 234, 246] },
    pinkWarm: { shadow: [48, 5, 20],   core: [158, 16, 62],  mid: [234, 54, 124],  outer: [255, 148, 192], rim: [255, 236, 244] },
    crimson:  { shadow: [38, 2, 10],   core: [152, 8, 28],   mid: [232, 22, 52],   outer: [255, 84, 100],  rim: [255, 212, 220] },
    ivory:    { shadow: [58, 32, 46],  core: [178, 142, 162],mid: [238, 220, 230], outer: [254, 246, 250], rim: [255, 254, 255] },
    blush:    { shadow: [56, 12, 30],  core: [164, 48, 92],  mid: [228, 108, 152], outer: [255, 184, 210], rim: [255, 240, 248] },
    ruby:     { shadow: [40, 4, 20],   core: [128, 14, 58],  mid: [194, 34, 92],   outer: [244, 118, 162], rim: [255, 214, 230] },
    orchid:   { shadow: [36, 4, 44],   core: [138, 22, 132], mid: [216, 54, 178],  outer: [252, 148, 228], rim: [255, 238, 252] }
  };

  function writeShapedNativeOnPetal(g, lang, pLeft, pMid, pRight, fs, color, maxW) {
    if (!lang) return;
    var txt = (lang.native && lang.native.trim()) ? lang.native.trim() : lang.phrase;
    if (!txt) return;
    var ang = Math.atan2(pRight[1] - pLeft[1], pRight[0] - pLeft[0]);
    if (ang > Math.PI * 0.5) ang -= Math.PI;
    else if (ang < -Math.PI * 0.5) ang += Math.PI;

    g.save();
    g.translate(pMid[0], pMid[1]);
    g.rotate(ang);
    try {
      g.direction = lang.rtl ? "rtl" : "ltr";
    } catch (e) {}
    var isShort = txt.length <= 6;
    var size = clamp(fs * (isShort ? 1.48 : (txt.length > 16 ? 0.94 : 1.18)), 4.2, fs * 1.65);
    g.font = "600 " + size.toFixed(1) + "px " + MULTILINGUAL_FONT;
    var mw = Math.max(14, maxW);
    g.fillStyle = "rgba(32, 3, 16, 0.58)";
    g.fillText(txt, 0, 0.85, mw);
    g.fillStyle = color;
    g.fillText(txt, 0, 0, mw);
    g.restore();
  }

  /**
   * Builds a high-craft sculpted 3D perspective rose sprite in ~8-14ms (zero
   * shadowBlur bottlenecks, zero 30,000-glyph loops!). Also returns exact
   * local petal coordinates for each inscribed language so hover/tap spotlights
   * illuminate the exact petal on the main bouquet!
   */
  function buildSculptedRoseSprite(r, pal, dScale, opts) {
    opts = opts || {};
    var tilt = opts.tilt !== undefined ? opts.tilt : 0.56;
    var sinT = Math.sin(tilt);
    var cosT = Math.cos(tilt);
    var isBud = Boolean(opts.bud);
    var isHalf = Boolean(opts.half);
    var petalCount = isBud ? 11 : (isHalf ? 18 : 28);
    var golden = 2.39996323;
    var phaseOffset = opts.phase || 0;
    var rosePhrases = Array.isArray(opts.phrases) ? opts.phrases : null;
    var petalAnchors = [];

    var spriteCanvas = makeSprite(r * 2.90, r * 2.64, dScale, function (g) {
      var fs = Math.max(2.8, r * (isBud ? 0.11 : 0.072));

      // Soft warm velvet shadow cradle beneath the rose
      var cradle = g.createRadialGradient(0, r * 0.12, r * 0.10, 0, r * 0.08, r * 1.10);
      cradle.addColorStop(0, rgbStr(pal.shadow, 0.90));
      cradle.addColorStop(0.62, rgbStr(pal.core, 0.24));
      cradle.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = cradle;
      g.beginPath();
      g.ellipse(0, r * 0.08, r * 1.06, r * 0.86, 0, 0, Math.PI * 2);
      g.fill();

      var petals = [];
      for (var i = 0; i < petalCount; i++) {
        var frac = i / Math.max(1, petalCount - 1);
        var ang = i * golden + phaseOffset;
        var baseR = r * (0.04 + Math.pow(frac, 0.92) * (isBud ? 0.28 : (isHalf ? 0.35 : 0.43)));
        var len = r * (isBud ? (0.36 + frac * 0.34) : (isHalf ? (0.32 + frac * 0.52) : (0.30 + Math.pow(frac, 0.72) * 0.64)));
        var halfSpan = isBud ? 0.66 : (0.72 - frac * 0.14);
        var flare = isBud
          ? (0.24 + frac * 0.44)
          : (isHalf ? (0.22 + frac * 0.68) : (0.22 + Math.pow(frac, 0.82) * 0.92));
        var liftZ = r * (0.26 - frac * 0.22);

        var makePoint = (function (pAng, pBase, pLen, pSpan, pFlare, pLift, pFrac, pIdx) {
          return function (u, v) {
            var widthProfile = Math.sin(Math.pow(v, 0.76) * Math.PI * 0.88);
            var theta = pAng + u * pSpan * (0.34 + 0.66 * widthProfile);
            var lipCurl = v > 0.7 ? Math.pow((v - 0.7) / 0.3, 2) * (0.14 + pFrac * 0.18) : 0;
            var ruffle = Math.sin(u * Math.PI * 2.2 + pIdx * 1.1) * 0.042 * v * v * pFrac;
            var rad = pBase + pLen * v * (0.48 + 0.52 * pFlare) + lipCurl * r * 0.30;
            var cup = (1 - u * u) * 0.22 * v * pLen;
            var z = pLift + pLen * v * (0.74 - 0.52 * pFlare) - lipCurl * r * 0.22 + ruffle * r + cup * 0.24;

            var x3 = Math.cos(theta) * rad;
            var y3 = Math.sin(theta) * rad;
            return [x3, y3 * sinT - z * cosT + r * 0.14, y3 * cosT + z * sinT];
          };
        })(ang, baseR, len, halfSpan, flare, liftZ, frac, i);

        var centerPt = makePoint(0, 0.62);
        petals.push({ idx: i, frac: frac, ang: ang, depth: centerPt[2], at: makePoint });
      }

      petals.sort(function (a, b) { return a.depth - b.depth; });

      for (var pi = 0; pi < petals.length; pi++) {
        var pt = petals[pi];
        var f = pt.frac;
        var light = clamp(0.42 + 0.34 * Math.sin(pt.ang - 0.5) + 0.24 * f, 0.15, 1.0);

        var basePt = pt.at(0, 0.05);
        var tipPt = pt.at(0, 1.0);
        var grad = g.createLinearGradient(basePt[0], basePt[1], tipPt[0], tipPt[1]);
        grad.addColorStop(0.0, rgbStr(mixRGB(pal.shadow, pal.core, 0.26 + light * 0.30), 0.98));
        grad.addColorStop(0.52, rgbStr(mixRGB(pal.core, pal.mid, 0.36 + light * 0.54), 0.96));
        grad.addColorStop(1.0, rgbStr(mixRGB(pal.mid, pal.outer, 0.46 + light * 0.50), 0.98));

        // 1. Sculpted velvet petal silhouette with dark rim outline for crisp overlap separation
        g.beginPath();
        var steps = 10;
        g.moveTo(basePt[0], basePt[1]);
        for (var s = 0; s <= steps; s++) {
          var pL = pt.at(-1, s / steps);
          g.lineTo(pL[0], pL[1]);
        }
        for (var s2 = -steps; s2 <= steps; s2++) {
          var pT = pt.at(s2 / steps, 1.0);
          g.lineTo(pT[0], pT[1]);
        }
        for (var s3 = steps; s3 >= 0; s3--) {
          var pR = pt.at(1, s3 / steps);
          g.lineTo(pR[0], pR[1]);
        }
        g.closePath();
        g.fillStyle = grad;
        g.fill();

        // Subtle dark velvet base crease for volumetric overlap depth (replaces slow shadowBlur!)
        g.strokeStyle = rgbStr(pal.shadow, 0.52);
        g.lineWidth = Math.max(0.8, r * 0.022);
        g.stroke();

        // 2. Delicate luminous silk contour lines across the petal face (fast GPU-friendly texture!)
        var ribs = isBud ? 1 : 2;
        for (var rw = 0; rw < ribs; rw++) {
          var vRow = 0.56 + rw * 0.22;
          g.strokeStyle = rgbStr(mixRGB(pal.mid, pal.outer, 0.45 + light * 0.4), 0.24 + rw * 0.14);
          g.lineWidth = Math.max(0.55, r * 0.011);
          g.beginPath();
          for (var rs0 = -5; rs0 <= 5; rs0++) {
            var qPt = pt.at((rs0 / 5) * 0.85, vRow);
            if (rs0 === -5) g.moveTo(qPt[0], qPt[1]);
            else g.lineTo(qPt[0], qPt[1]);
          }
          g.stroke();
        }

        // 3. Crisp glowing pearl-pink curled petal rim highlight
        var rimCol = mixRGB(pal.outer, pal.rim, 0.52 + light * 0.48);
        g.strokeStyle = rgbStr(rimCol, 0.68 + light * 0.28);
        g.lineWidth = Math.max(0.95, r * 0.022);
        g.beginPath();
        for (var rs = -7; rs <= 7; rs++) {
          var rp = pt.at((rs / 7) * 0.96, 1.0);
          if (rs === -7) g.moveTo(rp[0], rp[1]);
          else g.lineTo(rp[0], rp[1]);
        }
        g.stroke();

        // 4. Native-script language inscription on bouquet roses (whole-string shaped!)
        if (rosePhrases && rosePhrases.length && pt.idx >= petalCount - rosePhrases.length) {
          var langItem = rosePhrases[pt.idx - (petalCount - rosePhrases.length)];
          var pLeft = pt.at(-0.78, 0.84);
          var pMid = pt.at(0, 0.84);
          var pRight = pt.at(0.78, 0.84);
          var phraseSpan = Math.hypot(pRight[0] - pLeft[0], pRight[1] - pLeft[1]);
          writeShapedNativeOnPetal(
            g,
            langItem.lang,
            pLeft,
            pMid,
            pRight,
            fs * 1.08,
            rgbStr(mixRGB(pal.outer, pal.rim, 0.65 + light * 0.35), 0.94),
            phraseSpan * 1.05
          );
          petalAnchors.push({
            lang: langItem.lang,
            langIndex: langItem.index,
            lx: pMid[0],
            ly: pMid[1],
            ang: Math.atan2(pRight[1] - pLeft[1], pRight[0] - pLeft[0])
          });
        }
      }

      // Soft warm specular bloom over the spiraled heart
      var heartGlow = g.createRadialGradient(0, -r * 0.05, 0, 0, -r * 0.05, r * 0.56);
      heartGlow.addColorStop(0, rgbStr(pal.rim, 0.24));
      heartGlow.addColorStop(0.55, rgbStr(pal.outer, 0.08));
      heartGlow.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = heartGlow;
      g.beginPath();
      g.arc(0, -r * 0.05, r * 0.56, 0, Math.PI * 2);
      g.fill();
    });

    return { canvas: spriteCanvas, anchors: petalAnchors };
  }

  /**
   * Builds the conical translucent bouquet wrap, emerald foliage collar,
   * baby's-breath mist halo, and sheer luminous satin ribbon bow cleanly in < 12ms.
   */
  function buildBouquetBaseSprite(S, dScale) {
    return makeSprite(S * 2.8, S * 3.15, dScale, function (g) {
      g.translate(0, -S * 0.12);
      var waistY = S * 0.58;

      // 1. Lush emerald & jade foliage crown radiating behind the roses
      for (var i = 0; i < 40; i++) {
        var ang = (i / 40) * Math.PI * 2;
        var rad = S * (0.64 + (i % 3) * 0.095);
        var bx = Math.cos(ang) * rad * 1.06;
        var by = -S * 0.44 + Math.sin(ang) * rad * 0.66;
        var leafLen = S * (0.24 + (i % 4) * 0.045);
        var leafW = S * 0.076;
        var dir = ang + Math.sin(i * 2.7) * 0.22;
        var cosD = Math.cos(dir);
        var sinD = Math.sin(dir);
        var tipX = bx + cosD * leafLen;
        var tipY = by + sinD * leafLen;

        g.beginPath();
        g.moveTo(bx, by);
        g.quadraticCurveTo(bx + cosD * leafLen * 0.5 - sinD * leafW, by + sinD * leafLen * 0.5 + cosD * leafW, tipX, tipY);
        g.quadraticCurveTo(bx + cosD * leafLen * 0.5 + sinD * leafW, by + sinD * leafLen * 0.5 - cosD * leafW, bx, by);
        var lGrad = g.createLinearGradient(bx, by, tipX, tipY);
        lGrad.addColorStop(0, "rgba(10, 42, 28, 0.88)");
        lGrad.addColorStop(0.68, "rgba(32, 114, 74, 0.76)");
        lGrad.addColorStop(1, "rgba(104, 214, 156, 0.88)");
        g.fillStyle = lGrad;
        g.fill();

        // Crisp luminous central leaf vein
        g.strokeStyle = "rgba(130, 232, 178, 0.46)";
        g.lineWidth = 0.85;
        g.beginPath();
        g.moveTo(bx, by);
        g.lineTo(tipX, tipY);
        g.stroke();
      }

      // 2. Delicate pearlescent baby's-breath mist around outer crown
      var rand = mulberry32(4207);
      for (var b = 0; b < 110; b++) {
        var ba = rand() * Math.PI * 2;
        var br = S * (0.76 + rand() * 0.34);
        var px = Math.cos(ba) * br * 1.08;
        var py = -S * 0.44 + Math.sin(ba) * br * 0.74;
        if (py > S * 0.28) continue;
        g.fillStyle = "rgba(255, 238, 246, " + (0.24 + rand() * 0.52).toFixed(2) + ")";
        g.beginPath();
        g.arc(px, py, 0.7 + rand() * 1.5, 0, Math.PI * 2);
        g.fill();
      }

      // 3. Fluted Translucent Conical Bouquet Wrap + Lower Skirt
      var coneGrad = g.createLinearGradient(-S * 0.85, 0, S * 0.85, 0);
      coneGrad.addColorStop(0, "rgba(225, 204, 218, 0.14)");
      coneGrad.addColorStop(0.24, "rgba(255, 236, 244, 0.24)");
      coneGrad.addColorStop(0.5, "rgba(182, 156, 174, 0.12)");
      coneGrad.addColorStop(0.76, "rgba(255, 236, 244, 0.24)");
      coneGrad.addColorStop(1, "rgba(225, 204, 218, 0.14)");
      g.beginPath();
      g.moveTo(-S * 0.88, -S * 0.14);
      g.quadraticCurveTo(0, S * 0.06, S * 0.88, -S * 0.14);
      g.quadraticCurveTo(S * 0.42, S * 0.28, S * 0.10, waistY);
      g.lineTo(-S * 0.10, waistY);
      g.quadraticCurveTo(-S * 0.42, S * 0.28, -S * 0.88, -S * 0.14);
      g.closePath();
      g.fillStyle = coneGrad;
      g.fill();

      var skirtGrad = g.createLinearGradient(0, waistY, 0, S * 1.18);
      skirtGrad.addColorStop(0, "rgba(252, 234, 242, 0.26)");
      skirtGrad.addColorStop(0.65, "rgba(224, 202, 216, 0.16)");
      skirtGrad.addColorStop(1, "rgba(180, 156, 172, 0.04)");
      g.beginPath();
      g.moveTo(-S * 0.10, waistY);
      g.lineTo(S * 0.10, waistY);
      g.quadraticCurveTo(S * 0.22, S * 0.90, S * 0.34, S * 1.16);
      g.quadraticCurveTo(0, S * 1.24, -S * 0.34, S * 1.16);
      g.quadraticCurveTo(-S * 0.22, S * 0.90, -S * 0.10, waistY);
      g.closePath();
      g.fillStyle = skirtGrad;
      g.fill();

      // Sculpted pleated silk folds + fine stipple shimmer along cone & skirt
      var pleats = 20;
      for (var n = 0; n <= pleats; n++) {
        var u = (n / pleats) * 2 - 1;
        var topX = u * S * 0.88;
        var topY = -S * 0.04 - (1 - u * u) * S * 0.12 - Math.abs(u) * S * 0.18;
        var botX = u * S * 0.095;
        var midX = (topX + botX) * 0.5 + u * S * 0.04;
        var midY = (topY + waistY) * 0.5 + S * 0.03;
        var ridge = 0.5 + 0.5 * Math.cos(n * 1.65);

        g.strokeStyle = "rgba(252, 236, 244, " + (0.18 + ridge * 0.34).toFixed(2) + ")";
        g.lineWidth = ridge > 0.6 ? 1.25 : 0.7;
        g.beginPath();
        g.moveTo(topX, topY);
        g.quadraticCurveTo(midX, midY, botX, waistY);
        g.stroke();

        // Fine stippled silk pearls along every other pleat
        if (n % 2 === 0) {
          g.fillStyle = "rgba(255, 240, 248, " + (0.28 + ridge * 0.40).toFixed(2) + ")";
          for (var sp = 1; sp <= 9; sp++) {
            var q = sp / 10;
            var inv = 1 - q;
            var sx = inv * inv * topX + 2 * inv * q * midX + q * q * botX;
            var sy = inv * inv * topY + 2 * inv * q * midY + q * q * waistY;
            g.fillRect(sx - 0.8, sy - 0.8, 1.6, 1.6);
          }
        }
      }

      for (var sk = -6; sk <= 6; sk++) {
        var su = sk / 6;
        var sTopX = su * S * 0.09;
        var sBotX = su * S * 0.32;
        var sBotY = S * 1.15 + (1 - su * su) * S * 0.05;
        var sRidge = 0.5 + 0.5 * Math.cos(sk * 1.7);
        g.strokeStyle = "rgba(248, 230, 240, " + (0.20 + sRidge * 0.36).toFixed(2) + ")";
        g.lineWidth = sRidge > 0.6 ? 1.15 : 0.65;
        g.beginPath();
        g.moveTo(sTopX, waistY);
        g.lineTo(sBotX, sBotY);
        g.stroke();
      }

      // 4. Sculpted 3D Sheer-Satin Luminous Ribbon Bow (tails + loops + knot)
      [-1, 1].forEach(function (side) {
        var tailW = S * 0.086;
        var tGrad = g.createLinearGradient(0, waistY, side * S * 0.28, waistY + S * 0.56);
        tGrad.addColorStop(0, "rgba(222, 198, 212, 0.56)");
        tGrad.addColorStop(0.45, "rgba(255, 242, 249, 0.74)");
        tGrad.addColorStop(1, "rgba(224, 200, 214, 0.44)");

        g.beginPath();
        g.moveTo(side * S * 0.02, waistY + S * 0.02);
        g.bezierCurveTo(side * S * 0.10, waistY + S * 0.18, side * S * 0.16, waistY + S * 0.36, side * S * 0.25, waistY + S * 0.55);
        g.lineTo(side * (S * 0.25 - tailW * 0.85), waistY + S * 0.59);
        g.bezierCurveTo(side * (S * 0.14 - tailW * 0.5), waistY + S * 0.38, side * (S * 0.06 - tailW * 0.3), waistY + S * 0.20, side * S * 0.01, waistY + S * 0.05);
        g.closePath();
        g.fillStyle = tGrad;
        g.fill();
        g.strokeStyle = "rgba(255, 246, 250, 0.72)";
        g.lineWidth = 1.0;
        g.stroke();

        // Single clean subtle ribbon motto along each tail
        g.save();
        g.translate(side * S * 0.115, waistY + S * 0.30);
        g.rotate(side > 0 ? 1.18 : -1.18);
        g.font = "500 " + Math.max(4.5, S * 0.032).toFixed(1) + "px monospace";
        g.fillStyle = "rgba(255, 246, 252, 0.78)";
        g.fillText("I love you \u2665 I love you", 0, 0, S * 0.44);
        g.restore();
      });

      [-1, 1].forEach(function (side) {
        var loopGrad = g.createRadialGradient(side * S * 0.22, waistY - S * 0.05, S * 0.02, side * S * 0.20, waistY, S * 0.29);
        loopGrad.addColorStop(0, "rgba(255, 246, 251, 0.78)");
        loopGrad.addColorStop(0.55, "rgba(228, 206, 220, 0.58)");
        loopGrad.addColorStop(1, "rgba(148, 120, 138, 0.48)");

        g.beginPath();
        g.moveTo(0, waistY - S * 0.02);
        g.bezierCurveTo(side * S * 0.14, waistY - S * 0.21, side * S * 0.39, waistY - S * 0.19, side * S * 0.37, waistY + S * 0.01);
        g.bezierCurveTo(side * S * 0.35, waistY + S * 0.16, side * S * 0.14, waistY + S * 0.14, 0, waistY + S * 0.03);
        g.closePath();
        g.fillStyle = loopGrad;
        g.fill();
        g.strokeStyle = "rgba(255, 246, 252, 0.84)";
        g.lineWidth = 1.1;
        g.stroke();

        g.beginPath();
        g.moveTo(side * S * 0.06, waistY + S * 0.005);
        g.bezierCurveTo(side * S * 0.16, waistY - S * 0.08, side * S * 0.29, waistY - S * 0.06, side * S * 0.28, waistY + S * 0.015);
        g.bezierCurveTo(side * S * 0.27, waistY + S * 0.075, side * S * 0.15, waistY + S * 0.065, side * S * 0.06, waistY + S * 0.015);
        g.closePath();
        g.fillStyle = "rgba(26, 9, 20, 0.76)";
        g.fill();
      });

      var knotGrad = g.createRadialGradient(-S * 0.015, waistY - S * 0.02, 1, 0, waistY, S * 0.075);
      knotGrad.addColorStop(0, "rgba(255, 252, 254, 0.98)");
      knotGrad.addColorStop(0.55, "rgba(232, 212, 224, 0.86)");
      knotGrad.addColorStop(1, "rgba(136, 104, 124, 0.80)");
      g.fillStyle = knotGrad;
      g.beginPath();
      g.ellipse(0, waistY, S * 0.064, S * 0.052, 0, 0, Math.PI * 2);
      g.fill();
    });
  }

  // =========================================================================
  // 7. EXPANDED NON-LINEAR INTERACTIVE GARDEN + 143-LANGUAGE BOUQUET BUILDER
  // =========================================================================

  var BEHAVIORS = [
    "whisperNote",
    "bloomOpen",
    "fireflySwarm",
    "petalDance",
    "starlightRipple",
    "twinResonance"
  ];

  function buildNight(S, W, H) {
    var tierCfg = getTierCfg();
    var spriteD = Math.min(1.65, Math.max(1.2, dpr));
    night.S = S;
    night.W = W;
    night.H = H;
    night.tier = qualityIdx;
    night.langToEntry = Object.create(null);

    // 1. Distribute ALL 143 distinct native-script languages cleanly across the 7 bouquet roses
    var allLangs = window.LOF_LANGUAGES || [];
    var roseBuckets = [[], [], [], [], [], [], []];
    for (var li = 0; li < allLangs.length; li++) {
      var bucketIdx = li < 13 ? 0 : ((li - 13) % 7);
      if (bucketIdx === 0 && roseBuckets[0].length >= 21) {
        bucketIdx = 1 + ((li - 13) % 6);
      }
      roseBuckets[bucketIdx].push({ lang: allLangs[li], index: li });
    }

    var spots = [
      [0.0,  -0.56, 0.44, 1.35, "pink",     0.1],
      [-0.51,-0.73, 0.31, 0.20, "pinkWarm", 1.2],
      [0.51, -0.74, 0.31, 0.25, "pink",     2.4],
      [-0.68,-0.34, 0.32, 0.75, "pink",     3.6],
      [0.69, -0.35, 0.32, 0.78, "pinkWarm", 4.5],
      [-0.32,-0.17, 0.34, 1.15, "pinkWarm", 0.8],
      [0.33, -0.16, 0.34, 1.18, "pink",     5.2]
    ];

    var builtRoses = spots.map(function (p, i) {
      var pal = ROSE_PALETTES[p[4]];
      var res = buildSculptedRoseSprite(p[2] * S, pal, i === 0 ? Math.min(1.85, spriteD * 1.1) : spriteD, {
        tilt: 0.56,
        phase: p[5],
        phrases: roseBuckets[i]
      });
      // Register exact petal anchor for every language in this rose!
      for (var a = 0; a < res.anchors.length; a++) {
        var an = res.anchors[a];
        night.langToEntry[an.lang.id] = {
          roseIdx: i,
          lang: an.lang,
          langIndex: an.langIndex,
          lx: an.lx,
          ly: an.ly,
          ang: an.ang
        };
      }
      return {
        idx: i,
        x: p[0] * S,
        y: p[1] * S,
        r: p[2] * S,
        z: p[3],
        img: res.canvas,
        anchors: res.anchors
      };
    });

    // Pre-sort roses back-to-front ONCE (zero per-frame array/sort allocation!)
    builtRoses.sort(function (a, b) { return a.z - b.z; });
    night.roses = builtRoses;
    night.bouquetHitAreas = new Array(builtRoses.length);
    for (var hi = 0; hi < builtRoses.length; hi++) {
      night.bouquetHitAreas[hi] = {
        roseIdx: builtRoses[hi].idx,
        x: 0,
        y: 0,
        r: 0,
        scale: 1,
        anchors: builtRoses[hi].anchors
      };
    }

    // 6 nestled outer companion rosebuds on bouquet crown
    var budSpecs = [
      [-0.86, -0.58, 0.14, 0.12],
      [0.87, -0.56, 0.14, 0.14],
      [-0.20, -0.96, 0.135, 0.08],
      [0.24, -0.94, 0.135, 0.10],
      [-0.78, -0.14, 0.125, 0.16],
      [0.79, -0.14, 0.125, 0.18]
    ];
    var budSprite = buildSculptedRoseSprite(S * 0.15, ROSE_PALETTES.pink, spriteD, { bud: true, tilt: 0.45 }).canvas;
    night.buds = budSpecs.map(function (b, idx) {
      return { x: b[0] * S, y: b[1] * S, r: b[2] * S, z: b[3], idx: idx, img: budSprite };
    });

    // 2. Pre-bake 6 razor-sharp 3D bioluminescent point-cloud & filament flower sprites
    // (Directly combining examples/192112.mp4 point-cloud roses & examples/003211.mp4 filament passionflowers!)
    var gD = Math.min(1.5, spriteD);
    night.flowerSprites = {
      crimsonRose: buildPointCloudRoseSprite(Math.round(S * 0.62 * gD), ROSE_PALETTES.crimson, 101),
      ivoryRose:   buildPointCloudRoseSprite(Math.round(S * 0.56 * gD), ROSE_PALETTES.ivory,   202),
      orchidStar:  buildFilamentStarSprite(Math.round(S * 0.68 * gD),   ROSE_PALETTES.orchid,  10, 303),
      rubyStar:    buildFilamentStarSprite(Math.round(S * 0.60 * gD),   ROSE_PALETTES.pinkWarm, 8, 404),
      blushGoblet: buildPointGobletSprite(Math.round(S * 0.52 * gD),    ROSE_PALETTES.blush,   false, 505),
      pendantBud:  buildPointGobletSprite(Math.round(S * 0.40 * gD),    ROSE_PALETTES.orchid,  true,  606)
    };

    // Conical wrap, emerald foliage halo & sheer satin bow
    night.base = buildBouquetBaseSprite(S, spriteD);

    // 3. 4-Zone 3D Bioluminescent Supporting Garden (60–75 desktop / 34–38 mobile; 30–36 / 18–20 interactive!)
    var rand = mulberry32(900143);
    var mobile = isMobileLayout();
    var targetTotal = mobile ? tierCfg.flowersMobile : tierCfg.flowersDesktop;
    var targetInteractive = mobile ? tierCfg.interactiveMobile : tierCfg.interactiveDesktop;
    var flowers = [];

    function pushFlower(cfg) {
      var glowMap = {
        crimsonRose: "crimson",
        ivoryRose:   "ivory",
        orchidStar:  "orchid",
        rubyStar:    "blush",
        blushGoblet: "blush",
        pendantBud:  "orchid"
      };
      var isAdditiveStar = cfg.spriteKey === "orchidStar" || cfg.spriteKey === "rubyStar"
        || cfg.spriteKey === "blushGoblet" || cfg.spriteKey === "pendantBud";
      flowers.push({
        id: flowers.length,
        layer: cfg.layer, // 0: distant dune horizon, 1: midground 3D dunes, 2: foreground moss mounds, 3: canopy pendants
        isPendant: Boolean(cfg.isPendant),
        isAdditive: isAdditiveStar,
        rootX: cfg.rootX,
        rootY: cfg.rootY,
        stemH: cfg.stemH,
        lean: cfg.lean || 0,
        bow: cfg.bow || 0,
        bloomSz: cfg.bloomSz,
        tiltRot: cfg.tiltRot || 0,
        alpha: cfg.alpha,
        spriteKey: cfg.spriteKey,
        glowKey: glowMap[cfg.spriteKey] || "crimson",
        mound: Boolean(cfg.mound),
        leafCount: cfg.leafCount || 0,
        hasHelixStem: Boolean(cfg.hasHelixStem),
        leafSide: rand() < 0.5 ? 1 : -1,
        phase: rand() * Math.PI * 2,
        swayAmp: cfg.swayAmp || 3.8,
        delay: cfg.delay,
        interactive: true, // All flowers in the meadow are now responsive & interactive!
        behavior: BEHAVIORS[flowers.length % BEHAVIORS.length],
        noteIdx: flowers.length % 24,
        screenX: cfg.rootX + (cfg.lean || 0),
        screenY: cfg.isPendant ? (cfg.rootY + cfg.stemH) : (cfg.rootY - cfg.stemH),
        hitR: Math.max(21, cfg.bloomSz * 0.58),
        hoverLevel: 0,
        openBoost: awakenedFlowers[flowers.length] ? 0.48 : 0,
        glowBoost: awakenedFlowers[flowers.length] ? 0.32 : 0,
        awakened: Boolean(awakenedFlowers[flowers.length]),
        breezeX: 0,
        breezeVel: 0,
        proximityGlow: 0,
        memoryIndex: -1,
        memory: null,
        memoryDiscovered: false,
        danceTimer: 0,
        neighbors: []
      });
    }

    // Determine exact zone counts so total === targetTotal and interactive === targetInteractive
    var anchors = (night.pendantAnchors && night.pendantAnchors.length)
      ? night.pendantAnchors
      : (mobile
          ? [
              { x: W * 0.11, y: H * 0.17, side: -1, drop: H * 0.10, isHero: false },
              { x: W * 0.23, y: H * 0.12, side: -1, drop: H * 0.12, isHero: true },
              { x: W * 0.89, y: H * 0.17, side:  1, drop: H * 0.10, isHero: false },
              { x: W * 0.77, y: H * 0.12, side:  1, drop: H * 0.12, isHero: true }
            ]
          : [
              { x: W * 0.07, y: H * 0.23, side: -1, drop: H * 0.11, isHero: false },
              { x: W * 0.11, y: H * 0.13, side: -1, drop: H * 0.14, isHero: false },
              { x: W * 0.18, y: H * 0.09, side: -1, drop: H * 0.13, isHero: true },
              { x: W * 0.24, y: H * 0.11, side: -1, drop: H * 0.09, isHero: false },
              { x: W * 0.93, y: H * 0.23, side:  1, drop: H * 0.11, isHero: false },
              { x: W * 0.89, y: H * 0.13, side:  1, drop: H * 0.14, isHero: false },
              { x: W * 0.82, y: H * 0.09, side:  1, drop: H * 0.13, isHero: true },
              { x: W * 0.75, y: H * 0.11, side:  1, drop: H * 0.09, isHero: false }
            ]);

    var pendantCount = anchors.length; // 8 desktop, 4 mobile
    var fgCount = mobile ? 8 : 12;     // Sculptural intertwined moss-mound hero clusters
    var midCount = mobile ? 10 : 18;   // Midground rolling 3D dune clusters
    var bgCount = Math.max(8, targetTotal - pendantCount - fgCount - midCount);

    var pendantInteractiveGoal = Math.min(pendantCount, mobile ? 3 : 6);
    var fgInteractiveGoal = Math.min(fgCount, targetInteractive - pendantInteractiveGoal);
    var midInteractiveGoal = clamp(targetInteractive - pendantInteractiveGoal - fgInteractiveGoal, 0, midCount);

    // ZONE D (Layer 0, painted furthest back): Distant 3D Horizon Point-Cloud Dune Meadow
    var bgSprites = ["crimsonRose", "rubyStar", "orchidStar", "ivoryRose", "blushGoblet"];
    for (var bi0 = 0; bi0 < bgCount; bi0++) {
      var isLeftBg = bi0 % 2 === 0;
      var uBg = ((bi0 * 0.6180339887) + rand() * 0.08) % 1;
      // Spread across left & right rolling dune flanks + very low distant horizon behind bouquet waist
      var xFracBg;
      if (bi0 % 6 === 5) {
        xFracBg = 0.36 + (rand() - 0.5) * 0.08 + (isLeftBg ? -0.04 : 0.28);
      } else {
        xFracBg = isLeftBg
          ? (0.025 + uBg * (mobile ? 0.31 : 0.35))
          : (0.975 - uBg * (mobile ? 0.31 : 0.35));
      }
      var yFracBg = 0.60 + Math.pow(rand(), 1.1) * 0.13 + Math.sin(xFracBg * 9.0) * 0.015;
      var szBg = S * (0.115 + rand() * 0.085) * (mobile ? 0.80 : 0.95);
      var stemBg = S * (0.15 + rand() * 0.20) * (mobile ? 0.75 : 0.92);
      var leanBg = (isLeftBg ? 1 : -1) * S * (0.02 + rand() * 0.07) * (rand() < 0.7 ? 1 : -0.6);
      pushFlower({
        layer: 0,
        rootX: xFracBg * W,
        rootY: yFracBg * H,
        stemH: stemBg,
        lean: leanBg,
        bow: -leanBg * 0.55,
        bloomSz: szBg,
        tiltRot: (leanBg / Math.max(1, stemBg)) * 0.55,
        alpha: 0.44 + rand() * 0.24,
        spriteKey: bgSprites[(bi0 + Math.floor(rand() * 2)) % bgSprites.length],
        leafCount: 0,
        hasHelixStem: false,
        swayAmp: 2.2 + rand() * 1.4,
        delay: 0.20 + rand() * 1.10,
        interactive: false
      });
    }

    // ZONE C (Layer 1): Midground Rolling 3D Dune Botanical Clusters
    var midSpecs = [];
    var midSprites = ["rubyStar", "crimsonRose", "orchidStar", "ivoryRose", "blushGoblet", "crimsonRose"];
    for (var mi1 = 0; mi1 < midCount; mi1++) {
      var sideM = mi1 < midCount * 0.5 ? -1 : 1;
      var slotM = (mi1 % Math.ceil(midCount * 0.5)) / Math.max(1, Math.ceil(midCount * 0.5) - 1);
      // Organic non-linear dune ridge placement on left & right wings
      var wingSpan = mobile ? 0.34 : 0.38;
      var xFracM = sideM < 0
        ? clamp(0.035 + slotM * wingSpan + (rand() - 0.5) * 0.045, 0.03, mobile ? 0.37 : 0.41)
        : clamp(0.965 - slotM * wingSpan + (rand() - 0.5) * 0.045, mobile ? 0.63 : 0.59, 0.97);
      var yFracM = clamp(0.71 + Math.sin(slotM * Math.PI * 2.3 + sideM) * 0.045 + rand() * 0.11, 0.69, 0.85);
      // Keep blooms near inner bouquet margin shorter so bouquet roses & ribbon breathe
      var nearInner = Math.abs(xFracM - 0.5) < 0.22;
      var stemM = S * (nearInner ? (0.28 + rand() * 0.18) : (0.38 + rand() * 0.32)) * (mobile ? 0.74 : 0.94);
      var szM = S * (0.22 + rand() * 0.11) * (mobile ? 0.78 : 0.95);
      var leanM = -sideM * S * (0.04 + rand() * 0.13) * (mi1 % 3 === 0 ? -0.65 : 1);
      midSpecs.push({
        rootX: xFracM * W,
        rootY: yFracM * H,
        stemH: stemM,
        lean: leanM,
        bow: -leanM * (0.55 + rand() * 0.6),
        bloomSz: szM,
        tiltRot: clamp((leanM / Math.max(1, stemM)) * 0.65, -0.34, 0.34),
        alpha: 0.76 + rand() * 0.18,
        spriteKey: midSprites[(mi1 * 2 + (sideM > 0 ? 1 : 0)) % midSprites.length],
        interactive: false
      });
    }
    // Space interactive midground flowers evenly across both wings
    var midStep = midInteractiveGoal > 0 ? midSpecs.length / midInteractiveGoal : 999;
    var midMarked = 0;
    for (var mm = 0; mm < midSpecs.length && midMarked < midInteractiveGoal; mm++) {
      var idxM = Math.min(midSpecs.length - 1, Math.floor(mm * midStep));
      if (!midSpecs[idxM].interactive) {
        midSpecs[idxM].interactive = true;
        midMarked++;
      }
    }
    for (var mm2 = 0; mm2 < midSpecs.length && midMarked < midInteractiveGoal; mm2++) {
      if (!midSpecs[mm2].interactive) {
        midSpecs[mm2].interactive = true;
        midMarked++;
      }
    }
    midSpecs.sort(function (a, b) { return a.rootY - b.rootY; });
    for (var mp = 0; mp < midSpecs.length; mp++) {
      var ms = midSpecs[mp];
      pushFlower({
        layer: 1,
        rootX: ms.rootX,
        rootY: ms.rootY,
        stemH: ms.stemH,
        lean: ms.lean,
        bow: ms.bow,
        bloomSz: ms.bloomSz,
        tiltRot: ms.tiltRot,
        alpha: ms.alpha,
        spriteKey: ms.spriteKey,
        leafCount: 1 + (mp % 2),
        hasHelixStem: true,
        swayAmp: 3.6 + rand() * 1.8,
        delay: 0.45 + rand() * 1.15,
        interactive: ms.interactive
      });
    }

    // ZONE B (Layer 2): Sculptural Intertwined Hero Clusters on 3D Stippled Moss Mounds
    // Directly models 192112.mp4 (tall crimson rose + intertwined ivory rose pair on moss mound)
    // alongside 003211.mp4 (radiant 10-petal orchid/ruby filament passionflowers)!
    var moundAnchors = mobile
      ? [
          { x: W * 0.13, y: H * 0.91, side: -1, pairKinds: ["crimsonRose", "ivoryRose"] },
          { x: W * 0.25, y: H * 0.88, side: -1, pairKinds: ["orchidStar",  "blushGoblet"] },
          { x: W * 0.87, y: H * 0.91, side:  1, pairKinds: ["crimsonRose", "ivoryRose"] },
          { x: W * 0.75, y: H * 0.88, side:  1, pairKinds: ["rubyStar",    "orchidStar"] }
        ]
      : [
          { x: W * 0.11, y: H * 0.91, side: -1, pairKinds: ["orchidStar",  "blushGoblet"] },
          { x: W * 0.19, y: H * 0.89, side: -1, pairKinds: ["crimsonRose", "ivoryRose"] },
          { x: W * 0.31, y: H * 0.85, side: -1, pairKinds: ["rubyStar",    "ivoryRose"] },
          { x: W * 0.69, y: H * 0.85, side:  1, pairKinds: ["orchidStar",  "ivoryRose"] },
          { x: W * 0.81, y: H * 0.89, side:  1, pairKinds: ["crimsonRose", "ivoryRose"] },
          { x: W * 0.89, y: H * 0.91, side:  1, pairKinds: ["rubyStar",    "blushGoblet"] }
        ];

    var fgBuilt = 0;
    for (var ma = 0; ma < moundAnchors.length && fgBuilt < fgCount; ma++) {
      var mc = moundAnchors[ma];
      for (var sub = 0; sub < 2 && fgBuilt < fgCount; sub++) {
        var isTallPrimary = sub === 0;
        var rootJitterX = (sub === 0 ? -1 : 1) * S * (0.04 + rand() * 0.04);
        var rootJitterY = (sub === 0 ? 0 : 1) * H * 0.014;
        var stemFg = isTallPrimary
          ? S * (0.72 + (ma % 2) * 0.18 + rand() * 0.14) * (mobile ? 0.68 : 0.96)
          : S * (0.44 + rand() * 0.18) * (mobile ? 0.66 : 0.92);
        // Inner mound clusters stay gracefully lower so they frame rather than compete with center roses
        if (!mobile && (ma === 2 || ma === 3)) {
          stemFg *= 0.78;
        }
        var szFg = isTallPrimary
          ? S * (0.37 + rand() * 0.08) * (mobile ? 0.78 : 0.98)
          : S * (0.28 + rand() * 0.07) * (mobile ? 0.78 : 0.95);
        // Intertwined stems cross & diverge gracefully above the moss mound!
        var leanFg = isTallPrimary
          ? -mc.side * S * (0.08 + rand() * 0.10)
          : mc.side * S * (0.09 + rand() * 0.11);
        var bowFg = -leanFg * 0.85;

        pushFlower({
          layer: 2,
          rootX: clamp(mc.x + rootJitterX, W * 0.04, W * 0.96),
          rootY: clamp(mc.y + rootJitterY, H * 0.82, H * 0.96),
          stemH: stemFg,
          lean: leanFg,
          bow: bowFg,
          bloomSz: szFg,
          tiltRot: clamp((leanFg / Math.max(1, stemFg)) * 0.72, -0.36, 0.36),
          alpha: 0.94,
          spriteKey: mc.pairKinds[sub],
          mound: isTallPrimary,
          leafCount: 2,
          hasHelixStem: true,
          swayAmp: 4.8 + rand() * 1.8,
          delay: 0.65 + ma * 0.12 + sub * 0.16,
          interactive: fgBuilt < fgInteractiveGoal
        });
        fgBuilt++;
      }
    }

    // ZONE A (Layer 3): Hanging Bioluminescent Canopy Pendant Blossoms & Buds (003211.mp4!)
    for (var pa = 0; pa < pendantCount; pa++) {
      var anc = anchors[pa];
      var isHeroPendant = Boolean(anc.isHero) || (pa % 2 === 1 && !mobile);
      var pSprite = anc.isHero
        ? (anc.side < 0 ? "orchidStar" : "rubyStar")
        : (pa % 2 === 0 ? "pendantBud" : (anc.side < 0 ? "rubyStar" : "orchidStar"));
      var pSz = pSprite === "pendantBud"
        ? S * (0.22 + rand() * 0.05) * (mobile ? 0.82 : 0.96)
        : S * (0.31 + rand() * 0.07) * (mobile ? 0.80 : 0.96);
      var dropLen = clamp(anc.drop || H * 0.11, H * 0.07, H * (mobile ? 0.13 : 0.17));
      var pInteractive = pa < pendantInteractiveGoal;

      pushFlower({
        layer: 3,
        isPendant: true,
        rootX: anc.x,
        rootY: anc.y,
        stemH: dropLen,
        lean: -anc.side * S * (0.02 + rand() * 0.04),
        bow: anc.side * S * 0.03,
        bloomSz: pSz,
        tiltRot: -anc.side * (0.10 + rand() * 0.10),
        alpha: isHeroPendant ? 0.92 : 0.82,
        spriteKey: pSprite,
        leafCount: 1,
        hasHelixStem: false,
        swayAmp: 4.2 + rand() * 2.0,
        delay: 0.55 + pa * 0.14,
        interactive: pInteractive
      });
    }

    // Assign varied behaviors & unique romantic note indices across ALL garden flowers,
    // and pre-link 2 nearest neighbors for "twinResonance" chain-glow reactions!
    var nonWhisperBehaviors = ["bloomOpen", "fireflySwarm", "petalDance", "starlightRipple", "twinResonance"];
    for (var fi = 0; fi < flowers.length; fi++) {
      flowers[fi].interactive = true;
      flowers[fi].behavior = nonWhisperBehaviors[fi % nonWhisperBehaviors.length];
      flowers[fi].noteIdx = (fi * 7 + 3) % 24;
    }
    for (var ni = 0; ni < flowers.length; ni++) {
      var fl = flowers[ni];
      var best1 = null, d1 = Infinity, best2 = null, d2 = Infinity;
      for (var nj = 0; nj < flowers.length; nj++) {
        if (ni === nj) continue;
        var other = flowers[nj];
        var dist = Math.hypot(fl.screenX - other.screenX, fl.screenY - other.screenY);
        if (dist < d1) {
          best2 = best1; d2 = d1;
          best1 = other; d1 = dist;
        } else if (dist < d2) {
          best2 = other; d2 = dist;
        }
      }
      fl.neighbors = [];
      if (best1) fl.neighbors.push(best1);
      if (best2) fl.neighbors.push(best2);
    }

    // Deterministically hide MEMORY_DATES naturally among reachable foreground & midground blooms!
    var memDates = window.LOF.content && window.LOF.content.getMemoryDates
      ? window.LOF.content.getMemoryDates()
      : [];
    var leftCands = [];
    var rightCands = [];
    for (var mci = 0; mci < flowers.length; mci++) {
      var cFl = flowers[mci];
      // Prefer prominent foreground (layer 2) and reachable outer/mid midground (layer 1) well clear of bouquet & ribbon tag
      if (cFl.layer !== 2 && cFl.layer !== 1) continue;
      var minCenterClear = W * (mobile ? 0.185 : 0.225);
      if (Math.abs(cFl.screenX - W * 0.5) < minCenterClear) continue;
      if (cFl.screenX < W * 0.055 || cFl.screenX > W * 0.945) continue;
      if (cFl.screenX < W * 0.5) leftCands.push(cFl);
      else rightCands.push(cFl);
    }
    // Sort candidates so prominent foreground/midground blooms come first, well-distributed
    var sortCand = function (a, b) {
      if (a.layer !== b.layer) return b.layer - a.layer;
      return b.bloomSz - a.bloomSz;
    };
    leftCands.sort(sortCand);
    rightCands.sort(sortCand);

    // Interleave left & right wings with farthest-point spacing so hidden Date Flowers never clump!
    var orderedHosts = [];
    var poolCands = [];
    var maxSide = Math.max(leftCands.length, rightCands.length);
    for (var si = 0; si < maxSide; si++) {
      if (si < leftCands.length) poolCands.push(leftCands[si]);
      if (si < rightCands.length) poolCands.push(rightCands[si]);
    }
    // Only include canopy pendants as overflow if more dates exist than reachable meadow blooms
    if (memDates.length > poolCands.length) {
      for (var pci = 0; pci < flowers.length; pci++) {
        if (flowers[pci].layer === 3) poolCands.push(flowers[pci]);
      }
    }

    var usedHostIds = Object.create(null);
    for (var mIdx = 0; mIdx < memDates.length && mIdx < poolCands.length; mIdx++) {
      var chosen = null;
      if (mIdx === 0) {
        // Pick a lovely reachable left-meadow bloom first
        chosen = leftCands[Math.min(1, leftCands.length - 1)] || poolCands[0];
      } else if (mIdx === 1 && rightCands.length > 0) {
        // Pick a balanced right-meadow bloom second
        chosen = rightCands[Math.min(1, rightCands.length - 1)];
      } else {
        // Farthest-point selection across remaining candidates so 3..15+ dates spread naturally across both wings
        var bestScore = -1;
        for (var pc2 = 0; pc2 < poolCands.length; pc2++) {
          var cand = poolCands[pc2];
          if (usedHostIds[cand.id]) continue;
          var minD = Infinity;
          for (var oh = 0; oh < orderedHosts.length; oh++) {
            var dHost = Math.hypot(cand.screenX - orderedHosts[oh].screenX, cand.screenY - orderedHosts[oh].screenY);
            if (dHost < minD) minD = dHost;
          }
          var layerBonus = cand.layer === 2 ? 28 : (cand.layer === 1 ? 18 : 0);
          var score = minD + layerBonus;
          if (score > bestScore) {
            bestScore = score;
            chosen = cand;
          }
        }
      }
      if (chosen) {
        usedHostIds[chosen.id] = true;
        chosen.memoryIndex = mIdx;
        chosen.memory = memDates[mIdx];
        if (persistedDates[memDates[mIdx].date]) {
          discoveredMemories[mIdx] = true;
        }
        chosen.memoryDiscovered = Boolean(discoveredMemories[mIdx]);
        if (chosen.memoryDiscovered) {
          chosen.openBoost = Math.max(chosen.openBoost, 0.56);
          chosen.glowBoost = Math.max(chosen.glowBoost, 0.52);
        }
        orderedHosts.push(chosen);
      }
    }

    night.memoryFlowers = orderedHosts;
    if (orderedHosts.length > 0 && countDiscoveredMemories() >= orderedHosts.length) {
      allMemoriesCelebrated = true;
    }
    night.flowers = flowers;
    night.interactiveCount = flowers.length;

    // Build auto-scaling Sky Constellation Arc for all active MEMORY_DATES (1 to 15+ dates!)
    night.constellationStars = [];
    var totalMem = orderedHosts.length;
    if (totalMem > 0) {
      for (var cs = 0; cs < totalMem; cs++) {
        var cxStar, cyStar;
        if (mobile) {
          var uMob = totalMem === 1 ? 0.5 : cs / (totalMem - 1);
          cxStar = lerp(W * 0.165, W * 0.705, uMob);
          cyStar = H * (0.175 - Math.sin(uMob * Math.PI) * 0.032 + (cs % 2 === 0 ? -0.014 : 0.015));
        } else if (totalMem <= 4) {
          // Pure unobstructed upper-left velvet sky window for 1..4 dates
          var uLeft = totalMem === 1 ? 0.5 : cs / (totalMem - 1);
          cxStar = lerp(W * 0.285, W * 0.402, uLeft) + Math.sin(cs * 2.1) * W * 0.008;
          cyStar = lerp(H * 0.182, H * 0.088, Math.pow(uLeft, 0.85)) + (cs % 2 === 0 ? -H * 0.014 : H * 0.015);
        } else {
          // Balanced two-wing celestial crown across unobstructed upper-left & upper-right sky (ideal for 6..15+ dates!)
          var leftHalf = Math.ceil(totalMem * 0.5);
          if (cs < leftHalf) {
            var uL2 = leftHalf <= 1 ? 0.5 : cs / (leftHalf - 1);
            cxStar = lerp(W * 0.272, W * 0.398, uL2);
            cyStar = lerp(H * 0.192, H * 0.086, Math.pow(uL2, 0.85)) + (cs % 2 === 0 ? -H * 0.013 : H * 0.014);
          } else {
            var rightCount = totalMem - leftHalf;
            var rIdx = cs - leftHalf;
            var uR2 = rightCount <= 1 ? 0.5 : rIdx / (rightCount - 1);
            cxStar = lerp(W * 0.602, W * 0.712, uR2);
            cyStar = lerp(H * 0.088, H * 0.192, Math.pow(uR2, 0.9)) + (rIdx % 2 === 0 ? H * 0.013 : -H * 0.013);
          }
        }
        night.constellationStars.push({
          memoryIndex: cs,
          memory: orderedHosts[cs].memory,
          x: cxStar,
          y: cyStar,
          phase: cs * 1.37 + 0.4,
          flare: discoveredMemories[cs] ? 0.35 : 0
        });
      }
    }

    // Living Multi-Size Twinkling Sky Starfield + 4-Point Cross-Glint Hero Stars
    var moonX2 = mobile ? W * 0.79 : W * 0.86;
    var moonY2 = mobile ? Math.max(92, H * 0.115) : Math.max(88, H * 0.145);
    night.skyStars = [];
    var skyStarCount = Math.round((mobile ? 84 : 136) * Math.max(0.65, tierCfg.particleScale));
    for (var ssi = 0; ssi < skyStarCount; ssi++) {
      var stX = (0.02 + rand() * 0.96) * W;
      var maxSkyY = H * (0.555 - Math.sin((stX / W) * 4.2 + 0.4) * 0.02);
      var stY = (0.025 + Math.pow(rand(), 1.08) * 0.92) * maxSkyY;
      if (Math.hypot(stX - moonX2, stY - moonY2) < (mobile ? 48 : 62)) continue;
      var isHeroCross = ssi % 5 === 0;
      night.skyStars.push({
        x: stX,
        y: stY,
        isCross: isHeroCross,
        sprite: isHeroCross
          ? (ssi % 15 === 0 ? glowSprites.starCrossGold : (ssi % 10 === 0 ? glowSprites.starCrossRose : glowSprites.starCrossIvory))
          : (ssi % 3 === 0 ? glowSprites.dotRose : glowSprites.dotIvory),
        sz: isHeroCross ? (11 + rand() * 11) * (mobile ? 0.86 : 1.0) : (3.4 + rand() * 3.8),
        baseAlpha: isHeroCross ? (0.38 + rand() * 0.44) : (0.24 + rand() * 0.52),
        speed: 0.85 + rand() * 2.15,
        phase: rand() * Math.PI * 2,
        parallax: 1.5 + rand() * 3.5
      });
    }

    // High-Altitude Drifting Starlight Dust / Nocturnal Sky Fireflies
    night.skyFireflies = [];
    var ffCount = Math.round((mobile ? 20 : 34) * Math.max(0.6, tierCfg.particleScale));
    var ffSprites = [glowSprites.dotGold, glowSprites.dotRose, glowSprites.dotIvory, glowSprites.dotEmerald];
    for (var ffi = 0; ffi < ffCount; ffi++) {
      night.skyFireflies.push({
        xBase: (0.05 + rand() * 0.90) * W,
        yBase: (0.07 + rand() * 0.46) * H,
        ampX: (18 + rand() * 38) * (mobile ? 0.75 : 1),
        ampY: (10 + rand() * 24) * (mobile ? 0.75 : 1),
        freqX: 0.14 + rand() * 0.22,
        freqY: 0.18 + rand() * 0.26,
        phase: rand() * Math.PI * 2,
        pulseSpeed: 1.1 + rand() * 1.7,
        sz: (5.2 + rand() * 5.6) * (mobile ? 0.88 : 1),
        sprite: ffSprites[ffi % ffSprites.length],
        pushX: 0,
        pushY: 0
      });
    }

    // Gossamer Drifting Night-Mist Wisps across upper sky & lower lunar halo
    night.mistWisps = [
      { xBase: moonX2 - W * 0.03, y: moonY2 + 18, w: mobile ? 180 : 260, h: mobile ? 54 : 74, amp: 28, speed: 0.11, alpha: 0.52, phase: 0.4 },
      { xBase: W * 0.26, y: H * 0.22, w: mobile ? 210 : 320, h: mobile ? 62 : 88, amp: 36, speed: 0.08, alpha: 0.36, phase: 2.1 },
      { xBase: W * 0.72, y: H * 0.30, w: mobile ? 190 : 290, h: mobile ? 58 : 80, amp: 32, speed: 0.09, alpha: 0.32, phase: 4.3 }
    ];

    if (callbacks.onMemoryProgressChange) {
      callbacks.onMemoryProgressChange(countDiscoveredMemories(), night.memoryFlowers.length);
    }

    // 4. Shimmering bouquet baby's-breath sparkles
    night.haloSparks = [];
    var haloCount = Math.round(44 * tierCfg.particleScale);
    for (var hs = 0; hs < haloCount; hs++) {
      var a = rand() * Math.PI * 2;
      var rad = S * (0.74 + rand() * 0.46);
      night.haloSparks.push({
        x: Math.cos(a) * rad * 1.06,
        y: -S * 0.44 + Math.sin(a) * rad * 0.76,
        sz: 4.5 + rand() * 5.0,
        phase: rand() * Math.PI * 2,
        speed: 1.1 + rand() * 1.5
      });
    }

    // 5. Live 3D Perspective-Projected Bioluminescent Dune Spores (skimming the 3D point-cloud dunes!)
    night.terrainPts = [];
    var sporeCount = Math.round((mobile ? 190 : 320) * tierCfg.particleScale);
    var sporeSprites = [glowSprites.dotCrimson, glowSprites.dotRose, glowSprites.dotIvory, glowSprites.dotEmerald];
    for (var spIdx = 0; spIdx < sporeCount; spIdx++) {
      night.terrainPts.push({
        u0: rand(),
        z: 1.18 + Math.pow(rand(), 1.2) * 5.2,
        speed: (0.008 + rand() * 0.014) * (spIdx % 2 === 0 ? 1 : -1),
        lift: rand() * 0.14,
        phase: rand() * Math.PI * 2,
        sprite: sporeSprites[spIdx % 4 === 3 ? 3 : (spIdx % 7 === 0 ? 2 : (spIdx % 2))],
        sz: (4.8 + rand() * 5.2) * (mobile ? 0.85 : 1.0)
      });
    }

    night.grassWisps = [];

    // 6. Fallen crimson, blush & crystalline-ivory petals resting around the moss mounds (192112.mp4)
    night.groundPetals = [];
    var gpCount = mobile ? 18 : 30;
    for (var gp = 0; gp < gpCount; gp++) {
      var leftSide = gp % 2 === 0;
      var gx = leftSide ? (0.05 + rand() * 0.31) * W : (0.64 + rand() * 0.31) * W;
      var gy = (0.83 + rand() * 0.13) * H;
      night.groundPetals.push({
        x: gx,
        y: gy,
        scale: 0.30 + rand() * 0.30,
        rot: (rand() - 0.5) * 0.85,
        sprite: gp % 3 === 0 ? glowSprites.petalIvory : (gp % 2 === 0 ? glowSprites.petalCrimson : glowSprites.petalBlush)
      });
    }
  }

  // =========================================================================
  // 8. SCENE 01: PARTICLE ARRIVAL ENVELOPE (ZERO LEGACY BLEED-THROUGH)
  // =========================================================================

  function buildEnvelopeParticles() {
    envState.particles = [];
    var rand = mulberry32(101143);
    var ew = clamp(width * (isMobileLayout() ? 0.78 : 0.34), 250, 470);
    var eh = ew * 0.62;
    var cx = width * 0.5;
    var cy = height * 0.44;
    envState.rect = { cx: cx, cy: cy, w: ew, h: eh };

    var glyphs = "\u00B7:*+~.'\u2665\u2726";
    var loveChars = "I\u2661LOVE\u2661YOU\u00B7Je t'aime\u00B7\u0628\u062D\u0628\u0643\u00B7\u611B\u3057\u3066\u308B\u00B7Te amo\u00B7\uC0AC\uB791\uD574\u00B7\u6211\u7231\u4F60\u00B7";

    function addEnvPoint(tx, ty, role, col, size) {
      var ang = rand() * Math.PI * 2;
      var rad = Math.max(ew, eh) * (0.65 + rand() * 0.95);
      envState.particles.push({
        sx: cx + Math.cos(ang) * rad,
        sy: cy + Math.sin(ang) * rad,
        tx: tx,
        ty: ty,
        x: cx + Math.cos(ang) * rad,
        y: cy + Math.sin(ang) * rad,
        vx: (rand() - 0.5) * 260,
        vy: -80 - rand() * 240,
        role: role,
        color: col,
        size: size,
        glyph: rand() < 0.48
          ? loveChars.charAt(Math.floor(rand() * loveChars.length))
          : glyphs.charAt(Math.floor(rand() * glyphs.length)),
        isChar: rand() < 0.52,
        delay: rand() * 0.45,
        phase: rand() * Math.PI * 2
      });
    }

    var halfW = ew * 0.5;
    var halfH = eh * 0.5;
    var left = cx - halfW;
    var right = cx + halfW;
    var top = cy - halfH;
    var bottom = cy + halfH;
    var density = getTierCfg().particleScale;

    var horizSteps = Math.round(52 * Math.max(0.65, density));
    var vertSteps = Math.round(32 * Math.max(0.65, density));
    for (var i = 0; i <= horizSteps; i++) {
      var u = i / horizSteps;
      addEnvPoint(left + u * ew, top + (rand() - 0.5) * 2.4, "border", "#FFD4E4", 1.7 + rand() * 1.2);
      addEnvPoint(left + u * ew, bottom + (rand() - 0.5) * 2.4, "border", "#F0B9C6", 1.6 + rand() * 1.1);
    }
    for (var j = 1; j < vertSteps; j++) {
      var v = j / vertSteps;
      addEnvPoint(left + (rand() - 0.5) * 2.4, top + v * eh, "border", "#F0B9C6", 1.6 + rand() * 1.1);
      addEnvPoint(right + (rand() - 0.5) * 2.4, top + v * eh, "border", "#F0B9C6", 1.6 + rand() * 1.1);
    }

    var flapSteps = Math.round(44 * Math.max(0.65, density));
    for (var k = 0; k <= flapSteps; k++) {
      var f = k / flapSteps;
      addEnvPoint(lerp(left, cx, f), lerp(top, cy + eh * 0.04, f), "flap", "#FFE2EC", 1.8 + rand() * 1.1);
      addEnvPoint(lerp(right, cx, f), lerp(top, cy + eh * 0.04, f), "flap", "#FFE2EC", 1.8 + rand() * 1.1);
    }

    var fillCount = Math.round((isMobileLayout() ? 150 : 230) * Math.max(0.6, density));
    for (var fi = 0; fi < fillCount; fi++) {
      var fx = left + (0.04 + rand() * 0.92) * ew;
      var fy = top + (0.06 + rand() * 0.88) * eh;
      if (Math.hypot(fx - cx, fy - (cy + eh * 0.03)) < ew * 0.11) continue;
      addEnvPoint(fx, fy, "fill", rand() < 0.5 ? "#DB91A5" : "#A77BAE", 1.1 + rand() * 1.0);
    }

    var sealCy = cy + eh * 0.03;
    var sealR = ew * 0.105;
    for (var sr = 0; sr < 44; sr++) {
      var sa = (sr / 44) * Math.PI * 2;
      var wobble = 1 + Math.sin(sa * 7) * 0.04;
      addEnvPoint(cx + Math.cos(sa) * sealR * wobble, sealCy + Math.sin(sa) * sealR * wobble, "seal", "#FFF0F5", 1.7 + rand() * 0.8);
    }
  }

  function updateEnvelope(dt) {
    if (currentScene !== "envelope" || envState.phase === "gone") return;
    envState.phaseTime += dt;

    if (envState.phase === "forming") {
      if (reducedMotion || (window.LOF.testmode && window.LOF.testmode.isSkipOrReduced())) {
        envState.formProgress = 1;
        envState.phase = "idle";
      } else {
        envState.formProgress = Math.min(1, envState.formProgress + dt * 0.82);
        if (envState.formProgress >= 1) {
          envState.phase = "idle";
          envState.phaseTime = 0;
        }
      }
    } else if (envState.phase === "opening") {
      envState.openProgress = Math.min(1, envState.openProgress + dt * 1.48);
      if (envState.openProgress >= 1) {
        envState.phase = "dissolving";
        envState.phaseTime = 0;
        triggerBurst(envState.rect.cx, envState.rect.cy, 38);
      }
    } else if (envState.phase === "dissolving") {
      envState.dissolveProgress = Math.min(1, envState.dissolveProgress + dt * 0.96);
      if (envState.dissolveProgress >= 1) {
        envState.phase = "gone";
      }
    }

    var pts = envState.particles;
    var isOpening = envState.phase === "opening";
    var isDissolving = envState.phase === "dissolving";
    var op = isOpening ? easeInOutSine(envState.openProgress) : 0;
    var topY = envState.rect.cy - envState.rect.h * 0.5;

    for (var i = 0; i < pts.length; i++) {
      var p = pts[i];
      if (!isOpening && !isDissolving) {
        var localT = clamp((envState.formProgress - p.delay * 0.65) / (1 - p.delay * 0.65), 0, 1);
        var e = easeOutCubic(localT);
        p.x = lerp(p.sx, p.tx, e);
        p.y = lerp(p.sy, p.ty, e) + Math.sin(elapsed * 1.4 + p.phase) * 2.6 * e;
      } else if (isOpening) {
        p.x = p.tx;
        p.y = p.role === "flap"
          ? topY - (p.ty - topY) * op * 0.92
          : p.ty + Math.sin(elapsed * 2.2 + p.phase) * 1.8;
      } else {
        p.x += p.vx * dt * 0.72;
        p.y += p.vy * dt * 0.72;
        p.vy += 45 * dt;
      }
    }
  }

  function drawArrivalSprig(x, y, lean, len, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(lean + Math.sin(elapsed * 0.9 + lean) * 0.04);
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = "#EBA5C0";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(lean * 22, -len * 0.5, lean * 36, -len);
    ctx.stroke();

    ctx.fillStyle = "#F0B9C6";
    ctx.globalAlpha = alpha * 0.52;
    for (var i = 1; i <= 4; i++) {
      var t = i / 4.5;
      var lx = lean * 36 * t * t + lean * 22 * 2 * (1 - t) * t;
      var ly = -len * t;
      var side = i % 2 === 0 ? 1 : -1;
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.quadraticCurveTo(lx + side * 14, ly - 8, lx + side * 20, ly - 18);
      ctx.quadraticCurveTo(lx + side * 8, ly - 14, lx, ly);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawEnvelopeScene() {
    if (envBgCache.canvas) {
      ctx.drawImage(envBgCache.canvas, 0, 0);
    }

    drawDriftingPetals(elapsed, getParticleMultiplier());
    drawBurstsAndSwarms();

    if (envState.phase === "gone" || envelopeVisibility <= 0.01) return;

    var r = envState.rect;
    var sealCy = r.cy + r.h * 0.03;
    var sealR = r.w * 0.105;
    var alphaBase = envelopeVisibility * (1 - envState.dissolveProgress);
    if (alphaBase <= 0.01) return;

    ctx.save();
    var floatY = Math.sin(elapsed * 1.25) * 4.5 * (1 - envState.dissolveProgress);

    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    var auraSize = r.w * 1.65;
    ctx.globalAlpha = 0.44 * alphaBase * (envState.hover ? 1.3 : 1);
    ctx.drawImage(glowSprites.aura, r.cx - auraSize * 0.5, r.cy + floatY - auraSize * 0.5, auraSize, auraSize);

    var formedAlpha = easeOutCubic(envState.formProgress) * alphaBase;
    if (formedAlpha > 0.05) {
      var bx = r.cx - r.w * 0.5;
      var by = r.cy - r.h * 0.5 + floatY;
      ctx.globalAlpha = 0.22 * formedAlpha;
      ctx.fillStyle = "#6B1E46";
      ctx.fillRect(bx, by, r.w, r.h);

      ctx.globalAlpha = 0.45 * formedAlpha;
      ctx.strokeStyle = "#FFCEE0";
      ctx.lineWidth = 1.4;
      ctx.strokeRect(bx, by, r.w, r.h);

      var flapTipY = lerp(sealCy + floatY, by - r.h * 0.44, easeInOutSine(envState.openProgress));
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(r.cx, flapTipY);
      ctx.lineTo(bx + r.w, by);
      ctx.globalAlpha = 0.58 * formedAlpha;
      ctx.stroke();
    }
    ctx.restore();

    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.font = '10px "LOF Mono", Consolas, monospace';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    var pts = envState.particles;
    for (var i = 0; i < pts.length; i++) {
      var p = pts[i];
      var twinkle = 0.58 + 0.42 * Math.sin(elapsed * 2.8 + p.phase);
      var pa = alphaBase * twinkle * (p.role === "fill" ? 0.55 : 0.92);
      if (pa <= 0.02) continue;
      ctx.globalAlpha = pa;
      ctx.fillStyle = p.color;
      if (p.isChar && p.role !== "seal") {
        ctx.fillText(p.glyph, p.x, p.y);
      } else {
        ctx.fillRect(p.x - p.size * 0.5, p.y - p.size * 0.5, p.size * 1.4, p.size * 1.4);
      }
    }
    ctx.restore();

    var sealAlpha = formedAlpha * (1 - envState.openProgress * 0.9);
    if (sealAlpha > 0.02) {
      ctx.save();
      ctx.translate(r.cx, sealCy + floatY);
      var pulse = 1 + Math.sin(elapsed * 2.4) * 0.035 + (envState.hover ? 0.08 : 0);
      ctx.scale(pulse, pulse);

      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = 0.65 * sealAlpha;
      var sgSize = sealR * 3.8;
      ctx.drawImage(glowSprites.pink, -sgSize * 0.5, -sgSize * 0.5, sgSize, sgSize);
      ctx.restore();

      ctx.globalAlpha = 0.90 * sealAlpha;
      ctx.fillStyle = "#A82A58";
      ctx.beginPath();
      ctx.arc(0, 0, sealR * 0.94, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#FFE0EC";
      ctx.globalAlpha = 0.88 * sealAlpha;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, sealR * 0.84, 0, Math.PI * 2);
      ctx.stroke();

      var ts = sealR * 0.62;
      ctx.strokeStyle = "#FFF4F8";
      ctx.globalAlpha = 0.95 * sealAlpha;
      ctx.lineWidth = 1.6;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(0, ts * 0.45);
      ctx.bezierCurveTo(-ts * 0.36, ts * 0.12, -ts * 0.32, -ts * 0.45, 0, -ts * 0.72);
      ctx.bezierCurveTo(ts * 0.32, -ts * 0.45, ts * 0.36, ts * 0.12, 0, ts * 0.45);
      ctx.moveTo(0, ts * 0.45);
      ctx.bezierCurveTo(-ts * 0.68, ts * 0.22, -ts * 0.65, -ts * 0.32, -ts * 0.38, -ts * 0.56);
      ctx.moveTo(0, ts * 0.45);
      ctx.bezierCurveTo(ts * 0.68, ts * 0.22, ts * 0.65, -ts * 0.32, ts * 0.38, -ts * 0.56);
      ctx.moveTo(0, ts * 0.45);
      ctx.lineTo(0, ts * 0.76);
      ctx.stroke();
      ctx.restore();
    }

    if (formedAlpha > 0.05) {
      drawArrivalSprig(r.cx - r.w * 0.58, r.cy + r.h * 0.68, -0.45, r.w * 0.26, formedAlpha * 0.72);
      drawArrivalSprig(r.cx + r.w * 0.58, r.cy + r.h * 0.68,  0.45, r.w * 0.26, formedAlpha * 0.72);
    }

    ctx.restore();
  }

  // =========================================================================
  // 9. POOLED PARTICLE & RIPPLE SYSTEMS (ZERO GC ALLOCATION!)
  // =========================================================================

  function countDiscoveredMemories() {
    var total = night.memoryFlowers ? night.memoryFlowers.length : 0;
    var found = 0;
    for (var i = 0; i < total; i++) {
      if (discoveredMemories[i]) found++;
    }
    return found;
  }

  function triggerBurst(x, y, count, useGold) {
    var mult = getParticleMultiplier();
    if (mult <= 0) return;
    var n = Math.max(4, Math.round((count || 18) * mult));
    var sprites = useGold
      ? [glowSprites.dotGold, glowSprites.dotIvory, glowSprites.dotGold, glowSprites.dotRose]
      : [glowSprites.dotIvory, glowSprites.dotRose, glowSprites.dotCrimson, glowSprites.dotEmerald];
    var spawned = 0;
    for (var i = 0; i < MAX_BURSTS && spawned < n; i++) {
      var bp = burstPool[i];
      if (bp.alive) continue;
      var ang = Math.random() * Math.PI * 2;
      var spd = (useGold ? 34 : 28) + Math.random() * (useGold ? 155 : 135);
      bp.alive = true;
      bp.x = x;
      bp.y = y;
      bp.vx = Math.cos(ang) * spd;
      bp.vy = Math.sin(ang) * spd - 26;
      bp.r = (useGold ? 6.4 : 5.5) + Math.random() * 6.5;
      bp.sprite = sprites[spawned % sprites.length];
      bp.life = 1.0;
      bp.maxLife = (useGold ? 0.92 : 0.72) + Math.random() * 0.78;
      spawned++;
      burstCount++;
    }
  }

  function spawnSwarm(x, y, count, useGold) {
    var mult = getParticleMultiplier();
    if (mult <= 0) return;
    var n = Math.max(4, Math.round((count || 12) * mult));
    var spawned = 0;
    for (var i = 0; i < MAX_SWARM && spawned < n; i++) {
      var sp = swarmPool[i];
      if (sp.alive) continue;
      sp.alive = true;
      sp.cx = x;
      sp.x = x;
      sp.y = y;
      sp.angle = (spawned / n) * Math.PI * 2;
      sp.rad = 6 + Math.random() * 20;
      sp.vy = -26 - Math.random() * 36;
      sp.life = 1.0;
      sp.maxLife = 1.35 + Math.random() * 0.95;
      sp.sprite = useGold
        ? (spawned % 2 === 0 ? glowSprites.dotGold : glowSprites.dotIvory)
        : (spawned % 3 === 0 ? glowSprites.dotEmerald : (spawned % 2 === 0 ? glowSprites.dotIvory : glowSprites.dotRose));
      sp.r = 7 + Math.random() * 6;
      spawned++;
      swarmCount++;
    }
  }

  function spawnShootingStar(startX, startY, isWish) {
    if (reducedMotion || getParticleMultiplier() <= 0) return false;
    for (var i = 0; i < MAX_SHOOTING_STARS; i++) {
      var st = shootingStars[i];
      if (st.alive) continue;
      var goRight = startX === undefined ? (Math.random() < 0.68) : (startX < width * 0.62);
      var sx = startX !== undefined ? startX : (goRight ? width * (0.08 + Math.random() * 0.48) : width * (0.44 + Math.random() * 0.46));
      var sy = startY !== undefined ? startY : height * (0.05 + Math.random() * 0.24);
      var speed = (isMobileLayout() ? 310 : 430) * (0.88 + Math.random() * 0.28);
      var angle = goRight ? (0.24 + Math.random() * 0.20) : (Math.PI - 0.24 - Math.random() * 0.20);
      st.alive = true;
      st.x = sx;
      st.y = sy;
      st.vx = Math.cos(angle) * speed;
      st.vy = Math.sin(angle) * speed;
      st.life = 1.0;
      st.maxLife = isWish ? 1.28 : (0.98 + Math.random() * 0.34);
      st.gold = Boolean(isWish);
      st.sparkTimer = 0;
      shootingStarCount++;
      return true;
    }
    return false;
  }

  function spawnRipple(x, y, maxR, tint, isGround) {
    for (var i = 0; i < MAX_RIPPLES; i++) {
      var rp = ripplePool[i];
      if (rp.alive) continue;
      rp.alive = true;
      rp.x = x;
      rp.y = y;
      rp.r = isGround ? 14 : 10;
      rp.maxR = maxR || 95;
      rp.life = 1.0;
      rp.tint = tint || 0;
      rp.ground = Boolean(isGround);
      rippleCount++;
      return;
    }
  }

  function releaseDancingPetals(x, y, count) {
    var released = 0;
    for (var i = 0; i < MAX_PETALS && released < count; i++) {
      var p = driftingPetals[i];
      if (p.free) continue;
      p.free = true;
      p.fx = x + (Math.random() - 0.5) * 16;
      p.fy = y + (Math.random() - 0.5) * 10;
      p.vx = (Math.random() - 0.5) * 65;
      p.vy = -34 - Math.random() * 48;
      p.rot = Math.random() * Math.PI * 2;
      released++;
    }
  }

  function updatePools(dt) {
    var i;
    if (burstCount > 0) {
      for (i = 0; i < MAX_BURSTS; i++) {
        var bp = burstPool[i];
        if (!bp.alive) continue;
        bp.x += bp.vx * dt;
        bp.y += bp.vy * dt;
        bp.vx *= 0.96;
        bp.vy = bp.vy * 0.96 + 16 * dt;
        bp.life -= dt / bp.maxLife;
        if (bp.life <= 0) {
          bp.alive = false;
          burstCount--;
        }
      }
    }

    if (swarmCount > 0) {
      for (i = 0; i < MAX_SWARM; i++) {
        var sp = swarmPool[i];
        if (!sp.alive) continue;
        sp.angle += dt * 3.2;
        sp.rad += dt * 10;
        sp.x = sp.cx + Math.cos(sp.angle) * sp.rad;
        sp.y += sp.vy * dt;
        sp.life -= dt / sp.maxLife;
        if (sp.life <= 0) {
          sp.alive = false;
          swarmCount--;
        }
      }
    }

    if (rippleCount > 0) {
      for (i = 0; i < MAX_RIPPLES; i++) {
        var rp = ripplePool[i];
        if (!rp.alive) continue;
        rp.r += (rp.maxR - rp.r) * Math.min(1, dt * 3.4);
        rp.life -= dt * 0.85;
        if (rp.life <= 0) {
          rp.alive = false;
          rippleCount--;
        }
      }
    }

    // Update any free petals released by petalDance
    for (i = 0; i < MAX_PETALS; i++) {
      var dp = driftingPetals[i];
      if (!dp.free) continue;
      dp.fx += dp.vx * dt + Math.sin(elapsed * 2.1 + dp.phase) * 18 * dt;
      dp.fy += dp.vy * dt;
      dp.vy += 42 * dt;
      dp.vx *= 0.985;
      dp.rot += dp.vrot * dt;
      if (dp.fy > height + 30 || dp.fx < -40 || dp.fx > width + 40) {
        dp.free = false;
      }
    }

    // Update curved nocturnal shooting stars & wake micro-sparks
    if (shootingStarCount > 0) {
      for (i = 0; i < MAX_SHOOTING_STARS; i++) {
        var st = shootingStars[i];
        if (!st.alive) continue;
        st.x += st.vx * dt;
        st.y += st.vy * dt;
        st.vy += 36 * dt; // subtle celestial arc
        st.life -= dt / st.maxLife;
        st.sparkTimer -= dt;
        if (st.sparkTimer <= 0 && burstCount < MAX_BURSTS - 4) {
          st.sparkTimer = 0.045;
          for (var bs = 0; bs < MAX_BURSTS; bs++) {
            var spk = burstPool[bs];
            if (spk.alive) continue;
            spk.alive = true;
            spk.x = st.x + (Math.random() - 0.5) * 4;
            spk.y = st.y + (Math.random() - 0.5) * 4;
            spk.vx = -st.vx * 0.06 + (Math.random() - 0.5) * 18;
            spk.vy = -st.vy * 0.06 + (Math.random() - 0.5) * 18;
            spk.r = st.gold ? 5.2 : 4.2;
            spk.sprite = st.gold ? glowSprites.dotGold : (bs % 2 === 0 ? glowSprites.dotIvory : glowSprites.dotRose);
            spk.life = 0.82;
            spk.maxLife = 0.45;
            burstCount++;
            break;
          }
        }
        if (st.life <= 0 || st.x < -120 || st.x > width + 120 || st.y > height * 0.62) {
          st.alive = false;
          shootingStarCount--;
        }
      }
    }
  }

  function drawDriftingPetals(t, pMult) {
    if (pMult <= 0) return;
    var limit = Math.round(MAX_PETALS * Math.min(1, pMult * 0.86));
    var petalSprites = [glowSprites.petalCrimson, glowSprites.petalBlush, glowSprites.petalIvory];
    var drawn = 0;

    ctx.save();
    for (var i = 0; i < limit; i++) {
      var dp = driftingPetals[i];
      var px, py, rot, sx, sy;
      if (dp.free) {
        px = dp.fx;
        py = dp.fy;
        rot = dp.rot;
      } else {
        py = ((dp.yFrac + t * dp.speed) % 1.08 - 0.04) * height;
        px = dp.xFrac * width + Math.sin(t * 0.75 + dp.phase) * 26;
        rot = dp.phase + t * 0.65;
      }
      if (px < -30 || px > width + 30 || py < -30 || py > height + 30) continue;
      var flutter = 0.45 + 0.55 * Math.abs(Math.cos(t * 1.35 + dp.phase));
      sx = 16 * dp.scale;
      sy = 11 * dp.scale * flutter;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(rot);
      ctx.globalAlpha = 0.72;
      ctx.drawImage(petalSprites[dp.kind], -sx * 0.5, -sy * 0.5, sx, sy);
      ctx.restore();
      drawn++;
    }
    ctx.restore();
    perf.activeParticles += drawn;
  }

  function drawBurstsAndSwarms() {
    if (burstCount === 0 && swarmCount === 0 && rippleCount === 0) return;
    var i;

    if (rippleCount > 0) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (i = 0; i < MAX_RIPPLES; i++) {
        var rp = ripplePool[i];
        if (!rp.alive) continue;
        ctx.strokeStyle = rp.tint === 3 ? "#FFE29E" : (rp.tint === 1 ? "#FFE6F2" : (rp.tint === 2 ? "#E884DF" : "#FF88B6"));
        if (rp.ground) {
          // Perspective-foreshortened horizontal water-light ground rings (matching 003211.mp4!)
          ctx.globalAlpha = rp.life * 0.42;
          ctx.lineWidth = 1.5 * rp.life + 0.4;
          ctx.beginPath();
          ctx.ellipse(rp.x, rp.y, rp.r, rp.r * 0.23, 0, 0, Math.PI * 2);
          ctx.stroke();
          if (rp.r > 24) {
            ctx.globalAlpha = rp.life * 0.22;
            ctx.lineWidth = 1.0;
            ctx.beginPath();
            ctx.ellipse(rp.x, rp.y, rp.r * 0.58, rp.r * 0.58 * 0.23, 0, 0, Math.PI * 2);
            ctx.stroke();
          }
        } else {
          ctx.globalAlpha = rp.life * 0.54;
          ctx.lineWidth = 1.5 * rp.life + 0.4;
          ctx.beginPath();
          ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    if (burstCount > 0 || swarmCount > 0) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (i = 0; i < MAX_BURSTS; i++) {
        var bp = burstPool[i];
        if (!bp.alive) continue;
        var sz = bp.r * (0.55 + bp.life * 0.65);
        ctx.globalAlpha = bp.life;
        ctx.drawImage(bp.sprite, bp.x - sz * 0.5, bp.y - sz * 0.5, sz, sz);
        perf.activeParticles++;
      }
      for (i = 0; i < MAX_SWARM; i++) {
        var sp = swarmPool[i];
        if (!sp.alive) continue;
        var ssz = sp.r * (0.6 + sp.life * 0.55);
        ctx.globalAlpha = sp.life * 0.92;
        ctx.drawImage(sp.sprite, sp.x - ssz * 0.5, sp.y - ssz * 0.5, ssz, ssz);
        perf.activeParticles++;
      }
      ctx.restore();
    }
  }

  // =========================================================================
  // 10. LIVING GARDEN & 143-LANGUAGE BOUQUET RENDERER (SCENES 02–05)
  // =========================================================================

  function updateGardenFlowerStates(dt) {
    var list = night.flowers;
    var dampHover = Math.min(1, dt * 6.8);
    var mobile = isMobileLayout();
    var breezeRadius = mobile ? 116 : 148;
    var pointerSpeed = Math.hypot(pointer.vx, pointer.vy);
    pointer.vx *= Math.pow(0.06, dt);
    pointer.vy *= Math.pow(0.06, dt);
    if (pointer.breezeSporeTimer > 0) pointer.breezeSporeTimer = Math.max(0, pointer.breezeSporeTimer - dt);
    if (constellationFinaleTimer > 0) constellationFinaleTimer = Math.max(0, constellationFinaleTimer - dt);
    if (moonPulseBoost > 0) moonPulseBoost = Math.max(0, moonPulseBoost - dt * 0.55);

    for (var i = 0; i < list.length; i++) {
      var fl = list[i];
      var targetHover = i === hoveredGardenIdx ? 1 : 0;
      fl.hoverLevel += (targetHover - fl.hoverLevel) * dampHover;

      // Cursor / finger breeze wave across nearby stems & blossoms
      var targetProx = 0;
      if (!reducedMotion && pointer.active && currentScene === "garden") {
        var dxB = fl.screenX - pointer.clientX;
        var dyB = fl.screenY - pointer.clientY;
        var distB = Math.hypot(dxB, dyB);
        if (distB < breezeRadius) {
          var prox = 1 - distB / breezeRadius;
          targetProx = prox * 0.52;
          var pushDir = Math.abs(pointer.vx) > 28
            ? clamp(pointer.vx * 0.085, -24, 24)
            : (dxB >= 0 ? 1 : -1) * 9.5;
          fl.breezeVel += pushDir * prox * dt * 11.5;

          if (pointerSpeed > 210 && prox > 0.52 && pointer.breezeSporeTimer <= 0 && getParticleMultiplier() > 0) {
            pointer.breezeSporeTimer = 0.09;
            triggerBurst(fl.screenX, fl.screenY, 2, fl.memoryDiscovered);
          }
        }
      }
      fl.proximityGlow += (targetProx - fl.proximityGlow) * Math.min(1, dt * 6.0);
      // Smooth spring return on breeze displacement
      fl.breezeVel += (-fl.breezeX * 14.0 - fl.breezeVel * 5.2) * dt;
      fl.breezeX = clamp(fl.breezeX + fl.breezeVel * dt, -26, 26);

      // Persistent bloom floor: touched flowers stay softly lit & open; discovered Date Flowers glow warm gold!
      var minGlow = fl.memoryDiscovered ? 0.54 : (fl.awakened ? 0.30 : 0);
      var minOpen = fl.memoryDiscovered ? 0.58 : (fl.awakened ? 0.48 : 0);

      if (fl.glowBoost > minGlow) fl.glowBoost = Math.max(minGlow, fl.glowBoost - dt * 0.34);
      else if (fl.glowBoost < minGlow) fl.glowBoost = minGlow;

      if (fl.openBoost > minOpen) fl.openBoost = Math.max(minOpen, fl.openBoost - dt * 0.16);
      else if (fl.openBoost < minOpen) fl.openBoost = minOpen;

      if (fl.danceTimer > 0) fl.danceTimer = Math.max(0, fl.danceTimer - dt);
    }

    // Gentle periodic ambient water-light ripples on the dark mirror-pond floor + ambient sky shooting stars (~9s)
    if (!reducedMotion && currentScene === "garden" && getParticleMultiplier() > 0) {
      night.ambientRippleTimer -= dt;
      if (night.ambientRippleTimer <= 0) {
        night.ambientRippleTimer = 2.1 + Math.random() * 1.8;
        var sidePick = Math.random() < 0.5 ? -1 : 1;
        var rxPond = width * (0.5 + sidePick * (0.12 + Math.random() * 0.24));
        var ryPond = height * (0.83 + Math.random() * 0.11);
        spawnRipple(rxPond, ryPond, (mobile ? 56 : 86) + Math.random() * 34, Math.random() < 0.45 ? 2 : 0, true);
      }

      night.ambientStarTimer -= dt;
      if (night.ambientStarTimer <= 0) {
        night.ambientStarTimer = 7.4 + Math.random() * 3.6; // ~9s balanced romantic night cadence
        spawnShootingStar(undefined, undefined, false);
      }
    }

    // Decay constellation star individual flare boosts smoothly
    for (var cs = 0; cs < night.constellationStars.length; cs++) {
      var cStar = night.constellationStars[cs];
      var floorFlare = discoveredMemories[cStar.memoryIndex] ? 0.25 : 0;
      if (cStar.flare > floorFlare) {
        cStar.flare = Math.max(floorFlare, cStar.flare - dt * 0.45);
      }
    }
  }

  function drawLivingSky(t, W, H, mx, my, moonDraw, pMult) {
    var mobile = isMobileLayout();

    // 1. Slow-Breathing & Drifting Aurora Silk Curtains above the distant mountain ridge
    if (glowSprites.auroraRuby) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";

      var drift1 = Math.sin(t * 0.19) * W * 0.035;
      var breathe1 = 0.56 + 0.28 * Math.sin(t * 0.37 + 0.4);
      ctx.globalAlpha = breathe1;
      ctx.drawImage(glowSprites.auroraRuby, -W * 0.05 + drift1, H * 0.20, W * 0.52, H * 0.41);
      ctx.drawImage(glowSprites.auroraOrchid, W * 0.53 - drift1 * 0.9, H * 0.19, W * 0.52, H * 0.42);

      var drift2 = Math.cos(t * 0.15 + 1.3) * W * 0.04;
      var breathe2 = 0.34 + 0.22 * Math.sin(t * 0.29 + 2.1);
      ctx.globalAlpha = breathe2;
      ctx.drawImage(glowSprites.auroraJade, W * 0.04 - drift2, H * 0.25, W * 0.40, H * 0.35);
      ctx.drawImage(glowSprites.auroraRuby, W * 0.58 + drift2, H * 0.24, W * 0.40, H * 0.36);
      ctx.restore();
    }

    // 2. Multi-Tier Twinkling Starfield + 4-Point Cross-Glint Hero Stars
    var stars = night.skyStars;
    if (stars.length) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      var starStep = pMult <= 0 ? 2 : 1;
      for (var si = 0; si < stars.length; si += starStep) {
        var st = stars[si];
        var tw = reducedMotion
          ? 0.78
          : (0.34 + 0.66 * Math.pow(0.5 + 0.5 * Math.sin(t * st.speed + st.phase), 1.45));
        var a = st.baseAlpha * tw;
        if (a <= 0.03) continue;
        var sx = st.x - pointer.px * st.parallax;
        var sy = st.y - pointer.py * (st.parallax * 0.45);
        var drawS = st.isCross ? st.sz * (0.82 + tw * 0.34) : st.sz;
        ctx.globalAlpha = a;
        ctx.drawImage(st.sprite, sx - drawS * 0.5, sy - drawS * 0.5, drawS, drawS);
        perf.activeParticles++;
      }
      ctx.restore();
    }

    // 3. Living Lunar Halo, Breathing Moon Disc & Drifting Gossamer Night-Mist Wisps
    var lunarPulse = reducedMotion ? 1 : (0.92 + 0.08 * Math.sin(t * 0.72));
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    var outerHaloSz = moonDraw * (1.85 + moonPulseBoost * 0.65) * lunarPulse;
    ctx.globalAlpha = 0.22 + 0.07 * Math.sin(t * 0.72) + moonPulseBoost * 0.38;
    ctx.drawImage(glowSprites.pink, mx - outerHaloSz * 0.5, my - outerHaloSz * 0.5, outerHaloSz, outerHaloSz);
    if (moonPulseBoost > 0.02) {
      var goldHaloSz = moonDraw * (1.55 + (1 - moonPulseBoost) * 0.8);
      ctx.globalAlpha = moonPulseBoost * 0.48;
      ctx.drawImage(glowSprites.gold, mx - goldHaloSz * 0.5, my - goldHaloSz * 0.5, goldHaloSz, goldHaloSz);
    }
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = clamp(0.91 * lunarPulse + moonPulseBoost * 0.08, 0, 1);
    ctx.drawImage(glowSprites.moon, mx - moonDraw * 0.5, my - moonDraw * 0.5, moonDraw, moonDraw);
    ctx.restore();

    // Gossamer night-mist clouds drifting softly across upper sky & lower lunar halo
    if (glowSprites.nightMist && night.mistWisps.length) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (var mwi = 0; mwi < night.mistWisps.length; mwi++) {
        var mw = night.mistWisps[mwi];
        var mwx = mw.xBase + (reducedMotion ? 0 : Math.sin(t * mw.speed + mw.phase) * mw.amp) - pointer.px * 5;
        var mwy = mw.y + (reducedMotion ? 0 : Math.cos(t * mw.speed * 0.8 + mw.phase) * 4);
        ctx.globalAlpha = mw.alpha * (0.82 + 0.18 * Math.sin(t * 0.35 + mw.phase));
        ctx.drawImage(glowSprites.nightMist, mwx - mw.w * 0.5, mwy - mw.h * 0.5, mw.w, mw.h);
      }
      ctx.restore();
    }

    // 4. High-Altitude Floating Starlight Dust / Sky Fireflies
    if (pMult > 0 && night.skyFireflies.length) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      var ffs = night.skyFireflies;
      var ffLim = particleLevel === "low" ? Math.ceil(ffs.length * 0.6) : ffs.length;
      for (var fi = 0; fi < ffLim; fi++) {
        var ff = ffs[fi];
        var fx = ff.xBase + (reducedMotion ? 0 : Math.sin(t * ff.freqX + ff.phase) * ff.ampX) - pointer.px * 7;
        var fy = ff.yBase + (reducedMotion ? 0 : Math.cos(t * ff.freqY + ff.phase * 1.3) * ff.ampY) - pointer.py * 3;
        if (pointer.active && currentScene === "garden") {
          var dCur = Math.hypot(fx - pointer.clientX, fy - pointer.clientY);
          if (dCur < 110 && dCur > 1) {
            var push = (1 - dCur / 110) * 18;
            fx += ((fx - pointer.clientX) / dCur) * push;
            fy += ((fy - pointer.clientY) / dCur) * push;
          }
        }
        var fTw = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t * ff.pulseSpeed + ff.phase));
        ctx.globalAlpha = fTw * 0.68;
        ctx.drawImage(ff.sprite, fx - ff.sz * 0.5, fy - ff.sz * 0.5, ff.sz, ff.sz);
        perf.activeParticles++;
      }
      ctx.restore();
    }

    // 5. Graceful Curved Shooting Stars (ambient ~9s + interactive sky-tap wishes!)
    if (shootingStarCount > 0) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.lineCap = "round";
      for (var ssi2 = 0; ssi2 < MAX_SHOOTING_STARS; ssi2++) {
        var sh = shootingStars[ssi2];
        if (!sh.alive) continue;
        var spd = Math.hypot(sh.vx, sh.vy) || 1;
        var ux = sh.vx / spd;
        var uy = sh.vy / spd;
        var tailLen = (mobile ? 74 : 108) * (0.55 + sh.life * 0.55);
        var fadeA = clamp(Math.sin(clamp(1 - sh.life, 0, 1) * Math.PI) * 1.35, 0, 1) * clamp(sh.life * 1.6, 0, 1);
        if (fadeA <= 0.02) continue;

        // 3-segment tapered luminous tail (zero per-frame createLinearGradient!)
        for (var seg = 0; seg < 3; seg++) {
          var f0 = seg / 3;
          var f1 = (seg + 1) / 3;
          ctx.globalAlpha = fadeA * (1 - f0) * 0.76;
          ctx.strokeStyle = sh.gold ? (seg === 0 ? "#FFF8DC" : "#FFD68A") : (seg === 0 ? "#FFF6FA" : "#F8A8CC");
          ctx.lineWidth = (2.2 - seg * 0.55);
          ctx.beginPath();
          ctx.moveTo(sh.x - ux * tailLen * f0, sh.y - uy * tailLen * f0);
          ctx.lineTo(sh.x - ux * tailLen * f1, sh.y - uy * tailLen * f1);
          ctx.stroke();
        }

        var headSprite = sh.gold ? glowSprites.starCrossGold : glowSprites.starCrossIvory;
        var hSz = (sh.gold ? 24 : 19) * (0.75 + fadeA * 0.35);
        ctx.globalAlpha = fadeA * 0.96;
        ctx.drawImage(headSprite, sh.x - hSz * 0.5, sh.y - hSz * 0.5, hSz, hSz);
      }
      ctx.restore();
    }

    // 6. Golden Memory Constellation Arc in the Upper Sky (tappable anytime once discovered!)
    var cStars = night.constellationStars;
    if (cStars.length > 0) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      var finaleWave = constellationFinaleTimer > 0
        ? Math.sin(clamp(constellationFinaleTimer / 3.6, 0, 1) * Math.PI)
        : 0;

      // Connect discovered constellation stars in order with delicate golden silk threads
      var prevLit = null;
      for (var ci = 0; ci < cStars.length; ci++) {
        var csItem = cStars[ci];
        var sxC = csItem.x - pointer.px * 4;
        var syC = csItem.y - pointer.py * 2;
        csItem.drawX = sxC;
        csItem.drawY = syC;
        if (!discoveredMemories[csItem.memoryIndex]) continue;

        if (prevLit) {
          var isBridgeSpan = Math.abs(sxC - prevLit.drawX) > W * 0.17;
          var midCtrlX = (prevLit.drawX + sxC) * 0.5;
          var midCtrlY = Math.min(prevLit.drawY, syC) - (isBridgeSpan ? H * 0.036 : 0);
          var lineAlpha = (isBridgeSpan ? 0.26 : 0.36) + finaleWave * 0.52 + 0.08 * Math.sin(t * 1.6 + ci);
          ctx.globalAlpha = clamp(lineAlpha, 0, 0.95);
          ctx.strokeStyle = "#FFE29E";
          ctx.lineWidth = 1.15 + finaleWave * 1.1;
          ctx.beginPath();
          ctx.moveTo(prevLit.drawX, prevLit.drawY);
          if (isBridgeSpan) {
            ctx.quadraticCurveTo(midCtrlX, midCtrlY, sxC, syC);
          } else {
            ctx.lineTo(sxC, syC);
          }
          ctx.stroke();

          // Tiny golden starlight pulse gliding along the constellation thread
          if (!reducedMotion && glowSprites.dotGold) {
            var qGlide = (t * 0.28 + ci * 0.37) % 1;
            var invG = 1 - qGlide;
            var gx = isBridgeSpan
              ? (invG * invG * prevLit.drawX + 2 * invG * qGlide * midCtrlX + qGlide * qGlide * sxC)
              : lerp(prevLit.drawX, sxC, qGlide);
            var gy = isBridgeSpan
              ? (invG * invG * prevLit.drawY + 2 * invG * qGlide * midCtrlY + qGlide * qGlide * syC)
              : lerp(prevLit.drawY, syC, qGlide);
            ctx.globalAlpha = 0.65 + finaleWave * 0.3;
            ctx.drawImage(glowSprites.dotGold, gx - 3.5, gy - 3.5, 7, 7);
          }
        }
        prevLit = csItem;
      }

      // Draw each constellation star (whisper-faint sleeping pinpoint vs radiant golden 4-point star)
      for (var cj = 0; cj < cStars.length; cj++) {
        var stC = cStars[cj];
        var isFound = Boolean(discoveredMemories[stC.memoryIndex]);
        if (!isFound) {
          ctx.globalAlpha = 0.14 + 0.05 * Math.sin(t * 1.2 + stC.phase);
          ctx.drawImage(glowSprites.dotIvory, stC.drawX - 2.2, stC.drawY - 2.2, 4.4, 4.4);
          continue;
        }
        var isHov = hoveredConstellationIdx === cj && currentScene === "garden";
        var pulseC = 0.84 + 0.16 * Math.sin(t * 2.1 + stC.phase);
        var boost = (isHov ? 0.38 : 0) + stC.flare * 0.5 + finaleWave * 0.55;
        var haloSz = (mobile ? 28 : 34) * (1 + boost * 0.65) * pulseC;
        ctx.globalAlpha = clamp(0.42 + boost * 0.45, 0, 0.96);
        ctx.drawImage(glowSprites.gold, stC.drawX - haloSz * 0.5, stC.drawY - haloSz * 0.5, haloSz, haloSz);

        var starSz = (mobile ? 22 : 27) * (1 + boost * 0.42) * pulseC;
        ctx.globalAlpha = clamp(0.92 + boost * 0.08, 0, 1);
        ctx.drawImage(glowSprites.starCrossGold, stC.drawX - starSz * 0.5, stC.drawY - starSz * 0.5, starSz, starSz);
      }
      ctx.restore();
    }
  }

  function drawExpandedGarden(T, t, W, H, pMult) {
    var list = night.flowers;
    var sprites = night.flowerSprites;
    var tierCfg = getTierCfg();
    var mobile = isMobileLayout();

    // 1. Live 3D Perspective-Projected Bioluminescent Dune Spores skimming over the 3D point-cloud dunes!
    if (pMult > 0) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      var tPts = night.terrainPts;
      var step = particleLevel === "low" ? 2 : 1;
      var horizonY = H * 0.575;
      var camH = 1.42;
      var focalX = W * (mobile ? 0.62 : 0.52);
      var focalY = H * 0.44;

      for (var ti = 0; ti < tPts.length; ti += step) {
        var pt = tPts[ti];
        var uCycle = (pt.u0 + t * pt.speed) % 1;
        if (uCycle < 0) uCycle += 1;
        var uX = uCycle * 2 - 1;
        var z = pt.z;
        var x3 = uX * (2.5 + z * 0.52);
        var y3 = Math.sin(x3 * 1.75 + z * 1.35 + t * 0.35) * 0.22
          + Math.cos(x3 * 2.90 - z * 0.92) * 0.12
          + pt.lift + Math.sin(t * 1.1 + pt.phase) * 0.04;

        var px = W * 0.5 + (x3 / z) * focalX;
        var py = horizonY + ((camH - y3) / z) * focalY;
        if (px < -10 || px > W + 10 || py < H * 0.54 || py > H + 10) continue;

        var distFade = clamp(1.16 - z / 6.6, 0.20, 1.0);
        var alpha = distFade * (0.28 + 0.44 * (0.5 + 0.5 * Math.sin(t * 1.9 + pt.phase)));
        ctx.globalAlpha = alpha;
        var dsz = pt.sz * distFade;
        ctx.drawImage(pt.sprite, px - dsz * 0.5, py - dsz * 0.5, dsz, dsz);
        perf.activeParticles++;
      }
      ctx.restore();
    }

    // 2. Fallen crimson, blush & ivory petals resting softly around the 3D moss mounds
    var gPetals = night.groundPetals;
    if (gPetals.length) {
      ctx.save();
      ctx.globalAlpha = 0.50;
      for (var gpi = 0; gpi < gPetals.length; gpi++) {
        var gp2 = gPetals[gpi];
        var pw = 28 * gp2.scale;
        var ph = 18 * gp2.scale;
        ctx.save();
        ctx.translate(gp2.x, gp2.y);
        ctx.rotate(gp2.rot);
        ctx.drawImage(gp2.sprite, -pw * 0.5, -ph * 0.5, pw, ph);
        ctx.restore();
      }
      ctx.restore();
    }

    // 3. 4-Zone Bioluminescent Point-Cloud & Filament Supporting Garden
    for (var fi = 0; fi < list.length; fi++) {
      var fl = list[fi];
      var grow = ease((T - fl.delay) / 2.0);
      if (grow <= 0.01) continue;

      var danceOsc = fl.danceTimer > 0 ? Math.sin(elapsed * 9.5 + fl.phase) * 8.5 * (fl.danceTimer / 1.4) : 0;
      var sway = (reducedMotion ? 0 : Math.sin(t * 0.80 + fl.phase) * fl.swayAmp) + danceOsc + fl.breezeX;
      var parallaxMult = fl.isPendant ? 14 : (fl.layer === 0 ? 4 : (fl.layer === 1 ? 9 : 16));
      var parallaxX = -pointer.px * parallaxMult;

      var rx = fl.rootX + (fl.isPendant ? -pointer.px * 4 : parallaxX);
      var ry = fl.rootY;
      var tipX, tipY, ctrlX, ctrlY;

      if (fl.isPendant) {
        tipX = rx + fl.lean * grow + sway;
        tipY = ry + fl.stemH * grow;
        ctrlX = rx + fl.bow * grow + sway * 0.45;
        ctrlY = ry + fl.stemH * 0.52 * grow;
      } else {
        tipX = rx + fl.lean * grow + sway;
        tipY = ry - fl.stemH * grow;
        ctrlX = rx + fl.bow * grow + sway * 0.42;
        ctrlY = ry - fl.stemH * 0.52 * grow;
      }

      if (tipX < -90 || tipX > W + 90) continue;

      fl.screenX = tipX;
      fl.screenY = tipY;

      var pop = ease((grow - 0.30) / 0.70);
      var effGlow = fl.glowBoost + fl.proximityGlow;
      var interactScale = 1 + fl.hoverLevel * 0.17 + fl.openBoost * 0.22 + effGlow * 0.10;
      var breathe = 1 + Math.sin(t * 1.15 + fl.phase) * 0.016;
      var drawSz = fl.bloomSz * Math.max(0.01, pop) * interactScale * breathe;

      // Soft bioluminescent mound aura beneath hero foreground flower pairs
      if (fl.mound) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = (0.38 + fl.hoverLevel * 0.22 + effGlow * 0.25) * grow;
        var mw = fl.bloomSz * 2.3;
        var mh = fl.bloomSz * 0.68;
        ctx.drawImage(fl.memoryDiscovered ? glowSprites.gold : glowSprites.mound, rx - mw * 0.5, ry - mh * 0.5, mw, mh);
        ctx.restore();
      }

      // Bioluminescent Filament & Intertwined Double-Helix Particle Stems + 3-Lobed Stippled Leaves!
      var stemAlpha = clamp(fl.alpha * (0.62 + fl.hoverLevel * 0.28 + effGlow * 0.28) * grow, 0, 1);
      var attachY = fl.isPendant
        ? (fl.spriteKey === "pendantBud" ? tipY - drawSz * 0.26 : tipY - drawSz * 0.10)
        : tipY + drawSz * 0.08;

      ctx.save();
      ctx.globalCompositeOperation = "lighter";

      if (fl.isPendant) {
        // Slender hanging luminous filament thread from overarching vine canopy + glowing dewdrop beads
        ctx.globalAlpha = stemAlpha * 0.68;
        ctx.strokeStyle = "#62E6A2";
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, attachY);
        ctx.stroke();

        ctx.globalAlpha = stemAlpha * 0.45;
        ctx.strokeStyle = "#F586D4";
        ctx.lineWidth = 0.85;
        ctx.stroke();

        if (pMult > 0) {
          ctx.globalAlpha = stemAlpha * 0.85;
          for (var pb = 1; pb <= 3; pb++) {
            var qp = pb / 4;
            var ip = 1 - qp;
            var bxP = ip * ip * rx + 2 * ip * qp * ctrlX + qp * qp * tipX;
            var byP = ip * ip * ry + 2 * ip * qp * ctrlY + qp * qp * attachY;
            ctx.drawImage(pb === 2 ? glowSprites.dotIvory : glowSprites.dotEmerald, bxP - 2.6, byP - 2.6, 5.2, 5.2);
          }
        }
      } else if (!fl.hasHelixStem) {
        // Distant Zone D gossamer bioluminescent stem
        ctx.globalAlpha = stemAlpha * 0.52;
        ctx.strokeStyle = "#48CA88";
        ctx.lineWidth = 0.95;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, attachY);
        ctx.stroke();
      } else {
        // Zone B & Zone C: Intertwined Double-Helix Bioluminescent Emerald + Ruby/Orchid Filament Stems (192112.mp4!)
        var helixSegs = fl.layer === 2 ? 12 : 9;
        var helixAmp = fl.layer === 2 ? 2.8 : 1.9;

        // Strand A: Bioluminescent Emerald-Jade
        ctx.globalAlpha = stemAlpha * 0.72;
        ctx.strokeStyle = "#52DF96";
        ctx.lineWidth = fl.layer === 2 ? 1.65 : 1.25;
        ctx.beginPath();
        for (var hs1 = 0; hs1 <= helixSegs; hs1++) {
          var q1 = hs1 / helixSegs;
          var i1 = 1 - q1;
          var twist1 = Math.sin(q1 * 9.5 + fl.phase) * helixAmp * Math.sin(q1 * Math.PI);
          var hx1 = i1 * i1 * rx + 2 * i1 * q1 * ctrlX + q1 * q1 * tipX + twist1;
          var hy1 = i1 * i1 * ry + 2 * i1 * q1 * ctrlY + q1 * q1 * attachY;
          if (hs1 === 0) ctx.moveTo(hx1, hy1);
          else ctx.lineTo(hx1, hy1);
        }
        ctx.stroke();

        // Strand B: Counter-twisting Bioluminescent Ruby-Orchid Filament
        ctx.globalAlpha = stemAlpha * 0.54;
        ctx.strokeStyle = fl.glowKey === "orchid" ? "#EC6CD8" : "#F8487E";
        ctx.lineWidth = fl.layer === 2 ? 1.25 : 0.95;
        ctx.beginPath();
        for (var hs2 = 0; hs2 <= helixSegs; hs2++) {
          var q2 = hs2 / helixSegs;
          var i2 = 1 - q2;
          var twist2 = -Math.sin(q2 * 9.5 + fl.phase) * helixAmp * Math.sin(q2 * Math.PI);
          var hx2 = i2 * i2 * rx + 2 * i2 * q2 * ctrlX + q2 * q2 * tipX + twist2;
          var hy2 = i2 * i2 * ry + 2 * i2 * q2 * ctrlY + q2 * q2 * attachY;
          if (hs2 === 0) ctx.moveTo(hx2, hy2);
          else ctx.lineTo(hx2, hy2);
        }
        ctx.stroke();

        // Stippled 3-lobed bioluminescent point-cloud leaves along the stem (glowSprites.pointLeaf!)
        if (glowSprites.pointLeaf && fl.leafCount > 0) {
          for (var li2 = 0; li2 < fl.leafCount; li2++) {
            var qt = li2 === 0 ? 0.36 : 0.64;
            var inv = 1 - qt;
            var lx = inv * inv * rx + 2 * inv * qt * ctrlX + qt * qt * tipX;
            var ly = inv * inv * ry + 2 * inv * qt * ctrlY + qt * qt * attachY;
            var lSide = li2 === 0 ? fl.leafSide : -fl.leafSide;
            var lSz = fl.bloomSz * (fl.layer === 2 ? 0.56 : 0.48) * grow;
            ctx.save();
            ctx.translate(lx, ly);
            ctx.rotate(lSide * (0.86 + Math.sin(t * 0.9 + fl.phase + li2) * 0.05));
            ctx.globalAlpha = stemAlpha * 0.80;
            ctx.drawImage(glowSprites.pointLeaf, -lSz * 0.5, -lSz * 0.86, lSz, lSz);
            ctx.restore();
          }
        }

        // Shimmering bioluminescent spore motes rising along intertwined stems
        if (pMult > 0) {
          var dotStep = tierCfg.particleScale < 0.6 ? 3 : 2;
          ctx.globalAlpha = stemAlpha * 0.82;
          for (var sd = 1; sd < 8; sd += dotStep) {
            var qd = ((sd / 8) + t * 0.06) % 0.95;
            var invd = 1 - qd;
            var sx = invd * invd * rx + 2 * invd * qd * ctrlX + qd * qd * tipX + Math.sin(qd * 9.5 + fl.phase) * helixAmp;
            var sy = invd * invd * ry + 2 * invd * qd * ctrlY + qd * qd * attachY;
            var dSp = fl.memoryDiscovered
              ? glowSprites.dotGold
              : (sd % 3 === 0 ? glowSprites.dotCrimson : (sd % 2 === 0 ? glowSprites.dotEmerald : glowSprites.dotIvory));
            ctx.drawImage(dSp, sx - 2.8, sy - 2.8, 5.6, 5.6);
          }
        }
      }
      ctx.restore();

      // 4. Bioluminescent 3D Point-Cloud & Filament Flower Blossom!
      if (pop <= 0.02) continue;
      fl.hitR = Math.max(20, drawSz * 0.58);

      // Soft pre-baked bioluminescent halo behind blossom (golden once a Date Flower is discovered!)
      var glowAmt = (fl.layer === 0 ? 0.16 : 0.30) + fl.hoverLevel * 0.44 + effGlow * 0.56 + finalRadiance * 0.22;
      if (glowAmt > 0.12) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = clamp(glowAmt * pop, 0, 0.96);
        var gs = drawSz * (1.50 + fl.hoverLevel * 0.35 + effGlow * 0.45);
        var haloSprite = fl.memoryDiscovered ? glowSprites.gold : (glowSprites[fl.glowKey] || glowSprites.crimson);
        ctx.drawImage(haloSprite, tipX - gs * 0.5, tipY - gs * 0.5, gs, gs);
        ctx.restore();
      }

      // Smooth bloom-opening transition when a hanging pendant bud unfurls into a 10-petal star passionflower!
      var spriteKeyNow = fl.spriteKey;
      var isNowAdditive = fl.isAdditive;
      if (spriteKeyNow === "pendantBud" && (fl.openBoost > 0.38 || fl.hoverLevel > 0.68)) {
        spriteKeyNow = "orchidStar";
        isNowAdditive = true;
      }
      var spriteImg = sprites[spriteKeyNow];
      if (!spriteImg) continue;

      var headRot = fl.tiltRot + sway * (fl.isPendant ? -0.014 : 0.014);
      var widen = 1 + fl.openBoost * 0.12 + fl.hoverLevel * 0.06;
      var baseAlpha = clamp(fl.alpha + fl.hoverLevel * 0.22 + fl.glowBoost * 0.22 + finalRadiance * 0.14, 0, 1);

      ctx.save();
      ctx.translate(tipX, tipY);
      ctx.rotate(headRot);

      if (isNowAdditive) {
        // Filament star-blossoms & point-cloud goblets: velvet grounding pass + additive bioluminescent pass!
        ctx.globalAlpha = baseAlpha * 0.82;
        ctx.drawImage(spriteImg, -drawSz * 0.5 * widen, -drawSz * 0.5, drawSz * widen, drawSz);
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = clamp(baseAlpha * 0.52 + fl.hoverLevel * 0.38 + fl.glowBoost * 0.45, 0, 1);
        ctx.drawImage(spriteImg, -drawSz * 0.5 * widen, -drawSz * 0.5, drawSz * widen, drawSz);
      } else {
        // 3D point-cloud crimson & crystalline-ivory roses: rich velvet petal depth + hover bioluminescent rim flare!
        ctx.globalAlpha = baseAlpha;
        ctx.drawImage(spriteImg, -drawSz * 0.5 * widen, -drawSz * 0.5, drawSz * widen, drawSz);
        var rimFlare = fl.hoverLevel * 0.38 + fl.glowBoost * 0.46 + finalRadiance * 0.16;
        if (rimFlare > 0.03) {
          ctx.globalCompositeOperation = "lighter";
          ctx.globalAlpha = clamp(rimFlare, 0, 0.85);
          ctx.drawImage(spriteImg, -drawSz * 0.5 * widen, -drawSz * 0.5, drawSz * widen, drawSz);
        }
      }

      // Discovered Date Flowers carry a permanent warm golden starlight heart inside their petals!
      if (fl.memoryDiscovered && glowSprites.starCrossGold) {
        ctx.globalCompositeOperation = "lighter";
        var gPulse = 0.82 + 0.18 * Math.sin(t * 2.3 + fl.phase);
        var heartSz = drawSz * (0.58 + fl.hoverLevel * 0.14) * gPulse;
        ctx.globalAlpha = clamp(0.76 + fl.hoverLevel * 0.2, 0, 1);
        ctx.drawImage(glowSprites.starCrossGold, -heartSz * 0.5, -heartSz * 0.5, heartSz, heartSz);
      }
      ctx.restore();
    }
  }

  function syncDomTargets(mx, my, W, H, tagX, tagY, tagAlpha, tagActive) {
    // Only write DOM .style when coordinates change > 0.6px (zero per-frame layout reflow!)
    var hit = document.getElementById("moonHit");
    if (hit) {
      var ml = Math.round(cachedRect.left + (mx * cachedRect.width) / W - 41);
      var mt = Math.max(4, Math.round(cachedRect.top + (my * cachedRect.height) / H - 41));
      if (Math.abs(ml - domCache.moonLeft) > 1 || Math.abs(mt - domCache.moonTop) > 1) {
        domCache.moonLeft = ml;
        domCache.moonTop = mt;
        hit.style.left = ml + "px";
        hit.style.top = mt + "px";
      }
    }

    var tag = document.getElementById("tag");
    if (tag) {
      var tl = Math.round(tagX);
      var tt = Math.round(tagY);
      var op = Math.round(tagAlpha * 100) / 100;
      var pe = tagActive ? "auto" : "none";
      if (Math.abs(tl - domCache.tagLeft) > 1 || Math.abs(tt - domCache.tagTop) > 1) {
        domCache.tagLeft = tl;
        domCache.tagTop = tt;
        tag.style.left = tl + "px";
        tag.style.top = tt + "px";
      }
      if (Math.abs(op - domCache.tagOpacity) >= 0.02) {
        domCache.tagOpacity = op;
        tag.style.opacity = String(op);
      }
      if (pe !== domCache.tagPointer) {
        domCache.tagPointer = pe;
        tag.style.pointerEvents = pe;
      }
    }
  }

  function drawNight(dt) {
    var W = width;
    var H = height;
    var mobile = isMobileLayout();
    var S = computeNightScale(W, H, mobile);

    if (Math.abs(night.S - S) > 0.5 || night.W !== W || night.H !== H || night.tier !== qualityIdx) {
      buildNight(S, W, H);
    }
    if (sinceT === null) sinceT = elapsed;

    var t = reducedMotion ? 0 : elapsed;
    var T = reducedMotion || currentScene !== "garden" ? 60 : (elapsed - sinceT);
    var pMult = getParticleMultiplier();

    updateGardenFlowerStates(dt);

    // 1. Cached static velvety ruby-plum night sky + 3D point-cloud dunes & vine canopy (1 drawImage!)
    if (nightBgCache.canvas) {
      ctx.drawImage(nightBgCache.canvas, 0, 0);
    }

    // 2. Living Sky Behind the Garden: breathing aurora silk, multi-tier twinkling stars,
    //    living moon halo + drifting night-mist wisps, sky fireflies, shooting stars & memory constellation!
    var mx = mobile ? W * 0.79 : W * 0.86;
    var my = mobile ? Math.max(92, H * 0.115) : Math.max(88, H * 0.145);
    var moonDraw = mobile ? 106 : 132;
    drawLivingSky(t, W, H, mx, my, moonDraw, pMult);

    // 3. Expanded 3-Layer Supporting Garden + Undulating Silk-Light Meadow
    drawExpandedGarden(T, t, W, H, pMult);

    // 4. Prominent 7-Rose Sculpted 3D Bouquet Holding All 143 Native-Script Languages
    var finalLift = finalRadiance * (mobile ? H * 0.112 : H * 0.108);
    var finalScale = 1 - finalRadiance * (mobile ? 0.22 : 0.22);
    var focusShiftX = (focusedPhraseId && !mobile && currentScene === "garden") ? -W * 0.08 : 0;
    var cx = W * 0.5 + focusShiftX - pointer.px * 10;
    var cy = H * (mobile ? 0.455 : 0.485) - finalLift - pointer.py * 5;

    var pull = ease((T - 2.0) / 2.3);
    var zoom = (2.02 - 1.02 * pull) * finalScale;
    var mainRose = night.roses[night.roses.length - 1]; // Hero rose (highest z)
    var sway = reducedMotion ? 0 : Math.sin(t * 0.55);

    ctx.save();
    ctx.translate(cx, cy + mainRose.y * (1 - pull) * finalScale);
    ctx.scale(zoom, zoom);
    ctx.translate(0, -mainRose.y * (1 - pull));
    ctx.rotate(sway * 0.012);

    // Soft rose-ruby sanctuary aura behind bouquet
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = 0.24 + 0.07 * Math.sin(t * 1.3) + finalRadiance * 0.14;
    ctx.drawImage(glowSprites.pink, -S * 1.75, -S * 1.95, S * 3.5, S * 3.0);
    ctx.restore();

    // Fluted translucent wrap, emerald foliage collar & sheer satin bow
    ctx.globalAlpha = pull;
    ctx.drawImage(night.base, -S * 1.4, -S * 1.45, S * 2.8, S * 3.15);

    // Animated baby's-breath sparkles orbiting bouquet perimeter
    if (pMult > 0 && pull > 0.1) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      var hSparks = night.haloSparks;
      for (var hsi = 0; hsi < hSparks.length; hsi++) {
        var sp = hSparks[hsi];
        var twk = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t * sp.speed + sp.phase));
        ctx.globalAlpha = pull * twk * 0.72;
        ctx.drawImage(glowSprites.dotIvory, sp.x - sp.sz * 0.5, sp.y + Math.sin(t * 0.9 + sp.phase) * 2 - sp.sz * 0.5, sp.sz, sp.sz);
        perf.activeParticles++;
      }
      ctx.restore();
    }

    // 6 nestled companion rosebuds on bouquet crown
    ctx.globalAlpha = 1;
    var buds = night.buds;
    for (var bi2 = 0; bi2 < buds.length; bi2++) {
      var bd = buds[bi2];
      var budBorn = ease((T - 4.8 - bi2 * 0.34) / 1.0);
      if (budBorn <= 0.01) continue;
      var bw = bd.r * 2.90 * budBorn;
      var bh = bd.r * 2.64 * budBorn;
      ctx.drawImage(bd.img, bd.x - bw * 0.5, bd.y - bh * 0.5, bw, bh);
    }

    // 7 sculpted 3D roses (pre-sorted back-to-front!) + active petal spotlight & brightened characters!
    var activeEntry = focusedPhraseId
      ? night.langToEntry[focusedPhraseId]
      : (hoveredPhraseEntry ? night.langToEntry[hoveredPhraseEntry.lang.id] : null);
    var activeRoseIdx = (activeEntry && currentScene === "garden") ? activeEntry.roseIdx : -1;

    var roses = night.roses;
    for (var ri = 0; ri < roses.length; ri++) {
      var r = roses[ri];
      var born = r.idx === 0
        ? ease(T / 1.9) * 0.62 + 0.38
        : ease((T - 3.4 - r.idx * 0.45) / 1.0);
      if (born <= 0.01) {
        night.bouquetHitAreas[ri].r = 0;
        continue;
      }
      var breathe = 1 + Math.sin(t * 1.1 + r.idx * 0.8) * 0.011;
      var isLit = r.idx === activeRoseIdx;
      var scaleM = born * breathe * (isLit ? 1.035 : 1);
      var rw = r.r * 2.90 * scaleM;
      var rh = r.r * 2.64 * scaleM;
      var rx = r.x + sway * (r.z - 0.6) * S * 0.038;

      if (isLit) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = 0.42;
        var rg = r.r * 2.7;
        ctx.drawImage(glowSprites.pink, rx - rg * 0.5, r.y - rg * 0.5, rg, rg);
        ctx.restore();
      }

      ctx.drawImage(r.img, rx - rw * 0.5, r.y - rh * 0.5, rw, rh);

      // Subtle warm golden-rose heartbeat shimmer on the Egyptian Arabic "بحبك" petal!
      var egEntry = night.langToEntry["egyptian-arabic"];
      if (
        egEntry &&
        r.idx === egEntry.roseIdx &&
        currentScene === "garden" &&
        pull > 0.35 &&
        (!activeEntry || activeEntry.lang.id !== "egyptian-arabic")
      ) {
        var hb = reducedMotion ? 0.65 : (0.5 + 0.5 * Math.sin(t * 1.95));
        var hbPulse = 0.26 + 0.54 * Math.pow(hb, 2.1);
        var epx = rx + egEntry.lx * scaleM;
        var epy = r.y + egEntry.ly * scaleM;
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = 0.36 * hbPulse * pull;
        var epg = r.r * (0.76 + hbPulse * 0.22);
        ctx.drawImage(glowSprites.gold, epx - epg * 0.5, epy - epg * 0.5, epg, epg);

        var egAng = egEntry.ang;
        if (egAng > Math.PI * 0.5) egAng -= Math.PI;
        else if (egAng < -Math.PI * 0.5) egAng += Math.PI;
        ctx.translate(epx, epy);
        ctx.rotate(egAng);
        try { ctx.direction = "rtl"; } catch (e) {}
        ctx.font = "600 " + clamp(r.r * 0.145, 8.5, 13.5).toFixed(1) + "px " + MULTILINGUAL_FONT;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.globalAlpha = clamp((0.32 + 0.56 * hbPulse) * pull, 0, 0.92);
        ctx.fillStyle = "#FFF2CE";
        ctx.fillText(egEntry.lang.native || "\u0628\u062D\u0628\u0643", 0, 0, r.r * 1.05);
        ctx.restore();
      }

      // In-flower petal illumination & brightened surrounding native characters!
      if (isLit && activeEntry) {
        var px = rx + activeEntry.lx * scaleM;
        var py = r.y + activeEntry.ly * scaleM;
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = 0.78;
        var pg = r.r * 1.15;
        ctx.drawImage(glowSprites.gold, px - pg * 0.5, py - pg * 0.5, pg, pg);

        // Brightened luminous calligraphy echo right on the selected petal!
        var natTxt = (activeEntry.lang.native && activeEntry.lang.native.trim())
          ? activeEntry.lang.native.trim()
          : activeEntry.lang.phrase;
        var pAng = activeEntry.ang;
        if (pAng > Math.PI * 0.5) pAng -= Math.PI;
        else if (pAng < -Math.PI * 0.5) pAng += Math.PI;
        ctx.translate(px, py);
        ctx.rotate(pAng);
        try { ctx.direction = activeEntry.lang.rtl ? "rtl" : "ltr"; } catch (e) {}
        ctx.font = "600 " + clamp(r.r * 0.16, 9, 15).toFixed(1) + "px " + MULTILINGUAL_FONT;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.globalAlpha = 0.98;
        ctx.fillStyle = "#FFF8FB";
        ctx.fillText(natTxt, 0, 0, r.r * 1.15);
        ctx.restore();
      }

      // Update pre-allocated hit-area slot (zero object alloc!)
      var ha = night.bouquetHitAreas[ri];
      ha.roseIdx = r.idx;
      ha.x = cx + rx * zoom;
      ha.y = cy + mainRose.y * (1 - pull) * finalScale + (r.y - mainRose.y * (1 - pull)) * zoom;
      ha.r = r.r * 1.02 * zoom * born;
      ha.scale = zoom * scaleM;
      ha.anchors = r.anchors;
    }

    // Subtle bloom completion flare
    var flare = clamp(1 - Math.abs(T - 8.4) / 1.6, 0, 1);
    if (flare > 0.02 || finalRadiance > 0.02) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = 0.07 + flare * 0.34 + finalRadiance * 0.14;
      ctx.drawImage(glowSprites.pink, -S * 1.25, -S * 1.48, S * 2.5, S * 1.9);
      ctx.restore();
    }

    // Delicate silver cord connecting ribbon knot to hanging "for Basbossty" gift tag
    var tagLocalX = mobile ? S * 0.225 : S * 0.27;
    var tagLocalY = S * 0.73;
    if (currentScene === "garden" && pull > 0.15) {
      ctx.save();
      ctx.strokeStyle = "rgba(248, 224, 234, " + (0.68 * pull).toFixed(2) + ")";
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.moveTo(S * 0.03, S * 0.48);
      ctx.quadraticCurveTo(S * 0.14, S * 0.62, tagLocalX + 4, tagLocalY + 12);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();

    // Update #moonHit and #tag DOM positions with zero-thrash caching
    syncDomTargets(
      mx,
      my,
      W,
      H,
      cx + tagLocalX * zoom,
      cy + tagLocalY * zoom - 6,
      currentScene === "garden" ? pull : 0,
      currentScene === "garden" && pull > 0.5
    );

    // 5. Drifting sculpted petals & pooled interactive bursts/swarms/ripples
    drawDriftingPetals(t, pMult);
    drawBurstsAndSwarms();

    // 6. Soft dimming veil during candlelit personal letter
    if (letterCalm > 0.02) {
      ctx.fillStyle = "rgba(8, 2, 7, " + (0.48 * letterCalm).toFixed(3) + ")";
      ctx.fillRect(0, 0, W, H);
    }
  }

  // =========================================================================
  // 11. ADAPTIVE QUALITY MONITOR & MAIN WORLD FRAME TICK
  // =========================================================================

  function updateAdaptiveQuality(rawDt, renderMs) {
    perf.lastRenderMs = renderMs;
    perf.avgRenderMs = lerp(perf.avgRenderMs, renderMs, 0.08);
    if (rawDt > 0 && rawDt < 250) {
      perf.avgFrameMs = lerp(perf.avgFrameMs, rawDt, 0.08);
    }
    if (perf.cooldownFrames > 0) {
      perf.cooldownFrames--;
      return;
    }

    var mobile = isMobileLayout();
    var slowFrameLimit = mobile ? 29.0 : 22.0;
    var slowRenderLimit = mobile ? 12.0 : 9.5;

    if (perf.avgFrameMs > slowFrameLimit || perf.avgRenderMs > slowRenderLimit) {
      perf.slowStreak++;
      perf.fastStreak = 0;
      if (perf.slowStreak >= 50 && qualityIdx < 2) {
        qualityIdx++;
        perf.slowStreak = 0;
        perf.cooldownFrames = 180;
        applyCanvasResolution();
        night.tier = -1; // triggers clean rebuild at lighter tier
      }
    } else if (perf.avgFrameMs < 13.5 && perf.avgRenderMs < 3.5) {
      perf.fastStreak++;
      perf.slowStreak = 0;
      if (perf.fastStreak >= 240 && qualityIdx > 0 && !mobile) {
        qualityIdx--;
        perf.fastStreak = 0;
        perf.cooldownFrames = 240;
        applyCanvasResolution();
        night.tier = -1;
      }
    } else {
      perf.slowStreak = Math.max(0, perf.slowStreak - 1);
    }
  }

  function stepWorld(ts, dt, rawDt) {
    var t0 = performance.now();
    elapsed += dt;
    perf.activeParticles = 0;

    var targetPx = (pointer.x - 0.5) * 2;
    var targetPy = (pointer.y - 0.5) * 2;
    pointer.px = lerp(pointer.px, reducedMotion ? 0 : targetPx, clamp(dt * 2.8, 0.03, 0.15));
    pointer.py = lerp(pointer.py, reducedMotion ? 0 : targetPy, clamp(dt * 2.8, 0.03, 0.15));

    finalRadiance = lerp(finalRadiance, currentScene === "final" ? 1 : 0, clamp(dt * 1.6, 0.02, 0.14));
    letterCalm = lerp(letterCalm, currentScene === "letter" ? 1 : 0, clamp(dt * 2.4, 0.03, 0.16));
    envelopeVisibility = lerp(envelopeVisibility, currentScene === "envelope" ? 1 : 0, clamp(dt * 3.2, 0.04, 0.22));

    updatePools(dt);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (currentScene === "envelope") {
      sinceT = null;
      updateEnvelope(dt);
      drawEnvelopeScene();
    } else {
      drawNight(dt);
    }

    updateAdaptiveQuality(rawDt, performance.now() - t0);
  }

  // =========================================================================
  // 12. ALIGNED POINTER & TOUCH HIT-TESTING (MAIN 143-LANG FLOWER + GARDEN)
  // =========================================================================

  function hitTestEnvelope(sx, sy) {
    if (currentScene !== "envelope" || envState.phase === "dissolving" || envState.phase === "gone") return false;
    var r = envState.rect;
    return (
      sx >= r.cx - r.w * 0.56 &&
      sx <= r.cx + r.w * 0.56 &&
      sy >= r.cy - r.h * 0.56 &&
      sy <= r.cy + r.h * 0.56
    );
  }

  function hitTestBouquetLanguage(sx, sy) {
    if (currentScene !== "garden" || !night.bouquetHitAreas.length) return null;
    for (var i = night.bouquetHitAreas.length - 1; i >= 0; i--) {
      var a = night.bouquetHitAreas[i];
      if (a.r <= 1) continue;
      var dx = sx - a.x;
      var dy = sy - a.y;
      if (dx * dx + dy * dy <= a.r * a.r && a.anchors && a.anchors.length) {
        // Find exact nearest inscribed petal anchor on this rose!
        var best = a.anchors[0];
        var bestD2 = Infinity;
        for (var j = 0; j < a.anchors.length; j++) {
          var an = a.anchors[j];
          var px = a.x + an.lx * a.scale;
          var py = a.y + an.ly * a.scale;
          var d2 = (sx - px) * (sx - px) + (sy - py) * (sy - py);
          if (d2 < bestD2) {
            bestD2 = d2;
            best = an;
          }
        }
        return {
          lang: best.lang,
          langIndex: best.langIndex,
          roseIdx: a.roseIdx,
          px: a.x + best.lx * a.scale,
          py: a.y + best.ly * a.scale
        };
      }
    }
    return null;
  }

  function hitTestConstellationStar(sx, sy) {
    if (currentScene !== "garden" || !night.constellationStars.length) return -1;
    var bestIdx = -1;
    var bestD = Infinity;
    var hitR = isMobileLayout() ? 26 : 24;
    for (var i = 0; i < night.constellationStars.length; i++) {
      var cs = night.constellationStars[i];
      if (!discoveredMemories[cs.memoryIndex]) continue;
      var cx = cs.drawX !== undefined ? cs.drawX : cs.x;
      var cy = cs.drawY !== undefined ? cs.drawY : cs.y;
      var d = Math.hypot(sx - cx, sy - cy);
      if (d <= hitR && d < bestD) {
        bestD = d;
        bestIdx = i;
      }
    }
    return bestIdx;
  }

  function hitTestGardenFlower(sx, sy) {
    if (currentScene !== "garden" || !night.flowers.length) return -1;
    var bestIdx = -1;
    var bestScore = Infinity;
    for (var i = night.flowers.length - 1; i >= 0; i--) {
      var fl = night.flowers[i];
      if (!fl.interactive) continue;
      var dist = Math.hypot(sx - fl.screenX, sy - fl.screenY);
      if (dist <= fl.hitR) {
        // Favor closer foreground layers and prevent companion stems from swallowing an overlapping hidden Date Flower tap
        var layerBias = (3 - fl.layer) * 4.5;
        var memBias = (fl.memoryIndex >= 0 && !fl.memoryDiscovered) ? -9.0 : 0;
        var score = dist + layerBias + memBias;
        if (score < bestScore) {
          bestScore = score;
          bestIdx = i;
        }
      }
    }
    return bestIdx;
  }

  function triggerConstellationCelebration() {
    constellationFinaleTimer = 3.8;
    for (var i = 0; i < night.constellationStars.length; i++) {
      var cs = night.constellationStars[i];
      cs.flare = 1.25;
      var cx = cs.drawX !== undefined ? cs.drawX : cs.x;
      var cy = cs.drawY !== undefined ? cs.drawY : cs.y;
      triggerBurst(cx, cy, 18, true);
      spawnRipple(cx, cy, 78, 3, false);
    }
    spawnShootingStar(width * 0.18, height * 0.11, true);
    releaseDancingPetals(width * 0.32, height * 0.20, 7);
    releaseDancingPetals(width * 0.68, height * 0.20, 7);
    if (window.LOF.audio && window.LOF.audio.playChime) {
      window.LOF.audio.playChime("constellation", 0);
    }
  }

  function activateMemoryReveal(memoryIndex, anchorX, anchorY, fromConstellation) {
    var total = night.memoryFlowers.length;
    if (memoryIndex < 0 || memoryIndex >= total) return;
    var hostFl = night.memoryFlowers[memoryIndex];
    var mem = hostFl.memory;
    var wasNew = !discoveredMemories[memoryIndex];
    discoveredMemories[memoryIndex] = true;
    if (mem && mem.date) {
      persistedDates[mem.date] = true;
      if (wasNew) savePersistedMemories();
    }
    hostFl.memoryDiscovered = true;
    hostFl.awakened = true;
    hostFl.glowBoost = 1.15;
    hostFl.openBoost = 1.0;
    hostFl.danceTimer = 1.2;

    var cStar = night.constellationStars[memoryIndex];
    if (cStar) {
      cStar.flare = 1.2;
      var sxC = cStar.drawX !== undefined ? cStar.drawX : cStar.x;
      var syC = cStar.drawY !== undefined ? cStar.drawY : cStar.y;
      triggerBurst(sxC, syC, 16, true);
      spawnRipple(sxC, syC, 64, 3, false);
    }

    triggerBurst(anchorX, anchorY, 22, true);
    spawnSwarm(anchorX, anchorY, 12, true);
    spawnRipple(anchorX, anchorY, 76, 3, false);
    if (!fromConstellation) {
      spawnRipple(hostFl.screenX, hostFl.isPendant ? height * 0.88 : hostFl.rootY, hostFl.bloomSz * 3.0, 3, true);
    }

    var foundCount = countDiscoveredMemories();
    var justCompletedAll = Boolean(wasNew && total > 0 && foundCount >= total && !allMemoriesCelebrated);
    if (wasNew) {
      pulseHaptic(justCompletedAll ? [16, 40, 22] : 12);
    }
    if (justCompletedAll) {
      allMemoriesCelebrated = true;
      triggerConstellationCelebration();
    } else if (window.LOF.audio && window.LOF.audio.playChime) {
      window.LOF.audio.playChime("memory", memoryIndex);
    }

    if (callbacks.onMemoryProgressChange) {
      callbacks.onMemoryProgressChange(foundCount, total);
    }
    if (callbacks.onSelectMemoryFlower) {
      callbacks.onSelectMemoryFlower(mem, anchorX, anchorY, foundCount, total, justCompletedAll, fromConstellation);
    }
  }

  function activateGardenFlower(fl, sx, sy) {
    // Hidden Date Flower treasure-hunt discovery & replay!
    if (fl.memoryIndex >= 0 && fl.memory) {
      activateMemoryReveal(fl.memoryIndex, fl.screenX, fl.screenY, false);
      return;
    }

    awakenedFlowers[fl.id] = true;
    fl.awakened = true;
    fl.glowBoost = 1.0;
    fl.openBoost = 1.0;

    switch (fl.behavior) {
      case "bloomOpen":
        triggerBurst(fl.screenX, fl.screenY, 14, false);
        spawnRipple(fl.screenX, fl.screenY, fl.bloomSz * 1.35, 1, false);
        break;
      case "fireflySwarm":
        spawnSwarm(fl.screenX, fl.screenY, 15, false);
        break;
      case "petalDance":
        fl.danceTimer = 1.45;
        releaseDancingPetals(fl.screenX, fl.screenY, 6);
        triggerBurst(fl.screenX, fl.screenY, 11, false);
        break;
      case "starlightRipple":
        spawnRipple(fl.screenX, fl.screenY, fl.bloomSz * 1.65, fl.glowKey === "ivory" ? 1 : (fl.glowKey === "orchid" ? 2 : 0), false);
        spawnRipple(fl.screenX, fl.isPendant ? height * 0.88 : fl.rootY, fl.bloomSz * 3.1, fl.glowKey === "orchid" ? 2 : 0, true);
        triggerBurst(fl.screenX, fl.screenY, 12, false);
        break;
      case "twinResonance":
      default:
        spawnRipple(fl.screenX, fl.isPendant ? height * 0.88 : fl.rootY, fl.bloomSz * 2.7, 2, true);
        triggerBurst(fl.screenX, fl.screenY, 11, false);
        for (var n = 0; n < fl.neighbors.length; n++) {
          var nb = fl.neighbors[n];
          awakenedFlowers[nb.id] = true;
          nb.awakened = true;
          nb.glowBoost = Math.max(nb.glowBoost, 0.92);
          nb.openBoost = Math.max(nb.openBoost, 0.86);
          nb.danceTimer = 1.0;
          spawnSwarm(nb.screenX, nb.screenY, 5, nb.memoryDiscovered);
        }
        break;
    }

    if (window.LOF.audio && window.LOF.audio.playChime) {
      window.LOF.audio.playChime("flower", fl.noteIdx);
    }
    if (callbacks.onSelectGardenFlower) {
      callbacks.onSelectGardenFlower(fl.noteIdx, fl.screenX, fl.screenY);
    }
  }

  function focusPhrase(phraseId) {
    var entry = night.langToEntry[phraseId];
    if (!entry) return null;
    focusedPhraseId = phraseId;
    hoveredPhraseEntry = entry;

    for (var i = 0; i < night.bouquetHitAreas.length; i++) {
      var ha = night.bouquetHitAreas[i];
      if (ha.roseIdx === entry.roseIdx && ha.r > 0) {
        var px = ha.x + entry.lx * ha.scale;
        var py = ha.y + entry.ly * ha.scale;
        triggerBurst(px, py, 16);
        spawnRipple(px, py, 56, 1);
        break;
      }
    }
    return entry;
  }

  function clearFocus() {
    focusedPhraseId = null;
    hoveredPhraseEntry = null;
  }

  function bindEvents() {
    var lastHoverLangId = null;

    canvas.addEventListener("pointermove", function (e) {
      if (pointer.prevClientX > -9000) {
        pointer.vx = lerp(pointer.vx, (e.clientX - pointer.prevClientX) * 42, 0.38);
        pointer.vy = lerp(pointer.vy, (e.clientY - pointer.prevClientY) * 42, 0.38);
      }
      pointer.prevClientX = e.clientX;
      pointer.prevClientY = e.clientY;
      pointer.x = clamp(e.clientX / Math.max(1, width), 0, 1);
      pointer.y = clamp(e.clientY / Math.max(1, height), 0, 1);
      pointer.clientX = e.clientX;
      pointer.clientY = e.clientY;
      pointer.active = true;

      if (currentScene === "envelope") {
        envState.hover = hitTestEnvelope(e.clientX, e.clientY);
        canvas.style.cursor = envState.hover ? "pointer" : "default";
        return;
      }

      if (currentScene !== "garden") {
        canvas.style.cursor = "default";
        return;
      }

      var bHit = hitTestBouquetLanguage(e.clientX, e.clientY);
      if (bHit) {
        hoveredPhraseEntry = bHit;
        hoveredGardenIdx = -1;
        hoveredConstellationIdx = -1;
        canvas.style.cursor = "pointer";
        if (bHit.lang.id !== lastHoverLangId) {
          lastHoverLangId = bHit.lang.id;
          triggerBurst(bHit.px, bHit.py, 5, false);
        }
        if (callbacks.onHoverConstellation) callbacks.onHoverConstellation(null, 0, 0);
        if (callbacks.onHoverPhrase) callbacks.onHoverPhrase(bHit.lang, e.clientX, e.clientY, bHit.langIndex);
        return;
      }

      lastHoverLangId = null;
      hoveredPhraseEntry = null;
      if (callbacks.onHoverPhrase) callbacks.onHoverPhrase(null, 0, 0);

      var cIdx = hitTestConstellationStar(e.clientX, e.clientY);
      hoveredConstellationIdx = cIdx;
      if (cIdx >= 0) {
        hoveredGardenIdx = -1;
        canvas.style.cursor = "pointer";
        var csH = night.constellationStars[cIdx];
        if (callbacks.onHoverConstellation) {
          callbacks.onHoverConstellation(csH.memory, e.clientX, e.clientY, csH.memoryIndex, night.memoryFlowers.length);
        }
        return;
      }
      if (callbacks.onHoverConstellation) callbacks.onHoverConstellation(null, 0, 0);

      var fIdx = hitTestGardenFlower(e.clientX, e.clientY);
      hoveredGardenIdx = fIdx;
      canvas.style.cursor = fIdx >= 0 ? "pointer" : (focusedPhraseId ? "zoom-out" : "default");
    }, { passive: true });

    canvas.addEventListener("pointerdown", function (e) {
      pointer.prevClientX = e.clientX;
      pointer.prevClientY = e.clientY;
      pointer.clientX = e.clientX;
      pointer.clientY = e.clientY;
      pointer.active = true;
    }, { passive: true });

    canvas.addEventListener("pointerleave", function () {
      pointer.active = false;
      pointer.prevClientX = -9999;
      pointer.prevClientY = -9999;
      pointer.vx = 0;
      pointer.vy = 0;
      envState.hover = false;
      lastHoverLangId = null;
      hoveredPhraseEntry = null;
      hoveredGardenIdx = -1;
      hoveredConstellationIdx = -1;
      if (callbacks.onHoverPhrase) callbacks.onHoverPhrase(null, 0, 0);
      if (callbacks.onHoverConstellation) callbacks.onHoverConstellation(null, 0, 0);
    }, { passive: true });

    canvas.addEventListener("click", function (e) {
      if (currentScene === "envelope") {
        if (hitTestEnvelope(e.clientX, e.clientY) && typeof envState.onOpenCallback === "function") {
          envState.onOpenCallback();
        }
        return;
      }

      if (currentScene !== "garden") return;

      var bHit = hitTestBouquetLanguage(e.clientX, e.clientY);
      if (bHit) {
        focusPhrase(bHit.lang.id);
        if (callbacks.onSelectPhrase) callbacks.onSelectPhrase(bHit.lang, bHit);
        return;
      }

      var cIdx = hitTestConstellationStar(e.clientX, e.clientY);
      if (cIdx >= 0) {
        if (focusedPhraseId && callbacks.onBackgroundClick) callbacks.onBackgroundClick();
        var csClick = night.constellationStars[cIdx];
        activateMemoryReveal(
          csClick.memoryIndex,
          csClick.drawX !== undefined ? csClick.drawX : csClick.x,
          csClick.drawY !== undefined ? csClick.drawY : csClick.y,
          true
        );
        return;
      }

      var fIdx = hitTestGardenFlower(e.clientX, e.clientY);
      if (fIdx >= 0) {
        if (focusedPhraseId && callbacks.onBackgroundClick) callbacks.onBackgroundClick();
        activateGardenFlower(night.flowers[fIdx], e.clientX, e.clientY);
        return;
      }

      if (focusedPhraseId) {
        if (callbacks.onBackgroundClick) callbacks.onBackgroundClick();
        else clearFocus();
        return;
      }

      // Interactive "Make a Wish" Shooting Star when tapping open night sky above the horizon!
      if (e.clientY < height * 0.54) {
        spawnShootingStar(e.clientX, e.clientY, true);
        triggerBurst(e.clientX, e.clientY, 10, true);
        spawnRipple(e.clientX, e.clientY, 44, 3, false);
        if (window.LOF.audio && window.LOF.audio.playChime) {
          window.LOF.audio.playChime("wish", wishCount);
        }
        if (callbacks.onSkyWish) {
          callbacks.onSkyWish(wishCount, e.clientX, e.clientY);
        }
        wishCount++;
      }
    });
  }

  // =========================================================================
  // 13. RESIZE, VISIBILITY PAUSE & PUBLIC API
  // =========================================================================

  function applyCanvasResolution() {
    if (!canvas) return;
    var cfg = getTierCfg();
    var rawDpr = window.devicePixelRatio || 1;
    var cappedDpr = Math.min(rawDpr, cfg.dprCap);
    if (width * cappedDpr > cfg.maxBackingW) {
      cappedDpr = Math.max(1, cfg.maxBackingW / Math.max(1, width));
    }
    dpr = cappedDpr;
    canvas.width = Math.ceil(width * dpr);
    canvas.height = Math.ceil(height * dpr);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    cachedRect = canvas.getBoundingClientRect();
  }

  function resize() {
    if (!canvas) return;
    width = window.innerWidth || 1280;
    height = window.innerHeight || 720;
    applyCanvasResolution();
    buildStaticBackgrounds();
    buildEnvelopeParticles();
    domCache.moonLeft = -9999;
    domCache.tagLeft = -9999;
    night.tier = -1; // lazy rebuild on next garden frame
  }

  function handleVisibility() {
    if (document.hidden) {
      paused = true;
      stopSchedulerLoop();
    } else if (paused) {
      paused = false;
      startSchedulerLoop();
    }
  }

  function resetAnimationState() {
    sinceT = null;
    focusedPhraseId = null;
    hoveredPhraseEntry = null;
    hoveredGardenIdx = -1;
    hoveredConstellationIdx = -1;
    finalRadiance = 0;
    letterCalm = 0;
    persistedDates = Object.create(null);
    discoveredMemories = Object.create(null);
    try { window.localStorage.removeItem(STORAGE_KEY); } catch (e) {}
    awakenedFlowers = Object.create(null);
    allMemoriesCelebrated = false;
    constellationFinaleTimer = 0;
    moonPulseBoost = 0;

    var i;
    for (i = 0; i < MAX_BURSTS; i++) burstPool[i].alive = false;
    burstCount = 0;
    for (i = 0; i < MAX_SWARM; i++) swarmPool[i].alive = false;
    swarmCount = 0;
    for (i = 0; i < MAX_RIPPLES; i++) ripplePool[i].alive = false;
    rippleCount = 0;
    for (i = 0; i < MAX_PETALS; i++) driftingPetals[i].free = false;
    for (i = 0; i < MAX_SHOOTING_STARS; i++) shootingStars[i].alive = false;
    shootingStarCount = 0;

    for (i = 0; i < night.flowers.length; i++) {
      night.flowers[i].hoverLevel = 0;
      night.flowers[i].openBoost = 0;
      night.flowers[i].glowBoost = 0;
      night.flowers[i].awakened = false;
      night.flowers[i].memoryDiscovered = false;
      night.flowers[i].breezeX = 0;
      night.flowers[i].breezeVel = 0;
      night.flowers[i].proximityGlow = 0;
      night.flowers[i].danceTimer = 0;
    }
    for (i = 0; i < night.constellationStars.length; i++) {
      night.constellationStars[i].flare = 0;
    }
    if (callbacks.onMemoryProgressChange) {
      callbacks.onMemoryProgressChange(0, night.memoryFlowers.length);
    }
  }

  window.LOF.world = {
    init: function (canvasEl, opts) {
      canvas = canvasEl;
      if (!canvas) return;
      ctx = canvas.getContext("2d", { alpha: false });
      opts = opts || {};

      particleLevel = opts.particleLevel || "full";
      reducedMotion = Boolean(
        opts.skip ||
        (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      );
      qualityIdx = detectInitialQualityTier();

      loadPersistedMemories();
      initPools();
      buildGlowSprites();
      resize();
      bindEvents();

      // Pre-warm the fast (<150ms) 3D bouquet & expanded garden sprites cleanly after first paint
      window.setTimeout(function () {
        var S0 = computeNightScale(width, height, isMobileLayout());
        if (night.tier !== qualityIdx || Math.abs(night.S - S0) > 0.5) {
          buildNight(S0, width, height);
        }
      }, 180);

      window.addEventListener("resize", resize);
      document.addEventListener("visibilitychange", handleVisibility);

      window.LOF.scheduler.register("botanical-world", stepWorld);
    },

    setScene: function (name, opts) {
      opts = opts || {};
      currentScene = name;

      if (name === "envelope") {
        focusedPhraseId = null;
        hoveredPhraseEntry = null;
        hoveredGardenIdx = -1;
        envState.phase = reducedMotion || opts.instant ? "idle" : "forming";
        envState.formProgress = reducedMotion || opts.instant ? 1 : 0;
        envState.openProgress = 0;
        envState.dissolveProgress = 0;
        envState.phaseTime = 0;
        buildEnvelopeParticles();
      } else {
        envState.phase = "gone";
        if (name !== "garden") {
          focusedPhraseId = null;
          hoveredPhraseEntry = null;
          hoveredGardenIdx = -1;
        }
      }
    },

    awakenGarden: function (instant) {
      sinceT = instant ? (elapsed - 60) : elapsed;
    },

    playEnvelopeOpen: function () {
      if (envState.phase === "forming" || envState.phase === "idle") {
        pulseHaptic(12);
        envState.phase = "opening";
        envState.openProgress = 0;
      }
    },

    onEnvelopeOpenRequest: function (fn) {
      envState.onOpenCallback = fn;
    },

    onHoverPhrase: function (fn) { callbacks.onHoverPhrase = fn; },
    onSelectPhrase: function (fn) { callbacks.onSelectPhrase = fn; },
    onSelectGardenFlower: function (fn) { callbacks.onSelectGardenFlower = fn; },
    onSelectMemoryFlower: function (fn) { callbacks.onSelectMemoryFlower = fn; },
    onSkyWish: function (fn) { callbacks.onSkyWish = fn; },
    onHoverConstellation: function (fn) { callbacks.onHoverConstellation = fn; },
    onMemoryProgressChange: function (fn) { callbacks.onMemoryProgressChange = fn; },
    onBackgroundClick: function (fn) { callbacks.onBackgroundClick = fn; },

    focusPhrase: focusPhrase,
    clearFocus: clearFocus,
    triggerBurst: triggerBurst,
    spawnShootingStar: spawnShootingStar,

    pulseMoonHint: function () {
      var mobile = isMobileLayout();
      var mx = mobile ? width * 0.79 : width * 0.86;
      var my = mobile ? Math.max(92, height * 0.115) : Math.max(88, height * 0.145);
      moonPulseBoost = 1.0;
      triggerBurst(mx, my, 16, true);
      spawnRipple(mx, my, mobile ? 72 : 96, 3, false);
      spawnShootingStar(mx - 28, my + 16, true);
      if (window.LOF.audio && window.LOF.audio.playChime) {
        window.LOF.audio.playChime("wish", 2);
      }
      // Return compass hint ("left" | "right" | null if all discovered)
      for (var i = 0; i < night.memoryFlowers.length; i++) {
        if (!discoveredMemories[i]) {
          return night.memoryFlowers[i].screenX < width * 0.5 ? "left" : "right";
        }
      }
      return null;
    },

    getMemoryProgress: function () {
      return {
        found: countDiscoveredMemories(),
        total: night.memoryFlowers.length
      };
    },

    replayMemoryAtIndex: function (idx) {
      if (idx < 0 || idx >= night.memoryFlowers.length) return false;
      var hostFl = night.memoryFlowers[idx];
      spawnShootingStar(hostFl.screenX * 0.6 + width * 0.2, height * 0.12, true);
      activateMemoryReveal(idx, hostFl.screenX, hostFl.screenY, false);
      return true;
    },

    celebrateBasbosstySky: function () {
      var mobile = isMobileLayout();
      var mx = mobile ? width * 0.79 : width * 0.86;
      var my = mobile ? Math.max(92, height * 0.115) : Math.max(88, height * 0.145);
      moonPulseBoost = 1.15;
      constellationFinaleTimer = Math.max(constellationFinaleTimer, 3.2);
      triggerBurst(mx, my, 20, true);
      spawnRipple(mx, my, mobile ? 84 : 112, 3, false);
      spawnShootingStar(width * 0.18, height * 0.12, true);
      spawnShootingStar(width * 0.82, height * 0.15, true);
      releaseDancingPetals(width * 0.30, height * 0.16, 7);
      releaseDancingPetals(width * 0.70, height * 0.16, 7);
      if (window.LOF.audio && window.LOF.audio.playChime) {
        window.LOF.audio.playChime("constellation", 1);
      }
    },

    getDebugTargets: function () {
      var mems = [];
      for (var i = 0; i < night.memoryFlowers.length; i++) {
        var mf = night.memoryFlowers[i];
        var cs = night.constellationStars[i];
        mems.push({
          index: i,
          date: mf.memory ? mf.memory.date : "",
          subheading: mf.memory ? mf.memory.subheading : "",
          x: Math.round(mf.screenX),
          y: Math.round(mf.screenY),
          discovered: Boolean(mf.memoryDiscovered),
          starX: cs ? Math.round(cs.drawX !== undefined ? cs.drawX : cs.x) : 0,
          starY: cs ? Math.round(cs.drawY !== undefined ? cs.drawY : cs.y) : 0
        });
      }
      var regs = [];
      for (var j = 0; j < night.flowers.length && regs.length < 5; j++) {
        var rf = night.flowers[j];
        if (rf.memoryIndex < 0 && rf.layer >= 1) {
          regs.push({ id: rf.id, layer: rf.layer, x: Math.round(rf.screenX), y: Math.round(rf.screenY), awakened: Boolean(rf.awakened) });
        }
      }
      return { memoryFlowers: mems, sampleRegularFlowers: regs };
    },

    triggerTransitionSwirl: function () {
      triggerBurst(width * 0.5, height * 0.48, 16);
    },

    setParticleLevel: function (level) {
      particleLevel = level;
    },

    getParticleLevel: function () {
      return particleLevel;
    },

    getQualityTier: function () {
      return TIER_NAMES[qualityIdx];
    },

    getPerfStats: function () {
      return {
        qualityTier: TIER_NAMES[qualityIdx],
        lastRenderMs: +perf.lastRenderMs.toFixed(2),
        avgRenderMs: +perf.avgRenderMs.toFixed(2),
        avgFrameMs: +perf.avgFrameMs.toFixed(2),
        canvasWidth: canvas ? canvas.width : 0,
        canvasHeight: canvas ? canvas.height : 0,
        effectiveDpr: +dpr.toFixed(2),
        activeParticles: perf.activeParticles,
        totalSupportingFlowers: night.flowers.length,
        interactiveSupportingFlowers: night.interactiveCount,
        totalLanguagesInBouquet: Object.keys(night.langToEntry).length,
        activeLoops: window.LOF.scheduler.activeCount()
      };
    },

    resetAnimationState: resetAnimationState
  };
})();
