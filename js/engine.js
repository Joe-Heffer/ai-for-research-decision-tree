/**
 * The decision engine: pure functions with no access to the page.
 *
 * Answers are an object of question id to option id. A question that the person
 * skipped is stored as null, which counts as answered but matches no rule.
 */

import { baselines, checks, labelling, skillsAdvice } from './data/advice.js';
import { methods } from './data/methods.js';
import { labellingMinutes, noLabelling, plans } from './data/planning.js';
import { LABELLED, questions } from './data/questions.js';
import { AUTHOR, SITE, TITLE, VERSION, YEAR } from './version.js';

export const START = 50;

/** Lowest score in each band, best first. */
export const BANDS = [
  { id: 'strong', min: 78, label: 'Strong fit' },
  { id: 'workable', min: 58, label: 'Workable' },
  { id: 'weak', min: -Infinity, label: 'Poor fit' },
];

/** Two methods closer than this are reported as a close call. */
export const CLOSE = 6;

/** Questions whose answers describe circumstances that could change. */
const CHANGEABLE = [
  'size',
  'pretrained',
  'unlabelled',
  'physics',
  'explanation',
  'stakes',
  'privacy',
  'compute',
  'skills',
];

const COMPUTE = ['laptop', 'gpu', 'cluster'];
const SKILLS = ['none', 'code', 'deep'];

export const COMPUTE_LABEL = { laptop: 'Laptop or desktop', gpu: 'One GPU', cluster: 'Several GPUs' };
export const SKILLS_LABEL = { none: 'No coding needed', code: 'Python or R', deep: 'Neural network training' };
export const TRANSPARENCY_LABEL = {
  open: 'Directly readable',
  partial: 'Partly readable',
  opaque: 'Opaque (black box)',
};
export const UNCERTAINTY_LABEL = { native: 'Built in', addon: 'Needs an extra step', poor: 'Limited by default' };

/** True when every key of the condition matches. An array of conditions matches when any one does. */
export function matches(condition, answers) {
  if (!condition) return true;
  if (Array.isArray(condition)) return condition.some((c) => matches(c, answers));
  return Object.entries(condition).every(([id, allowed]) => allowed.includes(answers[id] ?? undefined));
}

/** The wording of a question or its help text for the current goal. */
export function wording(text, answers) {
  if (!text || typeof text === 'string') return text || '';
  return text[answers.goal] ?? text.default ?? '';
}

export const getQuestion = (id) => questions.find((q) => q.id === id);
export const getMethod = (id) => methods.find((m) => m.id === id);

export function optionsFor(question, answers) {
  return question.options.filter((o) => matches(o.when, answers));
}

export function getOption(questionId, optionId) {
  return getQuestion(questionId)?.options.find((o) => o.id === optionId);
}

/**
 * Work through the questions in order, keeping only the answers that still apply.
 * Changing an early answer can remove a later question or option.
 */
export function walk(answers) {
  const kept = {};
  const path = [];
  let next = null;
  for (const question of questions) {
    if (!matches(question.when, kept)) continue;
    const value = answers[question.id];
    const valid = (value === null && question.id !== 'goal') || optionsFor(question, kept).some((o) => o.id === value);
    if (valid) {
      kept[question.id] = value;
      path.push(question);
    } else if (!next) {
      next = question;
      if (question.id === 'goal') break;
    }
  }
  return { answers: kept, path, next };
}

/** How many questions remain, assuming that no later answer opens another one. */
export function remaining(answers) {
  const { answers: kept } = walk(answers);
  return questions.filter((q) => matches(q.when, kept) && kept[q.id] === undefined).length;
}

function traitReasons(method, answers) {
  const reasons = [];
  const add = (points, text) => reasons.push({ points, text });

  if (method.needsLabels && answers.size === 'none' && LABELLED.includes(answers.goal))
    add(-30, 'Cannot be trained until you have labelled examples');

  const computeGap = COMPUTE.indexOf(method.compute) - COMPUTE.indexOf(answers.compute);
  if (answers.compute && computeGap > 0) {
    add(
      computeGap === 1 ? -12 : -22,
      method.compute === 'cluster' ? 'Training typically requires multiple GPUs' : 'Usually requires a dedicated GPU',
    );
  }

  const skillsGap = SKILLS.indexOf(method.skills) - SKILLS.indexOf(answers.skills);
  if (answers.skills && skillsGap > 0) {
    add(
      skillsGap === 1 ? -10 : -20,
      method.skills === 'deep'
        ? 'Typically requires experience training and debugging neural networks'
        : 'Needs someone comfortable writing Python or R',
    );
  }

  const explanation = {
    full: {
      open: [10, 'Inherently readable — you can inspect and publish the whole model'],
      partial: [-10, 'Only partly readable without post-hoc approximations'],
      opaque: [-25, 'Opaque by design, so it cannot explain each prediction directly'],
    },
    drivers: {
      open: [6, 'Shows directly which inputs drive each prediction'],
      partial: [3, 'Can rank which inputs mattered most'],
      opaque: [-8, 'Identifying main drivers relies on approximate post-hoc methods'],
    },
  }[answers.explanation]?.[method.transparency];
  if (explanation) add(...explanation);

  const uncertainty = {
    high: {
      native: [8, 'Reports built-in uncertainty estimates, which matter when mistakes carry real harm'],
      poor: [-10, 'Does not provide well-calibrated uncertainty estimates by default'],
    },
    medium: {
      native: [3, 'Provides built-in uncertainty estimates'],
      poor: [-4, 'Does not provide well-calibrated uncertainty estimates by default'],
    },
  }[answers.stakes]?.[method.uncertainty];
  if (uncertainty) add(...uncertainty);

  if (method.hosted && answers.privacy === 'institution')
    add(-4, 'Usually hosted externally — requires either an approved contract or an open-weight model run in-house');
  if (method.hosted && answers.privacy === 'restricted')
    add(-12, 'Must run as an open-weight model installed inside your secure environment');

  return reasons;
}

/** Reasons marked as standard restate the goal or data, so the methods paragraph leaves them out. */
function goalReason(method, answers) {
  const points = method.goals[answers.goal];
  const what = getOption('goal', answers.goal).short;
  if (points >= 8) return { points, standard: true, text: `Designed for ${what}` };
  if (points > 0) return { points, standard: true, text: `Can be adapted for ${what}` };
  return { points, standard: true, text: `Rarely the best choice for ${what}` };
}

function dataReason(method, answers) {
  const points = method.data[answers.data];
  const note = method.dataNotes?.[answers.data];
  const what = getOption('data', answers.data).short;
  if (note) return { points, text: note };
  if (points >= 8) return { points, standard: true, text: `Well suited to ${what}` };
  if (points >= 0) return { points, standard: true, text: `Can work with ${what}` };
  return { points, standard: true, text: `Poorly suited to ${what}` };
}

/** Score one method. Returns the total and every reason behind it. */
export function score(method, answers) {
  const ruledOut = (why) => ({ method, points: 0, band: 'out', ruledOut: why, reasons: [] });

  if (answers.goal && !(answers.goal in method.goals))
    return ruledOut(`Not designed for ${getOption('goal', answers.goal).short}`);
  if (answers.data && !(answers.data in method.data))
    return ruledOut(`Does not work with ${getOption('data', answers.data).short}`);
  for (const [condition, why] of method.never ?? []) {
    if (matches(condition, answers)) return ruledOut(why);
  }

  const reasons = [];
  if (answers.goal) reasons.push(goalReason(method, answers));
  if (answers.data) reasons.push(dataReason(method, answers));
  for (const [condition, points, text, source] of method.rules) {
    if (matches(condition, answers)) reasons.push({ points, text, source });
  }
  reasons.push(...traitReasons(method, answers));

  const points = reasons.reduce((sum, r) => sum + r.points, START);
  const band = BANDS.find((b) => points >= b.min).id;
  return { method, points, band, ruledOut: null, reasons };
}

/** Steps up in computing and skill. Ties go to the simpler method. */
const effort = (m) => COMPUTE.indexOf(m.compute) + SKILLS.indexOf(m.skills);

/** Every method, best first, with the ruled-out ones at the end. */
export function rank(rawAnswers) {
  const { answers } = walk(rawAnswers);
  return methods
    .map((m) => score(m, answers))
    .sort(
      (a, b) => Boolean(a.ruledOut) - Boolean(b.ruledOut) || b.points - a.points || effort(a.method) - effort(b.method),
    );
}

/** The amounts of labelled data worth aiming for, smallest first. */
const TARGET_SIZES = ['hundreds', 'thousands', 'many'];

/**
 * The method to plan for when nothing is labelled yet, and the smallest amount of labelled
 * data that makes it workable. When no amount does, the highest-scoring method, marked as weak.
 */
function planLabels(answers) {
  const choices = TARGET_SIZES.map((size) => ({ size, result: rank({ ...answers, size })[0] }));
  const workable = choices.find(({ result }) => result.points >= BANDS[1].min);
  const { size, result } = workable ?? choices.sort((a, b) => b.result.points - a.result.points)[0];
  return { method: result.method, option: getOption('size', size), weak: !workable };
}

/**
 * What the results page shows at the top. `labelFirst` is set when there are no
 * labelled examples and nothing fits without them: see planLabels. `best` is
 * undefined when every method is ruled out, and labelFirst is then always set.
 */
export function recommend(rawAnswers) {
  const { answers } = walk(rawAnswers);
  const all = rank(answers);
  const open = all.filter((r) => !r.ruledOut);
  const [best, ...rest] = open;
  const unlabelled = answers.size === 'none' && LABELLED.includes(answers.goal);
  const labelFirst =
    unlabelled && (!best || best.method.needsLabels || best.band === 'weak') ? planLabels(answers) : null;
  return {
    all,
    best,
    labelFirst,
    alternatives: labelFirst ? [] : rest.filter((r) => r.band !== 'weak').slice(0, 3),
    close: Boolean(rest[0]) && best.points - rest[0].points < CLOSE,
  };
}

/** Where to turn when the method needs more skill than is to hand. Null when it does not. */
export function skillsHelp(method, rawAnswers) {
  const { answers } = walk(rawAnswers);
  if (!answers.skills || SKILLS.indexOf(method.skills) <= SKILLS.indexOf(answers.skills)) return null;
  const tools = answers.skills === 'none' ? skillsAdvice.tools.filter(([c]) => matches(c, answers)) : [];
  return {
    text: skillsAdvice.text[method.skills],
    tools: tools.map(([, ...tool]) => tool),
    people: skillsAdvice.people,
  };
}

/**
 * Change one circumstance at a time and list the changes that would put a
 * different method on top. Questions that are open or skipped are tried too.
 */
export function whatWouldChange(rawAnswers) {
  const { answers } = walk(rawAnswers);
  /* Advice to label first counts as having no method on top. */
  const leader = (given) => {
    const { best, labelFirst } = recommend(given);
    return labelFirst ? null : best.method;
  };
  const current = leader(answers);
  const changes = [];
  for (const question of questions) {
    if (!CHANGEABLE.includes(question.id) || !matches(question.when, answers)) continue;
    for (const option of optionsFor(question, answers)) {
      if (option.id === answers[question.id]) continue;
      const method = leader({ ...answers, [question.id]: option.id });
      if (method && method !== current) changes.push({ question, option, method });
    }
  }
  return changes;
}

/**
 * Replay the answers in order. Each step records the methods that the answer
 * ruled out, how many are left, and which method led once it was given.
 * The leader is null when no method is left.
 */
export function journey(rawAnswers) {
  const { answers, path } = walk(rawAnswers);
  const soFar = {};
  let open = methods;
  let leader = null;
  return path.map((question) => {
    soFar[question.id] = answers[question.id];
    const left = rank(soFar).filter((r) => !r.ruledOut);
    const now = left.map((r) => r.method);
    const first = left[0] ?? { method: null, points: 0 };
    const step = {
      question,
      option: getOption(question.id, answers[question.id]) ?? null,
      removed: open.filter((m) => !now.includes(m)),
      left: now.length,
      leader: first.method,
      points: first.points,
      tied: Math.max(0, left.filter((r) => r.points === first.points).length - 1),
      changed: first.method !== leader,
    };
    open = now;
    leader = step.leader;
    return step;
  });
}

/** The software worth showing for this kind of data. */
export function toolsFor(method, answers) {
  const fitting = method.tools.filter(([, , data]) => !data || !answers.data || data.includes(answers.data));
  return fitting.length ? fitting : method.tools;
}

export const baseline = (answers) => baselines.find(([c]) => matches(c, walk(answers).answers))?.[1] ?? null;

export const checklist = (answers) => {
  const { answers: kept } = walk(answers);
  return checks.filter(([c]) => matches(c, kept)).map(([, text, link]) => ({ text, link }));
};

/* ---------- Action plan, effort and comparison ---------- */

/** A penalty at least this large is reported next to the main risk. */
const SERIOUS = -10;

/** The usual way this method goes wrong, and the largest serious penalty from the answers, if any. */
export function mainRisk({ method, reasons }) {
  const worst = [...reasons].sort((a, b) => a.points - b.points)[0];
  return { usual: plans[method.id].risk, yours: worst?.points <= SERIOUS ? sentence(worst.text) : null };
}

/** What to do first: shown at the top of the results and of the written summary. */
export const actionPlan = (result, answers) => ({
  baseline: baseline(answers) ?? 'The simplest method your field already accepts.',
  steps: result.method.steps.slice(0, 3),
  risk: mainRisk(result),
});

/** The fewest examples in each size band. Planning assumes the lower end. */
const AT_LEAST = { none: 0, tens: 10, hundreds: 100, thousands: 1000, many: 50000 };

const count = (n) => n.toLocaleString('en-GB');

/** Working time in the largest unit that suits it: 7-hour days, 5-day weeks and 44-week years. */
function workingTime(hours) {
  const [, unit, size] = [
    [1540, 'year', 1540],
    [70, 'week', 35],
    [14, 'day', 7],
    [0, 'hour', 1],
  ].find(([from]) => hours >= from);
  const n = Math.max(1, Math.round(hours / size));
  return { n, unit, text: `${count(n)} ${unit}${n === 1 ? '' : 's'}` };
}

function timeRange(low, high) {
  const a = workingTime(low);
  const b = workingTime(high);
  if (high < 1) return 'Under an hour';
  if (low < 1) return `Up to ${b.text}`;
  if (a.text === b.text) return `About ${b.text}`;
  return `Roughly ${a.unit === b.unit ? count(a.n) : a.text} to ${b.text}`;
}

function labellingEffort(method, answers) {
  const minutes = labellingMinutes.find(([c]) => matches(c, answers))?.[1];
  const wanted = plans[method.id].labels;
  if (!minutes || !wanted)
    return { byHand: false, value: 'None by hand', note: noLabelling.find(([c]) => matches(c, answers))[1] };

  const have = AT_LEAST[answers.size] ?? 0;
  const [low, high] = wanted.map((n) => Math.max(0, n - have));
  if (!high)
    return {
      byHand: true,
      value: 'No more needed',
      note: 'Your existing labels should be enough. Check their quality and keep some aside for testing.',
    };
  return {
    byHand: true,
    value: low ? `${count(low)} to ${count(high)} more items` : `Up to ${count(high)} more items`,
    note: `${timeRange((low * minutes[0]) / 60, (high * minutes[1]) / 60)} for one person${
      have ? `, if you already have ${count(have)}` : ', starting from none'
    }. Add time for a second person to label a shared subset.`,
  };
}

/** Rough ranges for labelling, computing and staff time. Each has a value and a note. */
export function effortFor(method, rawAnswers) {
  const { answers } = walk(rawAnswers);
  const plan = plans[method.id];

  const inHouse = method.hosted && answers.privacy === 'restricted';
  const short = answers.compute && COMPUTE.indexOf(method.compute) > COMPUTE.indexOf(answers.compute);
  const computeNotes = [];
  if (inHouse) computeNotes.push('An open-weight model inside a secure environment usually needs its own GPU.');
  else if (method.hosted) computeNotes.push('Cost a pilot of 50 items and multiply.');
  if (short) computeNotes.push('This is more computing than you said you have.');
  if (!computeNotes.length)
    computeNotes.push(`Comfortable minimum: ${COMPUTE_LABEL[method.compute].toLowerCase().replace('gpu', 'GPU')}.`);

  const gap = answers.skills ? Math.max(0, SKILLS.indexOf(method.skills) - SKILLS.indexOf(answers.skills)) : 0;
  const [low, high] = plan.weeks;
  const upper = Math.ceil(high * (1 + gap / 2));
  const staffNotes = [
    gap
      ? 'The upper figure includes time to learn skills your team does not have yet.'
      : 'Assumes someone who already has the skills.',
    'Excludes labelling and data collection.',
  ];
  if (answers.privacy === 'restricted') staffNotes.push('Allow extra weeks for approvals in your secure environment.');

  return {
    labelling: labellingEffort(method, answers),
    compute: {
      value: inHouse ? 'Tens of GPU hours, depending on the number of items' : plan.compute,
      note: computeNotes.join(' '),
    },
    staff: { value: `${low} to ${upper} weeks full-time`, note: staffNotes.join(' ') },
  };
}

/** How much to label for the method that labelFirst names. */
export function labelGoal({ method, option }, rawAnswers) {
  const { answers } = walk(rawAnswers);
  const effort = labellingEffort(method, answers);
  /* Outcomes that nobody labels by hand still have to be collected. */
  return effort.byHand ? effort : { ...effort, value: `At least ${count(AT_LEAST[option.id])} examples` };
}

/** What the labels would achieve, for the page and the written summary. */
export const labelTarget = ({ option, weak }) =>
  weak
    ? 'This would still be a poor fit after labelling. Look for more computing, or help from a research software engineer, before you commit to labelling.'
    : `Becomes workable with labelled data in this range: ${option.label}.`;

/** The leading method beside its closest one or two alternatives, as rows of a table. */
export function compareMethods(rawAnswers) {
  const { answers } = walk(rawAnswers);
  const { best, alternatives } = recommend(answers);
  const results = [best, ...alternatives.slice(0, 2)];
  const efforts = results.map((r) => effortFor(r.method, answers));
  const row = (name, cell) => ({ name, cells: results.map(cell) });
  return {
    results,
    rows: [
      row('Fit', (r) => BANDS.find((b) => b.id === r.band).label),
      row('Data needed', (r) => plans[r.method.id].needs),
      row('Skills', (r) => SKILLS_LABEL[r.method.skills]),
      row('Computing', (r) => COMPUTE_LABEL[r.method.compute]),
      row('Interpretability', (r) => TRANSPARENCY_LABEL[r.method.transparency]),
      row('Uncertainty estimates', (r) => UNCERTAINTY_LABEL[r.method.uncertainty]),
      row('Labelling effort', (_, i) => efforts[i].labelling.value),
      row('Computing effort', (_, i) => efforts[i].compute.value),
      row('Staff time', (_, i) => efforts[i].staff.value),
      row('Main risk', (r) => plans[r.method.id].risk),
    ],
  };
}

/* ---------- Shared links ---------- */

/** Encode answers as letters, digits and hyphens, for example "a-gc-di-n3". A skipped question ends in "z". */
export function encode(rawAnswers) {
  const { answers, path } = walk(rawAnswers);
  if (!path.length) return '';
  return ['a', ...path.map((q) => q.key + (answers[q.id] === null ? 'z' : getOption(q.id, answers[q.id]).code))].join(
    '-',
  );
}

/** The reverse of encode. Anything unrecognised is ignored. */
export function decode(hash) {
  const parts = String(hash).replace(/^#/, '').split('-');
  if (parts.shift() !== 'a') return {};
  const answers = {};
  for (const part of parts) {
    const question = questions.find((q) => q.key === part[0]);
    if (!question) continue;
    const code = part.slice(1);
    const option = question.options.find((o) => o.code === code);
    if (code === 'z') answers[question.id] = null;
    else if (option) answers[question.id] = option.id;
  }
  return walk(answers).answers;
}

/* ---------- Written summary ---------- */

const signed = (n) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '0');
/* A function declaration, because mainRisk above uses it too. */
function sentence(text) {
  return /[.!?]$/.test(text) ? text : `${text}.`;
}

/** Who last checked a method and when, or that nobody has yet. */
export function reviewNote({ reviewed }) {
  if (!reviewed) return 'Not yet reviewed.';
  const date = new Date(reviewed.date).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
  return `Last reviewed on ${date} by ${reviewed.by}.`;
}

/** A new GitHub issue about one method. It carries nothing about the reader’s answers. */
export function correctionUrl({ id, name }) {
  const query = new URLSearchParams({
    template: 'guidance.yml',
    title: `Correction: ${name}`,
    concern: `Method: ${name} (\`${id}\`)\n\n`,
  });
  return `https://github.com/Joe-Heffer/ai-for-research-decision-tree/issues/new?${query}`;
}

/** The address that reopens these answers. */
export const linkTo = (answers, site = SITE) => `${site}#${encode(answers)}`;

/** A reference for the tool itself, in Harvard style. */
export const citation = (date) =>
  `${AUTHOR} (${YEAR}) ${TITLE} (version ${VERSION}) [Web application]. Available at: ${SITE} (Accessed: ${date}).`;

/** Turns advice addressed to the reader into the project team’s own words. */
const ours = (text) =>
  text
    .replace(/\bgiving you\b/g, 'giving us')
    .replace(/\byours\b/g, 'ours')
    .replace(/\bYour\b/g, 'Our')
    .replace(/\byour\b/g, 'our')
    .replace(/\byou\b/g, 'we');

/** Lower-case the first letter, unless the word is an acronym such as PCA. */
const lowerFirst = (text) => (/^[A-Z](?:[a-z]| )/.test(text) ? text[0].toLowerCase() + text.slice(1) : text);

const UNITS = {
  optimise: 'trials',
  simulate: 'simulation runs or measurements',
  forecast: 'past observations',
  explain: 'independent observations',
  extract: 'documents already coded or checked',
  explore: 'items',
  generate: 'examples',
};

const UNCERTAINTY_PLAN = {
  native: 'The method reports its own uncertainty, and we will check that those estimates are well calibrated.',
  addon: 'The method does not report uncertainty by default, so we will estimate it in a separate step.',
  poor: 'The method gives limited information about its own uncertainty, so we will measure error rates directly on checked examples.',
};

const PRIVACY_PLAN = {
  institution: 'Data will be processed only on systems approved by our institution.',
  restricted: 'Data will stay inside a secure research environment.',
};

/** A short first draft for a methods section or grant application, meant to be edited. Null when labelling comes first. */
export function methodsParagraph(rawAnswers) {
  const { answers } = walk(rawAnswers);
  const { best, alternatives, labelFirst } = recommend(answers);
  if (labelFirst) return null;
  const { method } = best;
  const goal = getOption('goal', answers.goal).short;
  const data = getOption('data', answers.data)?.short;
  const join = { generate: 'in the form of', convert: 'starting from' }[answers.goal] ?? 'using';
  const text = [`We plan to use ${plans[method.id].phrase} for ${goal}${data ? `, ${join} ${data}` : ''}.`];

  if (answers.size) {
    const unit = UNITS[answers.goal] ?? 'labelled examples';
    const amount = getOption('size', answers.size).short.replace('examples', unit);
    text.push(answers.goal === 'optimise' ? `Our budget allows ${amount}.` : `We currently have ${amount}.`);
  }

  const reasons = best.reasons
    .filter((r) => r.points > 0 && !r.standard)
    .sort((a, b) => b.points - a.points)
    .slice(0, 2)
    .map((r) => lowerFirst(ours(r.text)).replace(/\.$/, ''));
  if (reasons.length) text.push(`The main considerations in its favour were as follows: ${reasons.join('; ')}.`);

  const others = alternatives.slice(0, 2).map((r) => plans[r.method.id].phrase);
  if (others.length === 1) text.push(`The closest alternative was ${others[0]}.`);
  if (others.length === 2) text.push(`The closest alternatives were ${others.join(', and ')}.`);

  text.push(
    `We will compare the results with this baseline: ${lowerFirst(ours(actionPlan(best, answers).baseline))}`,
    UNCERTAINTY_PLAN[method.uncertainty],
    `We have identified one main risk. ${ours(plans[method.id].risk)}`,
  );
  if (PRIVACY_PLAN[answers.privacy]) text.push(PRIVACY_PLAN[answers.privacy]);
  text.push(`We used the ${TITLE} (version ${VERSION}) to structure this choice.`);
  return text.join(' ');
}

/** Why the draft paragraph may not be ready to use, if there is a reason. */
export function draftWarning(rawAnswers) {
  if (recommend(rawAnswers).best?.band === 'weak')
    return 'No method fits these answers well, so do not use this paragraph until you have dealt with the penalties.';
  if (remaining(rawAnswers)) return 'Some questions are unanswered, so this paragraph may change.';
  return null;
}

const markdownLink = ([label, url]) => (url ? `[${label}](${url})` : label);

const situationLines = (answers, path) => [
  '## Our situation',
  '',
  ...path.map((q) => `* **${q.name}:** ${answers[q.id] === null ? 'Not sure' : getOption(q.id, answers[q.id]).label}`),
  '',
];

const flipLines = (flips, title) =>
  flips.length
    ? [title, '', ...flips.map((f) => `* **${f.question.name}:** ${f.option.label} → ${f.method.name}`), '']
    : [];

const checkLines = (answers) => [
  '## Before we start',
  '',
  ...checklist(answers).map((c) => `* ${c.text}${c.link ? ` See ${markdownLink(c.link)}.` : ''}`),
  '',
];

const reviewLine = (method) =>
  `${method.name}: ${reviewNote(method).replace(/^./, (c) => c.toLowerCase())} Scores are expert judgement and have not been empirically validated.`;

function skillsLines(method, answers) {
  const help = skillsHelp(method, answers);
  if (!help) return [];
  const item = ([label, url, note]) => `* ${markdownLink([label, url])}: ${note}`;
  return ['## Filling the skills gap', '', help.text, '', ...[...help.tools, ...help.people].map(item), ''];
}

/** The middle of the summary when labelling has to come before any model. */
function labelFirstLines(target, answers, path) {
  const goal = labelGoal(target, answers);
  return [
    `## Recommended: ${labelling.title}`,
    '',
    `${labelling.status}. ${labelling.summary}`,
    '',
    '### Baseline to beat',
    '',
    baseline(answers) ?? 'The simplest method your field already accepts.',
    '',
    '### First steps',
    '',
    ...labelling.steps.map((s, i) => `${i + 1}. ${s}`),
    '',
    `Software: ${labelling.tools.map(markdownLink).join(', ')}`,
    '',
    '### Main risk',
    '',
    labelling.risk,
    '',
    '### What to aim for',
    '',
    `* **Labelling:** ${goal.value}. ${goal.note}`,
    `* **Method to plan for:** ${target.method.name}. ${labelTarget(target)}`,
    '',
    reviewLine(target.method),
    '',
    ...skillsLines(target.method, answers),
    ...situationLines(answers, path),
    ...flipLines(whatWouldChange(answers), '## What would make a method possible'),
    ...checkLines(answers),
  ];
}

/** The middle of the summary when a method is recommended. */
function methodLines(answers, path) {
  const { best, alternatives } = recommend(answers);
  const plan = actionPlan(best, answers);
  const effort = effortFor(best.method, answers);
  const table = compareMethods(answers);
  const warning = draftWarning(answers);
  const band = (r) => BANDS.find((b) => b.id === r.band).label.toLowerCase();
  const tableRow = (cells) => `| ${cells.join(' | ')} |`;
  return [
    `## Recommended: ${best.method.name}`,
    '',
    `${best.method.summary} (${band(best)})`,
    '',
    '### Baseline to beat',
    '',
    plan.baseline,
    '',
    'A complex model only earns its extra cost and complexity when it beats a simple baseline on the same held-out test.',
    '',
    '### First steps',
    '',
    ...plan.steps.map((s, i) => `${i + 1}. ${s}`),
    '',
    '### Main risk',
    '',
    plan.risk.usual,
    ...(plan.risk.yours ? ['', `From our answers: ${plan.risk.yours}`] : []),
    '',
    '### Rough effort',
    '',
    `* **Labelling:** ${effort.labelling.value}. ${effort.labelling.note}`,
    `* **Computing:** ${effort.compute.value}. ${effort.compute.note}`,
    `* **Staff time:** ${effort.staff.value}. ${effort.staff.note}`,
    '',
    'These ranges are expert judgement. Replace them with figures from a pilot before setting a budget.',
    '',
    '## Draft methods paragraph',
    '',
    `Edit this before use.${warning ? ` ${warning}` : ''}`,
    '',
    `> ${methodsParagraph(answers)}`,
    '',
    ...(table.results.length > 1
      ? [
          '## Candidates compared',
          '',
          tableRow(['', ...table.results.map((r) => r.method.name)]),
          tableRow(['---', ...table.results.map(() => '---')]),
          ...table.rows.map((r) => tableRow([`**${r.name}**`, ...r.cells])),
          '',
        ]
      : []),
    ...situationLines(answers, path),
    '## Why this method',
    '',
    best.method.how,
    '',
    reviewLine(best.method),
    '',
    ...best.reasons
      .filter((r) => r.points)
      .map((r) => `* ${signed(r.points)}: ${sentence(r.text)} (${r.source ? markdownLink(r.source) : 'judgement'})`),
    '',
    '### When to look elsewhere',
    '',
    best.method.avoid,
    '',
    `Software: ${toolsFor(best.method, answers).map(markdownLink).join(', ')}`,
    '',
    ...skillsLines(best.method, answers),
    ...(alternatives.length
      ? [
          '## Also consider',
          '',
          ...alternatives.map((r) => `* **${r.method.name}** (${band(r)}). ${r.method.summary}`),
          '',
        ]
      : []),
    ...flipLines(whatWouldChange(answers), '## What would change this choice'),
    ...checkLines(answers),
    '## Reading',
    '',
    ...best.method.reading.map((r) => `* ${markdownLink(r)}`),
    '',
  ];
}

/**
 * A Markdown record of the answers and the reasoning, for a proposal, methods section or data plan.
 * `site` is the address of the page, so that the link reopens the copy of the tool that was used.
 */
export function toMarkdown(rawAnswers, date, site = SITE) {
  const { answers, path, next } = walk(rawAnswers);
  const { labelFirst } = recommend(answers);
  const lines = [
    '# Choice of AI method',
    '',
    `Recorded on ${date} with the ${TITLE}, version ${VERSION}.${next ? ' Some questions were left unanswered, so this summary is provisional.' : ''}`,
    '',
    `Check or change these answers: <${linkTo(answers, site)}>`,
    '',
    ...(labelFirst ? labelFirstLines(labelFirst, answers, path) : methodLines(answers, path)),
    '## How to cite the tool',
    '',
    citation(date),
    '',
    'All point values are expert judgement and have not been empirically calibrated. A linked source supports the reason beside it, not its number of points. Treat this record as a structured starting point for review. The link opens the current version of the tool, which may score these answers differently from the version recorded here.',
    '',
  ];
  return lines.join('\n');
}
