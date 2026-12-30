"""Instrument a rendered static site. Python 3.11+, no packages."""

import argparse
import re
import tomllib
from pathlib import Path
from urllib.parse import urlsplit

MOIST = "https://stats.getmoist.dev/count"
ASSET = "gpd-analytics.js"
TAG = re.compile(
    r'<script defer src="/gpd-analytics[.]js" data-gpd-host="[^"]+" data-endpoint="[^"]+" data-hostname="(true|false)"></script>\n?'
)


def install(root, hostname="", production=False, config=None):
    options = config or {}
    host = hostname or (root / "CNAME").read_text().strip()
    if not re.fullmatch(r"[a-z0-9-]+(?:[.][a-z0-9-]+)+", host):
        raise ValueError("Expected a DNS hostname")
    moist = host == "getmoist.dev" or host.endswith(".getmoist.dev")
    endpoint = options.get("endpoint", MOIST if moist else "")
    enabled = options.get("enabled", moist or bool(endpoint))
    prefix = options.get("include_hostname", moist)
    only = options.get("production_only", True)
    if any(type(x) is not bool for x in (enabled, prefix, only)):
        raise ValueError("Expected boolean switches")
    active = enabled and (production or not only)
    tag = ""
    if active:
        if options.get("provider", "goatcounter") != "goatcounter":
            raise ValueError("Unsupported provider")
        if not re.fullmatch(r"https://[a-z0-9.-]+(:[0-9]+)?/count", endpoint):
            raise ValueError("Expected an HTTPS GoatCounter endpoint")
        if not moist and urlsplit(endpoint).hostname == "stats.getmoist.dev":
            raise ValueError("Independent brands need an independent endpoint")
        tag = (
            f'<script defer src="/{ASSET}" data-gpd-host="{host}" '
            f'data-endpoint="{endpoint}" data-hostname="{str(prefix).lower()}"></script>\n'
        )
    if not (root / "index.html").is_file():
        raise ValueError("Missing site index")
    for page in root.rglob("*.html"):
        if page.is_symlink() or not page.resolve().is_relative_to(root.resolve()):
            raise ValueError(f"Unexpected symlink {page}")
        html = page.read_text()
        clean = TAG.sub("", html)
        redirect = re.search(r"""http-equiv=["']?refresh""", clean, re.I)
        if tag and page.name != "404.html" and not redirect and "</head>" in clean:
            if "data-goatcounter=" in clean or ASSET in clean:
                raise ValueError(f"Existing collector on {page}")
            clean = clean.replace("</head>", tag + "</head>", 1)
        if html != clean:
            page.write_text(clean)
    if active:
        asset = root / ASSET
        if asset.is_symlink():
            raise ValueError("Unexpected loader symlink")
        asset.write_bytes(Path(__file__).with_name(ASSET).read_bytes())


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("root", type=Path)
    parser.add_argument("--hostname", default="")
    parser.add_argument("--production", action="store_true")
    parser.add_argument("--config", type=Path, default=Path("analytics.toml"))
    args = parser.parse_args()
    settings = tomllib.loads(args.config.read_text())["analytics"] if args.config.exists() else {}
    install(args.root, args.hostname, args.production, settings)
