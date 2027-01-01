import assert from 'node:assert/strict';
import { test } from 'node:test';
import { explain } from '../js/glossary.js';

const terms = (html) => [...html.matchAll(/aria-expanded="false">([^<]*)</g)].map((m) => m[1]);

test('explains hard terms where they appear', () => {
  const html = explain('Avoid data leakage. Fine-tuned models need a held-out test set.');
  assert.deepEqual(terms(html), ['data leakage', 'Fine-tuned', 'held-out test set']);
});

test('explains each term once and leaves other words alone', () => {
  assert.deepEqual(terms(explain('A baseline, then another baseline.')), ['baseline']);
  assert.deepEqual(terms(explain('An unpretrained network.')), []);
});
