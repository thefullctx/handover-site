# handover-site

The landing page for [Handover](https://github.com/thefullctx/handover): see
something, press one hotkey, and hand it to the AI agent you already have
running.

Live at **https://thefullctx.github.io/handover-site/**

## What's here

A single static page, no build step:

- `index.html`: the page, with its CSS and the working sample of the Handover
  window inline. Sample replies are written into the page; nothing is sent.
- `sunrise.js`: the animated sunrise behind the header and the closing section,
  drawn in WebGL. It stops when it is off screen, when the pause button is
  pressed, and for people who ask for reduced motion.
- `assets/`: fonts and icons, taken from the brand kit in the main repo
  (`brand/`), plus `sunrise.jpg` (the still picture, also shown when WebGL is
  missing) and `og-image.png` (the share image).

The download buttons point at a fixed release, and the page swaps in the newest
macOS zip from GitHub when it loads. Update the fixed link now and then.

To work on it, serve the folder and open http://localhost:8000:

```bash
python3 -m http.server 8000
```

## Deploying

GitHub Pages serves the `main` branch as is (`.nojekyll` turns off Jekyll
processing). Pushing to `main` publishes.

## License

MIT, like Handover itself. The Geist and Geist Mono fonts in `assets/` are under
the SIL Open Font License (`assets/OFL.txt`).
