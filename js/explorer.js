/**
 * THE LANGUAGE OF FLOWERS — In-Flower 143-Language Discovery & Garden Whispers
 *
 * Pure contextual language discovery directly on the main flower — zero separate
 * language panels, search dashboards, or navigation tabs.
 *   - Hovering any petal/phrase illuminates the petal, brightens its native calligraphy,
 *     and floats a minimal whisper (native script + language name).
 *   - Clicking/tapping opens a small, elegant contextual overlay beside the flower
 *     showing the native script, transliteration (where applicable), language label,
 *     and Previous / Next / Close controls without leaving the garden.
 *   - Clicking interactive supporting garden flowers triggers varied botanical reactions
 *     and unique hidden personal whispers.
 */
(function () {
  window.LOF = window.LOF || {};

  var tooltipEl = null;
  var tooltipPhrase = null;
  var tooltipLang = null;

  var gardenWhisperEl = null;
  var gardenWhisperText = null;
  var whisperHideTimer = null;

  var memoryWhisperEl = null;
  var memoryWhisperEyebrow = null;
  var memoryWhisperDate = null;
  var memoryWhisperSub = null;
  var memoryHideTimer = null;

  var memoryCounterEl = null;
  var reliveStoryBtn = null;
  var counterPulseTimer = null;
  var lastFoundMemories = 0;
  var storyReplayTimer = null;
  var storyPlaying = false;

  var inscEl = null;
  var inscPhrase = null;
  var inscTranslit = null;
  var inscLang = null;
  var inscNote = null;
  var inscPrevBtn = null;
  var inscNextBtn = null;
  var inscCloseBtn = null;

  var selectedId = null;
  var inscriptionOpen = false;
  var inscHideTimer = null;

  function getNativeText(lang) {
    if (!lang) return "";
    return (lang.native && lang.native.trim()) ? lang.native.trim() : lang.phrase;
  }

  function formatTranslit(phrase) {
    if (!phrase) return "";
    var lower = String(phrase).trim().toLowerCase();
    return lower ? lower.charAt(0).toUpperCase() + lower.slice(1) : "";
  }

  function findLangIndex(id) {
    var langs = window.LOF_LANGUAGES || [];
    for (var i = 0; i < langs.length; i++) {
      if (langs[i].id === id) return i;
    }
    return -1;
  }

  function showInscription(lang) {
    if (!inscEl || !lang) return;
    if (inscHideTimer) {
      window.clearTimeout(inscHideTimer);
      inscHideTimer = null;
    }

    var langs = window.LOF_LANGUAGES || [];
    var idx = findLangIndex(lang.id);
    var text = getNativeText(lang);

    if (inscPhrase) {
      inscPhrase.textContent = text;
      if (lang.rtl) inscPhrase.setAttribute("dir", "rtl");
      else inscPhrase.removeAttribute("dir");
    }

    if (inscTranslit) {
      if (lang.isTransliteration && lang.phrase && lang.phrase.toLowerCase() !== text.toLowerCase()) {
        inscTranslit.textContent = formatTranslit(lang.phrase);
        inscTranslit.hidden = false;
      } else {
        inscTranslit.textContent = "";
        inscTranslit.hidden = true;
      }
    }

    if (inscLang) {
      var meta = lang.language;
      if (lang.region) meta += " \u00B7 " + lang.region;
      if (idx >= 0) meta += " \u00B7 " + (idx + 1) + " / " + langs.length;
      inscLang.textContent = meta;
    }

    if (inscNote) {
      if (lang.note) {
        inscNote.textContent = (lang.uncertain ? "~ " : "") + lang.note;
        inscNote.hidden = false;
      } else {
        inscNote.textContent = "";
        inscNote.hidden = true;
      }
    }

    inscriptionOpen = true;
    document.body.classList.add("is-zoomed");
    inscEl.hidden = false;
    window.requestAnimationFrame(function () {
      inscEl.classList.add("is-open");
    });
  }

  function closeInscription(immediate) {
    selectedId = null;
    document.body.classList.remove("is-zoomed");
    if (window.LOF.world) window.LOF.world.clearFocus();

    if (!inscriptionOpen || !inscEl) return;
    inscriptionOpen = false;
    inscEl.classList.remove("is-open");

    if (immediate || (window.LOF.testmode && window.LOF.testmode.isSkipOrReduced())) {
      inscEl.hidden = true;
    } else {
      inscHideTimer = window.setTimeout(function () {
        if (!inscriptionOpen) inscEl.hidden = true;
      }, 320);
    }
  }

  function selectLanguage(id, zoomCanvas) {
    var langs = window.LOF_LANGUAGES || [];
    var lang = null;
    for (var i = 0; i < langs.length; i++) {
      if (langs[i].id === id) { lang = langs[i]; break; }
    }
    if (!lang) return;

    selectedId = lang.id;
    if (tooltipEl) tooltipEl.hidden = true;
    if (zoomCanvas !== false && window.LOF.world) {
      window.LOF.world.focusPhrase(lang.id);
    }
    showInscription(lang);
  }

  function stepSelection(delta) {
    var langs = window.LOF_LANGUAGES || [];
    if (!langs.length) return;
    var curIdx = findLangIndex(selectedId);
    if (curIdx < 0) curIdx = 0;
    var nextIdx = (curIdx + delta + langs.length) % langs.length;
    selectLanguage(langs[nextIdx].id, true);
  }

  function handleHoverPhrase(lang, x, y, langIndex) {
    if (!tooltipEl) return;
    if (!lang || inscriptionOpen) {
      tooltipEl.hidden = true;
      return;
    }
    var langs = window.LOF_LANGUAGES || [];
    var text = getNativeText(lang);
    if (tooltipPhrase) {
      tooltipPhrase.textContent = text;
      if (lang.rtl) tooltipPhrase.setAttribute("dir", "rtl");
      else tooltipPhrase.removeAttribute("dir");
    }
    if (tooltipLang) {
      var idx = typeof langIndex === "number" ? langIndex : findLangIndex(lang.id);
      tooltipLang.textContent = lang.language + (idx >= 0 ? " \u00B7 " + (idx + 1) + "/" + langs.length : "");
    }

    var tx = Math.min(window.innerWidth - 220, Math.max(16, x + 14));
    var ty = Math.max(54, Math.min(window.innerHeight - 64, y - 14));
    tooltipEl.style.left = tx + "px";
    tooltipEl.style.top = ty + "px";
    tooltipEl.hidden = false;
  }

  function hideGardenWhisperImmediate() {
    if (whisperHideTimer) {
      window.clearTimeout(whisperHideTimer);
      whisperHideTimer = null;
    }
    if (gardenWhisperEl) {
      gardenWhisperEl.classList.remove("is-open");
      gardenWhisperEl.hidden = true;
    }
  }

  function hideMemoryWhisperImmediate() {
    if (memoryHideTimer) {
      window.clearTimeout(memoryHideTimer);
      memoryHideTimer = null;
    }
    if (memoryWhisperEl) {
      memoryWhisperEl.classList.remove("is-open");
      memoryWhisperEl.classList.remove("is-below");
      memoryWhisperEl.hidden = true;
    }
  }

  function showFloatingWhisperText(note, sx, sy, durationMs) {
    if (!gardenWhisperEl || !gardenWhisperText || !note) return;
    hideMemoryWhisperImmediate();

    gardenWhisperText.textContent = note;
    var marginX = Math.min(175, Math.round(window.innerWidth * 0.36));
    gardenWhisperEl.style.left = Math.min(window.innerWidth - marginX, Math.max(marginX, sx)) + "px";
    gardenWhisperEl.style.top = Math.max(92, Math.min(window.innerHeight - 96, sy - 16)) + "px";
    gardenWhisperEl.hidden = false;
    window.requestAnimationFrame(function () {
      gardenWhisperEl.classList.add("is-open");
    });

    if (whisperHideTimer) window.clearTimeout(whisperHideTimer);
    whisperHideTimer = window.setTimeout(function () {
      gardenWhisperEl.classList.remove("is-open");
      whisperHideTimer = window.setTimeout(function () {
        gardenWhisperEl.hidden = true;
      }, 480);
    }, durationMs || 3800);
  }

  function handleSelectGardenFlower(idx, sx, sy) {
    var notes = window.LOF.content ? window.LOF.content.getGardenNotes() : ["Every petal here blooms for you."];
    var note = notes[((idx % notes.length) + notes.length) % notes.length];
    showFloatingWhisperText(note, sx, sy, 3900);
  }

  function handleSkyWish(wishIdx, sx, sy) {
    var wishes = window.LOF.content && window.LOF.content.getSkyWishes
      ? window.LOF.content.getSkyWishes()
      : ["A quiet wish for us \u2726"];
    var wish = wishes[((wishIdx % wishes.length) + wishes.length) % wishes.length];
    showFloatingWhisperText(wish, sx, Math.max(106, sy + 28), 3400);
  }

  function handleHoverConstellation(mem, x, y, memIdx, total) {
    if (!tooltipEl) return;
    if (!mem || inscriptionOpen) {
      tooltipEl.hidden = true;
      return;
    }
    if (tooltipPhrase) {
      tooltipPhrase.removeAttribute("dir");
      tooltipPhrase.textContent = "\u2726 " + mem.date;
    }
    if (tooltipLang) {
      tooltipLang.textContent = mem.subheading || ("Memory " + (memIdx + 1) + " / " + total);
    }
    var tx = Math.min(window.innerWidth - 220, Math.max(16, x + 14));
    var ty = Math.max(54, Math.min(window.innerHeight - 64, y + 18));
    tooltipEl.style.left = tx + "px";
    tooltipEl.style.top = ty + "px";
    tooltipEl.hidden = false;
  }

  function stopStoryReplay() {
    if (storyReplayTimer) {
      window.clearTimeout(storyReplayTimer);
      storyReplayTimer = null;
    }
    storyPlaying = false;
    if (reliveStoryBtn) {
      reliveStoryBtn.classList.remove("is-playing");
      reliveStoryBtn.textContent = "\u2726 Relive our story";
    }
  }

  function startStoryReplay() {
    if (!window.LOF.world || !window.LOF.world.getMemoryProgress) return;
    if (storyPlaying) {
      stopStoryReplay();
      return;
    }
    var prog = window.LOF.world.getMemoryProgress();
    if (!prog.total) return;

    closeInscription(true);
    storyPlaying = true;
    if (reliveStoryBtn) {
      reliveStoryBtn.classList.add("is-playing");
      reliveStoryBtn.textContent = "\u2726 Playing our story\u2026";
    }

    var stepIdx = 0;
    function runNextStep() {
      if (!storyPlaying) return;
      if (stepIdx < prog.total) {
        window.LOF.world.replayMemoryAtIndex(stepIdx);
        stepIdx++;
        storyReplayTimer = window.setTimeout(runNextStep, 4100);
      } else {
        stopStoryReplay();
        if (window.LOF.cinema && typeof window.LOF.cinema.triggerBasbosstyStars === "function") {
          window.LOF.cinema.triggerBasbosstyStars("Kol la7za ma3aki heya a7la 7ekaya ya 3omri \u2665");
        }
      }
    }
    runNextStep();
  }

  function handleMemoryProgressChange(found, total) {
    if (!memoryCounterEl) return;
    if (!total || total <= 0) {
      memoryCounterEl.hidden = true;
      if (reliveStoryBtn) reliveStoryBtn.hidden = true;
      return;
    }
    memoryCounterEl.hidden = false;
    var suffix = total === 1 ? "memory" : "memories";
    if (found >= total) {
      memoryCounterEl.textContent = "\u2726 " + found + " / " + total + " " + suffix + " \u2665";
      memoryCounterEl.classList.add("is-complete");
      if (reliveStoryBtn) reliveStoryBtn.hidden = false;
    } else {
      memoryCounterEl.textContent = "\u2726 " + found + " / " + total + " " + suffix;
      memoryCounterEl.classList.remove("is-complete");
      if (reliveStoryBtn) reliveStoryBtn.hidden = true;
    }

    if (found > lastFoundMemories) {
      memoryCounterEl.classList.add("is-pulsing");
      if (counterPulseTimer) window.clearTimeout(counterPulseTimer);
      counterPulseTimer = window.setTimeout(function () {
        if (memoryCounterEl) memoryCounterEl.classList.remove("is-pulsing");
      }, 950);
    }
    lastFoundMemories = found;
  }

  function handleSelectMemoryFlower(mem, sx, sy, foundCount, totalCount, justCompletedAll, fromConstellation) {
    if (!mem) return;
    hideGardenWhisperImmediate();
    if (tooltipEl) tooltipEl.hidden = true;

    // 1. Form twinkling golden star-date constellation in the upper sky!
    if (window.LOF.cinema && typeof window.LOF.cinema.showStarDate === "function") {
      window.LOF.cinema.showStarDate(mem.date);
    }

    // 2. Celebrate across the top typewriter whisper in warm Franco-Arabic when all 6 memories are uncovered!
    if (justCompletedAll && window.LOF.cinema && typeof window.LOF.cinema.showSkyWhisper === "function") {
      window.LOF.cinema.showSkyWhisper("Kol zekra leena maktouba fe el sama de ya 2albe \u2726");
    }

    // 3. Float the luminous golden Date + Subheading card beside/above the bloom
    if (!memoryWhisperEl || !memoryWhisperDate) return;
    if (memoryWhisperEyebrow) {
      memoryWhisperEyebrow.textContent = justCompletedAll
        ? "\u2726 every memory found \u2665"
        : ("\u2726 memory " + ((mem.index || 0) + 1) + " of " + totalCount);
    }
    memoryWhisperDate.textContent = mem.date;
    if (memoryWhisperSub) {
      memoryWhisperSub.textContent = mem.subheading || "";
      memoryWhisperSub.hidden = !mem.subheading;
    }

    var placeBelow = Boolean(fromConstellation || sy < 190);
    memoryWhisperEl.classList.toggle("is-below", placeBelow);

    var padX = Math.min(168, Math.round(window.innerWidth * 0.44));
    var clampedX = Math.min(window.innerWidth - padX, Math.max(padX, sx));
    var clampedY = placeBelow
      ? Math.max(76, Math.min(window.innerHeight - 150, sy))
      : Math.max(175, Math.min(window.innerHeight - 92, sy - 10));

    memoryWhisperEl.style.left = clampedX + "px";
    memoryWhisperEl.style.top = clampedY + "px";
    memoryWhisperEl.hidden = false;
    window.requestAnimationFrame(function () {
      memoryWhisperEl.classList.add("is-open");
    });

    if (memoryHideTimer) window.clearTimeout(memoryHideTimer);
    memoryHideTimer = window.setTimeout(function () {
      memoryWhisperEl.classList.remove("is-open");
      memoryHideTimer = window.setTimeout(function () {
        memoryWhisperEl.hidden = true;
      }, 460);
    }, 6200);
  }

  window.LOF.explorer = {
    init: function () {
      tooltipEl = document.getElementById("hover-tooltip");
      tooltipPhrase = document.getElementById("hover-phrase");
      tooltipLang = document.getElementById("hover-lang");

      gardenWhisperEl = document.getElementById("garden-whisper");
      gardenWhisperText = document.getElementById("garden-whisper-text");

      memoryWhisperEl = document.getElementById("memory-whisper");
      memoryWhisperEyebrow = document.getElementById("memory-whisper-eyebrow");
      memoryWhisperDate = document.getElementById("memory-whisper-date");
      memoryWhisperSub = document.getElementById("memory-whisper-sub");
      memoryCounterEl = document.getElementById("memory-counter");
      reliveStoryBtn = document.getElementById("relive-story-btn");

      if (reliveStoryBtn) {
        reliveStoryBtn.addEventListener("click", function (e) {
          e.stopPropagation();
          startStoryReplay();
        });
      }

      inscEl = document.getElementById("phrase-inscription");
      inscPhrase = document.getElementById("insc-phrase");
      inscTranslit = document.getElementById("insc-translit");
      inscLang = document.getElementById("insc-lang");
      inscNote = document.getElementById("insc-note");
      inscPrevBtn = document.getElementById("insc-prev-btn");
      inscNextBtn = document.getElementById("insc-next-btn");
      inscCloseBtn = document.getElementById("insc-close-btn");

      if (window.LOF.world) {
        window.LOF.world.onHoverPhrase(handleHoverPhrase);
        window.LOF.world.onHoverConstellation(handleHoverConstellation);
        window.LOF.world.onSelectPhrase(function (lang) {
          if (tooltipEl) tooltipEl.hidden = true;
          hideGardenWhisperImmediate();
          hideMemoryWhisperImmediate();
          selectedId = lang.id;
          showInscription(lang);
        });
        window.LOF.world.onSelectGardenFlower(handleSelectGardenFlower);
        window.LOF.world.onSelectMemoryFlower(handleSelectMemoryFlower);
        window.LOF.world.onSkyWish(handleSkyWish);
        window.LOF.world.onMemoryProgressChange(handleMemoryProgressChange);
        window.LOF.world.onBackgroundClick(function () {
          closeInscription(false);
        });

        if (window.LOF.world.getMemoryProgress) {
          var prog = window.LOF.world.getMemoryProgress();
          handleMemoryProgressChange(prog.found, prog.total);
        }
      }

      if (inscPrevBtn) inscPrevBtn.addEventListener("click", function () { stepSelection(-1); });
      if (inscNextBtn) inscNextBtn.addEventListener("click", function () { stepSelection(1); });
      if (inscCloseBtn) inscCloseBtn.addEventListener("click", function () { closeInscription(false); });

      document.addEventListener("keydown", function (e) {
        if (!inscriptionOpen) return;
        if (e.key === "ArrowLeft") stepSelection(-1);
        else if (e.key === "ArrowRight") stepSelection(1);
      });
    },

    reset: function () {
      selectedId = null;
      lastFoundMemories = 0;
      stopStoryReplay();
      if (tooltipEl) tooltipEl.hidden = true;
      hideGardenWhisperImmediate();
      hideMemoryWhisperImmediate();
      if (memoryCounterEl) {
        memoryCounterEl.classList.remove("is-complete");
        memoryCounterEl.classList.remove("is-pulsing");
      }
      if (reliveStoryBtn) {
        reliveStoryBtn.hidden = true;
      }
      closeInscription(true);
    },

    selectLanguage: selectLanguage,
    closeInscription: closeInscription,
    showFloatingHint: showFloatingWhisperText,
    stopStoryReplay: stopStoryReplay,
    hideWhispers: function () {
      stopStoryReplay();
      if (tooltipEl) tooltipEl.hidden = true;
      hideGardenWhisperImmediate();
      hideMemoryWhisperImmediate();
    },

    isInscriptionOpen: function () {
      return inscriptionOpen;
    }
  };
})();
