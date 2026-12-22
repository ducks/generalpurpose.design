# Records

The project directory name supplies the slug. Each index.md has TOML front matter between +++ delimiters. Set title, date, description, draft and optional template at top level. Date orders the catalog and feeds. Use the actual publication date when preparing a launch.

Under extra, keep id, year, status, classification (array of strings) and featured (boolean). Choose one feature for the cover. Use location, project_date, dimensions, credits, availability, typography and source as strings. Materials, technologies, collaborators and colors use arrays of strings. Use links and downloads as arrays of inline tables containing name and url. Provide actual publication rights for every download.

cover, small, alt, social, style and script refer to the project’s own assets or alternative text. Use a 1200 × 630 JPEG for social. Projects without a social image inherit the studio card. Optional style and script attach only to the project page. Keep the first Markdown paragraph useful outside the page because the feed includes the body.
