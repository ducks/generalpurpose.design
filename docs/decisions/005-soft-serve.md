# 005 · Soft Serve

Soft Serve replaces the studio homepage and geometric identity across the field manual. Its mark is duck study 06. GPD-01 refers to the physical duck concept. The owner selected the Soft Serve duck for the drawing board in both cover illustrations. The catalog stays at `/projects/` with its existing feed, numbers and dedicated exhibits. The geometric GP-003 draft stays isolated from normal builds.

## Content and routes

The three stages are an editorial reading of `skills/general-purpose-design/SKILL.md`. Sketch applies “Establish a direction” to a specific visitor question. Structure turns the demonstration into a page map with states and real links. Review combines “Make a proof” and “Implement and inspect” with the handoff checklist. The examples are design proposals.

| Route | Source and purpose |
| --- | --- |
| `/` | `templates/index.html` contains selectable type, two journeys and the inline diagram from the kit cover. |
| `/manual/` | `content/manual.md` walks through a reply from sketch to review. |
| `/patterns/` | The live style guide shows typography, color and controls. |
| `/examples/` | `content/examples/` lists Tributary and the Soft Serve size study. |
| `/404.html` | The missing page offers Home and Manual. The proof server returns this document with status 404. |

Tributary’s offline release command and keys come from `../tributary/README.md`, “Install on Linux” and “Try a reply”. The Mastodon reader is hypothetical. The illustrative key sequence uses text. No separate GPD-01 study or existing Berth or Yhteys case page was found in the site. The physical duck reference comes from the owner’s brief.

## Visual decisions

The approved materials are in `GPD-Soft-Serve.zip`, under `SoftServe/assets`. The two SVG marks, SVG favicon and paper tile are byte-for-byte copies. The transparent day and night WebPs come directly from GPD-Duck-Backgrounds.zip. Their left edges reveal the page background. Keep the night crop because the lamp positions still differ. The PNG icons are transparent Chromium renders of the favicon. The Review drawing retains the inline mark geometry and text from the proof. Only the active cover plate loads. The header leads with About, Projects and Colophon. Colophon holds the site’s design and production notes. The footer keeps Manual, Patterns and Examples accessible alongside RSS and the system theme control.

In the browser proof the desktop masthead ends at 86 px and the process rule begins at 812 px. At 390 px those positions are 110 and 854 px. The desktop headline uses three lines clear of the lamp. At 320 px smaller navigation and action text keep both rows intact. The tablet masthead leaves extra room between the name and navigation. The new footer extends the reference pages. Real Atkinson Bold changes the action widths slightly.

## Build typography

Use the same Vault Alarm, Atkinson Hyperlegible Regular and Bold, and Berkeley Mono files in development, proofs and builds. System substitutes changed the headline weight and line breaks. Setup verifies the webfonts before Zola copies them into the site. The proof server serves that output directly. Keep font binaries out of Git and check domain permissions before publishing. See [font handling](../typography.md).

## Review

Run `make check` for static checks and `make screenshots` for browser coverage. With `make proof` running, use `PROOFS=docs/screenshots/soft-serve node scripts/soft.cjs` for the local renders. Compare the home PNGs with the four reference images at native size. Review visible focus, tab order, return to system preference, a direct article reload and the style guide with JavaScript disabled. Use 200% browser zoom at a 1280 px window and inspect the 640 CSS pixel layout. Keep screenshot output local.

## Full-width background

Paint the texture or charcoal on the root element so it covers the viewport even on short pages. Center the cover within its original 1920 px limit. The art frame stays fixed across themes. Crop the extra margin in the night illustration with a 4.5% enlargement anchored near the upper right to align the lamp pivot and drafting board. Keep the reading column constrained independently. The browser proof includes a 2560 px check in both themes.

Header and footer links use the theme orange without underlines on hover, press and the current page. Keep the focus outline for keyboard navigation.

## Patterns as a style guide

Use a single open studio notice to show how to set a title, section heading, paragraph, folio and caption. Reuse the article styles in the specimens so the type stays consistent. Use a single page heading for the guide itself. Keep the actual values in CSS and let the browser report sizes and theme colors. The editable hours sample stays local. Keep the guide focused on studio standards. The cover pairs the manual with the project catalog.

## Project catalog

Show two projects per row above 760 px and a single chronological list on smaller screens. Keep a common 16:9 frame so the names and descriptions align. Favor the upper right of each cover to keep the Live Noods sign and the locomotive visible. The exhibits retain their full images.
