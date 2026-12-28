# Local Fonts (Optional)

This website is designed to work **100% offline** with zero network requests. By default, `css/fonts.css` uses carefully curated serif, monospace, and sans-serif font stacks sourced from locally installed system fonts via `local()`.

## Adding Custom Bundled Fonts

If you want identical typography across every device using your own `.woff2` font files (for example, *Cormorant Garamond* and *JetBrains Mono*):

1. Place your `.woff2` font files in this `assets/fonts/` folder.
2. Open `css/fonts.css` and uncomment the `@font-face` template at the bottom of the file, matching your filenames.
3. Reload the page. No internet connection or CDN is required.
