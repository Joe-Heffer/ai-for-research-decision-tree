import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { examples } from '../js/data/advice.js';
import { methods } from '../js/data/methods.js';
import {
  BANDS,
  baseline,
  checklist,
  citation,
  compareMethods,
  correctionUrl,
  decode,
  draftWarning,
  effortFor,
  encode,
  getMethod,
  journey,
  linkTo,
  methodsParagraph,
  rank,
  recommend,
  remaining,
  reviewNote,
  skillsHelp,
  toMarkdown,
  walk,
  whatWouldChange,
} from '../js/engine.js';
import { VERSION } from '../js/version.js';

const top = (answers) => rank(answers)[0].method.id;
const find = (answers, id) => rank(answers).find((r) => r.method.id === id);

const easy = { stakes: 'low', privacy: 'open', explanation: 'accuracy', compute: 'gpu', skills: 'deep' };

/** What a knowledgeable colleague would suggest. Changing points must keep these true. */
const expected = [
  ['medium table', { goal: 'classify', data: 'table', size: 'thousands', ...easy }, 'gbm'],
  ['very large table', { goal: 'regress', data: 'table', size: 'many', ...easy }, 'gbm'],
  ['small table, accuracy only', { goal: 'regress', data: 'table', size: 'hundreds', ...easy }, 'tabpfn'],
  [
    'small table, must be readable',
    { goal: 'classify', data: 'table', size: 'hundreds', ...easy, explanation: 'full' },
    'glm',
  ],
  [
    'few labelled photographs',
    { goal: 'classify', data: 'image', size: 'tens', pretrained: 'similar', ...easy },
    'embed',
  ],
  ['many unusual images', { goal: 'classify', data: 'image', size: 'many', pretrained: 'none', ...easy }, 'cnn'],
  [
    'few labels, large unlabelled pool',
    {
      goal: 'classify',
      data: 'image',
      size: 'hundreds',
      pretrained: 'none',
      unlabelled: 'yes',
      ...easy,
      compute: 'cluster',
    },
    'ssl',
  ],
  ['a model already exists', { goal: 'classify', data: 'audio', size: 'none', pretrained: 'exact', ...easy }, 'ready'],
  ['unlabelled text', { goal: 'classify', data: 'text', size: 'none', pretrained: 'similar', ...easy }, 'llm'],
  [
    'thousands of labelled texts',
    { goal: 'classify', data: 'text', size: 'thousands', pretrained: 'similar', ...easy },
    'finetune',
  ],
  ['literature questions', { goal: 'extract', texttask: 'search', data: 'text', size: 'none', ...easy }, 'rag'],
  ['multi-step document work', { goal: 'extract', texttask: 'multi', data: 'mixed', size: 'none', ...easy }, 'agents'],
  [
    'organ outlines',
    { goal: 'locate', loctask: 'outline', data: 'volume', size: 'hundreds', pretrained: 'similar', ...easy },
    'unet',
  ],
  [
    'animal counts',
    { goal: 'locate', loctask: 'count', data: 'image', size: 'thousands', pretrained: 'similar', ...easy },
    'detector',
  ],
  ['one seasonal series', { goal: 'forecast', data: 'series', size: 'hundreds', ...easy }, 'statfc'],
  [
    'weather fields',
    { goal: 'forecast', data: 'field', size: 'many', physics: 'partial', ...easy, compute: 'cluster' },
    'operator',
  ],
  ['survey segments', { goal: 'explore', data: 'table', size: 'thousands', ...easy }, 'cluster'],
  ['themes in text', { goal: 'explore', data: 'text', size: 'thousands', pretrained: 'similar', ...easy }, 'embed'],
  ['adjusted association', { goal: 'explain', claim: 'association', data: 'table', size: 'hundreds', ...easy }, 'glm'],
  [
    'molecular properties',
    { goal: 'regress', data: 'graph', size: 'thousands', pretrained: 'none', unlabelled: 'no', ...easy },
    'gnn',
  ],
  [
    'few molecules',
    { goal: 'regress', data: 'graph', size: 'hundreds', pretrained: 'none', unlabelled: 'no', ...easy },
    'gbm',
  ],
  [
    'interpolating between sites',
    { goal: 'regress', data: 'field', size: 'hundreds', physics: 'none', ...easy, stakes: 'medium' },
    'gp',
  ],
  [
    'emulator with few runs',
    { goal: 'simulate', simtask: 'faster', data: 'table', size: 'hundreds', physics: 'full', ...easy },
    'gp',
  ],
  [
    'equations with sparse sensors',
    { goal: 'simulate', simtask: 'combine', data: 'field', size: 'tens', physics: 'full', ...easy },
    'pinn',
  ],
  [
    'parameter inference',
    { goal: 'simulate', simtask: 'params', data: 'series', size: 'thousands', physics: 'full', ...easy },
    'sbi',
  ],
  [
    'equation discovery',
    { goal: 'simulate', simtask: 'equations', data: 'series', size: 'hundreds', physics: 'none', ...easy },
    'symreg',
  ],
  ['control in a simulator', { goal: 'optimise', acttask: 'control', size: 'many', ...easy }, 'rl'],
  ['new molecules', { goal: 'generate', data: 'graph', size: 'many', pretrained: 'similar', ...easy }, 'diffusion'],
  ['synthetic records', { goal: 'generate', data: 'table', size: 'thousands', ...easy }, 'ae'],
];

for (const [name, answers, method] of expected) {
  test(`recommends ${method} for ${name}`, () => assert.equal(top(answers), method));
}

for (const example of examples) {
  test(`worked example: ${example.title}`, () => {
    assert.equal(top(example.answers), example.expect);
    assert.deepEqual(walk(example.answers).answers, example.answers, 'has an answer that no longer applies');
    assert.equal(walk(example.answers).next, null, 'leaves a question open');
  });
}

test('rules out methods that cannot take the data', () => {
  assert.equal(find({ goal: 'classify', data: 'table' }, 'cnn').band, 'out');
  assert.match(find({ goal: 'classify', data: 'table' }, 'cnn').ruledOut, /tables/);
});

test('ruled-out methods always come last', () => {
  const flags = rank({ goal: 'locate', data: 'image', size: 'none' }).map((r) => Boolean(r.ruledOut));
  assert.deepEqual(flags, [...flags].sort());
});

test('points are the sum of the listed reasons', () => {
  for (const r of rank(examples[0].answers).filter((x) => !x.ruledOut)) {
    assert.equal(
      r.points,
      r.reasons.reduce((sum, x) => sum + x.points, 50),
      r.method.id,
    );
  }
});

test('changing the goal drops answers that no longer apply', () => {
  const { answers } = walk({ goal: 'forecast', loctask: 'count', data: 'image', size: 'none', stakes: 'low' });
  assert.deepEqual(answers, { goal: 'forecast', stakes: 'low' });
});

test('a skipped question counts as answered and changes no score', () => {
  const without = { goal: 'classify', data: 'table' };
  const skipped = { ...without, size: null };
  assert.equal(remaining(skipped), remaining(without) - 1);
  assert.deepEqual(
    rank(skipped).map((r) => r.points),
    rank(without).map((r) => r.points),
  );
});

test('the goal cannot be skipped', () => {
  assert.equal(walk({ goal: null }).next.id, 'goal');
});

test('links survive a round trip', () => {
  for (const { answers } of examples) assert.deepEqual(decode(`#${encode(answers)}`), answers);
  const skipped = { goal: 'classify', data: 'image', size: null };
  assert.deepEqual(decode(encode(skipped)), skipped);
  assert.equal(encode({}), '');
});

test('damaged links are ignored', () => {
  for (const hash of ['', '#', '#results', '#a', '#a-', '#a-zz-g!-gq', '#a-gz', null])
    assert.deepEqual(decode(hash), {});
});

test('each suggested change does put that method on top', () => {
  for (const { answers } of examples) {
    for (const { question, option, method } of whatWouldChange(answers)) {
      assert.notEqual(method.id, top(answers));
      assert.equal(top({ ...answers, [question.id]: option.id }), method.id);
    }
  }
});

test('open questions count as things that could change the answer', () => {
  const changes = whatWouldChange({ goal: 'locate', loctask: 'outline', data: 'image' });
  assert.ok(changes.some((c) => c.question.id === 'size' && c.method.id === 'promptseg'));
});

test('the page quotes the current thresholds', async () => {
  const page = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  assert.ok(
    page.includes(`From ${BANDS[1].min} points a method is workable, and from ${BANDS[0].min} it is a strong fit`),
  );
});

test('reports a close call', () => {
  const answers = {
    goal: 'regress',
    data: 'table',
    size: 'tens',
    explanation: 'drivers',
    stakes: 'medium',
    compute: 'laptop',
    skills: 'code',
  };
  assert.equal(recommend(answers).close, true);
});

test('sensitive data brings up governance advice', () => {
  const text = (a) =>
    checklist(a)
      .map((c) => c.text)
      .join(' ');
  assert.match(text({ goal: 'classify', data: 'text', privacy: 'restricted' }), /data protection impact assessment/);
  assert.doesNotMatch(text({ goal: 'classify', data: 'text', privacy: 'open' }), /data protection impact assessment/);
});

test('the summary records the answers and the recommendation', () => {
  const text = toMarkdown(examples[1].answers, '1 January 2027');
  const glm = methods.find((m) => m.id === 'glm');
  assert.match(text, /## Recommended: Regression models/);
  assert.ok(text.includes(glm.how));
  assert.match(text, /### When to look elsewhere/);
  assert.match(text, /\* \*\*Cost of errors:\*\* Someone could be harmed/);
  assert.ok(text.includes(baseline(examples[1].answers)));
  assert.doesNotMatch(text, /undefined|null|provisional/);
  assert.match(toMarkdown({ goal: 'classify' }, '1 January 2027'), /provisional/);
});

test('the journey replays the answers and ends at the recommendation', () => {
  assert.deepEqual(journey({}), []);
  for (const { answers } of examples) {
    const steps = journey(answers);
    const final = rank(answers).filter((r) => !r.ruledOut);
    assert.deepEqual(
      steps.map((s) => s.question),
      walk(answers).path,
    );
    assert.equal(steps.at(-1).leader, final[0].method);
    assert.equal(steps.at(-1).points, final[0].points);
    let left = methods.length;
    for (const step of steps) {
      left -= step.removed.length;
      assert.equal(step.left, left, 'a method that was ruled out must stay out');
    }
  }
  assert.equal(journey({ goal: 'classify', data: null })[1].option, null);
});

test('the version matches package.json', async () => {
  const text = await readFile(new URL('../package.json', import.meta.url), 'utf8');
  assert.equal(VERSION, JSON.parse(text).version);
});

test('the summary can be checked by somebody else', () => {
  const { answers } = examples[1];
  const text = toMarkdown(answers, '1 January 2027', 'https://example.org/tool/');
  assert.ok(text.includes(`<https://example.org/tool/#${encode(answers)}>`));
  assert.deepEqual(decode(new URL(linkTo(answers)).hash), walk(answers).answers);
  assert.ok(text.includes(`version ${VERSION}`));
  assert.ok(text.includes(citation('1 January 2027')));
  assert.ok(text.includes(methodsParagraph(answers)));
  assert.ok(text.indexOf('### Baseline to beat') < text.indexOf('## Why this method'), 'the plan comes first');
});

test('the draft paragraph speaks for the project and warns when it is not ready', () => {
  for (const { answers } of examples) {
    const text = methodsParagraph(answers);
    assert.doesNotMatch(text, /\byou(r|rs)?\b|undefined|null|\.\./i);
    assert.equal(draftWarning(answers), null);
  }
  assert.match(draftWarning({ goal: 'classify' }), /unanswered/);
});

test('compares the leading method with its closest alternatives', () => {
  for (const { answers, expect } of examples) {
    const { results, rows } = compareMethods(answers);
    assert.equal(results[0].method.id, expect);
    assert.ok(results.length <= 3);
    for (const row of rows) {
      assert.equal(row.cells.length, results.length);
      assert.ok(row.cells.every(Boolean), row.name);
    }
  }
});

test('effort reflects the labels, skills and data rules in the answers', () => {
  const cnn = getMethod('cnn');
  const images = { goal: 'classify', data: 'image' };
  assert.equal(effortFor(cnn, { ...images, size: 'none' }).labelling.value, '5,000 to 50,000 more items');
  assert.equal(effortFor(cnn, { ...images, size: 'thousands' }).labelling.value, '4,000 to 49,000 more items');
  assert.equal(effortFor(cnn, { ...images, size: 'many' }).labelling.value, 'No more needed');
  assert.equal(effortFor(getMethod('glm'), { goal: 'classify', data: 'table' }).labelling.value, 'None by hand');

  assert.equal(effortFor(cnn, { ...images, skills: 'deep' }).staff.value, '6 to 16 weeks full-time');
  assert.equal(effortFor(cnn, { ...images, skills: 'none' }).staff.value, '6 to 32 weeks full-time');
  assert.match(effortFor(cnn, { ...images, compute: 'laptop' }).compute.note, /more computing than you said/);

  const llm = (privacy) => effortFor(getMethod('llm'), { goal: 'extract', data: 'text', privacy }).compute.value;
  assert.match(llm('open'), /Pay per use/);
  assert.doesNotMatch(llm('restricted'), /Pay per use/);
});

test('asks for labels first when every method needs them', () => {
  const answers = { goal: 'locate', loctask: 'outline', data: 'series', size: 'none', unlabelled: 'no' };
  const { best, labelFirst } = recommend(answers);
  assert.equal(best, undefined);
  assert.equal(labelFirst.method.id, 'unet');
  assert.equal(labelFirst.option.id, 'hundreds');
  assert.equal(labelFirst.weak, false);
  assert.equal(methodsParagraph(answers), null);
  assert.equal(journey(answers).at(-1).leader, null);
  assert.ok(whatWouldChange(answers).some((c) => c.question.id === 'size'));
  const text = toMarkdown(answers, '1 January 2027');
  assert.match(text, /No method fits yet/);
  assert.ok(text.includes(encode(answers)));
  assert.doesNotMatch(text, /undefined|null|Draft methods/);

  const limited = { ...answers, loctask: 'count', stakes: 'low', privacy: 'open', compute: 'laptop', skills: 'none' };
  assert.equal(recommend(limited).labelFirst.weak, true);
  assert.match(toMarkdown(limited, '1 January 2027'), /still be a poor fit/);
});

test('only missing labels can rule every method out, and there is always a way forward', () => {
  /* These are the questions that methods use to rule themselves out. */
  const decisive = [
    'goal',
    'loctask',
    'texttask',
    'claim',
    'simtask',
    'acttask',
    'data',
    'size',
    'pretrained',
    'unlabelled',
    'physics',
  ];
  for (const m of methods)
    for (const [c] of m.never ?? [])
      for (const key of [c].flat().flatMap(Object.keys)) assert.ok(decisive.includes(key), `${m.id} ${key}`);
  let found = 0;
  const visit = (answers) => {
    const { next } = walk(answers);
    if (next && decisive.includes(next.id)) {
      const choices = next.options.filter((o) => walk({ ...answers, [next.id]: o.id }).answers[next.id] === o.id);
      for (const o of choices) visit({ ...answers, [next.id]: o.id });
      if (next.id !== 'goal') visit({ ...answers, [next.id]: null });
    } else if (!recommend(answers).best) {
      found += 1;
      assert.equal(answers.size, 'none', JSON.stringify(answers));
      assert.ok(recommend(answers).labelFirst, JSON.stringify(answers));
      assert.ok(baseline(answers));
    }
  };
  visit({});
  assert.ok(found > 0);
});

test('review notes never imply a review that was not recorded', () => {
  assert.equal(reviewNote({}), 'Not yet reviewed.');
  assert.equal(
    reviewNote({ reviewed: { date: '2026-03-05', by: 'A. Reviewer' } }),
    'Last reviewed on 5 March 2026 by A. Reviewer.',
  );
});

test('a correction link names the method and nothing else', () => {
  const url = new URL(correctionUrl({ id: 'glm', name: 'Regression models' }));
  assert.equal(url.pathname, '/Joe-Heffer/ai-for-research-decision-tree/issues/new');
  assert.equal(url.searchParams.get('title'), 'Correction: Regression models');
  assert.equal(url.searchParams.get('template'), 'guidance.yml');
  assert.match(url.searchParams.get('concern'), /`glm`/);
});

const noLabels = { goal: 'classify', data: 'table', size: 'none', compute: 'laptop', skills: 'none' };

test('with no labels and no label-free method, the advice is to label first', () => {
  const result = recommend(noLabels);
  assert.ok(result.labelFirst);
  assert.deepEqual(result.alternatives, []);
  assert.ok(result.best.reasons.some((r) => r.points < 0 && /labelled examples/.test(r.text)));
  assert.match(toMarkdown(noLabels, '1 January 2027'), /## Recommended: Label some examples first/);
});

test('a method that needs no labels is recommended ahead of labelling', () => {
  const result = recommend({ goal: 'classify', data: 'text', size: 'none', pretrained: 'similar', ...easy });
  assert.equal(result.labelFirst, null);
  assert.equal(result.best.method.id, 'llm');
});

test('alternatives are never poor fits', () => {
  for (const { answers } of examples) {
    for (const r of recommend(answers).alternatives) assert.notEqual(r.band, 'weak');
  }
});

test('missing skills bring up tools and people', () => {
  const glm = methods.find((m) => m.id === 'glm');
  assert.deepEqual(
    skillsHelp(glm, noLabels).tools.map(([name]) => name),
    ['JASP', 'Orange'],
  );
  assert.equal(skillsHelp(glm, { ...noLabels, skills: 'code' }), null);
  assert.match(toMarkdown(noLabels, '1 January 2027'), /research software engineer/);
});
