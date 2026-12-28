/**
 * THE LANGUAGE OF FLOWERS — Scene 04: The Personal Letter
 * Deckled aged parchment over the softly breathing night garden,
 * placeholder-safe content resolution, typewriter reveal, and screen-reader copy.
 */
(function () {
  window.LOF = window.LOF || {};

  var srFullEl = null;
  var typedEl = null;
  var revealBtn = null;
  var continueBtn = null;

  var segments = [];
  var segIndex = 0;
  var charIndex = 0;
  var caretEl = null;
  var timerId = null;
  var finished = false;

  function clearTimer() {
    if (timerId !== null) {
      window.clearTimeout(timerId);
      timerId = null;
    }
  }

  function parsePersonalization() {
    var get = window.LOF.content ? window.LOF.content.get : function (k) { return (window.LOF_PERSONALIZATION || {})[k] || ""; };
    var greeting = String(get("LETTER_GREETING"));
    var bodyRaw = String(get("PERSONAL_LETTER_BODY"));
    var paragraphs = bodyRaw
      .split(/\r?\n\s*\r?\n/)
      .map(function (s) { return s.trim(); })
      .filter(Boolean);

    var sigRaw = String(get("LETTER_SIGNATURE"));
    var sigParts = sigRaw.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
    var signoff = sigParts.length > 1 ? sigParts.slice(0, -1).join(" ") : "";
    var signer = sigParts.length > 0 ? sigParts[sigParts.length - 1] : "";

    return {
      greeting: greeting,
      paragraphs: paragraphs,
      signoff: signoff,
      signer: signer
    };
  }

  function buildDOM() {
    var data = parsePersonalization();

    if (srFullEl) {
      srFullEl.textContent = "";
      var g = document.createElement("p");
      g.textContent = data.greeting;
      srFullEl.appendChild(g);

      data.paragraphs.forEach(function (para) {
        var pe = document.createElement("p");
        pe.textContent = para;
        srFullEl.appendChild(pe);
      });

      var sig = document.createElement("p");
      sig.textContent = (data.signoff ? data.signoff + " " : "") + data.signer;
      srFullEl.appendChild(sig);
    }

    if (!typedEl) return;
    typedEl.textContent = "";
    segments = [];

    function addSegment(el, fullText, endPause) {
      var tn = document.createTextNode("");
      el.appendChild(tn);
      segments.push({
        container: el,
        node: tn,
        text: fullText,
        endPause: endPause || 280
      });
    }

    var greetEl = document.createElement("p");
    greetEl.className = "letter-greeting";
    typedEl.appendChild(greetEl);
    addSegment(greetEl, data.greeting, 420);

    data.paragraphs.forEach(function (para) {
      var pEl = document.createElement("p");
      pEl.className = "letter-paragraph";
      typedEl.appendChild(pEl);
      addSegment(pEl, para, 360);
    });

    var sigWrap = document.createElement("div");
    sigWrap.className = "letter-signature";
    if (data.signoff) {
      var offEl = document.createElement("span");
      offEl.className = "letter-signoff";
      sigWrap.appendChild(offEl);
      addSegment(offEl, data.signoff, 240);
    }
    if (data.signer) {
      var nameEl = document.createElement("span");
      nameEl.className = "letter-signer";
      sigWrap.appendChild(nameEl);
      addSegment(nameEl, data.signer, 160);
    }
    typedEl.appendChild(sigWrap);

    caretEl = document.createElement("span");
    caretEl.className = "type-caret";
  }

  function finishTyping() {
    clearTimer();
    finished = true;
    for (var i = 0; i < segments.length; i++) {
      segments[i].node.nodeValue = segments[i].text;
    }
    if (caretEl && caretEl.parentNode) {
      caretEl.parentNode.removeChild(caretEl);
    }
    if (revealBtn) revealBtn.hidden = true;
    if (continueBtn) continueBtn.hidden = false;
  }

  function tickTypewriter() {
    if (finished) return;
    if (segIndex >= segments.length) {
      finishTyping();
      return;
    }

    var seg = segments[segIndex];
    if (charIndex === 0 && caretEl) {
      seg.container.appendChild(caretEl);
    }

    if (charIndex < seg.text.length) {
      var ch = seg.text.charAt(charIndex);
      seg.node.nodeValue += ch;
      charIndex += 1;

      var delay = 28;
      if (ch === "." || ch === "!" || ch === "?") delay = 220;
      else if (ch === "," || ch === ";" || ch === "—" || ch === ":") delay = 140;
      else if (ch === "\n") delay = 180;

      timerId = window.setTimeout(tickTypewriter, delay);
    } else {
      var pause = seg.endPause;
      segIndex += 1;
      charIndex = 0;
      timerId = window.setTimeout(tickTypewriter, pause);
    }
  }

  window.LOF.letter = {
    init: function () {
      srFullEl = document.getElementById("letter-sr-full");
      typedEl = document.getElementById("letter-typed");
      revealBtn = document.getElementById("reveal-letter-btn");
      continueBtn = document.getElementById("letter-continue-btn");

      if (revealBtn) {
        revealBtn.addEventListener("click", function () {
          finishTyping();
        });
      }

      if (continueBtn) {
        continueBtn.addEventListener("click", function () {
          window.LOF.scenes.go("final");
        });
      }

      buildDOM();
    },

    enter: function () {
      clearTimer();
      finished = false;
      segIndex = 0;
      charIndex = 0;
      if (window.LOF.audio) window.LOF.audio.revealControl();

      buildDOM();

      var instant = window.LOF.testmode && window.LOF.testmode.isSkipOrReduced();
      if (instant) {
        finishTyping();
        return;
      }

      if (revealBtn) revealBtn.hidden = false;
      if (continueBtn) continueBtn.hidden = true;

      timerId = window.setTimeout(tickTypewriter, 520);
    },

    leave: function () {
      clearTimer();
    },

    reset: function () {
      clearTimer();
      finished = false;
      segIndex = 0;
      charIndex = 0;
      buildDOM();
      if (revealBtn) revealBtn.hidden = false;
      if (continueBtn) continueBtn.hidden = true;
    }
  };
})();
