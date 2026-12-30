# General Purpose Design

A project catalog by Jake Goldsborough in Portland, Oregon. The site is static. Zola builds Markdown and Tera templates, with a shared theme switch and project-specific scripts for interactive exhibits.

## Start here

Use the locked development tools with `nix develop` in a checkout. Alternatively install Zola 0.23.6, Python 3.11 or newer, GNU Make, Ruff 0.16, Node 24 for syntax checks and browser tests, ImageMagick 7 for asset work and GNU tar with gzip for packaging. Caddy is optional for serving a release.

Place Manufaktur-A-60-fonts-family.zip and Wilco-Loft-Sans.zip in ../fonts/ or install the WOFF2 files listed in scripts/webfonts.sha256. Keep the licensed Flyrail.zip in ../fonts/ or set BUNDLE to its path. For Soft Serve, place `GPD-Soft-Serve.zip` in `~/Downloads/` and `Atkinson-Hyperlegible-Font-Print-and-Web-2020-0514.zip` in `../fonts/`. Run from this directory.

    make setup
    make dev

Open http://127.0.0.1:1111/ and stop with Ctrl+C. If the port is occupied use `zola serve --port 1112` after setup. Restart the server after changing data/services.toml. Serve public/ over HTTP for production review because paths are rooted at the domain.

## Workbench

| Command | Result |
| --- | --- |
| make setup | Install and verify webfonts and validate identifiers |
| make preview | Preview drafts, Mainline and Live Noods together on port 14131 |
| make proof | Preview the published catalog and both local sites on port 14125 |
| make project SLUG=example-project | Scaffold an unpublished Markdown project |
| make optimize | Rebuild responsive and social variants of the locomotive and the dining car |
| make fmt or make format | Format Python helpers |
| make lint | Check Python formatting, lint, JS syntax and local Zola links |
| make build | Generate public/, dist/mainline/ and dist/live-noods/ |
| make storefront | Build the standalone Mainline site in dist/mainline/ |
| make venue | Build the standalone Live Noods site in dist/live-noods/ |
| make test | Build, check output, and publish a second project in a disposable directory |
| make check | Lint and test |
| make screenshots | Exercise the browser and update proofs in docs/screenshots |
| make release-check | Validate the local candidate and release prerequisites |
| make release | Generate the local deployment archive and SHA-256 in dist/ |
| make clean | Remove generated public/ and dist/ |

For browser checks supply playwright-core 1.65.1 and its matching Chromium. In an isolated directory install with npm, run its playwright-core install chromium command and set NODE_PATH to that directory’s node_modules. No Node code runs on the web server. Browser checks start a temporary loopback server on port 14123.

## GitHub Pages

`make build` places the studio and both working projects in `public/`. The Pages workflow serves `/mainline/` and `/live-noods/` under the studio domain. The independent builds in `dist/` still target their own origins. Use `make proof` to inspect the combined production output locally.

## Mainline Coffee

Use `make preview` to review both sites on **one local server**. Open http://127.0.0.1:14131/projects/mainline-coffee/ and select **View the site**, or open http://127.0.0.1:14131/mainline/ directly. Stop with Ctrl+C and restart after edits. The preview combines temporary builds and gives each site its own 404. The GPD development server from `make dev` handles the studio alone.

Run `make storefront` to generate the independent static site in `dist/mainline/`. The two sites use verified Flyrail Medium, Condensed and Wide webfonts and Atkinson Hyperlegible. The combined proof also uses the studio’s Berkeley Mono. The independent site falls back to system monospace. To inspect the independent output, serve that directory at the root of a local HTTP origin. Set `MAINLINE_URL` to override the standalone canonical origin. The intended hostname is `mainline.generalpurpose.design`. The GPD brief’s production link is set in `content/projects/mainline-coffee/index.md`.

Edit `storefront/content/` for editorial pages and `data/services.toml` for coffees. The storefront build stages the selected artwork, theme controls and product pages in a temporary tree. The catalog and demo cart use the same data. Cart choices are local to this browser. The store never processes orders.

Run `make check` for both builds, links, identity checks and the asset manifest. Run `make screenshots` with the browser prerequisites above for keyboard navigation, cart updates, theme isolation, reloading, mobile and print proofs. See [the storefront decision](docs/decisions/008-mainline-storefront.md).

## Live Noods

Use the same `make preview` server for [Design Brief 002](http://127.0.0.1:14131/projects/live-noods/) and the [venue](http://127.0.0.1:14131/live-noods/). The menu, tonight’s bill and souvenirs have separate pages. Their former studio URLs redirect to the venue. The studio’s `make dev` server alone does not mount the standalone sites.

Edit the brief in `content/projects/live-noods/` and `templates/live-noods.html`. Edit the restaurant in `venue/`. Both read `data/noods.toml` and use the original project artwork. Run `make venue` to build the restaurant or `node scripts/noods.cjs` to exercise the combined preview with the browser dependencies above. See [the split](docs/decisions/010-live-noods-brief.md).

## Soft Serve

Use `make dev` for live edits. Run `make proof` to build and serve `public/` at http://127.0.0.1:14125/ with the custom 404. Rebuild after edits. For an alternate kit or port, run `make build SOFT_KIT=/path/to/GPD-Soft-Serve.zip` followed by `python3 scripts/proof.py --port 14130`. See [font handling](docs/typography.md).

Run `make check` for the build and link checks. With the browser prerequisites above, `make screenshots` runs the interaction checks and captures both themes. Point `CHROMIUM` at an installed executable if needed. For example, to run the same manual checks against a running local proof, use the following from the checkout.

    node scripts/soft.cjs

### Project briefs

Run `make preview` to review the catalog with drafts at http://127.0.0.1:14131/projects/. Restart after editing. Use `make check` to verify the public build, links, draft isolation and download manifest.

Edit `static/brief.md` for the studio method at `/brief/` and its Markdown download. Edit `static/brief.toml` for the versioned machine-readable standard. For the first example, open `/projects/mainline-coffee/`. The shorter `/projects/mainline/` redirects there. See [the project model](docs/content.md) and [the design decision](docs/decisions/007-project-briefs.md).

Setup keeps the original identity archive in `dist/history/` for local reference. The Flyrail 1.5 brief has no downloadable kit pending rights review. Keep private archives outside both web roots. See [the Flyrail decision](docs/decisions/009-flyrail.md).

### Edit project notes

Run `make setup` and `zola serve --drafts`, then open `/projects/`. Notes in `content/field-notes/` and exercises in its `lessons/` folder use `extra.project` to match a GP number. Set a unique path under that project and keep the draft flag until review. See [project navigation](docs/decisions/006-field-notes.md).

### Edit the manual

The live guide at `/patterns/` uses `templates/patterns.html`, shared type styles in `static/soft/site.css` and guide layout and measurements in `static/soft/patterns.css` and `patterns.js`.

Copy a page in `content/examples/`. Use a unique filename, title, description and weight. Set the folio, reader problem, next URL and action in the extra fields. The section index lists its pages in weight order. Add a route to `scripts/soft.cjs` and `scripts/test_site.py`. Pages use normal directory URLs. For a standalone chapter follow `content/manual.md`.

## Project map

Start with docs/adding-projects.md. See docs/content.md for metadata, docs/components.md for templates, docs/typography.md for fonts, and docs/deployment.md for Caddy, release verification and rollback. The design record is in docs/identity.md and docs/decisions. Release notes are in CHANGELOG.md. Merging to main publishes to GitHub Pages after checks pass.

See [optional static analytics](analytics/README.md) for new Moist sites.

## GP-003 · General Purpose Design

Preview the draft with `make setup && zola serve --drafts`. Open the project index at `http://127.0.0.1:1111/projects/` and select General Purpose Design. The studio brief starts at `/projects/general-purpose-design/`. Its live preview opens the real homepage. Follow Projects back to GP–003 to see the brief inside itself. Use Start over to return the preview to the homepage. The earlier field manual cover is at `/projects/general-purpose-design/study/`. Regular builds omit the draft and its chapters.

The project record, artwork, styles, script and plain text brief live in `content/projects/general-purpose-design/`. Edit `brief.txt` once for the rendered text and download. The chapters live in `content/exhibits/general-purpose-design/`. Keep the draft flags in the project record and exhibit section in sync.

To add a pattern, copy `patterns/failure.md` within that exhibit. Give it a unique path under the project, title, weight, reader problem, next URL and action label. Explain the situation, decision, counterexample, tradeoff and test. The index lists patterns by weight. Add the route to `scripts/test_site.py` and `scripts/manual.cjs`.

Run `make check` and `make screenshots`. These use temporary builds for draft checks. Set `CHROMIUM` to use a local Chromium executable or `PROOFS` to change the screenshot directory. See [the design decision](docs/decisions/004-field-manual.md) for sources and visual choices.
