# Proof-of-Control

A static, illustrated guide to the [Proof-of-Control standard](https://advancedaisociety.org/proof-of-control). The page, diagram geometry, directory, and chapter links are generated at build time. All fonts and artwork are local.

## Run locally

Use Node.js 22.12 or later. Run `npm ci` and `npm run dev`. Open the URL printed by Vite. The development server rebuilds after changes to `src/`, `public/`, or `data/`.

Run `npm test` with Chrome installed. To use another Chromium executable, set `CHROME_PATH` to its path. The tests start a local server and cover routing, keyboard controls, accessibility, layout, signature checks, and directory filters.

## Build and deploy

The [GitHub Pages demo](https://smunshi.net/poc-aas--web-demo/) rebuilds on pushes to `main` via `.github/workflows/pages.yml`. The workflow publishes only `dist/`. The default build puts a `noindex` tag in the HTML of every page. Anyone with the link can still view the demo.

The build versions the stylesheet, homepage animation and share image URLs by file content. All four pages include Open Graph and X card tags in the initial HTML. Each uses its page title and description with the shared 1200 × 630 flight recorder illustration in `public/proof-of-control.png`. The demo address lives in `src/discovery.mjs`.

Run `npm ci` and `npm run build`, then serve the contents of `dist/` over HTTPS. The build needs access to GitHub for the official FAQ. Use a static host that serves each directory’s `index.html`. Links are relative so the site can live at the root or under `/poc-aas--web-demo/`. The deployed site needs no server-side application. Use `npm run preview` to check an existing build.

## Launch build

When the launch domain is confirmed, replace the example address with its HTTPS root.

```sh
npm run build:launch -- https://proof-of-control.example/
```

This builds a separate `dist-launch/` directory locally. It omits the demo's `noindex` tag, updates the sharing URLs and generates `sitemap.xml`, `robots.txt` and `llms.txt`. Serve that directory at the domain root so crawlers can find `/robots.txt`. The command does not deploy or change the GitHub Pages demo.

## Official FAQ

Every build fetches the [official Markdown](https://github.com/LFDT-ProofOfControl/ov-poc-standard/blob/master/docs/faq.md) and its light and dark diagrams. `src/faq.mjs` renders the numbered questions and answers with Markdown-it, preserves their order, groups them under four headings, and resolves repository links on GitHub. The original site's tier links go to the same chapter as the Standard page. The published FAQ works without JavaScript.

The FAQ page also embeds a [Schema.org FAQPage](https://schema.org/FAQPage) as JSON-LD in its HTML head. The same parsed Markdown supplies the visible answers and their plain text, including links’ labels, tables and code. The tests compare every question and answer against the page.

If the source is unavailable after three attempts, a question is missing or the diagram format is unrecognized, check the upstream file and rerun the Pages workflow. A failed build leaves the previous deployment in place. To refresh after an upstream change, run the workflow manually or push to `main`.

## Edit

- `src/layout.mjs` contains shared navigation, page metadata, and official URLs.
- `src/home.mjs` contains the overview, GitHub resources, [talk chapter links](https://advancedaisociety.org/proof-of-control#talks) and contribution links. The comment notice comes from `src/layout.mjs`. After December 31, 2026 in the visitor’s time zone, the invitation disappears and the draft stays available.
- `src/timeline.mjs` renders the four stages and their illustrations, based on [How Proof-of-Control works](https://advancedaisociety.org/proof-of-control#how-it-works).
- `src/pages.mjs` builds the standard and contributor directory.
- `public/voices.js` rotates the six entries in `data/perspectives.json` on the Contributors page. Once a slide settles, it stays for two seconds plus 0.4 seconds per word, with a nine-second minimum. Readers can pause, step through with the arrow keys or swipe. Reduced motion starts paused and changes slides instantly.
- `data/standard.json` maps the ten chapters to the [project repository](https://github.com/LFDT-ProofOfControl/ov-poc-standard). The [public working draft](https://docs.google.com/document/d/1EiiGDwLXvMxoSHp3Ru56AhR2u9gNd-6Fjs_CKZ4kU-w/edit?tab=t.uxpkscqh0nij) is v1.0. The repository still uses the `0.1/en` directory. Check chapter paths when the repository is updated.
- Each build reads `data/proof-of-control-contributors.csv` for the directory, the homepage postage stamp and the six review board portraits under “Get involved”. The stamp uses one list of links at every screen size. The perforated edge comes from `public/postage.svg`. See [the directory notes](data/README.md). The official Google Forms application requires Google sign-in.
- `src/figure.mjs` draws a gateway terminal, an exploded flight recorder and a receipt printer using the MIT-licensed Anatomy geometry helpers in `src/vendor/anatomy/`.
- `public/flow.js` opens with a denied delete. On the copy, DENIED stays visible for 1.5 seconds, changes to ALLOWED over one second and holds for two seconds. The copy stays visible alongside the gateway denial as the verifier prints the invalid signature. The copy and receipt clear together before the gateway changes. An allowed read with a valid signature follows, then the loop repeats. Each receipt stays readable for about 5.6 seconds, including the four-second hold. Pause freezes the hold and the animation. Reduced motion shows the altered record result.
- `public/advanced-ai-society.png` is the unmodified [Advanced AI Society black wordmark](https://advancedaisociety.org/logos/png/advanced-ai-society-logo-black-medium-1193px.png) from its [press kit](https://advancedaisociety.org/brand).
- `public/lfdt-horizontal-color.svg` is the unmodified [LF Decentralized Trust wordmark](https://advancedaisociety.org/logos/partners/lfdt-horizontal-color.svg) from the project page. It matches the [foundation’s artwork](https://github.com/LF-Decentralized-Trust/artwork).
- `public/style.css` and `public/app.js` provide styling and interaction. Font licenses are in `public/fonts/`. The GitHub glyph comes from [Simple Icons](https://simpleicons.org/).

## Animation scope

The browser generates a temporary ECDSA key pair. A simulated gateway allows the read and blocks deletion. The recorder signs both sample events. The verifier uses the public key to check each record. Altering a decision changes only the copy presented to the verifier. The original decision and signature stay intact.

The demo illustrates record integrity. It never reads files, connects to an agent, or proves a real event occurred. Web Crypto signing requires HTTPS or localhost. If the browser cannot sign or verify the record, the receipt says “UNVERIFIED” and its accessible description includes “Signature verification unavailable.” For the standard’s evidence requirements see [Chapter 7](https://github.com/LFDT-ProofOfControl/ov-poc-standard/blob/master/0.1/en/0x10-C07-Evidence-Generation-and-Properties.md) and [the four tiers in Chapter 8](https://github.com/LFDT-ProofOfControl/ov-poc-standard/blob/master/0.1/en/0x10-C08-Verifiability-Tiers.md).
