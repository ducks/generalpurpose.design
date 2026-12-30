"""Local inventory operations. Only explicitly selected web files enter the build."""

import argparse
import fcntl
import hashlib
import os
import re
import shutil
import subprocess
import tempfile
import tomllib
from datetime import datetime, timezone
from pathlib import Path
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]
BOOK = ROOT / "content/projects"
BUNDLE = ROOT.parent / "fonts/Flyrail.zip"
RAIL = BOOK / "mainline-coffee"
FLYRAIL = ("Flyrail-Medium.woff2", "Flyrail-Condensed.woff2", "Flyrail-Wide.woff2")


def read(file):
    return tomllib.loads(file.read_text().split("+++", 2)[1])


def inventory(book=BOOK):
    result = {}
    for file in sorted(book.glob("*/index.md")):
        meta = read(file)
        key = meta["extra"]["id"]
        if (
            not re.fullmatch(r"GP-[0-9]{3,}", key)
            or int(key[3:]) < 1
            or key != f"GP-{int(key[3:]):03d}"
            or key in result
        ):
            raise ValueError(f"Invalid or repeated identifier {key} in {file}")
        result[key] = file
    return result


def scaffold(slug, book=BOOK):
    if not re.fullmatch("[a-z0-9]+(-[a-z0-9]+)*", slug):
        raise ValueError("Use SLUG=short-kebab-name")
    with (book / "_index.md").open() as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        serial = max((int(k[3:]) for k in inventory(book)), default=0) + 1
        folder = book / slug
        folder.mkdir()
        (folder / "index.md").write_text(f'''+++
title = "{slug.replace("-", " ").title()}"
description = "A short description."
date = {datetime.now(timezone.utc).date()}
draft = true
[extra]
id = "GP-{serial:03d}"
year = {datetime.now(timezone.utc).date().year}
status = "Study"
classification = ["Design"]
featured = false
# cover = "cover.webp"
# alt = "Describe the image."
# social = "social.jpg"
# style = "project.css"
+++

Start with the thing you wanted to make.
''')
        return folder


def prepare_soft_fonts(fonts):
    kit = Path(os.getenv("SOFT_KIT") or Path.home() / "Downloads/GPD-Soft-Serve.zip")
    atkinson = ROOT.parent / "fonts/Atkinson-Hyperlegible-Font-Print-and-Web-2020-0514.zip"
    for filename in (
        "vault-alarm-regular.woff2",
        "atkinson-hyperlegible-regular.woff2",
        "berkeley-mono-regular.woff2",
        "atkinson-hyperlegible-bold.woff2",
    ):
        target = fonts / filename
        if target.exists():
            continue
        source = kit
        member = "SoftServe/private-fonts/" + filename
        if filename == "atkinson-hyperlegible-bold.woff2":
            source = atkinson
            member = atkinson.stem + "/Web Fonts/WOFF2/Atkinson-Hyperlegible-Bold-102a.woff2"
            extracted = atkinson.parent / "atkinson" / member
            if extracted.exists():
                shutil.copyfile(extracted, target)
                continue
        if not source.exists():
            raise SystemExit(f"Supply {source} or install {target}")
        with ZipFile(source) as archive:
            target.write_bytes(archive.read(member))


def prepare(bundle):
    fonts = ROOT / "static/fonts"
    fonts.mkdir(parents=True, exist_ok=True)
    for filename, archive in [
        ("Manufaktur-Black.woff2", "Manufaktur-A-60-fonts-family.zip"),
        ("WilcoLoftSans-Treble.woff2", "Wilco-Loft-Sans.zip"),
    ]:
        target = fonts / filename
        if target.exists():
            continue
        source = ROOT.parent / "fonts" / archive
        if not source.exists():
            raise SystemExit(f"Supply {source} or install {target}")
        with ZipFile(source) as files:
            name = next(n for n in files.namelist() if Path(n).name == filename)
            target.write_bytes(files.read(name))

    for name in FLYRAIL:
        target = RAIL / name
        if not target.exists():
            if not bundle.exists():
                raise SystemExit(f"Supply {bundle} or install {target}")
            with ZipFile(bundle) as archive:
                target.write_bytes(archive.read("Flyrail/" + name))
    prepare_soft_fonts(fonts)
    verify_fonts()
    inventory()


def verify_fonts():
    for entry in (ROOT / "scripts/webfonts.sha256").read_text().splitlines():
        digest, path = entry.split()
        if hashlib.sha256((ROOT / path).read_bytes()).hexdigest() != digest:
            raise SystemExit(f"Unexpected webfont in {path}. Replace it with the approved file.")


def optimize():
    for name in ("Mainline-001", "Dining-Car", "mainline-001-flyrail"):
        subprocess.run(
            [
                "magick",
                RAIL / (name + ".webp"),
                "-resize",
                "900x",
                "-quality",
                "91" if name == "mainline-001-flyrail" else "90",
                RAIL / (name + "-900.webp"),
            ],
            check=True,
        )
    subprocess.run(
        [
            "magick",
            RAIL / "mainline-001-flyrail.webp",
            "-resize",
            "1200x630",
            "-background",
            "#282828",
            "-gravity",
            "Center",
            "-extent",
            "1200x630",
            "-quality",
            "92",
            RAIL / "social.jpg",
        ],
        check=True,
    )


def package():
    verify_fonts()
    version = tomllib.loads((ROOT / "config.toml").read_text())["extra"]["version"]
    if version not in (ROOT / "CHANGELOG.md").read_text() or not re.fullmatch(
        r"\d{4}\.\d+\.\d+", version
    ):
        raise ValueError("Missing version or release notes")
    out = ROOT / "dist"
    if out.is_symlink():
        raise ValueError("Refusing symlink output")
    out.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(dir=out) as tmp:
        archive = Path(tmp) / f"generalpurpose.design-{version}.tar.gz"
        subprocess.run(
            [
                "tar",
                "--sort=name",
                "--mtime=@0",
                "--owner=0",
                "--group=0",
                "--numeric-owner",
                "--mode=u+rwX,go+rX,go-w",
                "-czf",
                archive,
                "-C",
                ROOT / "public",
                ".",
            ],
            check=True,
        )
        subprocess.run(
            [
                "tar",
                "-tzf",
                archive,
                "./index.html",
                "./projects/rss.xml",
                "./404.html",
            ],
            check=True,
        )
        checksum = archive.with_suffix(".gz.sha256")
        checksum.write_text(
            hashlib.sha256(archive.read_bytes()).hexdigest() + "  " + archive.name + "\n"
        )
        archive.replace(out / archive.name)
        checksum.replace(out / checksum.name)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("action", choices=["project", "setup", "optimize", "release", "clean"])
    args = parser.parse_args()
    if args.action == "project":
        print(scaffold(os.getenv("SLUG", "")))
    elif args.action == "optimize":
        optimize()
    elif args.action == "clean":
        for name in ("public", "dist"):
            path = ROOT / name
            if path.exists():
                shutil.rmtree(path)
    elif args.action == "release":
        package()
    else:
        prepare(Path(os.environ.get("BUNDLE") or BUNDLE))


if __name__ == "__main__":
    main()
