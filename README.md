# General Purpose Design

A project catalog by Jake Goldsborough in Portland, Oregon. The site is static. Zola builds Markdown and Tera templates, with a shared theme switch and project-specific scripts for interactive exhibits.

## Start here

Use the locked development tools with `nix develop` in a checkout. Alternatively install Zola 0.23.6, Python 3.11 or newer, GNU Make, Ruff 0.16, Node 24 for syntax checks and browser tests, ImageMagick 7 for asset work and GNU tar with gzip for packaging. Caddy is optional for serving a release.

Place Manufaktur-A-60-fonts-family.zip and Wilco-Loft-Sans.zip in ../fonts/ or install the WOFF2 files listed in scripts/webfonts.sha256. Keep Mainline-Bundle-1.4.zip in ~/Downloads or set BUNDLE to its path. For Soft Serve, place `GPD-Soft-Serve.zip` in `~/Downloads/` and `Atkinson-Hyperlegible-Font-Print-and-Web-2020-0514.zip` in `../fonts/`. Run from this directory.

    make setup
    make dev

Open http://127.0.0.1:1111/ and stop with Ctrl+C. If the port is occupied use `zola serve --port 1112` after setup. Restart the server after changing data/services.toml. Serve public/ over HTTP for production review because paths are rooted at the domain.

## Workbench

| Command | Result |
| --- | --- |
| make setup | Install and verify webfonts and validate identifiers |
| make preview | Build a temporary copy with drafts and serve it on port 14131 |
| make proof | Serve public/ with the custom 404 on port 14125 |
| make project SLUG=example-project | Scaffold an unpublished Markdown project |
| make optimize | Rebuild responsive and social variants of the locomotive and the dining car |
| make fmt or make format | Format Python helpers |
| make lint | Check Python formatting, lint, JS syntax and local Zola links |
| make build | Generate public/ |
| make test | Build, check output, and publish a second project in a disposable directory |
| make check | Lint and test |
| make screenshots | Exercise the browser and update proofs in docs/screenshots |
| make release-check | Validate the local candidate and release prerequisites |
| make release | Generate the local deployment archive and SHA-256 in dist/ |
| make clean | Remove generated public/ and dist/ |

For browser checks supply playwright-core 1.65.1 and its matching Chromium. In an isolated directory install with npm, run its playwright-core install chromium command and set NODE_PATH to that directory’s node_modules. No Node code runs on the web server. Browser checks start a temporary loopback server on port 14123.

## Soft Serve

Use `make dev` for live edits. Run `make proof` to build and serve `public/` at http://127.0.0.1:14125/ with the custom 404. Rebuild after edits. For an alternate kit or port, run `make build SOFT_KIT=/path/to/GPD-Soft-Serve.zip` followed by `python3 scripts/proof.py --port 14130`. See [font handling](docs/typography.md).

Run `make check` for the build and link checks. With the browser prerequisites above, `make screenshots` runs the interaction checks and captures both themes. Point `CHROMIUM` at an installed executable if needed. For example, to run the same manual checks against a running local proof, use the following from the checkout.

    node scripts/soft.cjs

### Project briefs

Run `make preview` to review the catalog with drafts at http://127.0.0.1:14131/projects/. Restart after editing. Use `make check` to verify the public build, links, draft isolation and download manifest.

Edit `static/brief.md` for the studio method at `/brief/` and its Markdown download. Edit `static/brief.toml` for the versioned machine-readable standard. For the first example, open `/projects/mainline-coffee/`. The shorter `/projects/mainline/` redirects there. See [the project model](docs/content.md) and [the design decision](docs/decisions/007-project-briefs.md).

Setup assembles `static/downloads/mainline-1.0.zip` and its SHA-256 file from the reviewed list in `scripts/identity.py`. Keep the generated files out of Git. Run setup again when changing the marks, PDF proofs or `standards.txt`.

### Edit project notes

Run `make setup` and `zola serve --drafts`, then open `/projects/`. Notes in `content/field-notes/` and exercises in its `lessons/` folder use `extra.project` to match a GP number. Set a unique path under that project and keep the draft flag until review. See [project navigation](docs/decisions/006-field-notes.md).

### Edit the manual

The live guide at `/patterns/` uses `templates/patterns.html`, shared type styles in `static/soft/site.css` and guide layout and measurements in `static/soft/patterns.css` and `patterns.js`.

Copy a page in `content/examples/`. Use a unique filename, title, description and weight. Set the folio, reader problem, next URL and action in the extra fields. The section index lists its pages in weight order. Add a route to `scripts/soft.cjs` and `scripts/test_site.py`. Pages use normal directory URLs. For a standalone chapter follow `content/manual.md`.

## Project map

Start with docs/adding-projects.md. See docs/content.md for metadata, docs/components.md for templates, docs/typography.md for fonts, and docs/deployment.md for Caddy, release verification and rollback. The design record is in docs/identity.md and docs/decisions. Release notes are in CHANGELOG.md. Merging to main publishes to GitHub Pages after checks pass.

## GP-003 · General Purpose Design

Preview the draft with `make setup && zola serve --drafts`. Open the project index at `http://127.0.0.1:1111/projects/` and select General Purpose Design. The illustrated studio starts at `/projects/general-purpose-design/`. The earlier field manual cover is at `/projects/general-purpose-design/study/`. Regular builds omit the draft and its chapters.

The project record, artwork, styles, script and plain text brief live in `content/projects/general-purpose-design/`. Edit `brief.txt` once for the rendered text and download. The chapters live in `content/exhibits/general-purpose-design/`. Keep the draft flags in the project record and exhibit section in sync.

To add a pattern, copy `patterns/failure.md` within that exhibit. Give it a unique path under the project, title, weight, reader problem, next URL and action label. Explain the situation, decision, counterexample, tradeoff and test. The index lists patterns by weight. Add the route to `scripts/test_site.py` and `scripts/manual.cjs`.

Run `make check` and `make screenshots`. These use temporary builds for draft checks. Set `CHROMIUM` to use a local Chromium executable or `PROOFS` to change the screenshot directory. See [the design decision](docs/decisions/004-field-manual.md) for sources and visual choices.
