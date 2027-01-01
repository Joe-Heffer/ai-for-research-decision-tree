/**
 * A small schematic for each method, drawn as inline SVG.
 *
 * Every entry has a caption, which is shown under the drawing and is also what
 * a screen reader announces, and a draw function that returns SVG shapes.
 * The canvas is 360 by 170 units. Colours come from the .diagram rules in style.css:
 * hi marks the part to look at, go marks a second idea, and soft is background.
 */

const WIDTH = 360;
const HEIGHT = 170;

/* ---------- Shapes ---------- */

const n = (value) => Math.round(value * 10) / 10;
const series = (count, render) => Array.from({ length: count }, (_, i) => render(i)).join('');

const path = (d, style = '') => `<path class="line ${style}" d="${d}"/>`;
const shape = (d, style = '') => `<path class="fill ${style}" d="${d}"/>`;
const dot = (x, y, r = 4, style = '') => `<circle class="dot ${style}" cx="${n(x)}" cy="${n(y)}" r="${r}"/>`;
const rect = (x, y, w, h, style = '', r = 2) =>
  `<rect class="box ${style}" x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${r}"/>`;
const text = (x, y, words, style = '') => `<text class="${style}" x="${x}" y="${y}">${words}</text>`;

/** A labelled box. A vertical bar in the label starts a new line. */
function box(x, y, w, h, label, style = '') {
  const lines = label.split('|');
  const first = y + h / 2 + 4.5 - ((lines.length - 1) * 15) / 2;
  return (
    rect(x, y, w, h, style, 7) +
    lines.map((l, i) => text(x + w / 2, first + i * 15, l, style && `on-${style}`)).join('')
  );
}

/** An arrowhead at a point, facing an angle in radians. */
function head(x, y, angle, style = '') {
  const corner = (turn) => `${n(x - Math.cos(angle + turn) * 8)} ${n(y - Math.sin(angle + turn) * 8)}`;
  return `<path class="head ${style}" d="M${n(x)} ${n(y)}L${corner(0.45)}L${corner(-0.45)}Z"/>`;
}

const arrow = (x1, y1, x2, y2, style = '') => {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  return (
    path(`M${n(x1)} ${n(y1)}L${n(x2 - Math.cos(angle) * 5)} ${n(y2 - Math.sin(angle) * 5)}`, style) +
    head(x2, y2, angle, style)
  );
};

/** A curved arrow through one control point. */
const bend = (x1, y1, cx, cy, x2, y2, style = '') =>
  path(`M${x1} ${y1}Q${cx} ${cy} ${x2} ${y2}`, style) + head(x2, y2, Math.atan2(y2 - cy, x2 - cx), style);

/** A smooth line through y = f(x). */
function trace(f, from, to) {
  const steps = Math.max(2, Math.round((to - from) / 4));
  return Array.from({ length: steps + 1 }, (_, i) => {
    const x = from + ((to - from) * i) / steps;
    return `${i ? 'L' : 'M'}${n(x)} ${n(f(x))}`;
  }).join('');
}

/** The area between two functions. */
function band(low, high, from, to) {
  const back = trace(high, from, to).slice(1).split('L').reverse().join('L');
  return shape(`${trace(low, from, to)}L${back}Z`, 'hi');
}

const axes = (x, y, w, h) => path(`M${x} ${y}V${y + h}H${x + w}`, 'soft');
const cross = (x, y, r = 5, style = 'hi') =>
  path(`M${x - r} ${y - r}L${x + r} ${y + r}M${x + r} ${y - r}L${x - r} ${y + r}`, `thick ${style}`);

/** A grid of squares. paint(row, column) returns a style and, optionally, an opacity. */
const grid = (x, y, rows, cols, size, paint = () => ['']) =>
  series(rows, (r) =>
    series(cols, (c) => {
      const [style, opacity] = paint(r, c);
      return `<rect class="cell ${style}"${opacity === undefined ? '' : ` fill-opacity="${n(opacity)}"`} x="${x + c * size}" y="${y + r * size}" width="${size}" height="${size}"/>`;
    }),
  );

/** Columns of nodes, each joined to all of the next. */
function network(columns, { top, height, r = 6, styles = [] }) {
  const at = columns.map(([x, count]) =>
    Array.from({ length: count }, (_, i) => [x, top + (height * (i + 0.5)) / count]),
  );
  const links = at
    .slice(1)
    .map((column, i) =>
      column
        .map(([x2, y2]) => at[i].map(([x1, y1]) => path(`M${x1} ${n(y1)}L${x2} ${n(y2)}`, 'faint')).join(''))
        .join(''),
    )
    .join('');
  return links + at.map((column, i) => column.map(([x, y]) => dot(x, y, r, styles[i])).join('')).join('');
}

/** A small binary decision tree, with one leaf picked out. */
const sapling = (x, y, leaf) =>
  path(
    `M${x} ${y}L${x - 18} ${y + 28}M${x} ${y}L${x + 18} ${y + 28}M${x - 18} ${y + 28}L${x - 27} ${y + 56}M${x - 18} ${y + 28}L${x - 9} ${y + 56}M${x + 18} ${y + 28}L${x + 9} ${y + 56}M${x + 18} ${y + 28}L${x + 27} ${y + 56}`,
    'soft',
  ) +
  dot(x, y, 5) +
  dot(x - 18, y + 28, 5) +
  dot(x + 18, y + 28, 5) +
  [-27, -9, 9, 27].map((dx, i) => rect(x + dx - 5, y + 51, 10, 10, i === leaf ? 'hi solid' : '')).join('');

const BLOB = 'c14 -14 40 -8 44 10c4 16 -10 34 -28 32c-20 -2 -32 -26 -16 -42Z';

/* ---------- The diagrams, in the order of methods.js ---------- */

export const diagrams = {
  glm: {
    caption:
      'One straight line summarises the relationship. Its slope is the effect you report, and the gaps between points and line are the error.',
    draw() {
      const line = (x) => 128 - (x - 50) * 0.34;
      const points = [
        [68, 9],
        [96, -22],
        [122, 14],
        [150, -16],
        [180, 24],
        [206, -12],
        [236, 18],
        [264, -20],
        [292, 10],
      ];
      return (
        axes(40, 12, 300, 130) +
        points
          .map(([x, off]) => path(`M${x} ${n(line(x))}V${n(line(x) + off)}`, 'soft dash') + dot(x, line(x) + off))
          .join('') +
        path(trace(line, 50, 330), 'thick hi') +
        text(190, 160, 'Input') +
        `<text transform="translate(28 77) rotate(-90)">Outcome</text>` +
        text(104, 46, 'Slope = effect', 'hi')
      );
    },
  },
  causal: {
    caption:
      'One common design, difference-in-differences. The comparison group shows what would have happened anyway (dashed), and the gap after the change is the estimated effect.',
    draw: () =>
      axes(40, 12, 300, 130) +
      path('M180 12V142', 'soft dash') +
      text(180, 160, 'Policy starts') +
      path('M50 124L180 104L300 86', 'thick go') +
      path('M50 96L180 76', 'thick hi') +
      path('M180 76L300 58', 'hi dash') +
      path('M180 76L300 24', 'thick hi') +
      path('M308 24H314V58H308', '') +
      text(320, 46, 'Effect', 'start hi') +
      text(112, 72, 'Affected', 'hi') +
      text(112, 134, 'Comparison', 'go'),
  },
  gbm: {
    caption:
      'In boosting, each small tree corrects the errors left by the trees before it, and their outputs are added together. A random forest averages independent trees instead.',
    draw: () =>
      sapling(42, 34, 1) +
      sapling(130, 34, 2) +
      sapling(218, 34, 0) +
      text(86, 70, '+', 'big') +
      text(174, 70, '+', 'big') +
      text(42, 122, 'Tree 1') +
      text(130, 122, 'Tree 2') +
      text(218, 122, 'Tree 3') +
      text(130, 142, 'fixes errors', 'small') +
      text(218, 142, 'fixes the rest', 'small') +
      arrow(252, 64, 274, 64) +
      box(276, 44, 80, 40, 'Prediction', 'hi'),
  },
  gp: {
    caption:
      'The curve follows your measurements. The shaded range is narrow beside each point and widens where you have no data.',
    draw() {
      const points = [66, 96, 124, 226, 312];
      const middle = (x) => 78 + 30 * Math.sin(x / 38);
      const spread = (x) => 4 + 34 * (1 - Math.exp(-((Math.min(...points.map((p) => Math.abs(p - x))) / 30) ** 2)));
      return (
        band(
          (x) => middle(x) - spread(x),
          (x) => middle(x) + spread(x),
          42,
          338,
        ) +
        axes(40, 12, 300, 130) +
        path(trace(middle, 42, 338), 'thick hi') +
        points.map((x) => dot(x, middle(x), 5)).join('') +
        text(172, 24, 'Unsure here') +
        text(190, 160, 'Input')
      );
    },
  },
  cluster: {
    caption:
      'A table with many columns is squeezed onto two axes, then nearby items are grouped. Whether the groups mean anything is for you to check.',
    draw() {
      const groups = [
        ['hi', 232, 50],
        ['go', 306, 56],
        ['', 262, 112],
      ];
      const offsets = [
        [-13, -7],
        [0, -14],
        [12, -5],
        [-6, 5],
        [7, 9],
        [-15, 10],
        [16, 8],
        [1, -2],
      ];
      return (
        grid(14, 30, 7, 8, 14, (r, c) => ['go', ((r * 5 + c * 3) % 7) / 9]) +
        text(70, 152, 'Many columns') +
        arrow(138, 79, 180, 79) +
        axes(194, 14, 156, 126) +
        groups
          .map(
            ([style, x, y]) =>
              `<ellipse class="line dash ${style}" cx="${x}" cy="${y}" rx="28" ry="24"/>` +
              offsets.map(([dx, dy]) => dot(x + dx, y + dy, 3.5, style)).join(''),
          )
          .join('') +
        text(272, 160, 'Two axes')
      );
    },
  },
  statfc: {
    caption:
      'The history is separated into simple parts such as trend and season. Extending those parts gives the forecast, with a range that widens over time.',
    draw() {
      const wave = (x) => 92 - (x - 178) * 0.22 + 13 * Math.sin((x - 178) / 7);
      const spread = (x) => 3 + (x - 284) * 0.35;
      return (
        text(4, 32, 'Trend', 'start') +
        path('M66 36L136 20', 'thick go') +
        text(4, 82, 'Season', 'start') +
        path(
          trace((x) => 78 + 9 * Math.sin((x - 66) / 5.6), 66, 136),
          'thick go',
        ) +
        text(4, 132, 'Noise', 'start') +
        path('M66 128l7 -5l7 9l7 -7l7 4l7 -8l7 10l7 -5l7 6l7 -7l7 3', 'go') +
        arrow(144, 78, 168, 78) +
        axes(176, 12, 176, 130) +
        band(
          (x) => wave(x) - spread(x),
          (x) => wave(x) + spread(x),
          284,
          350,
        ) +
        path(trace(wave, 178, 284), 'thick') +
        path(trace(wave, 284, 350), 'thick hi') +
        path('M284 14V142', 'soft dash') +
        text(230, 160, 'History') +
        text(318, 160, 'Forecast', 'hi')
      );
    },
  },
  ready: {
    caption:
      'You run someone else’s finished model on your own files without training it. Your effort goes into checking a sample of its output.',
    draw: () =>
      box(6, 42, 82, 50, 'Your files') +
      arrow(90, 67, 124, 67) +
      box(126, 32, 108, 70, 'Published|model', 'hi') +
      text(180, 22, 'No training') +
      arrow(236, 67, 270, 67) +
      box(272, 42, 82, 50, 'Output') +
      arrow(313, 94, 313, 122, 'go') +
      box(236, 124, 118, 34, 'Check a sample', 'go'),
  },
  embed: {
    caption:
      'A pretrained network, left unchanged, turns each item into a point, with similar items close together. You train only the simple model that separates them.',
    draw() {
      const a = [
        [226, 42],
        [240, 62],
        [252, 36],
        [264, 56],
        [232, 82],
        [254, 80],
      ];
      const b = [
        [296, 88],
        [312, 112],
        [326, 90],
        [290, 116],
        [334, 70],
        [318, 128],
      ];
      return (
        box(4, 44, 64, 62, 'Images|or text') +
        arrow(70, 75, 90, 75) +
        box(92, 40, 86, 70, 'Pretrained|network') +
        text(135, 126, 'Unchanged') +
        arrow(180, 75, 202, 75) +
        axes(210, 14, 142, 128) +
        a.map(([x, y]) => dot(x, y, 5, 'go')).join('') +
        b.map(([x, y]) => dot(x, y, 5)).join('') +
        path('M250 138L316 18', 'thick hi') +
        text(278, 160, 'Your simple model', 'hi')
      );
    },
  },
  finetune: {
    caption:
      'The network first learns general features from a very large public dataset. Training then continues on your labelled examples, adjusting what it already knows.',
    draw: () =>
      box(6, 16, 96, 50, 'Large public|dataset') +
      arrow(104, 41, 136, 41) +
      box(138, 16, 100, 50, 'Pretrained|network') +
      arrow(188, 68, 188, 102) +
      text(198, 90, 'Keep the weights', 'start') +
      box(6, 104, 96, 50, 'Your labelled|examples', 'go') +
      arrow(104, 129, 136, 129, 'go') +
      box(138, 104, 100, 50, 'Adjusted|network', 'hi') +
      arrow(240, 129, 268, 129) +
      box(270, 104, 84, 50, 'Prediction'),
  },
  promptseg: {
    caption:
      'You click on an object and the model returns its outline. You accept it or correct it with another click.',
    draw: () =>
      rect(8, 22, 112, 112, '', 6) +
      shape(`M36 52${BLOB}`, 'soft') +
      shape('M84 104c8 -8 24 -2 22 10c-2 10 -18 12 -24 4Z', 'soft') +
      cross(58, 72) +
      text(64, 154, 'Your click', 'hi') +
      arrow(124, 78, 144, 78) +
      box(146, 48, 68, 60, 'Trained|model') +
      arrow(216, 78, 236, 78) +
      rect(240, 22, 112, 112, '', 6) +
      shape(`M268 52${BLOB}`, 'hi') +
      path(`M268 52${BLOB}`, 'thick hi') +
      shape('M316 104c8 -8 24 -2 22 10c-2 10 -18 12 -24 4Z', 'soft') +
      text(296, 154, 'Its outline', 'hi'),
  },
  tabpfn: {
    caption:
      'You give the pretrained model your labelled rows and the new rows together. It fills in the missing outcomes in one pass, with no training on your data.',
    draw() {
      const table = (x, answer) =>
        grid(x, 26, 6, 4, 19, (r, c) =>
          c < 3 ? ['go', ((r * 2 + c * 3) % 5) / 8] : r < 4 ? ['go solid'] : [answer ? 'hi solid' : ''],
        );
      return (
        table(10, false) +
        text(76.5, 116, '?', 'strong') +
        text(76.5, 135, '?', 'strong') +
        text(48, 158, 'Labelled + new') +
        arrow(92, 83, 120, 83) +
        box(122, 48, 98, 70, 'Model trained|on synthetic|tables') +
        arrow(222, 83, 250, 83) +
        table(262, true) +
        text(300, 158, 'Filled in', 'hi')
      );
    },
  },
  tsfm: {
    caption:
      'A model already trained on a large archive of other series reads your recent history and samples several plausible futures.',
    draw() {
      const past = (x) => 112 + 11 * Math.sin(x / 7);
      const end = past(96);
      return (
        [0, 1, 2]
          .map((i) =>
            path(
              trace((x) => 16 + i * 15 + 5 * Math.sin(x / (4 + i * 3) + i), 12, 96),
              'go',
            ),
          )
          .join('') +
        text(54, 68, 'Public archives') +
        bend(102, 32, 168, 30, 168, 74, 'go') +
        path(trace(past, 12, 96), 'thick') +
        text(54, 148, 'Your history') +
        arrow(104, 108, 124, 108) +
        box(126, 76, 88, 62, 'Pretrained|model') +
        arrow(216, 108, 236, 108) +
        [
          [-78, 9],
          [-52, 7],
          [-26, 8],
          [-4, 6],
          [18, 10],
        ]
          .map(([slope, speed], i) =>
            path(
              trace((x) => end + slope * ((x - 244) / 100) + 7 * Math.sin((x - 244) / speed), 244, 346),
              i === 2 ? 'thick hi' : 'hi',
            ),
          )
          .join('') +
        text(296, 160, 'Possible futures', 'hi')
      );
    },
  },
  llm: {
    caption:
      'Your instructions and each document go into the prompt together. The model writes an answer, which you compare with human coding.',
    draw: () =>
      box(6, 16, 112, 54, 'Codebook and|examples', 'go') +
      box(6, 94, 112, 54, 'One document') +
      arrow(120, 43, 148, 66, 'go') +
      arrow(120, 121, 148, 98) +
      box(150, 48, 90, 68, 'Language|model', 'hi') +
      arrow(242, 82, 264, 82) +
      box(266, 56, 88, 52, 'Answer') +
      text(310, 128, 'Check against') +
      text(310, 143, 'human coding'),
  },
  rag: {
    caption:
      'Your question first searches the collection. The language model then receives the question with only the best-matching passages, so its answer can cite them.',
    draw: () =>
      box(4, 60, 68, 44, 'Question') +
      arrow(74, 82, 94, 82) +
      box(96, 60, 68, 44, 'Search', 'go') +
      [0, 1, 2].map((i) => rect(100 + i * 10, 126 - i * 3, 40, 28, '', 3)).join('') +
      text(170, 146, 'Your collection', 'start') +
      arrow(130, 118, 130, 106) +
      arrow(166, 82, 186, 82) +
      box(188, 60, 68, 44, 'Passages', 'go') +
      arrow(258, 82, 278, 82) +
      box(280, 56, 76, 52, 'Language|model', 'hi') +
      bend(38, 58, 170, -14, 304, 54) +
      arrow(318, 110, 318, 124) +
      box(282, 126, 74, 40, 'Answer,|sources'),
  },
  agents: {
    caption:
      'The model chooses a tool, reads the result and decides what to do next. The loop repeats until it judges the task finished.',
    draw: () =>
      box(4, 60, 62, 46, 'Task') +
      arrow(68, 83, 92, 83) +
      box(94, 50, 84, 66, 'Language|model', 'hi') +
      bend(150, 48, 190, 14, 236, 36, 'go') +
      bend(236, 130, 190, 154, 150, 118) +
      text(172, 18, 'Choose', 'go') +
      text(172, 162, 'Read result') +
      box(240, 8, 114, 40, 'Search papers', 'go') +
      box(240, 63, 114, 40, 'Query a database', 'go') +
      box(240, 118, 114, 40, 'Run code', 'go') +
      arrow(106, 118, 84, 134) +
      box(4, 126, 78, 36, 'Answer'),
  },
  ftllm: {
    caption:
      'The large open-weight model stays frozen. Your examples train only small added parts, called adapters, that shift its behaviour.',
    draw: () =>
      box(4, 56, 82, 54, 'Your worked|examples', 'go') +
      arrow(88, 83, 116, 83, 'go') +
      rect(118, 14, 136, 120, '', 8) +
      series(
        3,
        (i) =>
          rect(130, 26 + i * 35, 70, 26, 'soft', 4) +
          text(165, 43.5 + i * 35, 'Frozen', 'small') +
          rect(210, 26 + i * 35, 30, 26, 'hi solid', 4) +
          path(`M200 ${39 + i * 35}H210`),
      ) +
      text(165, 154, 'Base model') +
      text(238, 154, 'Adapters', 'hi') +
      arrow(256, 74, 276, 74) +
      box(278, 48, 78, 52, 'Output in|your style'),
  },
  bo: {
    caption:
      'A model of past experiments shows where results look promising or uncertain. The next experiment goes where the expected gain is highest.',
    draw() {
      const points = [60, 118, 176, 318];
      const middle = (x) => 86 - 22 * Math.sin((x - 130) / 52);
      const spread = (x) => 3 + 32 * (1 - Math.exp(-((Math.min(...points.map((p) => Math.abs(p - x))) / 36) ** 2)));
      return (
        band(
          (x) => middle(x) - spread(x),
          (x) => middle(x) + spread(x),
          42,
          338,
        ) +
        axes(40, 12, 300, 130) +
        path(trace(middle, 42, 338), 'thick hi') +
        points.map((x) => dot(x, middle(x), 5)).join('') +
        path('M232 34V142', 'go dash') +
        arrow(232, 12, 232, 32, 'go') +
        text(224, 20, 'Try this next', 'end go') +
        text(104, 132, 'Past trials') +
        text(190, 160, 'Experimental setting')
      );
    },
  },
  rl: {
    caption:
      'The agent acts, sees the new state and receives a reward. Over many repeated attempts it learns which actions pay off in the long run.',
    draw: () =>
      box(10, 52, 100, 66, 'Agent', 'hi') +
      box(250, 52, 100, 66, 'Simulator or|equipment') +
      bend(62, 50, 180, -14, 298, 50, 'go') +
      text(180, 38, 'Action', 'go') +
      bend(298, 120, 180, 184, 62, 120) +
      text(180, 138, 'New state and reward') +
      text(180, 90, 'Repeat many times', 'small'),
  },
  mlp: {
    caption:
      'Inputs pass through layers of simple units. Every unit takes a weighted sum of the whole layer before it.',
    draw: () =>
      network(
        [
          [60, 4],
          [140, 6],
          [220, 6],
          [300, 1],
        ],
        { top: 8, height: 130, styles: ['go', '', '', 'hi'] },
      ) +
      text(60, 160, 'Inputs', 'go') +
      text(180, 160, 'Hidden layers') +
      text(300, 160, 'Output', 'hi'),
  },
  cnn: {
    caption:
      'A small filter slides across the whole image looking for one pattern. Layers of filters build up from edges to complete shapes.',
    draw: () =>
      grid(8, 24, 8, 8, 14, (r, c) => ['go', Math.abs(Math.hypot(r - 3.5, c - 3.5) - 2.5) < 0.8 ? 0.7 : 0.08]) +
      rect(22, 38, 42, 42, 'hi clear', 0) +
      arrow(66, 59, 92, 59, 'hi') +
      text(64, 156, 'Image + filter') +
      arrow(122, 80, 146, 80) +
      series(3, (i) => rect(150 + i * 9, 42 + i * 9, 50, 50, '', 3)) +
      text(186, 156, 'Edges') +
      arrow(222, 80, 238, 80) +
      series(3, (i) => rect(242 + i * 7, 58 + i * 7, 28, 28, '', 3)) +
      text(262, 156, 'Shapes') +
      arrow(288, 80, 302, 80) +
      box(304, 60, 52, 40, 'Class', 'hi'),
  },
  unet: {
    caption:
      'The left side shrinks the image to see the whole scene and the right side restores its size. Links across the middle carry fine detail, which keeps outlines sharp.',
    draw() {
      const levels = [
        [96, 52, 16],
        [124, 36, 70],
        [150, 22, 110],
      ];
      return (
        levels
          .map(
            ([x, h, y], i) =>
              rect(x, y, 12, h, 'go solid') +
              rect(WIDTH - x - 12, y, 12, h, 'hi solid') +
              arrow(x + 16, y + h / 2, WIDTH - x - 16, y + h / 2, 'dash') +
              (i < 2
                ? arrow(x + 8, y + h + 2, levels[i + 1][0] + 4, levels[i + 1][2] - 2) +
                  arrow(WIDTH - levels[i + 1][0] - 4, levels[i + 1][2] - 2, WIDTH - x - 8, y + h + 2)
                : ''),
          )
          .join('') +
        rect(174, 146, 12, 14, 'solid') +
        arrow(160, 134, 172, 150) +
        arrow(188, 150, 200, 134) +
        rect(8, 12, 60, 60, '', 4) +
        shape('M24 32c8 -8 26 -4 28 8c2 12 -10 20 -20 16c-12 -4 -14 -16 -8 -24Z', 'soft') +
        arrow(72, 42, 92, 42) +
        text(38, 90, 'Image') +
        rect(292, 12, 60, 60, '', 4) +
        shape('M308 32c8 -8 26 -4 28 8c2 12 -10 20 -20 16c-12 -4 -14 -16 -8 -24Z', 'hi strong') +
        arrow(268, 42, 288, 42) +
        text(322, 90, 'Outline', 'hi') +
        text(180, 32, 'Fine detail') +
        text(74, 140, 'Shrink', 'go') +
        text(290, 140, 'Restore', 'hi')
      );
    },
  },
  detector: {
    caption:
      'The model draws a box around each object and labels it in a single pass. Counting the boxes counts the objects.',
    draw() {
      const birds = [
        [34, 38, 0.9],
        [92, 62, 0.8],
        [42, 100, 0.7],
      ];
      const picture = (x) =>
        rect(x, 16, 132, 122, '', 6) +
        birds.map(([bx, by]) => `<ellipse class="fill soft" cx="${x + bx}" cy="${by}" rx="17" ry="11"/>`).join('');
      return (
        picture(4) +
        text(70, 158, 'Photograph') +
        arrow(140, 77, 154, 77) +
        box(156, 50, 54, 54, 'Model') +
        arrow(212, 77, 222, 77) +
        picture(224) +
        birds
          .map(
            ([bx, by, sure]) =>
              rect(224 + bx - 22, by - 16, 44, 32, 'hi clear', 0) + text(224 + bx, by + 4, sure.toFixed(1), 'small'),
          )
          .join('') +
        text(290, 158, '3 animals', 'hi')
      );
    },
  },
  rnn: {
    caption:
      'The network reads one time step at a time and passes a memory forward, so early readings can influence the final output.',
    draw: () =>
      series(4, (i) => {
        const x = 16 + i * 74;
        return (
          rect(x, 60, 46, 40, 'hi', 7) +
          arrow(x + 23, 130, x + 23, 102, 'go') +
          (i < 3 ? arrow(x + 48, 80, x + 72, 80, 'hi') : '') +
          text(x + 23, 84, 'Cell', 'on-hi')
        );
      }) +
      path(
        trace((x) => 138 + 6 * Math.sin(x / 9), 16, 284),
        'thick go',
      ) +
      text(150, 166, 'Signal over time', 'go') +
      text(125, 46, 'Memory passed forward', 'hi') +
      arrow(286, 80, 300, 80) +
      box(302, 60, 54, 40, 'Output'),
  },
  transformer: {
    caption:
      'Attention compares every item with every other item. Here the word “it” draws most on “sample”, shown by the thicker line.',
    draw() {
      const words = ['The', 'sample', 'melted', 'when', 'it', 'warmed'];
      const at = (i) => 34 + i * 58;
      const weight = [1, 7, 2.5, 1, 0, 3];
      return (
        words
          .map((_w, i) =>
            i === 4
              ? ''
              : `<path class="line hi" style="stroke-width:${weight[i]}" d="M${at(4)} 104Q${(at(4) + at(i)) / 2} ${104 - Math.abs(i - 4) * 46} ${at(i)} 104"/>`,
          )
          .join('') +
        words.map((w, i) => box(at(i) - 27, 106, 54, 34, w, i === 4 ? 'hi' : '')).join('') +
        text(180, 162, 'Line thickness shows attention')
      );
    },
  },
  gnn: {
    caption:
      'Each node updates itself using messages from the nodes it is linked to. Repeating this spreads information further through the graph.',
    draw() {
      const nodes = [
        [180, 82],
        [104, 44],
        [118, 126],
        [256, 50],
        [244, 128],
        [38, 74],
        [326, 88],
      ];
      const edges = [
        [1, 5],
        [3, 6],
        [2, 5],
        [4, 6],
      ];
      return (
        edges.map(([a, b]) => path(`M${nodes[a].join(' ')}L${nodes[b].join(' ')}`, 'soft')).join('') +
        [1, 2, 3, 4]
          .map((i) => {
            const [x, y] = nodes[i];
            const length = Math.hypot(180 - x, 82 - y);
            const step = (d) => [x + ((180 - x) * d) / length, y + ((82 - y) * d) / length];
            return arrow(...step(14), ...step(length - 21), 'go');
          })
          .join('') +
        nodes.map(([x, y], i) => dot(x, y, i ? 11 : 18, i === 0 ? 'hi' : i < 5 ? 'go' : '')).join('') +
        text(180, 30, 'Messages', 'go') +
        text(180, 122, 'Updated', 'hi') +
        text(180, 137, 'node', 'hi')
      );
    },
  },
  ssl: {
    caption:
      'The network first teaches itself by filling in hidden parts of unlabelled data. It then needs only a few labels to learn your task.',
    draw() {
      const hidden = [1, 6, 8, 11, 14];
      const picture = (x, filled) =>
        grid(x, 14, 4, 4, 18, (r, c) =>
          hidden.includes(r * 4 + c) ? (filled ? ['hi', 0.55] : ['blank']) : ['go', 0.2 + ((r + c) % 3) * 0.22],
        );
      return (
        picture(12, false) +
        arrow(90, 50, 116, 50) +
        box(118, 24, 92, 52, 'Network') +
        arrow(212, 50, 238, 50) +
        picture(244, true) +
        text(48, 104, 'Parts hidden') +
        text(280, 104, 'Filled in', 'hi') +
        arrow(164, 78, 164, 116) +
        box(6, 118, 92, 44, 'A few labels', 'go') +
        arrow(100, 140, 116, 140, 'go') +
        box(118, 118, 92, 44, 'Same network') +
        arrow(212, 140, 238, 140) +
        box(240, 118, 92, 44, 'Your task', 'hi')
      );
    },
  },
  ae: {
    caption:
      'The data is squeezed through a narrow middle and rebuilt. The middle becomes a compact summary, and items that rebuild badly stand out as unusual.',
    draw() {
      const bars = (x, style) => series(8, (i) => rect(x, 18 + i * 14, 14 + ((i * 7) % 5) * 7, 10, style));
      return (
        bars(8, 'go solid') +
        arrow(58, 72, 76, 72) +
        shape('M80 16L152 54V90L80 128Z', 'soft') +
        text(114, 76, 'Encode') +
        rect(162, 54, 36, 36, 'hi solid', 4) +
        shape('M208 54L280 16V128L208 90Z', 'soft') +
        text(246, 76, 'Decode') +
        arrow(284, 72, 302, 72) +
        bars(308, 'go') +
        text(28, 156, 'Input', 'go') +
        text(180, 112, 'Compact', 'hi') +
        text(180, 127, 'code', 'hi') +
        text(328, 156, 'Rebuilt', 'go')
      );
    },
  },
  diffusion: {
    caption:
      'In training, noise is added to real examples and the model learns to remove it. To create a new example, it starts from pure noise and cleans it step by step.',
    draw() {
      const frame = (x, clear) =>
        grid(x, 42, 8, 8, 9, (r, c) => {
          const noise = (((r * 37 + c * 61 + r * c * 23) % 11) / 10) * 0.8;
          const signal = Math.abs(Math.hypot(r - 3.5, c - 3.5) - 2.5) < 0.8 ? 0.9 : 0.06;
          return ['hi', signal * clear + noise * (1 - clear)];
        });
      return (
        [0, 0.35, 0.7, 1]
          .map((clear, i) => frame(6 + i * 92, clear) + (i < 3 ? arrow(80 + i * 92, 78, 96 + i * 92, 78, 'hi') : ''))
          .join('') +
        text(180, 30, 'Create: remove noise step by step', 'hi') +
        arrow(318, 138, 42, 138, 'go') +
        text(180, 158, 'Train: add noise to real examples', 'go')
      );
    },
  },
  pinn: {
    caption:
      'The network predicts a value at any place and time. Training penalises it both for missing your sensor readings and for breaking the known equation.',
    draw: () =>
      text(28, 66, 'Place,') +
      text(28, 82, 'time') +
      arrow(52, 72, 72, 72) +
      network(
        [
          [84, 3],
          [112, 4],
          [140, 4],
          [168, 1],
        ],
        { top: 22, height: 100, r: 5 },
      ) +
      arrow(176, 72, 202, 72) +
      text(189, 60, 'Value') +
      path('M206 40V112', 'soft') +
      arrow(206, 40, 226, 40, 'go') +
      arrow(206, 112, 226, 112, 'hi') +
      box(228, 14, 126, 50, 'Matches the|sensors?', 'go') +
      box(228, 88, 126, 50, 'Obeys the|equation?', 'hi') +
      path('M290 138V150H126', 'dash') +
      arrow(126, 150, 126, 128, 'dash') +
      text(208, 166, 'Adjust the network'),
  },
  operator: {
    caption:
      'After learning from many simulator runs, the network maps a whole input field to a whole output field in one fast step.',
    draw() {
      const field = (x, style, f) => grid(x, 44, 8, 8, 12, (r, c) => [style, 0.1 + 0.8 * f(r, c)]);
      return (
        field(8, 'go', (r, c) => Math.exp(-((r - 2) ** 2 + (c - 2) ** 2) / 5)) +
        field(256, 'hi', (r, c) => Math.exp(-((r - c * 0.5 - 2) ** 2) / 4) * (0.4 + c / 12)) +
        arrow(108, 92, 130, 92) +
        box(132, 66, 96, 52, 'Neural|operator', 'hi') +
        arrow(230, 92, 252, 92) +
        bend(56, 40, 180, -14, 302, 40, 'soft dash') +
        text(180, 34, 'Simulator: slow') +
        text(180, 136, 'Milliseconds') +
        text(56, 160, 'Starting state', 'go') +
        text(304, 160, 'Later state', 'hi')
      );
    },
  },
  symreg: {
    caption:
      'The search tries many formulas and weighs accuracy against length. You choose the shortest one that still fits well.',
    draw() {
      const f = (x) => 76 - 34 * Math.sin((x - 20) / 19);
      return (
        axes(10, 20, 126, 116) +
        path(trace(f, 14, 132), 'hi') +
        series(10, (i) => dot(20 + i * 12, f(20 + i * 12) + [3, -5, 4, -3, 5, -4, 3, -5, 4, -2][i], 3.5)) +
        text(73, 156, 'Your data') +
        arrow(144, 78, 164, 78) +
        box(168, 20, 186, 32, 'y = ax') +
        box(168, 62, 186, 32, 'y = a sin(bx)', 'hi') +
        box(168, 104, 186, 32, 'y = a sin(bx) + cx³ − dx²') +
        text(261, 156, 'Candidate formulas')
      );
    },
  },
  sbi: {
    caption:
      'You run the simulator with many parameter values and train a network to work backwards from results to parameters. Your real observations then give a range of likely values.',
    draw() {
      const hump = (x) => 156 - 40 * Math.exp(-(((x - 304) / 14) ** 2));
      return (
        box(4, 14, 86, 46, 'Try many|parameters') +
        arrow(92, 37, 118, 37) +
        box(120, 14, 86, 46, 'Simulator') +
        arrow(208, 37, 234, 37) +
        box(236, 14, 104, 46, 'Simulated|results') +
        bend(286, 62, 270, 88, 210, 110) +
        text(290, 86, 'Train', 'start') +
        box(120, 96, 86, 52, 'Network', 'hi') +
        box(4, 96, 86, 52, 'Your real|observations', 'go') +
        arrow(92, 122, 118, 122, 'go') +
        arrow(208, 132, 244, 132, 'hi') +
        shape(`${trace(hump, 254, 354)}V156H254Z`, 'hi') +
        path(trace(hump, 254, 354), 'thick hi') +
        path('M254 156H354', 'soft') +
        text(304, 168, 'Likely values', 'hi small')
      );
    },
  },
};

/** The figure for one method, as HTML. The caption says in words everything the drawing shows. */
export function diagram(id) {
  const entry = diagrams[id];
  if (!entry) return '';
  return `<figure class="diagram"><svg viewBox="0 0 ${WIDTH} ${HEIGHT}" aria-hidden="true">${entry.draw()}</svg><figcaption>${entry.caption}</figcaption></figure>`;
}
