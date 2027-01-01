import { glossary } from './data/glossary.js';

const PATTERN = new RegExp(`(?<![\\w-])(?:${glossary.map((t) => `(${t.match})`).join('|')})(?![\\w-])`, 'gi');

/**
 * Turns the first use of each hard term into a button that shows its meaning.
 * Takes HTML. Do not use it on text that goes inside a button or a link.
 */
export function explain(html) {
  const seen = new Set();
  return html.replace(PATTERN, (found, ...groups) => {
    const i = groups.findIndex((g) => g !== undefined);
    if (seen.has(i)) return found;
    seen.add(i);
    return `<button type="button" class="term" aria-expanded="false">${found}</button><span class="def" hidden> (${glossary[i].meaning})</span>`;
  });
}
