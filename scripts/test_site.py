"""Offline publishing and output checks."""

import hashlib
import re
import shutil
import subprocess
import tempfile
import tomllib
import unittest
import xml.etree.ElementTree as ET
from html import unescape
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit
from zipfile import ZipFile

from catalog import BOOK, FONT, RAIL, ROOT, inventory, read, scaffold

PUBLIC = ROOT / "public"
ORIGIN = "https://generalpurpose.design"


class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []
        self.canonical = None
        self.preview = None

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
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
        self.check_links(PUBLIC)

    def check_links(self, root):
        pages = {}
        titles = set()
        for file in root.rglob("*.html"):
            if file == root / "projects/mainline/index.html":
                redirect = file.read_text()
                self.assertIn('content="0; url=/projects/mainline-coffee/"', redirect)
                self.assertTrue((root / "projects/mainline-coffee/index.html").exists())
                continue
            page = Links()
            html = file.read_text()
            page.feed(html)
            self.assertEqual(len(re.findall(r"<h1\b", html)), 1, file)
            (title,) = re.findall(r"<title>(.+?)</title>", html)
            self.assertNotIn(title, titles, file)
            titles.add(title)
            self.assertRegex(html, r'<meta name="description" content="[^"]+">')
            self.assertNotIn("stats.generalpurpose.design", html)
            pages[file] = page
        for file, page in pages.items():
            url = ORIGIN + "/" + file.relative_to(root).as_posix().removesuffix("index.html")
            self.assertEqual(page.canonical, url)
            self.assertTrue(page.preview)
            for link in page.links:
                self.assertTrue(link, file)
                target = urlsplit(urljoin(url, link))
                if target.netloc != urlsplit(ORIGIN).netloc:
                    continue
                path = root / unquote(target.path.lstrip("/"))
                if path.is_dir():
                    path = path / "index.html"
                self.assertTrue(path.is_file(), f"{file} → {link}")
                self.assertNotIn("#", link, file)
        for file in root.rglob("*.css"):
            for src in re.findall(r"url\(([^)]+)\)", file.read_text()):
                src = src.strip().strip(chr(34)).strip(chr(39))
                self.assertTrue((file.parent / src).is_file(), src)

    def test_soft_serve(self):
        for route in [
            "brief",
            "manual",
            "patterns",
            "examples",
            "examples/tributary",
            "examples/soft-serve",
        ]:
            self.assertTrue((PUBLIC / route / "index.html").is_file(), route)
        for path in [
            "brief.txt",
            "soft/brief.js",
            "patterns/navigation",
            "patterns/recovery",
        ]:
            self.assertFalse((PUBLIC / path).exists(), path)

    def test_manual(self):
        project = Path("projects/general-purpose-design")
        if read(ROOT / "content" / project / "index.md").get("draft"):
            self.assertFalse((PUBLIC / project).exists())
            for path in ["index.html", "projects/index.html", "projects/rss.xml"]:
                self.assertNotIn(str(project), (PUBLIC / path).read_text())
        with tempfile.TemporaryDirectory() as tmp:
            site = Path(tmp) / "site"
            subprocess.run(["zola", "build", "--drafts", "-o", site], cwd=ROOT, check=True)
            self.check_links(site)
            self.assertIn(str(project), (site / "projects/index.html").read_text())
            self.check_manual(site / project)
            self.check_project_writing(site)

    def check_project_writing(self, site):
        catalog = (site / "projects/index.html").read_text()
        projects = inventory()
        for file in (ROOT / "content/field-notes").rglob("*.md"):
            if file.name == "_index.md":
                continue
            piece = read(file)
            project = projects[piece["extra"]["project"]].parent.name
            path = piece["path"]
            self.assertTrue(path.startswith(f"projects/{project}/"))
            self.assertNotIn(f'href="/{path}/"', catalog)
            self.assertIn(
                f'href="/{path}/"', (site / "projects" / project / "index.html").read_text()
            )
            if piece.get("draft"):
                self.assertFalse((PUBLIC / path).exists())
                self.assertNotIn(piece["title"], (PUBLIC / "projects/index.html").read_text())

    def check_manual(self, book):
        routes = [
            "",
            "manual",
            "patterns",
            "patterns/navigation",
            "patterns/failure",
            "examples/tributary",
            "brief",
        ]
        for route in routes:
            self.assertTrue((book / route / "index.html").is_file(), route)
        brief = (book / "brief/index.html").read_text()
        self.assertEqual(
            unescape(re.search(r"<pre[^>]*>(.*?)</pre>", brief, re.S)[1]),
            (book / "brief.txt").read_text(),
        )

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
            self.assertIn(key.replace("-", "–"), (PUBLIC / "projects/index.html").read_text())
        self.assertIn(
            ORIGIN + "/projects/mainline-coffee/", [x.text for x in feed.findall(".//item/link")]
        )

    def test_brief(self):
        spec = tomllib.loads((PUBLIC / "brief.toml").read_text())
        text = (PUBLIC / "brief.md").read_text()
        method = (PUBLIC / "brief/index.html").read_text()
        self.assertIn(spec["name"], method)
        self.assertIn(spec["principle"], text)
        for part in spec["required_deliverables"]:
            self.assertIn("## " + part.title(), text)
            self.assertIn(f'id="{part}"', method)
        example = spec["example"]
        self.assertEqual(example["id"], read(RAIL / "index.md")["extra"]["id"])
        detail = (PUBLIC / example["brief_route"].strip("/") / "index.html").read_text()
        for heading in (
            "The brief",
            "The idea",
            "Identity",
            "Standards",
            "Applications",
            "Website",
            "Assets",
        ):
            self.assertIn(f"<h2>{heading}</h2>", detail)
        catalog = (PUBLIC / "projects/index.html").read_text()
        self.assertLess(catalog.index("GP–001"), catalog.index("GP–002"))
        self.assertNotIn("<details", catalog)
        self.assertIn(example["brief_route"], method)

    def test_identity_download(self):
        kit = PUBLIC / "downloads/mainline-1.0.zip"
        self.assertEqual([kit], list(PUBLIC.rglob("*.zip")))
        self.assertEqual(
            kit.with_suffix(".zip.sha256").read_text().split()[0],
            hashlib.sha256(kit.read_bytes()).hexdigest(),
        )
        expected = {
            f"{name}{suffix}.svg"
            for name in ("Mainline", "Express", "Emblem")
            for suffix in ("", "-Ink", "-Cream")
        }
        expected.update(["standards.txt", "Bag.pdf", "Mug.pdf", "Ticket.pdf"])
        with ZipFile(kit) as files:
            self.assertCountEqual(files.namelist(), expected | {"SHA256SUMS"})
            manifest = files.read("SHA256SUMS").decode().splitlines()
            for name in expected:
                data = files.read(name)
                self.assertEqual(data, (RAIL / name).read_bytes())
                self.assertIn(f"{hashlib.sha256(data).hexdigest()}  {name}", manifest)

    def test_artwork(self):
        for src in ["Mainline.svg", "Emblem.svg", "Ticket.svg", "Bag.svg", "Mug.svg", FONT]:
            self.assertEqual(
                (RAIL / src).read_bytes(), (PUBLIC / "projects/mainline-coffee" / src).read_bytes()
            )
        self.assertCountEqual(
            [f.name for f in PUBLIC.rglob("*") if f.suffix in (".woff2", ".woff", ".otf", ".ttf")],
            [
                Path(line.split()[1]).name
                for line in (ROOT / "scripts/webfonts.sha256").read_text().splitlines()
            ],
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
