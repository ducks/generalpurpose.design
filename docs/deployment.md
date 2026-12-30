# GitHub Pages

The catalog workflow checks pull requests and publishes main to generalpurpose.design. The custom domain is set in GitHub Pages settings. Check the workflow and the live site after pushing. Revert a bad change on main to roll back.

The two existing Actions variables are MANUFAKTUR_WOFF2 and WILCO_WOFF2. Store the other seven verified files as repository Actions secrets. Confirm embedding and hostname coverage before publication. The restore step checks every input against `scripts/webfonts.sha256` before writing any files. A manual run on a feature branch tests the build without uploading a Pages artifact or deploying.

To provision missing inputs from an authorized checkout, verify the local files first and run only the commands needed.

    sha256sum -c scripts/webfonts.sha256
    base64 -w0 static/fonts/Manufaktur-Black.woff2 | gh variable set MANUFAKTUR_WOFF2
    base64 -w0 static/fonts/WilcoLoftSans-Treble.woff2 | gh variable set WILCO_WOFF2
    base64 -w0 static/fonts/vault-alarm-regular.woff2 | gh secret set VAULT_ALARM_WOFF2
    base64 -w0 static/fonts/atkinson-hyperlegible-regular.woff2 | gh secret set ATKINSON_WOFF2
    base64 -w0 static/fonts/atkinson-hyperlegible-bold.woff2 | gh secret set ATKINSON_BOLD_WOFF2
    base64 -w0 static/fonts/berkeley-mono-regular.woff2 | gh secret set BERKELEY_MONO_WOFF2
    base64 -w0 content/projects/mainline-coffee/Flyrail-Medium.woff2 | gh secret set FLYRAIL_MEDIUM_WOFF2
    base64 -w0 content/projects/mainline-coffee/Flyrail-Condensed.woff2 | gh secret set FLYRAIL_CONDENSED_WOFF2
    base64 -w0 content/projects/mainline-coffee/Flyrail-Wide.woff2 | gh secret set FLYRAIL_WIDE_WOFF2

# Release and recovery

The version is config.toml extra.version. Update it with CHANGELOG.md. Use the pinned dev shell in a clean checkout, provide the licensed Flyrail files, then run make check, make screenshots and make release. Inspect the archive list, verify the .sha256 file from dist/ and record the source revision. Treat local builds from an uncommitted directory as review candidates.

Only public/ belongs on a server. Caddyfile expects that tree under /srv and listens on port 8080. For a local container after make build use docker build -t gp-design . and docker run --rm -p 127.0.0.1:8080:8080 gp-design. Check the root, a project, a missing URL, the font and the feed. Stop with Ctrl+C. The Docker image contains the static webfont, so keep it private pending approval.

For an authorized release, unpack into a new versioned directory. Use an atomic symlink change to switch the document root. Replace the example listener with the real domain for Caddy-managed HTTPS or terminate TLS upstream. Validate the configuration with caddy validate --config Caddyfile. Verify the 404 status and canonical domain, keep the prior tree, and revert the symlink to roll back.



## Mainline host

The GPD workflow uploads only `public/`. The independent Mainline output is `dist/mainline/`, built by `make storefront`. It expects its own origin root and `404.html` as the host’s missing-page response. Keep its publication separate. Before publishing the cross-site links, verify the host, typeface permissions, canonical URL and return link to Design Brief 001. The temporary loopback preview rewrites those links locally.

## Live Noods host

The provisional venue origin is `https://live-noods.generalpurpose.design/` in GP–002’s brief metadata. Confirm the address, artwork permissions and Wilco Loft Sans webfont license before publishing. Build with `make venue`. The separate root is `dist/live-noods/` with its own `404.html`. Verify the venue is available before publishing links or redirects from the studio.
