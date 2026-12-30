"""Restore the verified webfonts on a clean Actions runner."""

import base64
import binascii
import hashlib
import os
from pathlib import Path

INPUTS = {
    "Manufaktur-Black.woff2": "MANUFAKTUR_WOFF2",
    "WilcoLoftSans-Treble.woff2": "WILCO_WOFF2",
    "vault-alarm-regular.woff2": "VAULT_ALARM_WOFF2",
    "atkinson-hyperlegible-regular.woff2": "ATKINSON_WOFF2",
    "atkinson-hyperlegible-bold.woff2": "ATKINSON_BOLD_WOFF2",
    "berkeley-mono-regular.woff2": "BERKELEY_MONO_WOFF2",
    "Flyrail-Medium.woff2": "FLYRAIL_MEDIUM_WOFF2",
    "Flyrail-Condensed.woff2": "FLYRAIL_CONDENSED_WOFF2",
    "Flyrail-Wide.woff2": "FLYRAIL_WIDE_WOFF2",
}


def restore(root, env):
    files = {}
    errors = []
    for entry in (root / "scripts/webfonts.sha256").read_text().splitlines():
        digest, path = entry.split()
        target = root / path
        key = INPUTS[target.name]
        value = "".join(env.get(key, "").split())
        if not value:
            errors.append(f"Missing Actions input {key}")
            continue
        try:
            data = base64.b64decode(value, validate=True)
        except (binascii.Error, ValueError):
            errors.append(f"Invalid base64 in {key}")
            continue
        if hashlib.sha256(data).hexdigest() != digest:
            errors.append(f"Unexpected webfont in {key} for {path}")
            continue
        files[target] = data
    if errors:
        raise SystemExit("\n".join(errors))

    for target, data in files.items():
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(data)


if __name__ == "__main__":
    restore(Path(__file__).resolve().parents[1], os.environ)
