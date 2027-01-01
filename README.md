# ai-for-research-decision-tree

An interactive guide to choosing an appropriate AI, neural network or statistical method for scientific research.

Answer up to ten questions about your goal, data and constraints. The tool compares 32 methods — from linear regression to neural operators — and shows:

* the strongest fit, how it works in plain English, and every reason for and against it
* a small diagram of the method
* how each answer narrowed the field and which method led at each step
* close alternatives, what each is, and the main trade-off that ranked it lower
* which single change in your circumstances would put a different method on top
* a simple baseline to beat and a tailored checklist before you start
* a Markdown summary ready for a grant proposal, methods section or data management plan

It frequently recommends a method that is not a neural network, because small tables, single time series and causal questions are usually better served by simpler statistical approaches.

## Run it

The app is a static website with no dependencies and no build step. It needs a local web server, because browsers block JavaScript modules opened directly from disk.

```sh
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

### GitHub Pages

The workflow in `.github/workflows/pages.yml` lints, runs the tests and publishes the site whenever `main` changes. It publishes `index.html`, `css`, `js` and `assets`, so add any new top-level site folder to the workflow.

Before the first deployment, go to **Settings → Pages** and set **Source** to **GitHub Actions**. A private repository needs a paid GitHub plan to use Pages, and the published site is usually public even when the repository is private.

## How it decides

Every eligible method begins at 50 points. Answers add or subtract points, and each adjustment carries a plain-English reason. A method is ruled out when it cannot produce the output, accept the data or work without something you lack. A method is workable from 58 points and a strong fit from 78. Ties go to the simpler option (requiring less computing and skill).

**The points reflect expert judgement.** They draw on the papers cited under each method, and nobody has validated them empirically against project outcomes. Review them with colleagues across disciplines before relying on the tool for formal advice.

## Change the advice

You can edit the guidance without touching the rest of the code.

| File | Contents |
| --- | --- |
| `js/data/questions.js` | Questions, pedagogical help text, options, and when each one is asked |
| `js/data/methods.js` | Method families (`description`), methods (`summary`, `how`, `avoid`, `steps`), rules, software and reading |
| `js/data/advice.js` | Baselines, pre-flight checks, and worked examples (`takeaway`) |
| `js/engine.js` | Scoring, ranking, shared links and the Markdown summary |
| `js/diagrams.js` | A captioned drawing for each method. A new method needs one |
| `js/tree.js` | The drawing of the tree |
| `js/app.js` | The page and interactive guides |

A rule is a condition, a number of points and a reason:

```js
[{ goal: ['forecast'], size: ['many'] }, 10, 'A single global tree model trained across many related series won the M5 forecasting competition'],
```

Keep the `key` and `code` values in `questions.js` unchanged, because shared links depend on them.

## Test it

The tests need Node.js 22 or later.

```sh
npm test
```

They check that the data files are consistent, that every method has a diagram, that every combination of goal and data leads to a recommendation, and that about 40 described projects get the method a knowledgeable colleague would suggest. If you change the points and one of those fails, decide whether the rule or the expectation is wrong.

## Lint and format

[Biome](https://biomejs.dev/) checks and formats the JavaScript, CSS, HTML and JSON, and [pre-commit](https://pre-commit.com/) runs it with a few file checks and the tests before each commit. Install pre-commit (`uv tool install pre-commit` or `pipx install pre-commit`), then:

```sh
npm ci
pre-commit install
npm run check    # lint and test
npm run format   # apply formatting and safe fixes
```

These tools are for development only. The published site still has no dependencies and no build step.

## Privacy

Answers stay in the browser, in local storage and in the page address. The app makes no requests to other sites, and its fonts are included in this repository.

## Licence

MIT. The fonts in `assets/fonts` are under the SIL Open Font License.
