import { examples, labelling } from './data/advice.js';
import { families, methods } from './data/methods.js';
import { diagram } from './diagrams.js';
import {
  actionPlan,
  BANDS,
  baseline,
  COMPUTE_LABEL,
  checklist,
  citation,
  compareMethods,
  correctionUrl,
  decode,
  draftWarning,
  effortFor,
  encode,
  getMethod,
  getOption,
  getQuestion,
  journey,
  labelGoal,
  labelTarget,
  linkTo,
  mainRisk,
  methodsParagraph,
  optionsFor,
  rank,
  recommend,
  remaining,
  reviewNote,
  SKILLS_LABEL,
  skillsHelp,
  TRANSPARENCY_LABEL,
  toMarkdown,
  toolsFor,
  UNCERTAINTY_LABEL,
  walk,
  whatWouldChange,
  wording,
} from './engine.js';
import { explain } from './glossary.js';
import { icon } from './icons.js';
import { drawTree } from './tree.js';
import { SITE, VERSION } from './version.js';

const STORE = 'ai-method-finder';
const $ = (id) => document.getElementById(id);
const escapeHtml = (text) =>
  String(text).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
/** Keeps hyphenated words such as “Fine-tuned” on one line in headings. */
const heading = (text) => escapeHtml(text).replace(/\S+-\S+/g, '<span class="whole">$&</span>');
const sentence = (text) => (/[.!?]$/.test(text) ? text : `${text}.`);
const list = (items, render) => items.map(render).join('');
/** Escaped text with its hard terms explained. */
const prose = (text) => explain(escapeHtml(text));

/* Long sections start closed on a phone. Wider screens always show them. */
const phone = matchMedia('(max-width: 619px)');
const fold = (title, body) =>
  `<details class="fold"${phone.matches ? '' : ' open'}><summary>${title}</summary>${body}</details>`;

/** Shared links point at this copy of the site, unless it is embedded in another page or opened from disk. */
const site =
  window.top === window.self && location.protocol.startsWith('http') ? location.origin + location.pathname : SITE;

let answers = {};
let editing = null; // id of an answered question that is open again
let showOut = false;
let showHints = false; // only matters on a phone

/* ---------- Saving and restoring ---------- */

function remember() {
  const code = encode(answers);
  try {
    localStorage.setItem(STORE, code);
  } catch {
    /* private browsing */
  }
  /* Setting the hash, and not replacing it, lets the browser’s back button undo an answer. */
  if (location.hash.slice(1) !== code) location.hash = code;
}

function restore() {
  if (location.hash.startsWith('#a-')) return decode(location.hash);
  try {
    return decode(localStorage.getItem(STORE) ?? '');
  } catch {
    return {};
  }
}

/* ---------- Changing answers ---------- */

function update(next, { focus = true } = {}) {
  answers = walk(next).answers;
  editing = null;
  remember();
  render();
  if (focus) $('question')?.focus();
}

const choose = (id, value) => update({ ...answers, [id]: value });

function open(id) {
  editing = id;
  renderCard();
  renderTree();
  $('question')?.focus();
}

function goBack() {
  const { path } = walk(answers);
  const at = editing ? path.findIndex((q) => q.id === editing) : path.length;
  if (at > 0) open(path[at - 1].id);
}

/* ---------- Question card ---------- */

function chosenList(path, current) {
  if (!path.length) return '';
  const body = `<h3><span class="fold-title">Your answers </span><span>Select any to revise</span></h3><ul>${list(
    path,
    (q) => `
    <li><button type="button" data-open="${q.id}"${q.id === current ? ' aria-current="true"' : ''}>${q.name}: <b>${answers[q.id] === null ? 'Not sure' : escapeHtml(getOption(q.id, answers[q.id]).label)}</b></button></li>`,
  )}</ul>`;
  return `<div class="chosen">${fold(`Your answers (${path.length})`, body)}</div>`;
}

function renderCard() {
  const { path, next } = walk(answers);
  const question = editing ? getQuestion(editing) : next;
  const total = path.length + remaining(answers);
  const reset = path.length
    ? `<button type="button" class="plain" data-reset>${icon('restart')}Start again</button>`
    : '';

  if (!question) {
    const { best, labelFirst } = recommend(answers);
    const title = labelFirst ? labelling.title : `Best fit: ${best.method.name}`;
    $('card').innerHTML = `<div class="done">
      <header><span>All ${total} questions answered</span>${reset}</header>
      <div class="bar"><i style="width:100%"></i></div>
      <h2 id="question" tabindex="-1">${heading(title)}</h2>
      <p>${prose(labelFirst ? labelling.summary : best.method.summary)}</p>
      <button type="button" class="main" data-results>${labelFirst ? 'See what to do first' : 'Explore the full recommendation'}${icon('down')}</button>
      ${chosenList(path)}</div>`;
    return;
  }

  const position = editing ? path.indexOf(question) : path.length;
  const help = wording(question.help, answers);
  const tip = wording(question.tip, answers);
  /* Options depend on earlier answers only. */
  const before = Object.fromEntries(path.slice(0, position).map((q) => [q.id, answers[q.id]]));
  $('card').innerHTML = `
    <header><span>Question ${position + 1} of ${question.id === 'goal' && !path.length ? 'up to 10' : total}</span>
      ${position > 0 ? `<button type="button" class="plain" data-back>${icon('back')}Back</button>` : ''}${reset}</header>
    <div class="bar"><i style="width:${(position / total) * 100}%"></i></div>
    <h2 id="question" tabindex="-1">${escapeHtml(wording(question.text, answers))}</h2>
    ${tip ? `<p class="tip">${prose(tip)}</p>` : ''}
    ${help ? fold('About this question', `<p class="help">${prose(help)}</p>`) : ''}
    ${optionsFor(question, before).some((o) => o.hint) ? `<button type="button" class="plain hint-toggle" data-hints aria-pressed="${showHints}">Show hints</button>` : ''}
    <ul class="options${showHints ? ' hints' : ''}">${list(
      optionsFor(question, before),
      (o) => `
      <li><button type="button" data-question="${question.id}" data-option="${o.id}"${editing ? ` aria-pressed="${answers[question.id] === o.id}"` : ''}>${question.id === 'goal' ? icon(o.id) : ''}<span><b>${escapeHtml(o.label)}</b>${o.hint ? `<small>${escapeHtml(o.hint)}</small>` : ''}</span></button></li>`,
    )}</ul>
    ${question.id === 'goal' ? '' : `<button type="button" class="plain" data-question="${question.id}" data-option="">Not sure — skip this question</button>`}
    ${chosenList(path, editing)}`;
}

/* ---------- Results ---------- */

const signed = (n) => (n > 0 ? `+${n}` : `−${Math.abs(n)}`);
const anchor = ([label, url]) =>
  url
    ? `<a href="${escapeHtml(url)}" target="_blank" rel="noopener">${escapeHtml(label)}${icon('external')}</a>`
    : escapeHtml(label);
const bandLabel = (result) => (result.ruledOut ? 'Ruled out' : BANDS.find((b) => b.id === result.band).label);

function methodProfile(method) {
  const family = families.find((f) => f.id === method.family);
  const items = [
    ['family', 'Family', family.name],
    ['compute', 'Computing', COMPUTE_LABEL[method.compute]],
    ['skill', 'Skill needed', SKILLS_LABEL[method.skills]],
    ['interpret', 'Interpretability', TRANSPARENCY_LABEL[method.transparency]],
    ['uncertainty', 'Uncertainty', UNCERTAINTY_LABEL[method.uncertainty]],
  ];
  if (method.hosted) items.push(['data', 'Data handling', 'Often uses external APIs']);
  return `<dl class="traits">${list(items, ([name, term, value]) => `<div><dt>${icon(name)}${term}</dt><dd>${escapeHtml(value)}</dd></div>`)}</dl>`;
}

function pointsList(reasons, kind) {
  const chosen = reasons
    .filter((r) => (kind === 'up' ? r.points > 0 : r.points < 0))
    .sort((a, b) => Math.abs(b.points) - Math.abs(a.points));
  if (!chosen.length)
    return `<p>${kind === 'up' ? 'Nothing in its favour from your answers so far.' : 'None of your answers count against it so far.'}</p>`;
  return `<ul class="points">${list(chosen, (r) => `<li class="${kind}"><b>${signed(r.points)}</b><span>${prose(sentence(r.text))} <small class="source">${r.source ? `Evidence: ${anchor(r.source)}` : 'Judgement'}</small></span></li>`)}</ul>`;
}

const riskText = ({ usual, yours }) =>
  `<p>${prose(usual)}</p>${yours ? `<p class="aside"><b>From your answers:</b> ${prose(yours)}</p>` : ''}`;

/** The three things to act on, shown directly under the name of the recommended method. */
function planPanel(result) {
  const { baseline, steps, risk } = actionPlan(result, answers);
  return `<div class="plan">
    <div><h3>${icon('baseline')}Baseline to beat</h3><p>${prose(baseline)}</p></div>
    <div><h3>${icon('steps')}First three steps</h3><ol class="steps">${list(steps, (s) => `<li>${prose(s)}</li>`)}</ol></div>
    <div><h3>${icon('risk')}Main risk</h3>${riskText(risk)}</div>
  </div>`;
}

function effortPanel(method) {
  const { labelling, compute, staff } = effortFor(method, answers);
  const items = [
    ['classify', 'Labelling', labelling],
    ['compute', 'Computing', compute],
    ['staff', 'Staff time', staff],
  ];
  return `<div class="effort"><h3>Rough effort</h3>
    <dl>${list(items, ([name, term, { value, note }]) => `<div><dt>${icon(name)}${term}</dt><dd><b>${escapeHtml(value)}</b><small>${escapeHtml(note)}</small></dd></div>`)}</dl>
    <p class="aside">Ranges are expert judgement. Run a small pilot before you set a budget.</p></div>`;
}

/** The body shared by the main recommendation and the details window. Only the window needs the steps. */
function methodBody(result, { steps = true } = {}) {
  const { method, reasons, ruledOut } = result;
  const scored =
    ruledOut || !reasons.length
      ? ''
      : `
    <div><h3>${icon('favour')}In its favour</h3>${pointsList(reasons, 'up')}</div>
    <div><h3>${icon('against')}Against it</h3>${pointsList(reasons, 'down')}</div>`;
  return `<div class="columns">
    ${
      steps
        ? `<div><h3>${icon('steps')}First steps</h3><ol class="steps">${list(method.steps, (s) => `<li>${prose(s)}</li>`)}</ol></div>
    <div><h3>${icon('risk')}Main risk</h3>${riskText(mainRisk(result))}</div>`
        : ''
    }${scored}
    <div><h3>${icon('elsewhere')}When to look elsewhere</h3><p>${prose(method.avoid)}</p></div>
    <div><h3>${icon('software')}Software</h3><ul class="links">${list(toolsFor(method, answers), (t) => `<li>${anchor(t)}</li>`)}</ul>
      ${fold(`Reading (${method.reading.length})`, `<h3 class="fold-title">${icon('reading')}Reading</h3><ul class="links">${list(method.reading, (r) => `<li>${anchor(r)}</li>`)}</ul>`)}</div>
  </div>
  <p class="review">${escapeHtml(reviewNote(method))} Scores are expert judgement and have not been empirically validated. ${anchor(['Suggest a correction', correctionUrl(method)])}</p>`;
}

function skillsBlock(method) {
  const help = skillsHelp(method, answers);
  if (!help) return '';
  const item = ([label, url, note]) => `<li>${anchor([label, url])}: ${escapeHtml(note)}</li>`;
  return `<div class="skills-help"><h3>${icon('skill')}If you lack the skills</h3><p>${prose(help.text)}</p>
    <ul class="links">${list([...help.tools, ...help.people], item)}</ul></div>`;
}

/** The leading method beside its closest alternatives. */
function comparison() {
  const { results, rows } = compareMethods(answers);
  if (results.length < 2) return '';
  return `<div class="compare"><div class="inner">
      <h2 id="compare-title">Compare the candidates</h2>
      <p class="intro">The leading method beside its closest ${results.length === 2 ? 'alternative' : 'two alternatives'}. Effort depends on your answers. Select a name for the full profile.</p>
      <!-- Focusable, so that the keyboard can scroll it on narrow screens. -->
      <div class="scroll" role="region" aria-labelledby="compare-title" tabindex="0"><table>
        <thead><tr><td></td>${list(results, (r) => `<th scope="col"><button type="button" class="plain" data-method="${r.method.id}">${escapeHtml(r.method.name)}</button></th>`)}</tr></thead>
        <tbody>${list(rows, (row) => `<tr><th scope="row">${row.name}</th>${list(row.cells, (c) => `<td>${escapeHtml(c)}</td>`)}</tr>`)}</tbody>
      </table></div>
    </div></div>`;
}

function verdictNotes({ best, alternatives, close }, left) {
  const notes = [];
  if (left)
    notes.push(
      `Provisional result: ${left === 1 ? 'one question remains' : `${left} questions remain`} unanswered, so later choices could shift the ranking.`,
    );
  if (best.band === 'weak')
    notes.push(
      'No method fits comfortably yet. Review the points against it below — usually the most practical fixes are collecting more labelled examples, narrowing the question or accessing more computing.',
    );
  else if (best.method.family === 'classical')
    notes.push(
      'You probably do not need a neural network here. A simpler statistical or tree-based method suits the problem you described.',
    );
  if (close && alternatives[0])
    notes.push(
      `Close call: ${escapeHtml(alternatives[0].method.name)} scored nearly the same. ${explain('Benchmark both on the same held-out test set before committing.')}`,
    );
  return notes.length ? `<ul class="notes">${list(notes, (n) => `<li>${n}</li>`)}</ul>` : '';
}

/** The answers in order, each with the methods it removed and the one it put in front. */
function routeList(steps) {
  return `<ol>${list(steps, (s, i) => {
    const count = s.removed.length;
    const level = s.tied ? `, level with ${s.tied === 1 ? 'one other' : `${s.tied} others`}` : '';
    const lead = i === 0 ? 'Starts in front' : s.changed ? 'Takes the lead' : 'Still in front';
    return `<li class="${s.changed ? 'changed' : ''}">
      <div><small>${escapeHtml(s.question.name)}</small><button type="button" class="plain" data-open="${s.question.id}">${s.option ? escapeHtml(s.option.label) : 'Not sure'}</button></div>
      <div><small>${s.left} of ${methods.length} methods possible</small><div class="meter"><i style="width:${(s.left / methods.length) * 100}%"></i></div>
        ${count ? `<details><summary>Ruled out ${count}</summary><p>${escapeHtml(s.removed.map((m) => m.short ?? m.name).join(', '))}</p></details>` : '<p class="none">Ruled nothing out</p>'}</div>
      ${
        s.leader
          ? `<div><small>${lead}</small><button type="button" class="plain" data-method="${s.leader.id}">${escapeHtml(s.leader.name)}</button><p class="none">${s.points} points${level}</p></div>`
          : '<div><small>Nothing in front</small><p class="none">No method is left</p></div>'
      }</li>`;
  })}</ol>`;
}

/** The main negative reason a rival ranks below the winner, if any. */
function drawback(result) {
  const worst = [...result.reasons].sort((a, b) => a.points - b.points)[0];
  return worst?.points < 0 ? sentence(worst.text) : '';
}

const flipList = (flips) =>
  `<ul class="flips">${list(
    flips,
    (f) => `<li>
          <small>${f.question.name}: ${escapeHtml(f.option.label)}</small>
          <button type="button" data-method="${f.method.id}">${escapeHtml(f.method.name)}</button></li>`,
  )}</ul>`;

const routeSection = () => `<div class="route"><div class="inner">
      ${fold(
        'How your answers led here',
        `<h2 class="fold-title">How your answers led here</h2>
      <p class="intro">The method in front after each answer, and how many were still possible. Select an answer to revise it.</p>
      ${routeList(journey(answers))}`,
      )}
    </div></div>`;

const beforeSection = () => `<div class="before"><div class="inner">
      <h2>Before you start</h2>
      <p class="intro">Key methodological, governance and reporting checks tailored to your answers.</p>
      <ul class="todo">${list(checklist(answers), (c) => `<li>${prose(c.text)}${c.link ? anchor(c.link) : ''}</li>`)}</ul>
    </div></div>`;

/** The draft paragraph is left out when labelling comes first, because there is nothing to describe. */
function recordSection(date) {
  const paragraph = methodsParagraph(answers);
  const warning = draftWarning(answers);
  const draft = paragraph
    ? `<div><h3>Draft methods paragraph</h3>
          <p class="aside">A starting point for a methods section or grant application. Edit it before use.${warning ? ` <b>${escapeHtml(warning)}</b>` : ''}</p>
          <blockquote id="paragraph">${escapeHtml(paragraph)}</blockquote></div>`
    : '';
  return `<div class="record"><div class="inner">
      <h2>Keep a record</h2>
      <div class="split">
        ${draft}
        <div><h3>For reviewers</h3>
          <dl class="provenance">
            <div><dt>Link to these answers</dt><dd><a href="${escapeHtml(linkTo(answers, site))}">${escapeHtml(linkTo(answers, site))}</a></dd></div>
            <div><dt>Tool version</dt><dd>${VERSION}, used on ${date}</dd></div>
            <div><dt>Suggested citation</dt><dd>${escapeHtml(citation(date))}</dd></div>
          </dl></div>
      </div>
      <div class="keep">
        <button type="button" class="main" data-copy="markdown">${icon('copy')}Copy summary as Markdown</button>
        ${paragraph ? `<button type="button" class="plain" data-copy="paragraph">${icon('copy')}Copy methods paragraph</button>` : ''}
        <button type="button" class="plain" data-copy="link">${icon('link')}Copy link to these answers</button>
        <button type="button" class="plain" data-print>${icon('print')}Print or save as PDF</button>
        <span id="copied" role="status"></span>
      </div>
      <details id="preview"><summary>Preview the Markdown summary</summary><pre id="markdown" tabindex="0"></pre></details>
    </div></div>`;
}

/** Shown when labelling has to come before any model. */
function labelFirstPage(target, date) {
  const { method } = target;
  const goal = labelGoal(target, answers);
  const flips = whatWouldChange(answers);
  return `
    <div class="verdict"><div class="inner">
      <p class="kind">${labelling.status}</p>
      <h2>${labelling.title}</h2>
      <div class="plan">
        <div><h3>${icon('baseline')}Baseline to beat</h3><p>${prose(baseline(answers) ?? 'The simplest method your field already accepts.')}</p></div>
        <div><h3>${icon('steps')}First steps</h3><ol class="steps">${list(labelling.steps, (s) => `<li>${prose(s)}</li>`)}</ol></div>
        <div><h3>${icon('risk')}Main risk</h3><p>${prose(labelling.risk)}</p></div>
      </div>
      <p class="summary">${prose(labelling.summary)}</p>
      <div class="effort"><h3>What to aim for</h3><dl>
        <div><dt>${icon('classify')}Labelling</dt><dd><b>${escapeHtml(goal.value)}</b><small>${escapeHtml(goal.note)}</small></dd></div>
        <div><dt>${icon('family')}Method to plan for</dt><dd><button type="button" class="plain" data-method="${method.id}">${escapeHtml(method.name)}</button><small>${escapeHtml(labelTarget(target))}</small></dd></div>
        <div><dt>${icon('software')}Labelling software</dt><dd><ul class="links">${list(labelling.tools, (t) => `<li>${anchor(t)}</li>`)}</ul></dd></div>
      </dl></div>
      ${skillsBlock(method)}
    </div></div>

    <div class="others"><div class="inner">
      <h2>What would make a method possible</h2>
      ${
        flips.length
          ? `<p class="intro">Single changes to your answers that would put a method on top without labelling first, or once you have labels.</p>${flipList(flips)}`
          : '<p>No single change to your answers is enough on its own.</p>'
      }
    </div></div>

    ${routeSection()}
    ${beforeSection()}
    ${recordSection(date)}`;
}

function methodPage(result, date) {
  const { best, alternatives } = result;
  const flips = whatWouldChange(answers);

  return `
    <div class="verdict"><div class="inner">
      <p class="kind">${bandLabel(best)}</p>
      <h2>${heading(best.method.name)}</h2>
      ${planPanel(best)}
      ${verdictNotes(result, remaining(answers))}
      ${effortPanel(best.method)}
      ${skillsBlock(best.method)}
      <div class="explain">
        <div><h3>What it is</h3><p class="summary">${prose(best.method.summary)}</p>
        <p class="how">${prose(best.method.how)}</p></div>
        ${diagram(best.method.id)}
      </div>
      ${methodProfile(best.method)}
    </div></div>

    ${comparison()}

    <div class="others"><div class="inner split">
      <div><h2>Also consider</h2>
        ${
          alternatives.length
            ? `<p class="intro">Other workable methods to benchmark alongside the leading choice. Select any method to compare its full profile.</p>`
            : `<p>${labelFirst ? 'Compare methods once you have labelled examples.' : 'No other method fits your answers well enough to suggest.'}</p>`
        }
        <ul class="rivals">${list(alternatives, (r) => {
          const trade = drawback(r);
          return `<li>
          <button type="button" data-method="${r.method.id}">${escapeHtml(r.method.name)}</button> <small>${bandLabel(r)}, ${r.points} points</small>
          <div class="meter"><i style="width:${Math.max(3, Math.min(100, (r.points / Math.max(best.points, 1)) * 100))}%"></i></div>
          <p>${prose(r.method.summary)}</p>
          ${trade ? `<p class="tradeoff"><strong>Main trade-off:</strong> ${prose(trade)}</p>` : ''}</li>`;
        })}</ul></div>
      <div><h2>What would change the answer</h2>
        <p class="intro">Single changes to your data, constraints or priorities that would place a different method at the top.</p>
        ${
          flips.length
            ? flipList(flips)
            : '<p>No single change to your circumstances puts another method on top — your core goal and data structure decide this choice.</p>'
        }</div>
    </div></div>

    <div class="scores"><div class="inner">
      <h2>Why this method scored ${best.points} points</h2>
      ${methodBody(best, { steps: false })}
    </div></div>

    ${routeSection()}
    ${beforeSection()}
    ${recordSection(date)}`;
}

function renderResults() {
  const host = $('results');
  const { path } = walk(answers);
  host.hidden = !path.length;
  if (!path.length) {
    host.innerHTML = '';
    return;
  }

  const result = recommend(answers);
  const date = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  host.innerHTML = result.labelFirst ? labelFirstPage(result.labelFirst, date) : methodPage(result, date);
  $('markdown').textContent = toMarkdown(answers, date, site);
}

/** Kind is “link”, or the id of the element that holds the text. */
async function copy(kind) {
  const text = kind === 'link' ? linkTo(answers, site) : $(kind).textContent;
  try {
    await navigator.clipboard.writeText(text);
    $('copied').textContent = 'Copied';
  } catch {
    if (kind === 'markdown') $('preview').open = true;
    if (kind !== 'link') getSelection().selectAllChildren($(kind));
    $('copied').textContent =
      kind === 'link'
        ? 'Copying is blocked here. Copy the link shown above.'
        : `Copying is blocked here. The ${kind === 'markdown' ? 'summary' : 'paragraph'} is selected for you to copy.`;
  }
}

/* ---------- Tree, status and details ---------- */

function renderTree() {
  const started = Boolean(answers.goal);
  const results = rank(answers).map((r) => ({ ...r, index: methods.indexOf(r.method) }));
  const out = results.filter((r) => r.ruledOut).length;
  const wide = $('tree').clientWidth >= 600;
  $('caption').textContent = started
    ? `Flowers mark strong fits, buds are workable, leaves are poor fits. ${out} bare twigs are ruled out${wide || showOut ? '' : ' and hidden'}.`
    : `${methods.length} methods across ${families.length} families. Select any name to learn how it works.`;
  const toggle = $('toggle-out');
  toggle.hidden = wide || !out;
  toggle.textContent = showOut ? 'Hide them' : 'Show them';
  /* Last, because the tree fills the space that the caption leaves. */
  drawTree($('tree'), { results, started, showOut }, showMethod);
}

function renderStatus() {
  const { next } = walk(answers);
  const ranked = rank(answers);
  const viable = ranked.filter((r) => !r.ruledOut).length;
  const { labelFirst } = next && answers.goal ? recommend(answers) : {};
  $('status').innerHTML =
    answers.goal && next
      ? `Leading so far: <button type="button" class="plain" data-results>${escapeHtml(labelFirst ? labelling.title : ranked[0].method.name)}</button> <span class="count">(${viable} of ${methods.length} methods still in contention)</span>`
      : '';
}

function showMethod(id) {
  const result = rank(answers).find((r) => r.method.id === id) ?? { method: getMethod(id), reasons: [] };
  const { method, ruledOut } = result;
  const family = families.find((f) => f.id === method.family);
  const kind = !answers.goal ? family.name : ruledOut ? 'Ruled out' : `${bandLabel(result)}, ${result.points} points`;
  $('detail').innerHTML = `
    <button type="button" class="plain close" data-close>${icon('close')}Close</button>
    <p class="kind">${kind}</p>
    <h2 id="detail-title">${heading(method.name)}</h2>
    <p class="summary">${prose(method.summary)}</p>
    <p class="how">${prose(method.how)}</p>
    ${diagram(method.id)}
    ${methodProfile(method)}
    ${answers.goal && !ruledOut ? effortPanel(method) : ''}
    ${ruledOut ? `<ul class="notes"><li>${prose(sentence(ruledOut))}</li></ul>` : ''}
    ${!answers.goal ? `<p class="intro">${escapeHtml(family.description)}</p>` : ''}
    ${methodBody(result)}`;
  $('detail').showModal();
  $('detail').scrollTop = 0;
}

function showResults() {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  $('results').focus({ preventScroll: true });
  $('results').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
}

function render() {
  renderCard();
  renderStatus();
  renderTree();
  renderResults();
}

/* ---------- Events ---------- */

document.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) {
    if (event.target === $('detail')) $('detail').close(); // the backdrop
    return;
  }
  if (button.classList.contains('term')) {
    const closed = button.getAttribute('aria-expanded') === 'false';
    button.setAttribute('aria-expanded', closed);
    button.nextElementSibling.hidden = !closed;
    return;
  }
  if ('hints' in button.dataset) {
    showHints = !showHints;
    button.setAttribute('aria-pressed', showHints);
    $('card').querySelector('.options').classList.toggle('hints', showHints);
    return;
  }
  const { question, option, open: reopen, method, copy: kind, example } = button.dataset;
  if (question) choose(question, option || null);
  else if (reopen) open(reopen);
  else if (kind) copy(kind);
  else if ('print' in button.dataset) print();
  else if (example) {
    $('examples-box').open = false;
    update(examples[example].answers, { focus: false });
    showResults();
  } else if (method && !button.closest('#tree')) showMethod(method);
  else if ('back' in button.dataset) goBack();
  else if ('reset' in button.dataset) update({});
  else if ('results' in button.dataset) showResults();
  else if ('close' in button.dataset) $('detail').close();
});

$('skip-tree').addEventListener('click', () => {
  const target = $('results').hidden ? document.querySelector('.about summary') : $('results');
  target.focus();
});
/* The tree draws itself once it has a width. */
$('show-tree').addEventListener('click', () => {
  const button = $('show-tree');
  const shown = button.parentElement.classList.toggle('shown');
  button.setAttribute('aria-expanded', shown);
  button.textContent = shown ? 'Hide the tree' : 'Show the tree';
});
$('toggle-out').addEventListener('click', () => {
  showOut = !showOut;
  renderTree();
});

/* Folded sections are printed in full. */
addEventListener('beforeprint', () => {
  for (const details of document.querySelectorAll('#results details.fold')) details.open = true;
});

phone.addEventListener('change', () => {
  for (const details of document.querySelectorAll('details.fold')) details.open = !phone.matches;
});

addEventListener('hashchange', () => {
  const { hash } = location;
  if (hash && !hash.startsWith('#a-')) return;
  if (hash.slice(1) === encode(answers)) return;
  answers = decode(hash);
  editing = null;
  render();
});

$('examples').innerHTML = list(
  examples,
  (e, i) =>
    `<li><button type="button" data-example="${i}"><b>${escapeHtml(e.title)}</b><span>${escapeHtml(rank(e.answers)[0].method.name)}</span><small class="takeaway">${escapeHtml(e.takeaway)}</small></button></li>`,
);
$('families-guide').innerHTML = list(
  families,
  (f) => `<div><dt>${escapeHtml(f.name)}</dt><dd>${escapeHtml(f.description)}</dd></div>`,
);

for (const habit of document.querySelectorAll('.habits li')) habit.innerHTML = explain(habit.innerHTML);

answers = restore();
render();

/* The card changes height when the window narrows and when the fonts arrive. */
let lastSize = '';
const watcher = new ResizeObserver(() => {
  const size = `${$('tree').clientWidth} ${$('card').offsetHeight} ${innerHeight}`;
  if (size !== lastSize) {
    lastSize = size;
    renderTree();
  }
});
watcher.observe($('tree'));
watcher.observe($('card'));
watcher.observe(document.documentElement);
