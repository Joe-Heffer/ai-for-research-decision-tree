# ai-for-research-decision-tree

An interactive tool to help decide the most appropriate neural network method for scientific research.

You answer up to ten questions about your goal, data, constraints and team. The tool compares 32 methods, from linear regression to neural operators, and shows:

* the best fit, with every reason for and against it
* the alternatives, and why they rank lower
* which change in your circumstances would change the answer
* a simple baseline to beat, and a checklist of things to sort out before you start
* a summary in Markdown to paste into a proposal, methods section or data management plan

It often recommends a method that is not a neural network, because small tables, single time series and causal questions are usually better served by something simpler.

## Run it

The app is a static website with no dependencies and no build step. It needs a web server, because browsers block JavaScript modules opened straight from disk.

```sh
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

### GitHub Pages

The workflow in `.github/workflows/pages.yml` runs the tests and then publishes the site each time `main` changes. It publishes `index.html`, `css`, `js` and `assets`, so add any new top-level site folder to the workflow.

Before the first deployment, go to **Settings → Pages** and set **Source** to **GitHub Actions**. A private repository needs a paid GitHub plan to use Pages, and the published site is usually public even when the repository is private.

## How it decides

Each method starts at 50 points. Answers add or remove points, and each change carries a written reason. A method is ruled out when it cannot produce the output, take the data or work without something you lack. A method is workable from 58 points and a strong fit from 78. Ties go to the method that needs less computing and skill.

**The points are expert judgement.** They draw on the papers cited under each method, and nobody has validated them against project outcomes. Please have people from several disciplines review them before you rely on the tool for advice.

## Change the advice

You can edit the advice without touching the rest of the code.

| File | Contents |
| --- | --- |
| `js/data/questions.js` | Questions, answers, and when each one is asked |
| `js/data/methods.js` | Methods, their points and reasons, software and reading |
| `js/data/advice.js` | Baselines, checklist and worked examples |
| `js/engine.js` | Scoring, ranking, shared links and the Markdown summary |
| `js/tree.js` | The drawing of the tree |
| `js/app.js` | The page |

A rule is a condition, a number of points and a reason:

```js
[{ goal: ['forecast'], size: ['many'] }, 10, 'One model trained across many related series won the M5 forecasting competition'],
```

Keep the `key` and `code` values in `questions.js` unchanged, because shared links depend on them.

## Test it

The tests need Node.js 22 or later.

```sh
npm test
```

They check that the data files are consistent, that every combination of goal and data leads to a recommendation, and that about 40 described projects get the method a knowledgeable colleague would suggest. If you change the points and one of those fails, decide whether the rule or the expectation is wrong.

## Privacy

Answers stay in the browser, in local storage and in the page address. The app makes no requests to other sites, and its fonts are included in this repository.

## Licence

MIT. The fonts in `assets/fonts` are under the SIL Open Font License.
