# Studio and project catalog

Zola renders the studio and project briefs from Markdown and shared templates. Separate sections hold the patterns and examples. The dated project bundles supply the project index and projects/rss.xml. Both the sitemap and canonical URLs derive from the production base URL. Keep static/robots.txt and the origin tests aligned with config.toml when moving domains. The generator copies project assets verbatim, so content directories are public inputs.

Setup builds the historical Mainline archive outside the public tree with scripts/identity.py. The build reads pre-optimized assets. ImageMagick is only needed for regenerating derivatives. data/services.toml supplies the six fictional services. The exhibition reads the two approved inline SVGs at build time so the browser can animate strokes and edit ticket fields without a fetch. The source files remain untouched. The default page and shortcodes use no Mainline styles or data.

The site uses ordinary links and static documents. It has no tracking script. Python supplies the tests and local proof server.

The shared mode.js stores explicit theme choices locally. The studio WebPs are CSS backgrounds on the cover. Only the active theme requests its plate. Mainline Flyrail 1.5 supplies the locomotive illustration for the catalog and project. Regenerate responsive images and the preview with make optimize when replacing the originals.


## Storefront

The standalone Zola tree is in `storefront/`. `scripts/storefront.py` stages its pages and web assets, reads the service list, generates one page per priced item and builds into `dist/mainline/`. The studio shell and the storefront share `static/soft/foundation.css`, `templates/scheme.html` and `static/studio/mode.js`. The Mainline header and footer remain project specific. `scripts/proof.py` mounts a local version under `/mainline/` and uses the same project paths as the GitHub Pages build.
