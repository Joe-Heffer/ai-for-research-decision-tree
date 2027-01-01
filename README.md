# AI Method Finder

An interactive guide to choosing an AI, neural network, or statistical method for scientific research.

**[Launch the app →](https://joe-heffer.github.io/ai-for-research-decision-tree/)**

## What it does

Answer up to ten questions about your research goal, data, and constraints. The tool compares 32 methods — from linear regression to neural operators — and gives you:

- **Top recommendation** with a plain-English explanation, diagram, and every reason for and against it
- **Decision trail** showing how each answer narrowed the field
- **Close alternatives** and the key trade-offs that ranked them lower
- **Sensitivity check** showing which single change in your constraints would put another method on top
- **Action plan** at the top of the result, with a baseline to beat, the first three steps and the main risk
- **Rough effort** for labelling, computing and staff time
- **Side-by-side comparison** of the two or three leading methods
- **Exportable record** with a draft methods paragraph, a link back to the answers, the tool version and a suggested citation, as Markdown or a printed page

If you have no labelled data and every method needs some, the tool says so and explains how much to label first.

It often recommends non-neural methods: small tabular datasets, single time series, and causal questions are usually better served by simpler statistical models.

## How it decides

Eligible methods start at 50 points. Answers add or subtract points with plain-English reasons, or rule a method out when it cannot match your goal, data, or constraints. Methods are workable from 58 points and a strong fit from 78, with ties broken in favour of the simpler option.

> **Note:** All point values and effort ranges are expert judgement and have not been empirically validated against project outcomes. Each reason is shown with a source that supports it, or marked as judgement. Review recommendations with colleagues before using them for formal advice.

## Local development

The published site is static, with no build step or runtime dependencies. Serve it locally so ES modules load properly:

```sh
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

### Testing, linting, and formatting

Requires Node.js 22 or later. Development uses [Biome](https://biomejs.dev/) and [pre-commit](https://pre-commit.com/):

```sh
npm ci
npx playwright install chromium   # once, for the accessibility scan
npm test          # run data, diagram, coverage, and scenario tests
npm run check     # lint and test
npm run a11y      # axe-core accessibility scan in Chromium
npm run format    # apply formatting and safe fixes
```

### Editing the guidance

Content is separated from the application logic:

| File | Purpose |
| --- | --- |
| `js/data/questions.js` | Questions, help text, options, and branching logic (keep `key` and `code` unchanged to preserve shared links) |
| `js/data/methods.js` | Method families, descriptions, scoring rules, software, and reading |
| `js/data/evidence.js` | Sources for individual scoring rules |
| `js/data/advice.js` | Baselines, pre-flight checks, and worked examples |
| `js/data/planning.js` | Data needs, effort ranges, and the main risk for each method |
| `js/version.js` | Version and citation details (keep the version in step with `package.json`, and raise it when the scoring or advice changes) |
| `js/data/glossary.js` | Plain-English meanings of hard terms |
| `js/diagrams.js` | Captioned diagrams (required for every method) |
| `js/engine.js` | Scoring, ranking, shared links, and Markdown export |
| `js/tree.js` / `js/app.js` | Tree visualisation and page UI |

### Recording a review

Each method shows when it was last reviewed and by whom, or that it has not been reviewed. After checking a method’s description, scoring rules, software and reading, add this to its entry in `js/data/methods.js`:

```js
reviewed: { date: 'YYYY-MM-DD', by: 'Your name' },
```

Readers can report errors with the “Suggest a correction” link under each method, which opens a pre-filled GitHub issue.

### Deployment

Pull requests are linted, tested and checked for accessibility. Pushing a change to the site (or to the workflow) on `main` repeats those checks and deploys to GitHub Pages via `.github/workflows/pages.yml`. To deploy by hand, run the workflow from the Actions tab.

## Privacy

Everything runs in your browser. Answers are stored only in local storage and the page URL, with no external network requests.

## Licence

MIT. Bundled fonts in `assets/fonts` are licensed under the SIL Open Font License.
