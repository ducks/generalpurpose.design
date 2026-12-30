"""Serve the built site locally with the designed 404 page."""

import argparse
import shutil
import subprocess
import tempfile
from contextlib import ExitStack
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

import storefront
import venue

ROOT = Path(__file__).resolve().parent.parent


class Preview(SimpleHTTPRequestHandler):
    """Use the generated missing-page document while preserving the 404 status."""

    extensions_map = {
        **SimpleHTTPRequestHandler.extensions_map,
        ".toml": "application/toml",
        ".md": "text/markdown; charset=utf-8",
        ".sha256": "text/plain; charset=utf-8",
    }

    def send_error(self, code, message=None, explain=None):
        if code != 404:
            return super().send_error(code, message, explain)
        root = Path(self.directory)
        if urlsplit(self.path).path.startswith("/mainline/"):
            root = root / "mainline"
        elif urlsplit(self.path).path.startswith(venue.PREFIX):
            root = root / venue.PREFIX.strip("/")
        content = (root / "404.html").read_bytes()
        self.send_response(404)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(content)))
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(content)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--port", type=int, default=14125)
    parser.add_argument("--drafts", action="store_true")
    args = parser.parse_args()
    with ExitStack() as stack:
        site = Path(stack.enter_context(tempfile.TemporaryDirectory())) / "site"
        if args.drafts:
            subprocess.run(["zola", "build", "--drafts", "-o", site], cwd=ROOT, check=True)
        else:
            shutil.copytree(ROOT / "public", site)
        storefront.attach(site)
        venue.attach(site)
        handler = partial(Preview, directory=str(site))
        server = stack.enter_context(ThreadingHTTPServer(("127.0.0.1", args.port), handler))
        print(f"Local proof at http://127.0.0.1:{args.port}/", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
