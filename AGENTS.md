# Working on this repository

A static website that recommends an AI or statistical method. Plain JavaScript modules, no build step and no runtime dependencies. The README explains the scoring and which file holds what.

## Commands

* `npm ci` installs the development tools.
* `npm run check` lints and tests. Run it before you say a change is finished.
* `npm run format` applies formatting and safe lint fixes.
* `npm start` serves the site at <http://localhost:8000>.

## Rules

* Do not add runtime dependencies or a build step. The browser loads the files as written.
* Add any new top-level site folder to the copy step in `.github/workflows/pages.yml`.
* Keep the `key` and `code` values in `js/data/questions.js` unchanged, because shared links depend on them.
* A new method needs a drawing in `js/diagrams.js`.
* If a recommendation test fails after you change points, decide whether the rule or the expectation is wrong. Do not edit the expectation only to make it pass.
* `index.html` quotes the score thresholds in `BANDS` (`js/engine.js`). Change both together.
* Text shown to people is in British English with curly quotation marks (“ ” ‘ ’). A test checks the data files.
* Use `*` for unordered lists in Markdown.
* Fix lint findings. If one must be suppressed, use a `biome-ignore` comment that gives the reason.

## Checking visual changes

The tests do not open a browser. After changing `css/`, `index.html`, `js/app.js`, `js/tree.js` or `js/diagrams.js`, look at the page at a wide and a narrow width, in light and dark themes.
