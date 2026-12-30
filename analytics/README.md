# Optional static analytics

Use this step after production assembly and before the Pages upload. Replace
REVISION with the reviewed commit and set directory to the upload path.

    - uses: ducks/generalpurpose.design/analytics@REVISION
      with:
        directory: dist

For branch publishing run python3 /path/to/analytics/install.py dist --production
before committing the output. CNAME supplies the production hostname unless
--hostname or the action hostname input specifies it. A production build on
another origin never starts collection. Preview builds omit --production.
Keep a single loader and remove old trackers before onboarding.

Moist hosts inherit these defaults. The optional analytics.toml in the working
directory can disable installation or specify an independent HTTPS endpoint.
Other brands default off and require their own endpoint. Leave hostname enabled
for shared dashboards. production_only controls artifact inclusion and never
relaxes the origin check.

    [analytics]
    enabled = true
    provider = "goatcounter"
    endpoint = "https://stats.getmoist.dev/count"
    include_hostname = true
    production_only = true

For CSP allow self and the collector origin for script-src, connect-src and
img-src. Use this only on public static routes with non-sensitive paths and
titles. The 404 document is excluded. See ducks/getmoist.dev docs/analytics.md
for registration, API reporting, client compatibility and deployment tests.
