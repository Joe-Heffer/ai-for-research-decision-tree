/**
 * Draws the methods as a tree. Branches are SVG. Labels are ordinary buttons
 * placed on top, so that they work with a keyboard and a screen reader.
 */

import { families } from './data/methods.js';

const ROW = 26;
const GAP = 12;
const ROOTS = 64;
const LABEL = 208;

/* Top to bottom on each side, with the longest-established families lowest. */
const LEFT = ['language', 'scientific', 'acting', 'classical'];
const RIGHT = ['generative', 'pretrained', 'trained'];

const BAND_TEXT = { strong: 'strong fit', workable: 'workable', weak: 'poor fit', out: 'ruled out' };

let previous = {};

/** A five-petalled flower. */
function flower(x, y, size) {
  const petals = Array.from({ length: 5 }, (_, i) => {
    const angle = (i * 72 - 90) * (Math.PI / 180);
    return `<circle class="petal" cx="${x + Math.cos(angle) * size * 0.58}" cy="${y + Math.sin(angle) * size * 0.58}" r="${size * 0.5}"/>`;
  }).join('');
  return `${petals}<circle class="heart" cx="${x}" cy="${y}" r="${size * 0.3}"/>`;
}

function tip(result, x, y, side, { started, best, fresh }) {
  const wrap = (shape) => `<g class="${best ? 'best ' : ''}${fresh ? 'fresh' : ''}">${shape}</g>`;
  if (result.band === 'out') return `<circle class="tip" cx="${x}" cy="${y}" r="2.5"/>`;
  if (best) return wrap(flower(x, y, 13));
  if (result.band === 'strong') return wrap(flower(x, y, 9));
  if (result.band === 'workable') return wrap(`<circle class="bud" cx="${x}" cy="${y}" r="5"/>`);
  const size = started ? 5 : 7;
  return `<ellipse class="leaf" cx="${x}" cy="${y}" rx="${size}" ry="${size * 0.55}" transform="rotate(${side * -28} ${x} ${y})"/>`;
}

/** Give every family and method on one side a row. */
function stack(ids, byFamily) {
  let y = 8;
  const groups = [];
  for (const id of ids) {
    const items = byFamily(id);
    if (!items.length) continue;
    const header = y + ROW / 2;
    y += ROW;
    const rows = items.map((result) => {
      const row = { result, y: y + ROW / 2 };
      y += ROW;
      return row;
    });
    groups.push({ family: families.find((f) => f.id === id), header, rows });
    y += GAP;
  }
  return { groups, height: y };
}

/**
 * @param {HTMLElement} host
 * @param {object} state  ranked results, whether a goal is set, and whether to show ruled-out methods
 * @param {(id: string) => void} onSelect
 */
export function drawTree(host, { results, started, showOut }, onSelect) {
  const width = host.clientWidth;
  if (!width) return;
  host.replaceChildren();
  const panel = host.parentElement;
  const space =
    panel.clientHeight -
    [...panel.children].reduce(
      (sum, el) =>
        sum +
        (getComputedStyle(el).position === 'absolute'
          ? 0
          : el.offsetHeight + parseFloat(getComputedStyle(el).marginBottom)),
      0,
    );
  const wide = width >= 600;
  const bestId = started && !results[0].ruledOut ? results[0].method.id : null;
  const order = new Map(results.map((r, i) => [r.method.id, i]));
  const byFamily = (id) =>
    results
      .filter((r) => r.method.family === id && (showOut || wide || r.band !== 'out'))
      .sort((a, b) => (wide ? 0 : order.get(a.method.id) - order.get(b.method.id)));

  /* Keep each family in its written order when there is room, so that methods stay put. */
  const fixed = (id) => byFamily(id).sort((a, b) => (wide ? a.index - b.index : 0));
  const sides = wide
    ? [
        { side: -1, ...stack(LEFT, fixed) },
        { side: 1, ...stack(RIGHT, fixed) },
      ]
    : [{ side: 1, ...stack([...RIGHT, ...LEFT], fixed) }];

  const crown = Math.max(...sides.map((s) => s.height));
  /* The trunk reaches the bottom of the panel, however tall the question beside it is. */
  const height = Math.max(crown + ROOTS, space);
  const cx = wide ? width / 2 : 14;
  const shapes = [];
  const labels = [];
  let top = height;

  for (const { side, groups, height: own } of sides) {
    const shift = (crown - own) / 2;
    const reach = (y) => {
      if (!wide) return Math.max(54, Math.min(92, width - LABEL - 30));
      const most = width / 2 - LABEL - 14;
      return most * (0.74 + 0.26 * Math.sin((Math.PI * y) / crown));
    };
    for (const { family, header, rows } of groups) {
      const ys = rows.map((r) => r.y + shift);
      const middle = (ys[0] + ys[ys.length - 1]) / 2;
      const living = rows.filter((r) => r.result.band !== 'out').length;
      const fork = cx + side * reach(middle) * 0.4;
      const join = Math.min(middle + 62, crown + 24);
      top = Math.min(top, join);
      shapes.push(
        `<path class="branch${living ? '' : ' out'}" stroke-width="${living ? 3 + living * 0.9 : 2}" d="M${cx} ${join}C${cx + side * 4} ${middle + 18} ${fork - side * 26} ${middle + 4} ${fork} ${middle}"/>`,
      );

      const place = (x) => (side < 0 ? `right:${width - x + 16}px` : `left:${x + 16}px`);
      labels.push(
        `<span class="family ${side < 0 ? 'left' : ''}" style="top:${header + shift - ROW / 2}px;${side < 0 ? `right:${width - cx - side * reach(header + shift) + 20}px` : `left:${cx + reach(header + shift) + 20}px`}">${family.short ?? family.name}</span>`,
      );

      rows.forEach(({ result }, i) => {
        const y = ys[i];
        const x = cx + side * reach(y);
        const out = result.band === 'out';
        const thick = out ? 1.2 : Math.max(1.6, Math.min(5, result.points / 20));
        const best = result.method.id === bestId;
        const fresh = started && result.band !== previous[result.method.id];
        shapes.push(
          `<path class="branch${out ? ' out' : ''}" stroke-width="${thick}" d="M${fork} ${middle}C${fork + side * 22} ${middle} ${x - side * 30} ${y} ${x} ${y}"/>`,
        );
        shapes.push(tip(result, x, y, side, { started, best, fresh }));
        const band = started ? `<i class="hidden">, ${best ? 'best fit' : BAND_TEXT[result.band]}</i>` : '';
        labels.push(
          `<button type="button" data-method="${result.method.id}" class="${side < 0 ? 'left ' : ''}${started ? result.band : ''}${best ? ' best' : ''}" style="top:${y - ROW / 2}px;${place(x)}">${result.method.short ?? result.method.name}${band}</button>`,
        );
      });
    }
  }

  const base = wide ? 17 : 9;
  const trunk = `<path class="trunk" d="M${cx - base} ${height}Q${cx - base * 0.45} ${height - 40} ${cx - 2} ${top}L${cx + 2} ${top}Q${cx + base * 0.45} ${height - 40} ${cx + base} ${height}Z"/>`;

  host.innerHTML = `<svg height="${height}" viewBox="0 0 ${width} ${height}" aria-hidden="true">${trunk}${shapes.join('')}</svg>${labels.join('')}`;
  host.onclick = (event) => {
    const button = event.target.closest('[data-method]');
    if (button) onSelect(button.dataset.method);
  };
  previous = Object.fromEntries(results.map((r) => [r.method.id, started ? r.band : null]));
}
