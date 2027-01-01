/**
 * The decision engine: pure functions with no access to the page.
 *
 * Answers are an object of question id to option id. A question that the person
 * skipped is stored as null, which counts as answered but matches no rule.
 */

import { baselines, checks, labelling, skillsAdvice } from './data/advice.js';
import { methods } from './data/methods.js';
import { LABELLED, questions } from './data/questions.js';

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

function goalReason(method, answers) {
  const points = method.goals[answers.goal];
  const what = getOption('goal', answers.goal).short;
  if (points >= 8) return { points, text: `Designed for ${what}` };
  if (points > 0) return { points, text: `Can be adapted for ${what}` };
  return { points, text: `Rarely the best choice for ${what}` };
}

function dataReason(method, answers) {
  const points = method.data[answers.data];
  const note = method.dataNotes?.[answers.data];
  const what = getOption('data', answers.data).short;
  if (note) return { points, text: note };
  if (points >= 8) return { points, text: `Well suited to ${what}` };
  if (points >= 0) return { points, text: `Can work with ${what}` };
  return { points, text: `Poorly suited to ${what}` };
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

/**
 * What the results page shows at the top. `labelFirst` is set when there are no
 * labelled examples and nothing fits without them. It holds the method that would
 * lead once some had been labelled.
 */
export function recommend(rawAnswers) {
  const { answers } = walk(rawAnswers);
  const all = rank(answers);
  const open = all.filter((r) => !r.ruledOut);
  const [best, ...rest] = open;
  const unlabelled = answers.size === 'none' && LABELLED.includes(answers.goal);
  const labelFirst =
    unlabelled && (best.method.needsLabels || best.band === 'weak')
      ? rank({ ...answers, size: 'hundreds' })[0].method
      : null;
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
  const current = rank(answers)[0].method.id;
  const changes = [];
  for (const question of questions) {
    if (!CHANGEABLE.includes(question.id) || !matches(question.when, answers)) continue;
    for (const option of optionsFor(question, answers)) {
      if (option.id === answers[question.id]) continue;
      const best = rank({ ...answers, [question.id]: option.id })[0].method;
      if (best.id !== current) changes.push({ question, option, method: best });
    }
  }
  return changes;
}

/**
 * Replay the answers in order. Each step records the methods that the answer
 * ruled out, how many are left, and which method led once it was given.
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
    const step = {
      question,
      option: getOption(question.id, answers[question.id]) ?? null,
      removed: open.filter((m) => !now.includes(m)),
      left: now.length,
      leader: left[0].method,
      points: left[0].points,
      tied: left.filter((r) => r.points === left[0].points).length - 1,
      changed: left[0].method !== leader,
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
const sentence = (text) => (/[.!?]$/.test(text) ? text : `${text}.`);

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

/** A Markdown record of the answers and the reasoning, for a proposal, methods section or data plan. */
export function toMarkdown(rawAnswers, date) {
  const { answers, path, next } = walk(rawAnswers);
  const { best, alternatives, labelFirst } = recommend(answers);
  const method = labelFirst ?? best.method;
  const help = skillsHelp(method, answers);
  const flips = whatWouldChange(answers);
  const band = (r) => BANDS.find((b) => b.id === r.band).label.toLowerCase();
  const link = ([label, url]) => (url ? `[${label}](${url})` : label);
  const lines = [
    '# Choice of AI method',
    '',
    `Recorded on ${date}.${next ? ' Some questions were left unanswered, so this summary is provisional.' : ''}`,
    '',
    '## Our situation',
    '',
    ...path.map(
      (q) => `* **${q.name}:** ${answers[q.id] === null ? 'Not sure' : getOption(q.id, answers[q.id]).label}`,
    ),
    '',
    ...(labelFirst
      ? [
          `## Recommended: ${labelling.title}`,
          '',
          labelling.summary,
          '',
          ...labelling.steps.map((s, i) => `${i + 1}. ${s}`),
          '',
          `Software: ${labelling.tools.map(link).join(', ')}`,
          '',
          `## Once you have labels: ${method.name}`,
          '',
          method.summary,
          '',
          `${reviewNote(method)} Scores are expert judgement and have not been empirically validated.`,
          '',
        ]
      : [
          `## Recommended: ${method.name}`,
          '',
          `${method.summary} (${band(best)})`,
          '',
          method.how,
          '',
          `${reviewNote(method)} Scores are expert judgement and have not been empirically validated.`,
          '',
          ...best.reasons
            .filter((r) => r.points)
            .map((r) => `* ${signed(r.points)}: ${sentence(r.text)} (${r.source ? link(r.source) : 'judgement'})`),
          '',
        ]),
    '### When to look elsewhere',
    '',
    method.avoid,
    '',
    '### First steps',
    '',
    ...method.steps.map((s, i) => `${i + 1}. ${s}`),
    '',
    `Software: ${toolsFor(method, answers).map(link).join(', ')}`,
    '',
    ...(help
      ? [
          '## Filling the skills gap',
          '',
          help.text,
          '',
          ...help.tools.map(([label, url, note]) => `* ${link([label, url])}: ${note}`),
          ...help.people.map(([label, url, note]) => `* ${link([label, url])}: ${note}`),
          '',
        ]
      : []),
    ...(alternatives.length
      ? [
          '## Also consider',
          '',
          ...alternatives.map((r) => `* **${r.method.name}** (${band(r)}). ${r.method.summary}`),
          '',
        ]
      : []),
    ...(flips.length
      ? [
          '## What would change this choice',
          '',
          ...flips.map((f) => `* **${f.question.name}:** ${f.option.label} → ${f.method.name}`),
          '',
        ]
      : []),
    '## Baseline to beat',
    '',
    baseline(answers) ?? 'The simplest method your field already accepts.',
    '',
    'A complex model only earns its extra cost and complexity when it beats a simple baseline on the same held-out test.',
    '',
    '## Before we start',
    '',
    ...checklist(answers).map((c) => `* ${c.text}${c.link ? ` See ${link(c.link)}.` : ''}`),
    '',
    '## Reading',
    '',
    ...method.reading.map((r) => `* ${link(r)}`),
    '',
    'All point values are expert judgement and have not been empirically calibrated. A linked source supports the reason beside it, not its number of points. Treat this record as a structured starting point for review.',
    '',
  ];
  return lines.join('\n');
}
