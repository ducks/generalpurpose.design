# Static catalog

Zola renders a dated section of Markdown page bundles. The same section generates the cover, index and projects/rss.xml. Both the sitemap and canonical URLs derive from the production base URL. Keep static/robots.txt and the origin tests aligned with config.toml when moving domains. The generator copies project assets verbatim, so content directories are public inputs.

The build reads pre-optimized assets. ImageMagick is only needed for regenerating derivatives. data/services.toml supplies the six fictional services. The exhibition reads the two approved inline SVGs at build time so the browser can animate strokes and edit ticket fields without a fetch. The source files remain untouched. The default page and shortcodes use no Mainline styles or data.

Set extra.goatcounter to a trusted self-hosted origin serving /count.js and /count to opt into metrics. It is blank by default. No client-side routing, database, persistent application server or HTMX is needed. Test setup and archive creation use the Python standard library.

The shared mode.js stores the screen theme locally. Mainline bundle 1.4 supplies the continuous-stripe locomotive for the cover, index and project. Regenerate responsive images and the preview with make optimize when replacing the originals.
