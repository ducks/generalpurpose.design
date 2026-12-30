"""Exercise the Actions restore path without exposing encoded font data."""

import base64
import shutil
import tempfile
import unittest
from pathlib import Path

from catalog import ROOT
from restore_fonts import INPUTS, restore


class RestoreFonts(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        (self.root / "scripts").mkdir()
        manifest = "scripts/webfonts.sha256"
        shutil.copy(ROOT / manifest, self.root / manifest)
        self.paths = [Path(line.split()[1]) for line in (ROOT / manifest).read_text().splitlines()]
        self.env = {
            INPUTS[path.name]: base64.b64encode((ROOT / path).read_bytes()).decode()
            for path in self.paths
        }

    def test_clean_runner(self):
        restore(self.root, self.env)
        for path in self.paths:
            self.assertEqual((ROOT / path).read_bytes(), (self.root / path).read_bytes())

    def test_reports_every_problem_before_writing(self):
        self.env["FLYRAIL_MEDIUM_WOFF2"] = ""
        self.env["VAULT_ALARM_WOFF2"] = "!"
        self.env["ATKINSON_WOFF2"] = self.env["WILCO_WOFF2"]
        with self.assertRaises(SystemExit) as error:
            restore(self.root, self.env)
        self.assertIn("Missing Actions input FLYRAIL_MEDIUM_WOFF2", str(error.exception))
        self.assertIn("Invalid base64 in VAULT_ALARM_WOFF2", str(error.exception))
        self.assertIn("Unexpected webfont in ATKINSON_WOFF2", str(error.exception))
        self.assertFalse(list(self.root.rglob("*.woff2")))
