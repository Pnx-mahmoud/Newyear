# Ambient Audio Asset

## Included Original Track

`ambient.wav` is an original, royalty-free ambient pad synthesized locally by `tools/generate_ambient.py` using only Python's standard library. You can regenerate it at any time with:

```
python tools/generate_ambient.py
```

## Replacing With Your Own `ambient.mp3`

`index.html` checks `assets/audio/ambient.mp3` **first**, then falls back to `assets/audio/ambient.wav`.

To use your own instrumental track:

1. Obtain an original or properly licensed instrumental MP3 file (do not use copyrighted commercial music without permission).
2. Save it as:
   `assets/audio/ambient.mp3`
3. Reload the website. The browser will automatically pick up `ambient.mp3` with smooth fade-in and fade-out.

## Missing Audio Behavior

If both `ambient.mp3` and `ambient.wav` are removed, the website automatically detects the missing audio, hides the sound toggle quietly without console errors, and continues functioning normally.
