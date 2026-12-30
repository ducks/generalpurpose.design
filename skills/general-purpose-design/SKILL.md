---
name: general-purpose-design
description: Use General Purpose Design (GPD) for website art direction, typography proofs, responsive implementation, day and night artwork, screenshot comparison, focused visual revisions, or handoff to another designer or coding agent.
---

# General Purpose Design

Good design for general purposes.

Read the brief, current page, repository guidance and available assets before choosing a workflow.
Identify the visitor, the thing they should understand first and the action they should be able to take.
Keep approved choices fixed. Ask only about missing decisions that materially change the result.

## Choose the smallest useful workflow

| Request | Work | Deliverable |
| --- | --- | --- |
| Introduce a product such as Berth | Inspect the product and find a concrete demonstration | A product-specific composition and a working example when implementation is requested |
| Match a supplied screenshot in both themes | Measure the reference, reproduce the hierarchy, compare both renders | Implementation and measured differences |
| Try a purchased font on a sign | Typeset the actual wording at its final scale | A local proof with fallback comparison |
| Explore three ideas for a civic website | Vary composition, type, subject and tone | Three visual studies and their tradeoffs |
| Fix washed-out dark mode | Capture both states, isolate night colors and lighting | A scoped fix and evidence the day view stayed intact |
| Hand work to another agent | Package the approved design and reproduction steps | A self-contained brief and cleared assets |
| Diagnose a mismatch | Compare geometry and font loading before revising styles | Ranked findings with evidence and specific fixes |

For an audit, report findings first. For implementation, carry the work through browser verification.
Leave unrelated tasks such as DNS changes, database migrations or a Git-only merge to the project's normal workflow.

## Establish a direction

- Start with a recognizable header, a specific claim, one useful action and a working example. Adjust the order for the visitor's task.
- Choose concrete visual references and identify which proportions, materials or lettering decisions apply.
- For open exploration, make the alternatives differ in structure. For a locked reference, preserve its composition.
- Set real copy early. Check where the headline wraps and how the focal subject survives the phone crop.
- Give each color a role. Establish hierarchy with type width, size, weight, alignment and space.
- Keep language concrete. Use dry humor sparingly and keep warnings clear.

## Make a proof

Use the actual project strings, including dates, numerals, punctuation and required accents.
For a font test, load the selected file locally, keep it in memory and compare the rendered lettering with the fallback.
Check line breaks, leading, tracking, counters and legibility at the smallest intended size.
Distinguish permission to use a font on a website from permission to distribute it in a repository or handoff.

For paired scenes, lock the camera, horizon, silhouette, subject bounds and space reserved for text.
Change the light sources, reflections, sky and materials. Check that the switch preserves layout and interaction state.
For example, align the corners of a venue marquee in both views before adjusting the glow of its lettering.

## Implement and inspect

Work within the existing stack. Use semantic text for editable copy and preserve approved mark geometry.
Use existing components and scoped tokens. Keep project-specific styles local to the exhibit.
Choose a demonstration that teaches one real behavior and show the resulting state.
Keep essential content and navigation usable when scripts or optional assets fail.

Use the repository's browser checks and viewport sizes. If none exist, start at 390, 768, 1280 and 1536 pixels wide.
Check narrow screens, enlarged text, keyboard focus, contrast, reduced motion, overflow and missing assets.
Wait for font loading and image decoding before comparing screenshots. Review both the opening viewport and the full page.
When matching a reference, compare the masthead, first baseline, focal subject, action and next section boundary.
Separate measured offsets from taste. Fix the largest relevant discrepancy and capture the same view again.

For handoff, include the approved direction, preserve list, asset origins, font acquisition steps, measurements,
local commands, proofs, known limitations and remaining decisions. Include only assets cleared for the destination.

## Source brief

Consult [the founding brief](references/General-Purpose-Design-Prompt.md) for additional examples and detailed criteria.
Sections 2, 5, 6, 8 and 9 cover house style, typography, paired scenes, visual checks and handoff.
The brief also describes building a separate skill collection. Its release and packaging tasks apply only when requested.

## Scaffold analytics for Moist

For every new production getmoist.dev site, put its exact hostname in the built
CNAME and include the analytics action from this repository immediately before
upload-pages-artifact. Pin the full reviewed commit. Pass directory with the
rendered root and hostname if CNAME is absent. Register the host in
ducks/getmoist.dev and the browser allowlist in ducks/pond-nix. Use the same
action for the assembled production artifact only. Do not add a second snippet.
Other brands retain their own dashboards. See analytics/README.md.
