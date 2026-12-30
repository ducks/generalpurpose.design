SHELL := /bin/sh
.DEFAULT_GOAL := help
export SLUG BUNDLE
RUFF ?= ruff
.PHONY: help setup format fmt lint test check build clean release-check release project dev screenshots optimize proof preview storefront venue
help:
	@echo "setup proof preview dev build storefront venue project SLUG=name optimize fmt format lint test check screenshots release-check release clean"
setup:
	python3 scripts/catalog.py setup
	python3 scripts/identity.py
preview: setup
	python3 scripts/proof.py --drafts --port 14131
proof: build
	python3 scripts/proof.py
dev: setup
	zola serve --interface 127.0.0.1
storefront: setup
	python3 scripts/storefront.py
venue: setup
	python3 scripts/venue.py
build: setup
	zola build
	python3 scripts/mount_sites.py
	python3 scripts/storefront.py
	python3 scripts/venue.py
project:
	python3 scripts/catalog.py project
optimize:
	python3 scripts/catalog.py optimize
fmt format:
	$(RUFF) format scripts
lint: setup
	$(RUFF) format --check scripts
	$(RUFF) check scripts
	node --check storefront/static/cart.js
	node --check scripts/storefront.cjs
	node --check scripts/screens.cjs
	node --check scripts/soft.cjs
	node --check scripts/manual.cjs
	node --check content/projects/general-purpose-design/site.js
	node --check content/projects/general-purpose-design/studio-brief.js
	node --check scripts/noods.cjs
	node --check static/soft/patterns.js
	node --check static/studio/mode.js
	node --check content/projects/mainline-coffee/rail.js
	node --check venue/static/lighting.js
	zola check --skip-external-links
test: build
	python3 -m unittest discover -s analytics
	node --check analytics/gpd-analytics.js
	python3 -m unittest discover -s scripts -p 'test_*.py' -v
check: lint test
screenshots: build
	node scripts/screens.cjs
release-check: check
	test -s flake.lock && test -s docs/deployment.md
release: release-check
	python3 scripts/catalog.py release
clean:
	python3 scripts/catalog.py clean
