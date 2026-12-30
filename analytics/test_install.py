import tempfile
import unittest
from pathlib import Path

from install import MOIST, install


class StaticSite(unittest.TestCase):
    def setUp(self):
        directory = tempfile.TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.root = Path(directory.name)
        self.index = self.root / "index.html"
        self.index.write_text("<head></head>")
        (self.root / "CNAME").write_text("new.getmoist.dev")

    def test_install(self):
        install(self.root)
        self.assertNotIn(MOIST, self.index.read_text())
        for _ in range(2):
            install(self.root, production=True)
        self.assertEqual(self.index.read_text().count(MOIST), 1)
        install(self.root, production=True, config={"enabled": False})
        self.assertNotIn(MOIST, self.index.read_text())

    def test_override(self):
        install(self.root, "example.org", True)
        self.assertNotIn("script", self.index.read_text())
        other = "https://stats.example.org/count"
        install(self.root, "example.org", True, {"endpoint": other})
        self.assertIn(other, self.index.read_text())
        with self.assertRaises(ValueError):
            install(self.root, "example.org", True, {"endpoint": MOIST})
