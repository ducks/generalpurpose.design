# Lettering

## Soft Serve

Vault Alarm Regular sets display lettering, Atkinson Hyperlegible Regular and Bold set reading text and actions, and Berkeley Mono sets technical labels. Development, builds and proofs use the same WOFF2 files.

`make setup` installs missing files in the Git-ignored `static/fonts/` directory. It reads three regular faces from `~/Downloads/GPD-Soft-Serve.zip` (override with `SOFT_KIT`) and Atkinson Bold from the extracted family in `../fonts/atkinson/` or the Atkinson archive listed in README.md. You can also supply the files directly. Setup checks their hashes against `scripts/webfonts.sha256`. Remove an obsolete local file before reinstalling it.

Zola copies the webfonts to `public/fonts/` for the site and release archive. Keep binaries out of Git. Verify web embedding rights for the target domains before publication. See [deployment](deployment.md) for the Actions variables.

## Existing exhibits

The GP stamp and masthead use Manufaktur Black, weight 900. Wilco Loft Sans Treble sets the motto and studio titles. Both use selectable HTML with CSS @font-face rules. Mainline uses Flyrail Medium, Condensed and Wide at weight 400. Its Extra Wide lettering is outlined in the approved artwork. Keep the supplied railway marks as vectors. System sans and monospace handle reading and technical annotations.

Run make setup with the archives listed in README.md. The browser receives the original WOFF2 files. Keep the purchased files out of source control. Verify them with sha256sum -c scripts/webfonts.sha256.
