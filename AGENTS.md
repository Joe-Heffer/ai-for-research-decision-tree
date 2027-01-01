# AGENTS.md

Static ES-module site with no build step or runtime dependencies. Run `npm run check` before finishing.

* After changing markup or colours, also run `npm run a11y` (needs Chromium).
* Keep the `key` and `code` values in `js/data/questions.js` unchanged — shared links depend on them.
* Add any new top-level site folder to the copy step and the `push` paths in `.github/workflows/pages.yml`.
* If a recommendation test fails after changing points, decide whether the rule or the expectation is wrong; do not edit the expectation just to pass.
* Prose is in British English with curly quotation marks (“ ” ‘ ’).
* Use `*` for unordered lists in Markdown.
* Tests do not open a browser: after changing `css/`, `index.html`, `js/app.js`, `js/tree.js` or `js/diagrams.js`, check wide and narrow widths in light and dark themes.
* When scoring rules or advice change, raise the version in `js/version.js`, `package.json` and `package-lock.json` together, because exported summaries quote it.
