# GP–002 · Live Noods

The catalog lists one project. Its three supporting documents live in content/exhibits/live-noods with explicit public paths, so they stay out of the project feed. The home record lives in content/projects/live-noods with the venue stylesheet and images. Edit prices and showtimes in data/noods.toml. The shared templates are templates/noods.html and templates/noods-nav.html.

The supplied sign does the work of introducing the venue. Keep the left-hand bill clear of its lights. Stack the photograph above the type on narrow screens. The venue follows its own lacquer, porcelain and pink palette. Its only connection back to the studio is the footer.

Source artwork comes from Live-Noods-Multipage.zip. Keep the supplied SVG logo unchanged. Resize miss-miso.png to 380 pixels wide, convert applications.png to WebP at quality 91, and use roadside-night.webp for the catalog cover. The social crop is 1200 by 630 aligned north.

Run make dev and open http://127.0.0.1:1111/projects/live-noods/. With the browser tooling in README.md, run node scripts/noods.cjs to exercise the four documents with scripting disabled.

## Kitchen portraits

The red curtains and spotlight in Live-Noods-Food-v2.zip connect the food to the stage. Hand Pulled and Extra Hot frame the marquee. On the menu the full set plays beside the paper price list. At smaller widths the menu comes first so the dishes are easy to find. The titles belong to the photographs and do not introduce new menu items. Keep the supplied 800 × 1000 WebP files intact. The five choices in data/noods.toml use native radio controls for keyboard navigation without scripting. Print only the price list from the menu.

## Day and Night

The matching 1536 × 1024 roadside-day.webp and roadside-night.webp share a single frame. Use the same crop in both modes and show the whole photograph on phones. Both keep the original photography and logo colors. Live Noods starts in Night independently of the studio theme. The header radios switch the CSS without scripting. lighting.js remembers the selection across documents using the live-noods:lighting key.
