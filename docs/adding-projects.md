# Publish a project

1. Run make project SLUG=example-project. This creates content/projects/example-project/index.md. Duplicate directories and malformed slugs fail. A local file lock serializes ID assignment across writers. Coordinate IDs across separate branches.
2. Write the Markdown. Supply optimized images beside it. Original design archives belong outside the site tree. Use docs/content.md for optional fields.
3. Preview with zola serve --drafts. For an unusual exhibit set template above [extra], create that file under templates, extend base.html and override the content block. Project-specific CSS and JS are optional.
4. Set draft to false and update the date. To replace the feature clear the previous featured flag. Check the index, metadata, RSS, image credits and mobile view.
5. Run make check and make screenshots. Review the local release before publishing.

Never renumber or delete an assigned record. Retire it by retaining the directory and setting draft to true. The allocator sees drafts too. Keep a published slug permanent. No template inventory edit is needed.
