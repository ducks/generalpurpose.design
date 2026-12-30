# General Purpose Design

A design catalog by Jake Goldsborough in Portland, Oregon. The site is static. Zola builds Markdown and Tera templates, with a shared theme switch and project-specific scripts for interactive exhibits.

## Start here

Use the locked development tools with `nix develop` in a checkout. Alternatively install Zola 0.23.6, Python 3.11 or newer, GNU Make, Ruff 0.16, Node 24 for syntax checks and browser tests, ImageMagick 7 for asset work and GNU tar with gzip for packaging. Caddy is optional for serving a release.

Place Manufaktur-A-60-fonts-family.zip and Wilco-Loft-Sans.zip in ../fonts/ or install the WOFF2 files listed in scripts/webfonts.sha256. Keep Mainline-Bundle-1.4.zip in ~/Downloads or set BUNDLE to its path. Run from this directory.

    make setup
    make dev

Open http://127.0.0.1:1111/ and stop with Ctrl+C. If the port is occupied use `zola serve --port 1112` after setup. Restart the server after changing data/services.toml. Serve public/ over HTTP for production review because paths are rooted at the domain.

## Workbench

| Command | Result |
| --- | --- |
| make setup | Supply the Mainline webfont and validate identifiers |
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

## Project map

Start with docs/adding-projects.md. See docs/content.md for metadata, docs/components.md for templates, docs/typography.md for fonts, and docs/deployment.md for Caddy, release verification and rollback. The design record is in docs/identity.md and docs/decisions. Release notes are in CHANGELOG.md. Merging to main publishes to GitHub Pages after checks pass.

See [optional static analytics](analytics/README.md) for new Moist sites.
