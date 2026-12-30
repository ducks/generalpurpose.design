"""Stage only the Mainline storefront's web assets and render a standalone Zola site."""

import json
import os
import shutil
import subprocess
import tempfile
import tomllib
from pathlib import Path

from catalog import FLYRAIL, RAIL, ROOT, read, verify_fonts

STORE = ROOT / "storefront"
BRIEF = "/projects/mainline-coffee/"
PREFIX = "/mainline/"
ASSETS = [
    "mainline-lockup-light.svg",
    "mainline-lockup-dark.svg",
    "mainline-lockup-print.svg",
    "mainline-emblem.svg",
    "Ticket-Flyrail.svg",
    "Mug-Flyrail.png",
    "mainline-001-flyrail.webp",
    "mainline-001-flyrail-900.webp",
    "social.jpg",
    "flyrail.css",
    *FLYRAIL,
]


def products():
    services = tomllib.loads((ROOT / "data/services.toml").read_text())["service"]
    items = []
    for index, service in enumerate(services, 1):
        if "price" in service:
            slug = service["name"].lower()
            items.append(dict(service, id=slug, path="coffee/" + slug + "/", number=f"{index:02}"))
    items.append(
        dict(
            id="mug",
            name="Diner mug",
            path="merchandise/mug/",
            price=2400,
            body="The cream mug from the dining car. Three stripes run beneath the name on this flat print study.",
        )
    )
    for item in items:
        item["dollars"] = f"{item['price'] / 100:.2f}"
    return items


def build(output, mounted=False):
    with tempfile.TemporaryDirectory() as tmp:
        site = Path(tmp) / "source"
        shutil.copytree(STORE, site)
        static = site / "static"
        shutil.copy(ROOT / "templates/scheme.html", site / "templates")
        shutil.copy(ROOT / "static/studio/mode.js", static)
        shutil.copy(ROOT / "static/soft/foundation.css", static)
        shutil.copy(ROOT / "static/soft/paper.png", static)
        verify_fonts()
        for face in ("regular", "bold"):
            shutil.copy(ROOT / "static/fonts" / f"atkinson-hyperlegible-{face}.woff2", static)
        for name in ASSETS:
            shutil.copy(RAIL / name, static)
        origin = tomllib.loads((ROOT / "config.toml").read_text())["base_url"]
        base = (
            os.environ.get("MAINLINE_URL") or read(RAIL / "index.md")["extra"]["brief"]["website"]
        )
        if mounted:
            base = origin + PREFIX
        with (site / "config.toml").open("a") as config:
            config.write("prefix = " + json.dumps(PREFIX if mounted else "/") + "\n")
            config.write("studio = " + json.dumps(("" if mounted else origin) + BRIEF) + "\n")
        items = products()
        (site / "products.json").write_text(json.dumps(items))
        for index, item in enumerate(items):
            (site / "content" / (item["id"] + ".md")).write_text(
                f'+++\ntitle = "{item["name"]}"\npath = "{item["path"]}"\n'
                f"description = {json.dumps(item['body'], ensure_ascii=False)}\n"
                f"[extra]\nproduct = true\nindex = {index}\n+++\n"
            )
        subprocess.run(
            [
                "zola",
                "build",
                "--base-url",
                base.rstrip("/"),
                "--output-dir",
                output.resolve(),
                "--force",
            ],
            cwd=site,
            check=True,
        )


def attach(directory):
    """Mount the shop under the studio origin for Pages and local previews."""
    build(directory / PREFIX.strip("/"), mounted=True)
    file = directory / BRIEF.strip("/") / "index.html"
    remote = read(RAIL / "index.md")["extra"]["brief"]["website"]
    file.write_text(file.read_text().replace(f'href="{remote}"', f'href="{PREFIX}"'))


if __name__ == "__main__":
    build(ROOT / "dist/mainline")
