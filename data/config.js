/**
 * THE LANGUAGE OF FLOWERS — Default Configuration & Test-Mode Defaults
 *
 * Visitors see the normal experience with everything below set to its defaults.
 * Override at runtime via URL query parameters for local testing:
 *   ?test=1          Show discreet developer controls (bottom-left)
 *   ?music=0         Disable ambient audio
 *   ?particles=0     Disable particles (also accepts: low | full)
 *   ?skip=1          Instant blooms, instant letter, short transitions
 *   ?reset=1         Clear saved phrase discovery progress on load
 *   ?scene=garden    Jump directly to: envelope | garden | explorer | letter | final
 *   ?discover=all    Mark all 143 phrases as discovered
 */
window.LOF_CONFIG = {
  test: false,
  music: true,
  particles: "full", // "0" | "low" | "full"
  skip: false,
  reset: false,
  scene: "envelope",
  discoverAll: false
};
