"""Assemble the historical Mainline review archive from a fixed set of proofs."""

from hashlib import sha256
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
FILES = [
    f"{mark}{variant}.svg"
    for mark in ("Mainline", "Express", "Emblem")
    for variant in ("", "-Cream", "-Ink")
] + ["Bag.pdf", "Mug.pdf", "Ticket.pdf", "standards.txt"]


def build():
    source = ROOT / "content/projects/mainline-coffee"
    target = ROOT / "dist/history/mainline-1.0.zip"
    target.parent.mkdir(parents=True, exist_ok=True)
    payload = {name: (source / name).read_bytes() for name in FILES}
    payload["SHA256SUMS"] = "".join(
        f"{sha256(data).hexdigest()}  {name}\n" for name, data in payload.items()
    ).encode()
    with ZipFile(target, "w") as archive:
        for name, data in payload.items():
            archive.writestr(ZipInfo(name), data, compress_type=ZIP_DEFLATED)
    digest = sha256(target.read_bytes()).hexdigest()
    target.with_suffix(".zip.sha256").write_text(f"{digest}  {target.name}\n")


if __name__ == "__main__":
    build()
