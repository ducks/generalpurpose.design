"""Build the Live Noods venue separately from the GP-002 design brief."""

import json
import shutil
import subprocess
import tempfile
import tomllib
from pathlib import Path

from catalog import BOOK, ROOT, read, verify_fonts

PROJECT = BOOK / "live-noods"
BRIEF = "/projects/live-noods/"
PREFIX = "/live-noods/"
ASSETS = (
    "Live-Noods.svg",
    "marquee.svg",
    "favicon.svg",
    "palette.css",
    "roadside-day.webp",
    "roadside-night.webp",
    "applications.webp",
    "miss-miso.png",
    "social.jpg",
)


def build(output, mounted=False):
    verify_fonts()
    origin = tomllib.loads((ROOT / "config.toml").read_text())["base_url"]
    website = read(PROJECT / "index.md")["extra"]["brief"]["website"]
    if mounted:
        website = origin + PREFIX
    with tempfile.TemporaryDirectory() as tmp:
        site = Path(tmp) / "venue"
        shutil.copytree(ROOT / "venue", site)
        static = site / "static"
        shutil.copy(ROOT / "data/noods.toml", site)
        shutil.copy(ROOT / "static/fonts/WilcoLoftSans-Treble.woff2", static)
        for name in ASSETS:
            shutil.copy(PROJECT / name, static)
        (static / "food").mkdir()
        for photo in tomllib.loads((site / "noods.toml").read_text())["portraits"]:
            shutil.copy(PROJECT / "food" / (photo["image"] + ".webp"), static / "food")
        with (site / "config.toml").open("a") as config:
            config.write("brief = " + json.dumps(("" if mounted else origin) + BRIEF) + "\n")
            config.write("prefix = " + json.dumps(PREFIX if mounted else "/") + "\n")
        subprocess.run(
            [
                "zola",
                "build",
                "--base-url",
                website.rstrip("/"),
                "--output-dir",
                output.resolve(),
                "--force",
            ],
            cwd=site,
            check=True,
        )


def attach(directory):
    build(directory / PREFIX.strip("/"), mounted=True)
    website = read(PROJECT / "index.md")["extra"]["brief"]["website"]
    for file in (directory / BRIEF.strip("/")).rglob("index.html"):
        file.write_text(file.read_text().replace(website, PREFIX))


if __name__ == "__main__":
    build(ROOT / "dist/live-noods")
