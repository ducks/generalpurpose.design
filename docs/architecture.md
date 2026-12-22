# Static catalog

Zola renders a dated section of Markdown page bundles. The same section generates the cover, index and projects/rss.xml. Both the sitemap and canonical URLs derive from the production base URL. Keep static/robots.txt and the origin tests aligned with config.toml when moving domains. The generator copies project assets verbatim, so content directories are public inputs.

The build reads pre-optimized assets. ImageMagick is only needed for regenerating derivatives. data/services.toml supplies the six fictional services. The exhibition reads the two approved inline SVGs at build time so the browser can animate strokes and edit ticket fields without a fetch. The source files remain untouched. The default page and shortcodes use no Mainline styles or data.

The shared analytics include loads the self-hosted GoatCounter script only when both the build URL and the browser origin match extra.production_origin. Clear extra.goatcounter to disable counting. Each full navigation counts once, including the Live Noods documents. No client-side routing, database, persistent application server or HTMX is needed. Test setup and archive creation use the Python standard library.

The shared mode.js stores the screen theme locally. Mainline bundle 1.4 supplies the continuous-stripe locomotive for the cover, index and project. Regenerate responsive images and the preview with make optimize when replacing the originals.
