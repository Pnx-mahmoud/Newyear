/**
 * THE LANGUAGE OF FLOWERS — Unified-Scheduler Cinematic Effects & Gift Layer
 *
 * Strictly scene-scoped, zero idle background RAF loops:
 *   - Floral New Year fireworks & shooting stars (#cine) run ONLY during Scene 05 ("final")
 *     via the shared window.LOF.scheduler, clearing and stopping immediately when leaving.
 *   - Golden star-date constellations (#stars: "20/02" from bouquet tag, "23/04" from moon)
 *     run ONLY during their 5.2s animation via window.LOF.scheduler, then stop cleanly.
 *   - Preserves all approved Claude v2 features: cinema letterbox framing (body.film),
 *     typewriter lines ("This one will never wilt.", "Yours, forever. ♥"), hanging tag,
 *     glowing moon, scene gift controls (♪, ❀, ✉), and candlelit keepsake modal (#box).
 */
(function () {
  window.LOF = window.LOF || {};

  var cineCtrl = null;
  var giftCtrl = null;

  // ---- 1. Scene-Scoped Fireworks & Shooting Stars (#cine — ONLY active in Scene 05) ----
  function initCineCanvas() {
    var c = document.getElementById("cine");
    if (!c) return null;
    var x = c.getContext("2d");
    var R = Math.random;
    var TWO_PI = Math.PI * 2;
    var W = 0;
    var H = 0;
    var active = false;
    var registered = false;

    // Pre-allocated spark & rocket pools (zero per-frame GC allocation!)
    var MAX_SP = 420;
    var sp = new Array(MAX_SP);
    for (var i = 0; i < MAX_SP; i++) {
      sp[i] = { alive: false, x: 0, y: 0, vx: 0, vy: 0, l: 0, h: 340, s: 92 };
    }
    var spCount = 0;
    var up = [];
    var star = null;
    var nextRocket = 0;
    var nextStar = 0;
    var since = 0;

    var still = Boolean(
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
    var fin = document.getElementById("scene-final");
    var letEl = document.getElementById("scene-letter");

    function size() {
      var d = Math.min(window.devicePixelRatio || 1, 1.5);
      W = window.innerWidth;
      H = window.innerHeight;
      c.width = Math.ceil(W * d);
      c.height = Math.ceil(H * d);
      x.setTransform(d, 0, 0, d, 0, 0);
    }

    function clearAll() {
      for (var k = 0; k < MAX_SP; k++) sp[k].alive = false;
      spCount = 0;
      up.length = 0;
      star = null;
      x.clearRect(0, 0, W, H);
    }

    function spawnBurst(px, py) {
      var tier = window.LOF.world && window.LOF.world.getQualityTier ? window.LOF.world.getQualityTier() : "High";
      var count = tier === "Performance" ? 54 : (tier === "Balanced" ? 80 : 108);
      var r = Math.min(W, H) / 168;
      var baseH = 330 + R() * 48;
      var spawned = 0;
      for (var slot = 0; slot < MAX_SP && spawned < count; slot++) {
        var p = sp[slot];
        if (p.alive) continue;
        var q = (spawned / count) * TWO_PI;
        var k = Math.cos(q) > 0 ? 0.78 + 0.42 * Math.abs(Math.cos(q * 3)) : 0.82;
        var jitter = 0.82 + R() * 0.34;
        p.alive = true;
        p.x = px;
        p.y = py;
        p.vx = Math.sin(q) * r * jitter;
        p.vy = -Math.cos(q) * k * r * jitter;
        p.l = 1;
        p.h = Math.round(baseH + R() * 20);
        p.s = Math.round(88 + R() * 12);
        spawned++;
        spCount++;
      }
    }

    function stepCine(now, dt) {
      if (!active) {
        stopLoop();
        return;
      }
      x.clearRect(0, 0, W, H);

      var dtScale = Math.min(2.2, dt * 60);
      if (!still) {
        if (now > nextRocket) {
          up.push({
            x: W * (R() < 0.5 ? 0.08 + R() * 0.24 : 0.68 + R() * 0.24),
            y: H,
            to: H * (0.14 + R() * 0.22)
          });
          nextRocket = now + (now - since > 12000 ? 2200 : 950);
        }
        if (!star && now > nextStar) {
          star = { x: R() * W * 0.68, y: R() * H * 0.22 + 24, l: 1 };
          nextStar = now + 7000 + R() * 5500;
        }
      }

      if (star) {
        star.x += 8.2 * dtScale;
        star.y += 3.1 * dtScale;
        star.l -= 0.017 * dtScale;
        if (star.l > 0) {
          var g = x.createLinearGradient(star.x - 92, star.y - 34, star.x, star.y);
          g.addColorStop(0, "rgba(255, 232, 240, 0)");
          g.addColorStop(1, "rgba(255, 236, 244, " + star.l.toFixed(2) + ")");
          x.strokeStyle = g;
          x.lineWidth = 1.5;
          x.beginPath();
          x.moveTo(star.x - 92, star.y - 34);
          x.lineTo(star.x, star.y);
          x.stroke();
        } else {
          star = null;
        }
      }

      x.globalCompositeOperation = "lighter";
      var nextUp = 0;
      for (var u = 0; u < up.length; u++) {
        var r = up[u];
        r.y -= (H / 74) * dtScale;
        x.fillStyle = "rgba(246, 228, 206, 0.88)";
        x.fillRect(r.x - 1, r.y, 2, 16);
        if (r.y > r.to) {
          up[nextUp++] = r;
        } else {
          spawnBurst(r.x, r.y);
        }
      }
      up.length = nextUp;

      if (spCount > 0) {
        x.lineWidth = 1.75;
        var drag = Math.pow(0.964, dtScale);
        for (var j = 0; j < MAX_SP; j++) {
          var p = sp[j];
          if (!p.alive) continue;
          var ox = p.x;
          var oy = p.y;
          p.x += p.vx * dtScale;
          p.y += p.vy * dtScale;
          p.vx *= drag;
          p.vy = p.vy * drag + 0.018 * dtScale;
          p.l -= 0.011 * dtScale;
          if (p.l <= 0) {
            p.alive = false;
            spCount--;
            continue;
          }
          x.strokeStyle = "hsla(" + p.h + "," + p.s + "%,78%," + p.l.toFixed(2) + ")";
          x.beginPath();
          x.moveTo(ox, oy);
          x.lineTo(p.x, p.y);
          x.stroke();
        }
      }
      x.globalCompositeOperation = "source-over";
    }

    function startLoop() {
      if (registered || still) return;
      registered = true;
      if (window.LOF.scheduler) {
        window.LOF.scheduler.register("cinema-fireworks", stepCine);
      }
    }

    function stopLoop() {
      if (registered && window.LOF.scheduler) {
        window.LOF.scheduler.unregister("cinema-fireworks");
      }
      registered = false;
      clearAll();
    }

    function sync() {
      var isFinal = Boolean(fin && !fin.hidden);
      var isLetter = Boolean(letEl && !letEl.hidden);
      document.body.classList.toggle("film", isFinal || isLetter);

      if (isFinal && !active) {
        active = true;
        since = performance.now();
        nextRocket = since + 1000;
        nextStar = since + 2600;
        startLoop();
      } else if (!isFinal && active) {
        active = false;
        stopLoop();
      }
    }

    if (fin) {
      new MutationObserver(sync).observe(fin, { attributes: true, attributeFilter: ["hidden"] });
    }
    if (letEl) {
      new MutationObserver(sync).observe(letEl, { attributes: true, attributeFilter: ["hidden"] });
    }

    window.addEventListener("resize", size);
    size();
    sync();

    return {
      isActive: function () { return active && registered; },
      reset: function () {
        active = false;
        stopLoop();
        document.body.classList.remove("film");
      }
    };
  }

  // ---- 2. Gift Buttons, Tag, Moon Date Constellations & Typewriter ----
  function initGiftExtras() {
    var $ = function (id) { return document.getElementById(id); };
    var bar = $("gift");
    var moon = $("moonHit");
    var tag = $("tag");
    var typeEl = $("type");
    var boxEl = $("box");
    var bimg = $("bimg");
    var btxt = $("btxt");
    var bx = $("bx");
    var cv = $("stars");
    if (!bar || !cv) return null;
    var g = cv.getContext("2d");

    var dots = [];
    var until = 0;
    var starsActive = false;
    var starsLongMode = false;
    var typer = null;
    var tagSecretTimer = null;
    var skyWhisperRestoreTimer = null;
    var lastMoonTapMs = 0;
    var moonSingleTapTimer = null;

    function getGift() {
      var c = window.LOF.content;
      var raw = window.GIFT || {};
      return {
        her: c && c.getGift ? c.getGift("her") : (raw.her || "Bassant"),
        nickname: c && c.getGift ? c.getGift("nickname") : (raw.nickname || "Basbossty"),
        me: c && c.getGift ? c.getGift("me") : (raw.me || "Mahmoud"),
        secret: c && c.getGift ? c.getGift("secret") : "Fe tawari5 ghalya 3alena mestakhabeya gowa ward el ghenena ya 7abebti \u2726",
        hasCustomSecret: Boolean(c && c.isUnset ? !c.isUnset(raw.secret) : false),
        promise: c && c.getGift ? c.getGift("promise") : "Wa3di leeki fe 2027: afdal a5tarek kol youm, w akoon dayman sanadek w amaanek ya 7abebti \u2665",
        firstSawISO: c && c.getGift ? c.getGift("firstSawISO") : (raw.firstSawISO || "2026-01-24"),
        togetherSinceISO: c && c.getGift ? c.getGift("togetherSinceISO") : (raw.togetherSinceISO || "2026-04-23")
      };
    }

    function computeDaysSince(isoStr) {
      var parts = String(isoStr || "").split("-");
      if (parts.length !== 3) return null;
      var startLocal = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
      if (isNaN(startLocal.getTime())) return null;
      var now = new Date();
      var todayLocal = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      var diffDays = Math.floor((todayLocal.getTime() - startLocal.getTime()) / 86400000);
      return Math.max(1, diffDays);
    }

    function formatIsoToSlash(isoStr) {
      var parts = String(isoStr || "").split("-");
      if (parts.length !== 3) return isoStr;
      return parts[2] + "/" + parts[1] + "/" + parts[0];
    }

    function isSceneVisible(name) {
      var el = $("scene-" + name);
      return Boolean(el && !el.hidden);
    }

    function openBox(text, img) {
      if (!boxEl || !btxt) return;
      btxt.classList.remove("is-keepsake-formal");
      btxt.textContent = text;
      if (bimg) {
        bimg.hidden = !img;
        if (img) bimg.src = img;
      }
      boxEl.classList.add("is-open");
      boxEl.setAttribute("aria-hidden", "false");
      if (bx) {
        try { bx.focus({ preventScroll: true }); } catch (e) {}
      }
    }

    function openFormalKeepsakeCard() {
      if (!boxEl || !btxt) return;
      var G = getGift();
      var daysTogether = computeDaysSince(G.togetherSinceISO);
      btxt.textContent = "";
      btxt.classList.add("is-keepsake-formal");
      if (bimg) bimg.hidden = true;

      function appendLine(tag, cls, txt) {
        var el = document.createElement(tag);
        el.className = cls;
        el.textContent = txt;
        btxt.appendChild(el);
      }

      appendLine("p", "ks-eyebrow", "\u2726 NEW YEAR 2027 KEEPSAKE \u2726");
      appendLine("p", "ks-names", G.her + " & " + G.me);
      if (daysTogether !== null) {
        appendLine(
          "p",
          "ks-days-badge",
          daysTogether + " Days Together \u2665"
        );
      }
      appendLine(
        "p",
        "ks-origin",
        "Together since " + formatIsoToSlash(G.togetherSinceISO) + " \u00B7 First met " + formatIsoToSlash(G.firstSawISO)
      );
      appendLine("p", "ks-foot", "Screenshot this to keep it forever");

      boxEl.classList.add("is-open");
      boxEl.setAttribute("aria-hidden", "false");
      if (bx) {
        try { bx.focus({ preventScroll: true }); } catch (e) {}
      }
    }

    function closeBox() {
      if (!boxEl) return;
      boxEl.classList.remove("is-open");
      boxEl.setAttribute("aria-hidden", "true");
    }

    if (bx) bx.addEventListener("click", closeBox);
    if (boxEl) {
      boxEl.addEventListener("click", function (e) {
        if (e.target === boxEl) closeBox();
      });
    }
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && boxEl && boxEl.classList.contains("is-open")) {
        closeBox();
      }
    });

    function addGiftButton(icon, label, onClick) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "gb";
      b.setAttribute("aria-label", label);
      b.setAttribute("title", label);

      var ic = document.createElement("span");
      ic.className = "gb-icon";
      ic.setAttribute("aria-hidden", "true");
      ic.textContent = icon;
      b.appendChild(ic);

      var txt = document.createElement("span");
      txt.className = "gb-label";
      txt.textContent = label;
      b.appendChild(txt);

      b.addEventListener("click", onClick);
      bar.appendChild(b);
    }

    function typeLine(line, isFinal) {
      if (typer) {
        window.clearInterval(typer);
        typer = null;
      }
      if (!typeEl) return;
      typeEl.textContent = "";
      typeEl.classList.toggle("is-final", Boolean(isFinal));
      if (!line) return;

      var instant = window.LOF.testmode && window.LOF.testmode.isSkipOrReduced();
      if (instant) {
        typeEl.textContent = line;
        return;
      }

      var n = 0;
      typer = window.setInterval(function () {
        n++;
        typeEl.textContent = line.slice(0, n);
        if (n >= line.length) {
          window.clearInterval(typer);
          typer = null;
        }
      }, 95);
    }

    function stopStarDate() {
      dots.length = 0;
      if (starsActive && window.LOF.scheduler) {
        window.LOF.scheduler.unregister("cinema-stars");
      }
      starsActive = false;
      if (typeEl) typeEl.style.opacity = "";
      if (cv.width > 0 && cv.height > 0) {
        g.clearRect(0, 0, window.innerWidth, window.innerHeight);
      }
    }

    function stepStarDate(now, dt) {
      var W = window.innerWidth;
      var H = window.innerHeight;
      var mobile = W < 820;
      var rem = until - now;
      if (rem <= 0 || !dots.length) {
        stopStarDate();
        return;
      }
      g.clearRect(0, 0, W, H);
      var fade = rem < 900 ? rem / 900 : 1;
      var pull = 1 - Math.pow(0.016, Math.min(0.08, dt || 0.016));
      g.save();
      g.globalCompositeOperation = "lighter";
      g.font = (mobile ? (starsLongMode ? "6.2px" : "7.5px") : (starsLongMode ? "7.8px" : "8.5px")) + " monospace";
      g.textAlign = "center";
      g.textBaseline = "middle";
      for (var i = 0; i < dots.length; i++) {
        var dPt = dots[i];
        dPt.x += (dPt.tx - dPt.x) * pull;
        dPt.y += (dPt.ty - dPt.y) * pull;
        var tw = 0.68 + 0.32 * Math.sin(now * 0.008 + dPt.phase);
        g.fillStyle = "rgba(255, 234, 184, " + (fade * tw).toFixed(2) + ")";
        g.fillText("\u2726", dPt.x, dPt.y);
      }
      g.restore();
    }

    function formStarDate(str) {
      if (!str) return;
      var W = window.innerWidth;
      var H = window.innerHeight;
      var mobile = W < 820;
      var isLong = str.length > 7;
      starsLongMode = isLong;
      var d = Math.min(window.devicePixelRatio || 1, 1.5);
      var cw = isLong ? 540 : 360;
      var ch = 84;
      var k = document.createElement("canvas");
      k.width = cw;
      k.height = ch;
      var c = k.getContext("2d");
      var baseFont = isLong ? 54 : (mobile ? 60 : 62);
      var fontPx = str.length > 12 ? Math.max(38, Math.round(baseFont * (12 / str.length))) : baseFont;
      c.font = "bold " + fontPx + "px monospace";
      c.textAlign = "center";
      c.fillText(str, cw * 0.5, 60);
      var p = c.getImageData(0, 0, cw, ch).data;
      var s = isLong
        ? Math.min((W * (mobile ? 0.90 : 0.52)) / cw, mobile ? 0.74 : 1.12)
        : Math.min((W * (mobile ? 0.80 : 0.36)) / cw, mobile ? 1.08 : 1.14);

      cv.width = Math.ceil(W * d);
      cv.height = Math.ceil(H * d);
      g.setTransform(d, 0, 0, d, 0, 0);
      dots.length = 0;

      // On desktop, softly fade top typewriter line during normal star-dates, or sit cleanly below an active sky whisper
      if (!mobile && typeEl && !skyWhisperRestoreTimer) {
        typeEl.style.opacity = "0";
      }
      var topAnchor = mobile
        ? Math.max(82, H * 0.108)
        : (skyWhisperRestoreTimer ? Math.max(46, H * 0.060) : Math.max(24, H * 0.032));
      var stepPx = (mobile && isLong) ? 6 : 5;
      for (var y = 0; y < ch; y += stepPx) {
        for (var x = 0; x < cw; x += stepPx) {
          if (p[(y * cw + x) * 4 + 3] > 128) {
            dots.push({
              x: Math.random() * W,
              y: Math.random() * H * 0.42,
              tx: W / 2 + (x - cw * 0.5) * s,
              ty: topAnchor + y * s,
              phase: Math.random() * Math.PI * 2
            });
          }
        }
      }

      until = performance.now() + 5600;
      if (!starsActive && window.LOF.scheduler) {
        starsActive = true;
        window.LOF.scheduler.register("cinema-stars", stepStarDate);
      }
    }

    function showSkyWhisper(line) {
      if (!isSceneVisible("garden")) return;
      if (typeEl) typeEl.style.opacity = "";
      typeLine(line, false);
      if (skyWhisperRestoreTimer) window.clearTimeout(skyWhisperRestoreTimer);
      skyWhisperRestoreTimer = window.setTimeout(function () {
        skyWhisperRestoreTimer = null;
        if (isSceneVisible("garden")) {
          typeLine("This one will never wilt.", false);
        }
      }, 6400);
    }

    function triggerBasbosstyStars(whisperLine) {
      var G = getGift();
      var nick = G.nickname || "Basbossty";
      if (whisperLine && isSceneVisible("garden")) {
        showSkyWhisper(whisperLine);
      }
      formStarDate(nick + " \u2665");
      if (window.LOF.world && window.LOF.world.celebrateBasbosstySky) {
        window.LOF.world.celebrateBasbosstySky();
      }
    }

    function renderSceneControls() {
      var G = getGift();
      bar.textContent = "";
      stopStarDate();
      if (tagSecretTimer) {
        window.clearTimeout(tagSecretTimer);
        tagSecretTimer = null;
      }
      if (skyWhisperRestoreTimer) {
        window.clearTimeout(skyWhisperRestoreTimer);
        skyWhisperRestoreTimer = null;
      }
      if (moonSingleTapTimer) {
        window.clearTimeout(moonSingleTapTimer);
        moonSingleTapTimer = null;
      }

      if (tag) {
        var tagSpan = document.getElementById("tag-text") || tag.querySelector(".tag-text");
        var tagLabel = "for " + (G.nickname || "Basbossty");
        if (tagSpan) tagSpan.textContent = tagLabel;
        tag.setAttribute("aria-label", "Gift tag: " + tagLabel);
      }

      var inGarden = isSceneVisible("garden");
      var inFinal = isSceneVisible("final");

      if (!inGarden && window.LOF.explorer && window.LOF.explorer.hideWhispers) {
        window.LOF.explorer.hideWhispers();
      }

      // Scene 04 voice-note button intentionally removed for quiet candlelit parchment reading
      if (inFinal) {
        addGiftButton("\u2740", "Open the closed bud", function () {
          openBox(G.promise);
        });
        addGiftButton("\u2709", "Keepsake card", function () {
          openFormalKeepsakeCard();
        });
      }

      bar.hidden = bar.children.length === 0;
      if (moon) moon.hidden = !(inGarden || inFinal);
      if (tag) tag.hidden = !inGarden;

      if (inGarden) {
        typeLine("This one will never wilt.", false);
      } else if (inFinal) {
        typeLine("Yours, forever. \u2665", true);
      } else {
        typeLine("", false);
      }
    }

    ["envelope", "garden", "letter", "final"].forEach(function (name) {
      var el = $("scene-" + name);
      if (el) {
        new MutationObserver(renderSceneControls).observe(el, {
          attributes: true,
          attributeFilter: ["hidden"]
        });
      }
    });

    if (tag) {
      tag.addEventListener("click", function (e) {
        e.stopPropagation();
        var G = getGift();
        var prog = (window.LOF.world && window.LOF.world.getMemoryProgress)
          ? window.LOF.world.getMemoryProgress()
          : { found: 0, total: 0 };

        if (window.LOF.audio && window.LOF.audio.playChime) {
          window.LOF.audio.playChime("wish", 1);
        }

        if (G.hasCustomSecret) {
          openBox(G.secret);
          return;
        }

        var msg;
        if (!prog.total) {
          msg = G.secret;
        } else if (prog.found === 0) {
          msg = "Fe " + prog.total + " tawari5 ghalya 3alena mestakhabeyeen gowa ward el ghenena ya 7abebti\u2026\n\nElmesi el ward 7awaleeki 3ashan tela2eehom kolohom \u2726";
        } else if (prog.found < prog.total) {
          var rem = prog.total - prog.found;
          msg = "La2eeti " + prog.found + " men " + prog.total + " zekrayat leena ya 2albe \u2665\n\n"
            + (rem === 1 ? "Fadel zekra wa7da lessa mestakhabeya" : ("Fadel " + rem + " lessa mestakhabeyeen"))
            + " fe wast el ward \u2726";
        } else {
          msg = "La2eeti kol tawari5na el 7elwa ya ro7i \u2665\n\nBossi fo2 3ala negoomna fe el sama \u2014 aw elmesi el amar 3ashan teshoofi mofag2a makhsous leeki \u2726";
        }
        openBox(msg);
      });
    }

    if (moon) {
      moon.addEventListener("click", function (e) {
        e.stopPropagation();
        var nowMs = performance.now();
        var isDoubleTap = (nowMs - lastMoonTapMs) < 480;
        lastMoonTapMs = nowMs;

        var progM = (window.LOF.world && window.LOF.world.getMemoryProgress)
          ? window.LOF.world.getMemoryProgress()
          : { found: 0, total: 0 };
        var allFound = Boolean(progM.total > 0 && progM.found >= progM.total);

        if (isDoubleTap || allFound) {
          if (moonSingleTapTimer) {
            window.clearTimeout(moonSingleTapTimer);
            moonSingleTapTimer = null;
          }
          triggerBasbosstyStars("Esmek menawar el sama kolaha ya ro7i \u2665");
          return;
        }

        if (moonSingleTapTimer) window.clearTimeout(moonSingleTapTimer);
        moonSingleTapTimer = window.setTimeout(function () {
          moonSingleTapTimer = null;
          var sideHint = (window.LOF.world && window.LOF.world.pulseMoonHint)
            ? window.LOF.world.pulseMoonHint()
            : null;
          if (!isSceneVisible("garden")) return;

          var rect = moon.getBoundingClientRect();
          var anchorX = rect.left + rect.width * 0.5;
          var anchorY = rect.bottom + 42;
          var sideFranco = sideHint === "left" ? "3al shemal" : "3al yemeen";
          var whisper = sideHint
            ? ("Nour el amar beyshawer 3ala zekra mestakhabeya fe el ward " + sideFranco + "\u2026 \u2726")
            : "Kol tari5 far2 ma3ana maktoob fe el negoom el leila \u2726";

          if (window.LOF.explorer && window.LOF.explorer.showFloatingHint) {
            window.LOF.explorer.showFloatingHint(whisper, anchorX, anchorY, 4400);
          }
        }, 250);
      });
    }

    renderSceneControls();

    return {
      showStarDate: formStarDate,
      showSkyWhisper: showSkyWhisper,
      triggerBasbosstyStars: triggerBasbosstyStars,
      reset: function () {
        stopStarDate();
        closeBox();
        if (tagSecretTimer) {
          window.clearTimeout(tagSecretTimer);
          tagSecretTimer = null;
        }
        if (skyWhisperRestoreTimer) {
          window.clearTimeout(skyWhisperRestoreTimer);
          skyWhisperRestoreTimer = null;
        }
        if (moonSingleTapTimer) {
          window.clearTimeout(moonSingleTapTimer);
          moonSingleTapTimer = null;
        }
        if (typer) {
          window.clearInterval(typer);
          typer = null;
        }
        if (typeEl) typeEl.textContent = "";
      }
    };
  }

  window.LOF.cinema = {
    showStarDate: function (str) {
      if (giftCtrl && giftCtrl.showStarDate) giftCtrl.showStarDate(str);
    },
    showSkyWhisper: function (line) {
      if (giftCtrl && giftCtrl.showSkyWhisper) giftCtrl.showSkyWhisper(line);
    },
    triggerBasbosstyStars: function (line) {
      if (giftCtrl && giftCtrl.triggerBasbosstyStars) giftCtrl.triggerBasbosstyStars(line);
    },
    reset: function () {
      if (cineCtrl) cineCtrl.reset();
      if (giftCtrl) giftCtrl.reset();
    },
    isFireworksActive: function () {
      return Boolean(cineCtrl && cineCtrl.isActive());
    }
  };

  function bootCinema() {
    cineCtrl = initCineCanvas();
    giftCtrl = initGiftExtras();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootCinema);
  } else {
    bootCinema();
  }
})();
