"""Add the two project sites to the studio's static Pages output."""

from catalog import ROOT

import storefront
import venue

PREFIXES = (storefront.PREFIX, venue.PREFIX)


def attach(directory):
    storefront.attach(directory)
    venue.attach(directory)


if __name__ == "__main__":
    attach(ROOT / "public")
