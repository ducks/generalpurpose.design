"""Offline publishing and output checks."""

import re
import shutil
import subprocess
import tempfile
import unittest
import xml.etree.ElementTree as ET
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit

from catalog import BOOK, FONT, RAIL, ROOT, inventory, read, scaffold

PUBLIC = ROOT / "public"
ORIGIN = "https://generalpurpose.design"


class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []
        self.ids = set()
        self.canonical = None
        self.preview = None

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if "id" in a:
            self.ids.add(a["id"])
        for field in ("src", "href", "poster"):
            if field in a:
                self.links.append(a[field])
        if "srcset" in a:
            self.links.extend(i.strip().split()[0] for i in a["srcset"].split(","))
        if a.get("rel") == "canonical":
            self.canonical = a["href"]
        if a.get("property") == "og:image":
            self.preview = a["content"]
            self.links.append(self.preview)


class Site(unittest.TestCase):
    def test_links(self):
        pages = {}
        for file in PUBLIC.rglob("*.html"):
            page = Links()
            page.feed(file.read_text())
            pages[file] = page
        for file, page in pages.items():
            url = ORIGIN + "/" + file.relative_to(PUBLIC).as_posix().removesuffix("index.html")
            if file.name != "404.html":
                self.assertEqual(page.canonical, url)
            self.assertTrue(page.preview)
            for link in page.links:
                target = urlsplit(urljoin(url, link))
                if target.netloc != urlsplit(ORIGIN).netloc:
                    continue
                path = PUBLIC / unquote(target.path.lstrip("/"))
                if path.is_dir():
                    path = path / "index.html"
                self.assertTrue(path.is_file(), f"{file} → {link}")
                if target.fragment and path in pages:
                    self.assertIn(target.fragment, pages[path].ids)
        for file in PUBLIC.rglob("*.css"):
            for src in re.findall(r"url\(([^)]+)\)", file.read_text()):
                src = src.strip().strip(chr(34)).strip(chr(39))
                self.assertTrue((file.parent / src).is_file(), src)

    def test_inventory(self):
        feed = ET.parse(PUBLIC / "projects/rss.xml")
        urls = {x.text for x in ET.parse(PUBLIC / "sitemap.xml").findall(".//{*}loc")}
        self.assertTrue((PUBLIC / "robots.txt").exists())
        self.assertTrue((PUBLIC / "404.html").exists())
        for key, file in inventory().items():
            if read(file).get("draft"):
                continue
            path = "/projects/" + file.parent.name + "/"
            self.assertIn(ORIGIN + path, urls)
            self.assertIn(path, (PUBLIC / "projects/index.html").read_text())
            self.assertIn(key.replace("-", "–"), (PUBLIC / "index.html").read_text())
        self.assertIn(
            ORIGIN + "/projects/mainline-coffee/", [x.text for x in feed.findall(".//item/link")]
        )

    def test_artwork(self):
        for src in ["Mainline.svg", "Emblem.svg", "Ticket.svg", "Bag.svg", "Mug.svg", FONT]:
            self.assertEqual(
                (RAIL / src).read_bytes(), (PUBLIC / "projects/mainline-coffee" / src).read_bytes()
            )
        self.assertCountEqual(
            [
                f.name
                for f in PUBLIC.rglob("*")
                if f.suffix in (".woff2", ".woff", ".otf", ".ttf", ".zip")
            ],
            [FONT, "Manufaktur-Black.woff2", "WilcoLoftSans-Treble.woff2"],
        )

    def test_next_number(self):
        with tempfile.TemporaryDirectory() as tmp:
            tmp = Path(tmp)
            for folder in ["templates", "content", "static", "data"]:
                shutil.copytree(ROOT / folder, tmp / folder)
            shutil.copy(ROOT / "config.toml", tmp)
            book = tmp / "content/projects"
            n = max(int(key[3:]) for key in inventory(BOOK)) + 1
            for slug in ["../bad", "UPPER", "", "two words"]:
                with self.assertRaises(ValueError):
                    scaffold(slug, book)
            file = scaffold("test-object", book) / "index.md"
            with self.assertRaises(FileExistsError):
                scaffold("test-object", book)
            self.assertEqual(read(file)["extra"]["id"], f"GP-{n:03d}")
            file.write_text(file.read_text().replace("draft = true", "draft = false"))
            subprocess.run(["zola", "build"], cwd=tmp, check=True)
            self.assertIn(
                "Test Object", (tmp / "public/projects/test-object/index.html").read_text()
            )
            self.assertIn("test-object", (tmp / "public/projects/index.html").read_text())
            file.write_text(file.read_text().replace(f"GP-{n:03d}", "GP-001"))
            with self.assertRaises(ValueError):
                inventory(book)
