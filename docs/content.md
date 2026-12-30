# Records

The project directory name supplies the slug. Each index.md has TOML front matter between +++ delimiters. Set title, date, description, draft and optional template at top level. The assigned GP number orders the catalog. Date orders the feed. Use the actual publication date when preparing a launch.

Under extra, keep id, year, status, classification (array of strings) and featured (boolean). The legacy featured field does not control the Soft Serve cover. Use location, project_date, dimensions, credits, availability, typography and source as strings. Materials, technologies, collaborators and colors use arrays of strings. Use links and downloads as arrays of inline tables containing name and url. Provide actual publication rights for every download.

cover, small, alt, social, style and script refer to the project’s own assets or alternative text. Use a 1200 × 630 JPEG for social. Projects without a social image inherit the studio card. Optional style and script attach only to the project page. Keep the first Markdown paragraph useful outside the page because the feed includes the body.

## Design briefs

Keep the slug and assigned number on the existing project record. The default template works for a study. To give a project a full brief, select a template extending `design-brief.html`. Write the idea in the Markdown body. Add the following fields in `[extra.brief]` after the normal metadata.

| Field | Purpose |
| --- | --- |
| assignment, constraints | Two short paragraphs for the brief |
| art, width, height, alt | Local hero image and its intrinsic size and description |
| small | Optional 900 px image |
| experience | What works and what remains planned |
| website | Optional working experience URL |
| assets | Contents, limitations and use of the files |
| download, version | Optional verified ZIP path and release version. Serve the companion checksum at the same path with .sha256 appended. |

Use the template’s `work` block for identity, standards and applications. The optional `divider` block sits under the cover. Keep CSS, scripts and art in the project bundle. Select the CSS and script with the existing `extra.style` and `extra.script` fields. Use the draft flag for visibility and the status field for the kind of work. A fictional concept can have a published brief while its website is still planned.
