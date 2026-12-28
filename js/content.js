/**
 * THE LANGUAGE OF FLOWERS — Placeholder-Safe Content Resolver
 * Guarantees visitors never see raw development placeholders.
 */
(function () {
  window.LOF = window.LOF || {};

  var FALLBACKS = {
    ENVELOPE_LABEL: "FOR YOU",
    ENVELOPE_CAPTION: "Someone planted a little something for you.",
    SITE_TITLE: "THE LANGUAGE OF FLOWERS",
    GARDEN_SUBTITLE: "I grew this garden so the year could end with you in it.",
    LETTER_GREETING: "My dearest,",
    PERSONAL_LETTER_BODY:
      "2abl ma el sana de te5las, kont 3ayez a2olek enek mesh bas 7ob 7ayati, enti a7la 7aga 7asaletli fe el donya. Enti 5aleeti 2026 agmal sana fe 7ayati b kol la7za 3eshnaha sawa, w wa3d meni eni 3omri ma haseebek mahma 7asal.\n\nWhatever 2027 brings, I only want to go through it beside you.",
    LETTER_SIGNATURE: "With all my love,\nMahmoud",
    FINAL_PERSONAL_MESSAGE: "Stay with me."
  };

  var DEFAULT_GARDEN_NOTES = [
    "El warda de fata7et awl ma de7ekti ya 7abebti \u2665",
    "Kol warda hena shaheda 3ala a7la ayam 3eshnaha sawa.",
    "De ma7goza le a7la kharoga w safareya gaya leena sawa \u2726",
    "El warda de 3ashan el mokalmat el tawela ele mabneshba3sh menha.",
    "Lessa sawtek a7la 'alo' basma3ha fe youmi ya ro7i.",
    "Mazrou3a makhsous lel ayam ele betkooni ta3bana feeha 3ashan tefara7ek.",
    "El warda de mestaneya 2027 3ashan nebd2ha sawa \u2726",
    "Enti 7awelti el layali el 3adeya le 7aga kolaha nour.",
    "Kol leila hadya beteb2a adfa lama bafakar feeki ya 2albe \u2665",
    "7ata fe a3tma el layali, kol warda hena betmeel na7yetek.",
    "3ashan el la7azat el soghayara el 7elwa ele m7dsh ye3rafha gheerna.",
    "Kont hazra3 alf ghenena kaman bas 3ashan ashoof de7ketek ya 3oyouni.",
    "Kol ma basma3 el oghneya de, 2albe beyroo7 leeki 3ala tool.",
    "Fe masha3er akbar men en logha wa7da tekafeeha \u2014 3ashan keda ketabthalek b 143 logha.",
    "El warda de shaayla nourha makhsous leeki el leila \u2726",
    "Enti a7la makan 2albe beyerta7 feeh ya 3omri \u2665",
    "3ashan kol khatwa 2arabetna men ba3d men awl youm.",
    "El warda de fakra awl nazra w awl kelma benna.",
    "Hafdal a5tarek fe kol fasl w b kol loghat el donya.",
    "7ata el bar3om el hadi da beyetfata7 3ala dafa kalamek.",
    "Metshaleen fe nour el negoom le kol el snin el gaya sawa \u2726",
    "Kol warda fe el ghenena de 7afza esmek ya Basbossty \u2665",
    "Fanous soghayar menawar fe el leil 3ashan 3oyounek bas.",
    "Fe la7azat mabtentseesh abadan \u2014 betedrab gedoorha fe el alb w te3eesh."
  ];

  var DEFAULT_MEMORY_DATES = [
    { date: "24/01", subheading: "awl mara ashoofk" },
    { date: "20/02", subheading: "ur birthday" },
    { date: "08/04", subheading: "awl mara netkalem" },
    { date: "23/04", subheading: "el youm ele ertbtna feeh" },
    { date: "25/04", subheading: "awl mara 2oltlk b7bk" },
    { date: "07/05", subheading: "awl call m3ake" }
  ];

  var SKY_WISH_NOTES = [
    "Omneya leena tayra fe el sama: nefdal sawa tool el 3omr \u2726",
    "Ya rab kol negma el leila tefakarek ad eh ba7ebek ya ro7i \u2726",
    "Omneya gedida le kol el ayam el 7elwa ele mestaneyana fe 2027 \u2726",
    "Ta7t nafs el amar, dayman ma3aki mahma 7asal \u2726",
    "Kol negma betewa2a3 el leila betenzil tenawar ghenentek ya 2albe \u2726",
    "2etmanet omneya\u2026 w kol omneyati fe el donya enti \u2665"
  ];

  var GIFT_FALLBACKS = {
    her: "Bassant",
    nickname: "Basbossty",
    me: "Mahmoud",
    secret: "Fe tawari5 ghalya 3alena mestakhabeya gowa ward el ghenena ya 7abebti \u2726 Elmesi el ward 3ashan tela2eehom kolohom.",
    promise: "Wa3di leeki fe 2027: afdal a5tarek kol youm, w akoon dayman sanadek w amaanek ya 7abebti \u2665",
    firstSawISO: "2026-01-24",
    togetherSinceISO: "2026-04-23"
  };

  var PERSONAL_KEYS = [
    "LETTER_GREETING",
    "PERSONAL_LETTER_BODY",
    "LETTER_SIGNATURE",
    "FINAL_PERSONAL_MESSAGE"
  ];

  function isUnset(v) {
    if (typeof v !== "string") return true;
    var trimmed = v.trim();
    if (!trimmed) return true;
    if (/^\s*\[[\s\S]*\]\s*$/.test(trimmed)) return true;
    if (/\[(YOUR|WRITE|GREETING|SIGN-OFF|SEPARATE)/i.test(trimmed)) return true;
    return false;
  }

  window.LOF.content = {
    FALLBACKS: FALLBACKS,

    isUnset: isUnset,

    get: function (key) {
      var p = window.LOF_PERSONALIZATION || {};
      var val = p[key];
      if (!isUnset(val)) {
        return val.trim();
      }
      return FALLBACKS[key] || "";
    },

    getGardenNotes: function () {
      var p = window.LOF_PERSONALIZATION || {};
      if (Array.isArray(p.HIDDEN_GARDEN_NOTES) && p.HIDDEN_GARDEN_NOTES.length > 0) {
        var clean = p.HIDDEN_GARDEN_NOTES.filter(function (n) { return !isUnset(n); });
        if (clean.length > 0) return clean;
      }
      return DEFAULT_GARDEN_NOTES;
    },

    getMemoryDates: function () {
      var p = window.LOF_PERSONALIZATION || {};
      var raw = Array.isArray(p.MEMORY_DATES) ? p.MEMORY_DATES : DEFAULT_MEMORY_DATES;
      var out = [];
      for (var i = 0; i < raw.length; i++) {
        var item = raw[i];
        if (!item || typeof item !== "object") continue;
        if (isUnset(item.date)) continue;
        out.push({
          index: out.length,
          date: String(item.date).trim(),
          subheading: isUnset(item.subheading) ? "" : String(item.subheading).trim()
        });
      }
      return out;
    },

    getSkyWishes: function () {
      return SKY_WISH_NOTES;
    },

    getGift: function (key) {
      var g = window.GIFT || {};
      var val = g[key];
      if (!isUnset(val)) {
        return String(val).trim();
      }
      return GIFT_FALLBACKS[key] || "";
    },

    unconfigured: function () {
      var p = window.LOF_PERSONALIZATION || {};
      var list = [];
      for (var i = 0; i < PERSONAL_KEYS.length; i++) {
        if (isUnset(p[PERSONAL_KEYS[i]])) {
          list.push(PERSONAL_KEYS[i]);
        }
      }
      return list;
    }
  };
})();
