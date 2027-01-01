import assert from 'node:assert/strict';
import test from 'node:test';
import { baselines, checks, examples, labelling, skillsAdvice } from '../js/data/advice.js';
import { evidence } from '../js/data/evidence.js';
import { families, methods } from '../js/data/methods.js';
import { labellingMinutes, noLabelling, plans } from '../js/data/planning.js';
import { questions } from '../js/data/questions.js';
import { diagram, diagrams } from '../js/diagrams.js';
import { baseline, optionsFor, rank, walk } from '../js/engine.js';

const ids = new Map(questions.map((q) => [q.id, new Set(q.options.map((o) => o.id))]));

function checkCondition(condition, where) {
  for (const c of [condition ?? []].flat()) {
    for (const [question, allowed] of Object.entries(c)) {
      assert.ok(ids.has(question), `${where}: unknown question ${question}`);
      for (const option of allowed) {
        assert.ok(
          option === undefined || ids.get(question).has(option),
          `${where}: unknown option ${question}=${option}`,
        );
      }
    }
  }
}

const unique = (items, what) => assert.equal(new Set(items).size, items.length, `${what} must be unique`);

test('questions are well formed', () => {
  unique(
    questions.map((q) => q.id),
    'question ids',
  );
  unique(
    questions.map((q) => q.key),
    'question keys',
  );
  for (const q of questions) {
    assert.match(q.key, /^[a-z]$/);
    assert.ok(typeof q.help === 'string' ? q.help : q.help?.default, `${q.id} help`);
    unique(
      q.options.map((o) => o.code),
      `codes in ${q.id}`,
    );
    checkCondition(q.when, q.id);
    for (const o of q.options) {
      assert.match(o.code, /^[a-y0-9]$/, `${q.id}.${o.id} code`);
      assert.ok(o.label && o.short, `${q.id}.${o.id}`);
      checkCondition(o.when, `${q.id}.${o.id}`);
    }
  }
});

test('methods are well formed', () => {
  unique(
    methods.map((m) => m.id),
    'method ids',
  );
  for (const f of families) assert.ok(f.description, `${f.id} family description`);
  const goals = ids.get('goal');
  const data = ids.get('data');
  for (const m of methods) {
    assert.ok(
      families.some((f) => f.id === m.family),
      `${m.id} family`,
    );
    assert.ok(['laptop', 'gpu', 'cluster'].includes(m.compute), `${m.id} compute`);
    assert.ok(['none', 'code', 'deep'].includes(m.skills), `${m.id} skills`);
    assert.ok(['open', 'partial', 'opaque'].includes(m.transparency), `${m.id} transparency`);
    assert.ok(['native', 'addon', 'poor'].includes(m.uncertainty), `${m.id} uncertainty`);
    for (const g of Object.keys(m.goals)) assert.ok(goals.has(g), `${m.id} goal ${g}`);
    for (const d of Object.keys({ ...m.data, ...m.dataNotes }))
      assert.ok(data.has(d) && d in m.data, `${m.id} data ${d}`);
    for (const [c, points, why] of m.rules) {
      checkCondition(c, m.id);
      assert.ok(Number.isInteger(points) && why, `${m.id} rule`);
    }
    for (const [c, why] of m.never ?? []) {
      checkCondition(c, m.id);
      assert.ok(why);
    }
    assert.ok(m.summary && m.how && m.avoid && m.steps.length && m.tools.length && m.reading.length, `${m.id} text`);
    for (const [label, url] of [...m.tools, ...m.reading]) {
      assert.ok(label);
      assert.ok(url === null || url.startsWith('https://'), `${m.id} ${label}`);
    }
  }
});

test('every method has a diagram with a caption', () => {
  assert.deepEqual(Object.keys(diagrams).sort(), methods.map((m) => m.id).sort());
  for (const m of methods) {
    assert.ok(diagrams[m.id].caption, `${m.id} caption`);
    assert.doesNotMatch(diagram(m.id), /NaN|undefined|Infinity/, `${m.id} drawing`);
  }
});

test('advice is well formed', () => {
  for (const [c] of [...baselines, ...checks, ...skillsAdvice.tools]) checkCondition(c, 'advice');
  for (const e of examples) {
    assert.ok(methods.some((m) => m.id === e.expect));
    assert.ok(e.takeaway, `${e.title} takeaway`);
  }
});

/** Visit every goal, follow-up and data type, with the other questions open. */
function* starts() {
  const early = ['goal', 'loctask', 'texttask', 'claim', 'simtask', 'acttask', 'data'];
  function* visit(answers) {
    const { next } = walk(answers);
    if (!next || !early.includes(next.id)) {
      yield answers;
      return;
    }
    for (const o of optionsFor(next, answers)) yield* visit({ ...answers, [next.id]: o.id });
  }
  yield* visit({});
}

test('every goal and data type leaves a method, a baseline and no more than ten questions', () => {
  let count = 0;
  for (const answers of starts()) {
    const where = JSON.stringify(answers);
    assert.ok(!rank(answers)[0].ruledOut, `nothing left for ${where}`);
    assert.ok(baseline(answers), `no baseline for ${where}`);
    for (const size of ids.get('size')) {
      assert.ok(!rank({ ...answers, size })[0].ruledOut, `nothing left for ${where} ${size}`);
      for (const pretrained of ids.get('pretrained')) {
        let now = { ...answers, size, pretrained };
        assert.ok(!rank(now)[0].ruledOut, `nothing left for ${where} ${size} ${pretrained}`);
        let steps = walk(now);
        while (steps.next) {
          now = { ...steps.answers, [steps.next.id]: optionsFor(steps.next, steps.answers)[0].id };
          steps = walk(now);
        }
        assert.ok(steps.path.length <= 10, `${steps.path.length} questions for ${where}`);
      }
    }
    count += 1;
  }
  assert.ok(count > 50);
});

test('every method comes first for somebody', () => {
  const winners = new Set();
  const circumstances = [
    { explanation: 'full', stakes: 'high', privacy: 'open', compute: 'laptop', skills: 'code' },
    { explanation: 'accuracy', stakes: 'low', privacy: 'restricted', compute: 'cluster', skills: 'deep' },
    { explanation: 'accuracy', stakes: 'low', privacy: 'open', compute: 'cluster', skills: 'deep' },
  ];
  for (const answers of starts()) {
    for (const size of ids.get('size')) {
      for (const pretrained of ids.get('pretrained')) {
        for (const rest of circumstances) {
          winners.add(rank({ ...answers, size, pretrained, unlabelled: 'yes', physics: 'full', ...rest })[0].method.id);
        }
      }
    }
  }
  const never = methods.map((m) => m.id).filter((id) => !winners.has(id));
  /* A plain feed-forward network is rarely the best first choice, and the tool should say so. */
  assert.deepEqual(
    never,
    ['mlp'].filter((id) => never.includes(id)),
    'methods that never win',
  );
});

test('text shown to people uses typographic quotation marks', () => {
  const look = (value, where) => {
    if (typeof value === 'string') assert.doesNotMatch(value, /['"]/, `${where}: ${value}`);
    else if (value && typeof value === 'object') for (const [k, v] of Object.entries(value)) look(v, `${where}.${k}`);
  };
  look(questions, 'questions');
  look(families, 'families');
  look(methods, 'methods');
  look([baselines, checks, examples, labelling, skillsAdvice], 'advice');
  look([plans, labellingMinutes, noLabelling], 'planning');
  for (const [id, d] of Object.entries(diagrams)) look(d.caption, `diagram ${id}`);
});

test('every method has a complete plan', () => {
  assert.deepEqual(Object.keys(plans).sort(), methods.map((m) => m.id).sort());
  for (const [id, p] of Object.entries(plans)) {
    assert.match(p.phrase, /^(an? )?\S.*[^.]$/, `${id} phrase`);
    assert.match(p.risk, /^[A-Z].*\.$/, `${id} risk`);
    assert.ok(p.needs && p.compute, `${id} text`);
    for (const range of [p.weeks, p.labels]) {
      if (range) assert.ok(range.length === 2 && range[0] > 0 && range[0] < range[1], `${id} range`);
    }
    const { goals } = methods.find((m) => m.id === id);
    if (['classify', 'locate', 'extract', 'convert'].some((g) => g in goals)) assert.ok(p.labels, `${id} labels`);
  }
  for (const [c] of [...labellingMinutes, ...noLabelling]) checkCondition(c, 'planning');
});

test('every cited source is defined, and every source is cited', () => {
  const cited = methods.flatMap((m) => m.rules.filter((r) => r.length > 3).map((r) => r[3]));
  for (const source of cited) assert.ok(Object.values(evidence).includes(source));
  for (const [id, source] of Object.entries(evidence)) assert.ok(cited.includes(source), `${id} is not cited`);
});

test('recorded reviews name a reviewer and a past date', () => {
  for (const { id, reviewed } of methods) {
    if (!reviewed) continue;
    assert.match(reviewed.date, /^\d{4}-\d{2}-\d{2}$/, `${id} review date`);
    assert.ok(new Date(reviewed.date) <= new Date(), `${id} review date is in the future`);
    assert.ok(reviewed.by?.trim(), `${id} reviewer`);
  }
});
