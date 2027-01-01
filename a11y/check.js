/**
 * Scans the page with axe-core for WCAG A and AA failures, in light and dark themes,
 * at wide and narrow widths. Files are served from disk, so no web server is needed.
 * Kept outside test/ so that `npm test` does not need a browser.
 */

import { fileURLToPath } from 'node:url';
import AxeBuilder from '@axe-core/playwright';
import { chromium } from 'playwright';
import { examples } from '../js/data/advice.js';
import { encode } from '../js/engine.js';

const ROOT = new URL('../', import.meta.url);
const ORIGIN = 'http://site.test/';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const THEMES = ['light', 'dark'];
const WIDTHS = [1280, 390];

const answered = encode(examples[0].answers);
const partial = answered.split('-').slice(0, 3).join('-');

/* Each state starts from a fresh page. `ready` is something that only that state shows. */
const states = [
  { name: 'first question', ready: '#question' },
  { name: 'part way through', hash: partial, ready: '#status button' },
  { name: 'full recommendation', hash: answered, ready: '.verdict' },
  { name: 'no method fits', hash: 'a-gl-bo-ds-n0-un-sl-yo-cl-kn', ready: '.verdict' },
  {
    name: 'tree',
    hash: partial,
    ready: '.tree button',
    act: async (page) => {
      /* The tree starts hidden on a narrow screen. */
      const link = page.getByRole('button', { name: 'Show the tree' });
      if (await link.isVisible()) await link.click();
    },
  },
  {
    name: 'revising an answer',
    hash: answered,
    ready: '.options [aria-pressed="true"]',
    act: async (page) => {
      /* The answers start folded on a narrow screen. */
      const folded = page.locator('#card .chosen summary');
      if (await folded.isVisible()) await folded.click();
      await page.click('#card [data-open]');
    },
  },
  {
    name: 'method details',
    hash: answered,
    ready: 'dialog[open]',
    act: (page) => page.click('#results .rivals [data-method]'),
  },
];

async function scan(browser, theme, width, state) {
  const context = await browser.newContext({
    colorScheme: theme,
    viewport: { width, height: 900 },
    /* Stops axe from measuring colours part way through an animation. */
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.route(`${ORIGIN}**`, (route) => {
    const path = new URL(route.request().url()).pathname.slice(1) || 'index.html';
    return route.fulfill({ path: fileURLToPath(new URL(path, ROOT)) });
  });
  await page.goto(`${ORIGIN}${state.hash ? `#${state.hash}` : ''}`);
  await state.act?.(page);
  await page.locator(state.ready).first().waitFor();
  /* Open every disclosure, so that what is inside gets scanned too. */
  await page.evaluate(() => {
    for (const details of document.querySelectorAll('details')) details.open = true;
    return document.fonts.ready;
  });
  const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  await context.close();
  if (errors.length) throw new Error(`Page error: ${errors.join('; ')}`);
  return violations;
}

const browser = await chromium.launch();
let failures = 0;
try {
  for (const theme of THEMES) {
    for (const width of WIDTHS) {
      for (const state of states) {
        const label = `${state.name} (${theme}, ${width}px)`;
        const violations = await scan(browser, theme, width, state);
        console.log(`${violations.length ? '✗' : '✓'} ${label}`);
        for (const { id, help, helpUrl, nodes } of violations) {
          failures += 1;
          console.log(`  ${id}: ${help}\n  ${helpUrl}`);
          for (const node of nodes.slice(0, 5)) {
            console.log(`    ${node.target.join(' ')}\n      ${node.failureSummary.replace(/\n\s*/g, ' ')}`);
          }
          if (nodes.length > 5) console.log(`    …and ${nodes.length - 5} more`);
        }
      }
    }
  }
} finally {
  await browser.close();
}
if (failures) process.exitCode = 1;
