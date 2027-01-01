/**
 * The methods and the rules that score them.
 *
 * Every applicable method starts at 50 points. Points are then added or taken
 * away for the goal, the data, the rules that match, and the traits below.
 * The points are expert judgement, not measurements. Change them freely: the
 * tests in test/ describe the recommendations they are expected to produce.
 *
 * families       id, name, optional short label for the tree, and description.
 * short          Optional shorter name for the drawing of the tree.
 * summary        One- or two-sentence overview of what the method is.
 * how            Plain-English explanation of how it works and why that matters.
 * goals, data    Points for each goal or data type. A type that is missing
 *                rules the method out.
 * dataNotes      Optional sentence shown in place of the standard one.
 * rules          [condition, points, reason, source?]. Conditions are explained in
 *                questions.js, sources in evidence.js.
 * never          [condition, reason]. Rules the method out when it matches.
 * avoid          Standalone sentence explaining when to look elsewhere.
 * steps          Practical first steps, glossing specialist terms inline.
 * tools          [name, address, data types]. Leave out the data types when it suits any.
 * compute        Least that is comfortable: 'laptop', 'gpu' or 'cluster'.
 * skills         Least that is comfortable: 'none', 'code' or 'deep'.
 * transparency   'open' (readable), 'partial' or 'opaque'.
 * uncertainty    'native', 'addon' (needs an extra step) or 'poor'.
 * needsLabels    true when it cannot learn to classify, predict or locate without labelled examples.
 * hosted         true when the common way to run it sends data to an outside service.
 * reviewed       Optional { date: 'YYYY-MM-DD', by: 'Name' }. Add it only when that person has
 *                checked the description, rules, software and reading. Leave it out otherwise.
 */

import { evidence } from './evidence.js';

export const families = [
  {
    id: 'classical',
    name: 'Statistics and classical machine learning',
    short: 'Classical methods',
    description:
      'Established statistical models and tree-based learners. They are fast, inexpensive and often the strongest choice for tables, single time series, small datasets and causal questions.',
  },
  {
    id: 'pretrained',
    name: 'Pretrained models',
    description:
      'Models already trained on massive public datasets, used straight off the shelf or adapted to your problem. They cut labelling and computing needs sharply on images, text, audio, sequences and small tables.',
  },
  {
    id: 'language',
    name: 'Large language models',
    description:
      'General-purpose text and multimodal models steered through written instructions, search retrieval, tool use or targeted fine-tuning. Strong for unstructured documents, though they need careful verification.',
  },
  {
    id: 'acting',
    name: 'Choosing what to do next',
    description:
      'Methods for sequential decision-making under uncertainty — either choosing one costly experiment at a time or learning a feedback policy inside a simulator.',
  },
  {
    id: 'trained',
    name: 'Networks trained on your data',
    description:
      'Neural architectures fitted directly to your own labelled or unlabelled dataset. Best reserved for large, specialised datasets where no suitable pretrained model exists.',
  },
  {
    id: 'generative',
    name: 'Generative models',
    description:
      'Models that learn the distribution of your data so they can compress it, flag unusual items or synthesise plausible new examples such as molecules, images or records.',
  },
  {
    id: 'scientific',
    name: 'Scientific machine learning',
    description:
      'Hybrid methods that combine differential equations, simulators and physical symmetries with machine learning — for emulating solvers, filling sensor gaps, calibrating parameters or discovering equations.',
  },
];

export const methods = [
  /* ---------- Statistics and classical machine learning ---------- */
  {
    id: 'glm',
    name: 'Regression models',
    short: 'Regression models',
    family: 'classical',
    summary:
      'Linear, logistic and mixed-effects models that assign each input a readable coefficient you can test and publish.',
    how: 'They express the outcome as a weighted sum of your inputs (or a transformed version of it, such as log-odds for yes/no outcomes). Because each weight is fitted directly with well-known uncertainty formulas, you can inspect exact effects, standard errors and confidence intervals.',
    goals: { explain: 20, classify: 5, regress: 5, forecast: -10 },
    data: { table: 12, series: 0 },
    dataNotes: { series: 'Requires summary features for each signal, or explicit terms for autocorrelation' },
    rules: [
      [
        { size: ['tens', 'hundreds'] },
        10,
        'Estimates relatively few parameters, so small samples go further without overfitting',
      ],
      [
        { goal: ['classify', 'regress', 'forecast'], size: ['many'] },
        -6,
        'With this much data, flexible models can capture non-linear patterns that a linear model misses',
      ],
      [{ claim: ['association'] }, 12, 'The standard, transparent way to report an adjusted association'],
      [
        { claim: ['cause'] },
        -4,
        'A regression coefficient reflects a causal effect only when the study design rules out confounding',
      ],
    ],
    needsLabels: true,
    compute: 'laptop',
    skills: 'code',
    transparency: 'open',
    uncertainty: 'native',
    avoid: 'Look elsewhere if relationships are strongly non-linear and you cannot specify their shape in advance.',
    steps: [
      'Write down the model structure and analysis plan before looking at the outcome, to avoid tuning by hindsight.',
      'Use mixed-effects (hierarchical) terms when measurements are grouped by person, site or batch.',
      'Check residuals, influential observations and calibration — whether predicted probabilities match observed frequencies.',
    ],
    tools: [
      ['statsmodels', 'https://www.statsmodels.org/stable/'],
      ['scikit-learn', 'https://scikit-learn.org/stable/'],
    ],
    reading: [
      [
        'Christodoulou et al. (2019), machine learning compared with logistic regression for clinical prediction',
        'https://doi.org/10.1016/j.jclinepi.2019.02.004',
      ],
    ],
  },
  {
    id: 'causal',
    name: 'Causal inference designs',
    short: 'Causal inference',
    family: 'classical',
    summary:
      'Matching, difference-in-differences, instrumental variables and double machine learning, chosen from an explicit causal diagram.',
    how: 'Rather than asking which variables predict an outcome, these designs isolate what changes when an intervention occurs by comparing carefully matched groups, policy rollouts or natural experiments. Machine learning may help control for many confounders flexibly, while the causal claim still rests on transparent design assumptions.',
    goals: { explain: 15 },
    data: { table: 10, series: 3 },
    rules: [
      [{ claim: ['cause'] }, 20, 'Built specifically to estimate what an intervention would change'],
      [{ claim: ['association'] }, -15, 'Brings more machinery and assumptions than an association claim requires'],
      [{ size: ['tens'] }, -10, 'Adjusting for confounders is fragile with fewer than 100 observations'],
    ],
    compute: 'laptop',
    skills: 'code',
    transparency: 'open',
    uncertainty: 'native',
    avoid:
      'Look elsewhere if important confounders went unmeasured and no natural experiment or instrument exists to isolate the effect.',
    steps: [
      'Draw a directed acyclic graph (DAG) of suspected causes and confounders with a domain specialist before modelling.',
      'State explicitly which assumption identifies the causal effect (such as no unmeasured confounding or parallel trends) and argue why it is plausible.',
      'Run sensitivity analyses to test how strong an unmeasured confounder would need to be to overturn your conclusion.',
    ],
    tools: [
      ['DoWhy', 'https://www.pywhy.org/dowhy/'],
      ['DoubleML', 'https://docs.doubleml.org/stable/index.html'],
    ],
    reading: [
      [
        'Feuerriegel et al. (2024), causal machine learning for treatment outcomes',
        'https://doi.org/10.1038/s41591-024-02902-1',
      ],
    ],
  },
  {
    id: 'gbm',
    name: 'Boosted trees and random forests',
    short: 'Boosted trees and forests',
    family: 'classical',
    summary:
      'Ensembles of decision trees that train in minutes and remain the default benchmark for medium and large tables.',
    how: 'Each decision tree splits your data along simple threshold rules. Random forests average many independent trees, while gradient boosting adds trees sequentially so each new tree corrects the errors of the previous ones — capturing sharp thresholds and interactions effortlessly without assuming smoothness.',
    goals: { classify: 12, regress: 12, forecast: 8, simulate: 0 },
    data: { table: 15, series: 2, graph: 3, field: 2, sequence: -8, text: -14, mixed: 2 },
    dataNotes: {
      series: 'Works on engineered features such as lags, rolling means or spectral peaks',
      graph: 'Works well on molecular fingerprints or precomputed descriptors',
      field: 'Works when each grid cell becomes a row with one column per environmental layer',
      sequence: 'Requires hand-crafted features such as k-mer counts, losing long-range order',
      text: 'Requires bag-of-words counts, which discard word order and context',
      mixed: 'Works once each modality has been summarised into tabular columns',
    },
    rules: [
      [{ size: ['tens'] }, -15, 'Flexible trees overfit easily with fewer than 100 examples'],
      [
        { size: ['thousands', 'many'] },
        8,
        'Enough examples to learn non-linear effects and feature interactions reliably',
      ],
      [
        { data: ['graph'], size: ['tens', 'hundreds'] },
        12,
        'Trees on chemical descriptors are very hard to beat on small molecular datasets',
      ],
      [
        { goal: ['forecast'], size: ['many'] },
        10,
        'A single global tree model trained across many related series won the M5 forecasting competition',
      ],
      [{ simtask: ['faster'] }, 2, 'Provides a quick surrogate when simulator outputs are scalar summaries'],
    ],
    never: [
      [
        { simtask: ['combine', 'params', 'equations'] },
        'Cannot incorporate governing equations or return a symbolic formula',
      ],
    ],
    needsLabels: true,
    compute: 'laptop',
    skills: 'code',
    transparency: 'partial',
    uncertainty: 'addon',
    avoid:
      'Look elsewhere if you must extrapolate beyond the range of your training data — trees predict a flat value outside observed bounds.',
    steps: [
      'Start with default hyperparameters and cross-validation (fitting on some folds, evaluating on held-out folds) to set a clean benchmark.',
      'Tune learning rate, tree depth and number of trees strictly inside the training folds to avoid overfitting the test set.',
      'Use SHAP values (Shapley additive explanations) to rank feature importance — remembering they explain the model, not necessarily the underlying cause.',
    ],
    tools: [
      ['XGBoost', 'https://xgboost.readthedocs.io/en/stable/'],
      ['LightGBM', 'https://lightgbm.readthedocs.io/en/stable/'],
      ['scikit-learn', 'https://scikit-learn.org/stable/'],
    ],
    reading: [
      [
        'Grinsztajn et al. (2022), why tree-based models still outperform deep learning on tabular data',
        'https://arxiv.org/abs/2207.08815',
      ],
      ['Makridakis et al. (2022), the M5 forecasting competition', 'https://doi.org/10.1016/j.ijforecast.2021.11.013'],
    ],
  },
  {
    id: 'gp',
    name: 'Gaussian processes',
    family: 'classical',
    summary:
      'Flexible, smooth curve and surface fitting that reports calibrated uncertainty at every prediction — ideal for small, expensive datasets.',
    how: 'Instead of learning a single fixed curve, a Gaussian process places a probability distribution over smooth functions consistent with your data. Predictions stay close to observed points, and uncertainty widens naturally wherever observations are sparse.',
    goals: { regress: 10, simulate: 15, classify: -8, forecast: -2 },
    data: { table: 8, series: 5, field: -8 },
    dataNotes: {
      field: 'Whole spatial fields must usually be compressed first, for example with principal components',
    },
    rules: [
      [{ size: ['tens', 'hundreds'] }, 12, 'Learns a smooth response reliably from a small number of examples'],
      [
        { size: ['thousands'] },
        -5,
        'Exact fitting becomes slow above a few thousand points and requires approximations',
      ],
      [
        { size: ['many'] },
        -25,
        'Computational cost grows with the cube of the number of data points',
        evidence.gpScaling,
      ],
      [
        { goal: ['regress'], data: ['field'] },
        14,
        'Known in geostatistics as kriging, this is the standard way to interpolate between spatial sites',
        evidence.kriging,
      ],
      [
        { simtask: ['faster'] },
        10,
        'The classic emulator for slow scientific simulators with modest numbers of inputs',
      ],
      [
        { simtask: ['params'] },
        -10,
        'Useful as an emulator inside calibration, though it needs a separate inference loop around it',
      ],
    ],
    never: [[{ simtask: ['equations'] }, 'Produces numerical predictions rather than a symbolic formula']],
    needsLabels: true,
    compute: 'laptop',
    skills: 'code',
    transparency: 'partial',
    uncertainty: 'native',
    avoid:
      'Choose a different approach when you have more than about 20 inputs, or when the underlying response has sharp discontinuities.',
    steps: [
      'Standardise inputs and outputs so every variable sits on a comparable scale before fitting.',
      'Choose a kernel (similarity function) matching your domain knowledge — smooth (RBF), moderately rough (Matérn) or periodic.',
      'Verify calibration by checking whether 95% predictive intervals actually contain roughly 95% of held-out points.',
    ],
    tools: [
      ['GPyTorch', 'https://gpytorch.ai/'],
      ['scikit-learn', 'https://scikit-learn.org/stable/'],
    ],
    reading: [
      [
        'Rasmussen and Williams (2006), Gaussian Processes for Machine Learning (free online)',
        'https://gaussianprocess.org/gpml/',
      ],
    ],
  },
  {
    id: 'cluster',
    name: 'Clustering and dimension reduction',
    short: 'Clustering and PCA',
    family: 'classical',
    summary:
      'PCA, UMAP, k-means and HDBSCAN summarise many variables in a few and surface candidate groups worth investigating.',
    how: 'Dimension reduction compresses high-dimensional tables onto a few axes that preserve major variation (linearly for PCA, locally for UMAP), while clustering partitions items into groups based on distance. Because many clustering algorithms still output groups even on random noise, apparent clusters must be checked for stability and meaning.',
    goals: { explore: 20 },
    data: {
      table: 15,
      series: 0,
      graph: 0,
      field: 3,
      text: -8,
      image: -12,
      volume: -12,
      audio: -12,
      sequence: -6,
      mixed: -5,
    },
    dataNotes: {
      series: 'Works best on summary features extracted from each signal',
      graph: 'Use community detection algorithms adapted to network links',
      text: 'Requires converting documents into numerical embeddings first',
      image: 'Raw pixel distances cluster poorly, so embed images with a pretrained model first',
      volume: 'Raw voxel distances cluster poorly, so embed scans with a pretrained model first',
      audio: 'Raw waveforms cluster poorly, so embed audio clips first',
      sequence: 'Requires converting biological sequences into embeddings first',
    },
    rules: [
      [{ size: ['tens'] }, -6, 'Clusters discovered in fewer than 100 items are frequently unstable and noise-driven'],
      [{ size: ['thousands', 'many'] }, 3, 'Provides enough items to test whether discovered groups are stable'],
    ],
    compute: 'laptop',
    skills: 'code',
    transparency: 'partial',
    uncertainty: 'addon',
    avoid:
      'Skip this if you already know the categories you want to distinguish — use a supervised classifier instead.',
    steps: [
      'Begin with PCA (principal component analysis) and inspect which original variables load heavily onto the first axes.',
      'Re-run clustering on resampled subsets of your data and keep only groups that reappear consistently.',
      'Validate candidate groups against an external variable held out from the clustering itself.',
    ],
    tools: [
      ['scikit-learn', 'https://scikit-learn.org/stable/'],
      ['UMAP', 'https://umap-learn.readthedocs.io/en/latest/'],
      ['HDBSCAN', 'https://hdbscan.readthedocs.io/en/latest/'],
    ],
    reading: [
      [
        'Chari and Pachter (2023), how two-dimensional embeddings can mislead',
        'https://doi.org/10.1371/journal.pcbi.1011288',
      ],
    ],
  },
  {
    id: 'statfc',
    name: 'Statistical forecasting',
    family: 'classical',
    summary:
      'ARIMA, exponential smoothing and state-space models — fast, interpretable and hard to beat on individual time series.',
    how: 'They decompose a series into interpretable components such as level, trend, repeating seasonality and short-term autocorrelation. Fitting only a handful of parameters keeps them stable on short histories while producing natural forecast intervals.',
    goals: { forecast: 18 },
    data: { series: 15, table: 3 },
    dataNotes: { table: 'Each row needs a consistent timestamp so the table can be treated as a series' },
    rules: [
      [{ size: ['tens'] }, 2, 'Workable on short histories provided the model stays simple'],
      [{ size: ['hundreds'] }, 10, 'Enough history to estimate trend and seasonality reliably'],
      [{ size: ['thousands'] }, 5, 'Plenty of history to capture trend, seasonality and cycles'],
      [
        { size: ['many'] },
        -5,
        'Fits one series at a time, so it cannot share patterns across thousands of related series',
      ],
    ],
    compute: 'laptop',
    skills: 'code',
    transparency: 'open',
    uncertainty: 'native',
    avoid:
      'Look elsewhere if many external drivers interact non-linearly, or if thousands of related series could share information in one global model.',
    steps: [
      'Plot the series first to inspect trend, seasonality, missing values and sudden structural breaks.',
      'Benchmark against a seasonal naive forecast (repeating the previous cycle) before adding complexity.',
      'Evaluate using a rolling origin — repeatedly training on past data and forecasting forward so future values never leak in.',
    ],
    tools: [
      ['StatsForecast', 'https://nixtlaverse.nixtla.io/statsforecast/index.html'],
      ['statsmodels', 'https://www.statsmodels.org/stable/'],
    ],
    reading: [
      ['Hyndman and Athanasopoulos, Forecasting: Principles and Practice (free online)', 'https://otexts.com/fpp3/'],
    ],
  },

  /* ---------- Pretrained models ---------- */
  {
    id: 'ready',
    name: 'Ready-made specialist model',
    short: 'Ready-made specialist model',
    family: 'pretrained',
    summary:
      'A published model already trained for your exact task and used as-is — such as Whisper for speech, AlphaFold for structures or BirdNET for birdsong.',
    how: 'Another research group has already invested the large training dataset and computing to learn the mapping from raw input to output. You run inference directly on your own items, reserving your human effort for checking accuracy on your specific data.',
    goals: { convert: 25, classify: 5, regress: 3, locate: 8, simulate: 3, explore: -12, generate: -5 },
    data: { audio: 10, image: 8, text: 6, volume: 8, sequence: 12, graph: 5, mixed: -5 },
    rules: [
      [{ pretrained: ['exact'] }, 30, 'A model has already been built and tested for this exact task'],
      [{ pretrained: ['similar'] }, -20, 'Existing models target a different task and would need adaptation'],
      [{ size: ['none'] }, 6, 'Requires no training labels — only a small checked sample to validate performance'],
      [
        { goal: ['convert'], stakes: ['high'] },
        -6,
        'Transcription and recognition models can hallucinate plausible text, so humans must review outputs',
        evidence.whisper,
      ],
    ],
    never: [[{ pretrained: ['none'] }, 'You indicated that no suitable pretrained model exists']],
    compute: 'laptop',
    skills: 'none',
    transparency: 'opaque',
    uncertainty: 'addon',
    avoid:
      'Look elsewhere if your data differs sharply from the model’s training set in population, instrument, accent, species or language.',
    steps: [
      'Hand-label 100 to 200 of your own items to measure real-world error on your data, not published benchmark scores.',
      'Break errors down by subgroup, site, accent or instrument to spot systematic blind spots.',
      'Record the exact model name, version, weights hash and inference settings for reproducibility.',
    ],
    tools: [
      ['Whisper (speech)', 'https://github.com/openai/whisper', ['audio']],
      ['Transkribus (handwriting)', 'https://www.transkribus.org/', ['image']],
      ['AlphaFold (structures)', 'https://github.com/google-deepmind/alphafold3', ['sequence']],
      ['BirdNET (birdsong)', 'https://birdnet.cornell.edu/', ['audio']],
      ['TotalSegmentator (CT and MRI)', 'https://github.com/wasserth/TotalSegmentator', ['volume']],
      ['Hugging Face model search', 'https://huggingface.co/models'],
    ],
    reading: [
      ['Koenecke et al. (2024), invented text in speech-to-text output', 'https://arxiv.org/abs/2402.08021'],
      ['Radford et al. (2022), the Whisper paper', 'https://arxiv.org/abs/2212.04356'],
      ['Jumper et al. (2021), the AlphaFold paper', 'https://doi.org/10.1038/s41586-021-03819-2'],
    ],
  },
  {
    id: 'embed',
    name: 'Pretrained embeddings with a simple model',
    short: 'Pretrained embeddings',
    family: 'pretrained',
    summary:
      'A frozen pretrained network turns each item into a numerical summary vector, and a small classifier, regression or clustering handles the rest.',
    how: 'The large pretrained network acts as a fixed feature extractor, placing semantically or visually similar items close together in vector space. Because you only fit a lightweight model on top, you capture deep visual or linguistic meaning while needing far fewer labels and no GPU training.',
    goals: { classify: 10, regress: 5, explore: 12, extract: -6, simulate: -5 },
    data: { text: 15, image: 15, audio: 12, sequence: 14, volume: 5, graph: 0, series: -6, mixed: 12 },
    dataNotes: { mixed: 'Embed each modality separately, then concatenate the resulting vectors into one table' },
    rules: [
      [
        { goal: ['classify', 'regress', 'extract'], size: ['tens', 'hundreds'] },
        12,
        'Only the small head model is fitted, so modest label counts are enough',
      ],
      [
        { goal: ['classify', 'regress'], size: ['many'] },
        -8,
        'With this many labels, updating the full network usually improves accuracy',
        evidence.transfer,
      ],
      [
        { goal: ['explore'], size: ['hundreds', 'thousands', 'many'] },
        6,
        'Distances between embeddings capture similarity far better than raw pixels or word counts',
      ],
      [{ pretrained: ['similar'] }, 10, 'A strong pretrained network already exists to produce embeddings'],
      [{ pretrained: ['none'] }, -20, 'General-purpose embeddings may miss features that matter in specialised data'],
      [
        { texttask: ['search', 'multi'] },
        -12,
        'Retrieves similar passages, but cannot synthesise answers to questions on its own',
      ],
    ],
    needsLabels: true,
    compute: 'laptop',
    skills: 'code',
    transparency: 'opaque',
    uncertainty: 'addon',
    avoid:
      'Choose a different approach when the key signal lives in fine technical details that a general-purpose model was trained to ignore.',
    steps: [
      'Extract embeddings once, save them to disk alongside the exact model version, and reuse them across experiments.',
      'Fit a regularised linear or logistic regression (a simple model penalised to reduce overfitting) on top of the embeddings as your first baseline.',
      'Compare two or three different embedding backbones before investing in heavier fine-tuning.',
    ],
    tools: [
      ['Sentence Transformers (text)', 'https://www.sbert.net/', ['text', 'mixed']],
      ['timm (images)', 'https://huggingface.co/docs/timm/index', ['image', 'volume', 'mixed']],
      ['DINOv2 (images)', 'https://github.com/facebookresearch/dinov2', ['image', 'volume', 'mixed']],
      [
        'Hugging Face Transformers',
        'https://huggingface.co/docs/transformers/index',
        ['audio', 'sequence', 'graph', 'series'],
      ],
      ['scikit-learn', 'https://scikit-learn.org/stable/'],
    ],
    reading: [
      ['Reimers and Gurevych (2019), Sentence-BERT', 'https://arxiv.org/abs/1908.10084'],
      ['Kornblith et al. (2018), how well image models transfer', 'https://arxiv.org/abs/1805.08974'],
    ],
  },
  {
    id: 'finetune',
    name: 'Fine-tuned pretrained network',
    short: 'Fine-tuned network',
    family: 'pretrained',
    summary:
      'A pretrained network whose internal weights are gently adapted on your labelled data — the workhorse for images, text, audio and proteins.',
    how: 'Instead of learning low-level visual edges, grammar or amino acid motifs from scratch, training starts from weights that already encode them. Gently adjusting those weights on your labelled examples tailors the network’s internal representation directly to your scientific distinction.',
    goals: { classify: 15, regress: 10, extract: 5, simulate: 6 },
    data: { text: 15, image: 15, audio: 13, sequence: 15, volume: 8, graph: 6, series: -8, mixed: -3 },
    rules: [
      [{ size: ['tens'] }, -15, 'Too few labelled examples to adjust millions of network weights safely'],
      [{ size: ['hundreds'] }, 2, 'Feasible with strong regularisation and careful cross-validation'],
      [{ size: ['thousands'] }, 12, 'Enough labelled examples to adapt the whole network reliably'],
      [{ size: ['many'] }, 10, 'Plenty of labelled examples to adapt the network thoroughly'],
      [{ pretrained: ['similar'] }, 10, 'A well-matched pretrained backbone provides a strong starting point'],
      [{ pretrained: ['none'] }, -20, 'Lacks a closely matched pretrained backbone for your data type'],
      [{ texttask: ['same'] }, 8, 'A dedicated fine-tuned classifier is cheap to run and gives deterministic outputs'],
    ],
    never: [
      [{ size: ['none'] }, 'Requires labelled examples for supervised adaptation'],
      [{ texttask: ['search', 'multi'] }, 'Trained for one fixed task and cannot answer arbitrary new questions'],
      [
        { simtask: ['combine', 'params', 'equations'] },
        'Adapts a predictive model rather than assimilating equations, calibrating parameters or returning formulas',
      ],
    ],
    compute: 'gpu',
    skills: 'deep',
    transparency: 'opaque',
    uncertainty: 'addon',
    avoid:
      'Skip this if you have fewer than a few hundred labelled examples — frozen embeddings with a simple model are safer.',
    steps: [
      'Train only the new output layer first while freezing the backbone, then unfreeze deeper layers with a small learning rate so you do not erase useful pretrained features.',
      'Group splits by person, site or specimen so near-duplicates never appear in both training and test sets.',
      'Repeat training with at least three random seeds and report the spread alongside the average score.',
    ],
    tools: [
      ['Hugging Face Transformers', 'https://huggingface.co/docs/transformers/index'],
      ['timm (images)', 'https://huggingface.co/docs/timm/index', ['image', 'volume', 'mixed']],
      ['SetFit (few labels, text)', 'https://huggingface.co/docs/setfit/index', ['text']],
    ],
    reading: [['Kornblith et al. (2018), how well image models transfer', 'https://arxiv.org/abs/1805.08974']],
  },
  {
    id: 'promptseg',
    name: 'Promptable segmentation model',
    short: 'Promptable segmentation',
    family: 'pretrained',
    summary:
      'Interactive models such as Segment Anything and Cellpose that outline objects from clicks, boxes or size cues with little or no training.',
    how: 'Trained on millions of diverse object masks, these models recognise generic boundaries between foreground objects and background. You steer them with a click, box or approximate diameter, turning tedious manual tracing into fast review and correction.',
    goals: { locate: 15 },
    data: { image: 15, volume: 5 },
    rules: [
      [{ size: ['none'] }, 18, 'Works out of the box without any labelled masks of your own', evidence.sam],
      [{ size: ['tens'] }, 15, 'A handful of corrected examples is enough to adapt or tune it'],
      [
        { size: ['thousands', 'many'] },
        -10,
        'With this many outlined examples, a dedicated trained model usually performs better',
      ],
      [{ loctask: ['outline'] }, 10, 'Produces pixel-level outlines suited to measuring area and shape'],
      [{ pretrained: ['similar'] }, 5, 'Trained on images broadly similar to yours'],
      [{ pretrained: ['none'] }, -12, 'May miss specialised structures that look unlike its training imagery'],
    ],
    compute: 'gpu',
    skills: 'none',
    transparency: 'opaque',
    uncertainty: 'poor',
    avoid:
      'Look elsewhere if objects overlap heavily, have faint boundaries or require specialist judgement to tell apart.',
    steps: [
      'Test the graphical interface on ten typical images and ten difficult edge cases before scaling up.',
      'Correct the predicted outlines manually and save those corrections — they double as training data if you later need a dedicated model.',
      'Measure overlap (such as Dice score) and count error against independently hand-drawn outlines.',
    ],
    tools: [
      ['Cellpose', 'https://cellpose.readthedocs.io/en/latest/'],
      ['micro-sam', 'https://computational-cell-analytics.github.io/micro-sam/'],
      ['Segment Anything', 'https://github.com/facebookresearch/sam2'],
    ],
    reading: [
      ['Kirillov et al. (2023), Segment Anything', 'https://arxiv.org/abs/2304.02643'],
      ['Archit et al. (2025), Segment Anything for Microscopy', 'https://doi.org/10.1038/s41592-024-02580-4'],
      ['Stringer et al. (2020), Cellpose', 'https://doi.org/10.1038/s41592-020-01018-x'],
    ],
  },
  {
    id: 'tabpfn',
    name: 'Tabular foundation model',
    family: 'pretrained',
    summary:
      'Models such as TabPFN that predict directly from small tables in a single forward pass, with no hyperparameter tuning.',
    how: 'Trained beforehand on millions of synthetic tabular problems, the model performs Bayesian-style inference inside its neural weights: you feed in both your labelled rows and the new rows to predict, and it returns predictions immediately without gradient-based fitting on your dataset.',
    goals: { classify: 12, regress: 12 },
    data: { table: 12 },
    rules: [
      [{ size: ['tens'] }, 2, 'Usable on very small tables, though validation uncertainty remains wide'],
      [{ size: ['hundreds'] }, 12, 'Squarely within the small-table regime the model was designed for'],
      [{ size: ['thousands'] }, 2, 'Published evaluations cover tables up to roughly 10,000 rows'],
      [{ size: ['many'] }, -18, 'Exceeds the table sizes tested in published evaluations'],
      [{ size: ['thousands'], compute: ['laptop'] }, -8, 'Noticeably slow on CPU at this table size'],
    ],
    needsLabels: true,
    compute: 'laptop',
    skills: 'code',
    transparency: 'opaque',
    uncertainty: 'native',
    avoid:
      'Look elsewhere if you need publishable coefficients, have a very large table or the model’s weight licence restricts your use.',
    steps: [
      'Benchmark it against boosted trees and regularised regression on identical cross-validation folds.',
      'Check the licence attached to the pretrained weights, which can differ from the open-source code licence.',
      'Run inference locally whenever rows represent sensitive or personal records.',
    ],
    tools: [['TabPFN', 'https://github.com/PriorLabs/TabPFN']],
    reading: [
      [
        'Hollmann et al. (2025), accurate predictions on small tabular data',
        'https://doi.org/10.1038/s41586-024-08328-6',
      ],
    ],
  },
  {
    id: 'tsfm',
    name: 'Time-series foundation model',
    short: 'Time-series foundation model',
    family: 'pretrained',
    summary:
      'Pretrained forecasters such as Chronos and TimesFM that project unseen series forward with zero task-specific training.',
    how: 'Trained across vast public archives of time series, these models encode common rhythms, ramps, spikes and decay shapes. Given your past values, they sample a distribution of plausible future trajectories without needing to estimate a bespoke model per series.',
    goals: { forecast: 12 },
    data: { series: 12, table: 0 },
    rules: [
      [
        { size: ['tens'] },
        12,
        'Borrows temporal patterns learned elsewhere when your own history is short',
        evidence.chronos,
      ],
      [{ size: ['hundreds'] }, 8, 'Borrows cross-series patterns that complement a modest local history'],
      [{ size: ['thousands'] }, 4, 'Runs without training, making it a fast benchmark alongside statistical methods'],
    ],
    compute: 'laptop',
    skills: 'code',
    transparency: 'opaque',
    uncertainty: 'native',
    avoid:
      'Choose a different approach when known external drivers matter more than past values, or when the underlying system has just shifted regime.',
    steps: [
      'Compare its forecasts against both a seasonal naive baseline and exponential smoothing.',
      'Verify that your dataset was not already part of the model’s public pretraining corpus, which would overstate accuracy.',
      'Evaluate with a rolling origin so the model is tested strictly on future points.',
    ],
    tools: [
      ['Chronos', 'https://github.com/amazon-science/chronos-forecasting'],
      ['TimesFM', 'https://github.com/google-research/timesfm'],
      ['Darts', 'https://github.com/unit8co/darts'],
    ],
    reading: [['Ansari et al. (2024), Chronos', 'https://arxiv.org/abs/2403.07815']],
  },

  /* ---------- Large language models ---------- */
  {
    id: 'llm',
    name: 'Prompted language model',
    family: 'language',
    summary:
      'A large language model steered with written instructions and a handful of worked examples — no training required.',
    how: 'Next-token prediction over massive text corpora gives the model broad linguistic fluency and pattern matching. Supplying a clear codebook and representative examples in the prompt lets it follow complex qualitative rules immediately, though outputs can still vary or hallucinate plausible-sounding errors.',
    goals: { extract: 18, classify: 5, regress: -12, convert: 4, generate: 14, explore: -8 },
    data: { text: 15, image: 2, mixed: 5, table: -18, audio: -12 },
    dataNotes: {
      image:
        'Requires a vision-capable model; strong on scanned documents, less reliable on quantitative scientific imagery',
      table:
        'Language models are unreliable when performing arithmetic or pattern recognition directly on numerical tables',
    },
    rules: [
      [
        { goal: ['classify', 'extract'], size: ['none'] },
        16,
        'Can begin directly from a written codebook without labelled training data',
      ],
      [
        { goal: ['classify', 'extract'], size: ['tens'] },
        14,
        'Your coded examples serve both as in-prompt demonstrations and as a test set',
      ],
      [
        { goal: ['classify', 'extract'], size: ['thousands', 'many'] },
        -10,
        'With this many labels, a small fine-tuned classifier is cheaper, faster and more consistent',
      ],
      [{ texttask: ['same'] }, 12, 'Applies one consistent codebook and prompt to every document in turn'],
      [
        { texttask: ['search'] },
        -12,
        'A whole collection rarely fits into a single prompt, so a retrieval step is needed first',
      ],
      [{ texttask: ['multi'] }, -8, 'A single prompt cannot query external databases or verify its own claims'],
      [
        { goal: ['convert'], data: ['text', 'image'] },
        8,
        'Effective for translation and reading messy or degraded page scans',
      ],
      [
        { goal: ['generate'], data: ['table', 'image', 'audio'] },
        -12,
        'Designed primarily for text; dedicated generative models suit this output better',
      ],
    ],
    never: [
      [
        { goal: ['classify', 'regress'], data: ['table'], size: ['none'] },
        'Unreliable at labelling rows of numbers without labelled examples to check it against',
      ],
    ],
    compute: 'laptop',
    skills: 'none',
    transparency: 'opaque',
    uncertainty: 'poor',
    hosted: true,
    avoid:
      'Look elsewhere if you require strictly repeatable outputs on every run, or if you cannot audit a sample against human judgement.',
    steps: [
      'Write the codebook as clearly as you would for a human research assistant, then adapt it into the prompt.',
      'Have two people independently code 100 to 200 items, and compare model agreement against human-to-human agreement.',
      'Archive the exact model identifier, full prompt, decoding settings (such as temperature) and raw outputs.',
    ],
    tools: [
      ['Your institution’s approved assistant or API', null],
      ['Ollama (run open models locally)', 'https://ollama.com/'],
      ['Inspect (evaluation)', 'https://inspect.aisi.org.uk/'],
    ],
    reading: [
      ['Ziems et al. (2024), language models for computational social science', 'https://doi.org/10.1162/coli_a_00502'],
    ],
  },
  {
    id: 'rag',
    name: 'Retrieval-augmented generation',
    family: 'language',
    summary:
      'Pairs a search index over your own documents with a language model that answers questions using retrieved passages and citations.',
    how: 'When a user asks a question, the system first retrieves the most relevant excerpts from your collection (using keywords, vector similarity or both), then places only those excerpts into the language model’s prompt. This grounds answers in your specific archive and makes claims traceable to source passages.',
    goals: { extract: 15 },
    data: { text: 13, image: -3, mixed: 5 },
    dataNotes: { image: 'Scanned pages must be converted to machine-readable text (OCR) before indexing' },
    rules: [
      [{ texttask: ['search'] }, 25, 'Built specifically to answer varied questions over a large document collection'],
      [
        { texttask: ['same'] },
        -18,
        'Search can overlook relevant passages, whereas structured coding must read every document',
      ],
      [{ texttask: ['multi'] }, 0, 'Serves as a reliable building block inside a longer multi-step workflow'],
    ],
    compute: 'laptop',
    skills: 'code',
    transparency: 'partial',
    uncertainty: 'addon',
    hosted: true,
    avoid:
      'Skip this if your question requires exhaustive coverage of every document — for instance, counting how many papers report a specific outcome.',
    steps: [
      'Prepare roughly 50 test questions paired with their known answers and exact source passages.',
      'Evaluate retrieval recall (did search find the right passage?) separately from answer quality (did the model stay faithful to it?).',
      'Require verbatim quotations alongside every claim and manually verify a sample of citations.',
    ],
    tools: [
      ['Haystack', 'https://haystack.deepset.ai/'],
      ['Sentence Transformers', 'https://www.sbert.net/'],
      ['Ollama', 'https://ollama.com/'],
    ],
    reading: [['Lewis et al. (2020), retrieval-augmented generation', 'https://arxiv.org/abs/2005.11401']],
  },
  {
    id: 'agents',
    name: 'Language model agent with tools',
    short: 'Agent with tools',
    family: 'language',
    summary:
      'A language model that plans a sequence of steps and calls search tools, databases or code iteratively until a task is complete.',
    how: 'Instead of answering in one pass, the model operates in a loop: choosing a tool, inspecting the returned result and deciding what to check next. That flexibility handles open-ended workflows, though every extra decision step creates another chance for errors to compound silently.',
    goals: { extract: 5 },
    data: { text: 8, image: 0, mixed: 10 },
    rules: [
      [{ texttask: ['multi'] }, 28, 'Can chain searches, database lookups, code execution and checks dynamically'],
      [
        { texttask: ['same', 'search'] },
        -15,
        'Introduces extra cost, latency and unpredictability that simpler pipelines avoid',
      ],
      [{ stakes: ['high'] }, -8, 'Errors accumulate across steps and become difficult to audit or reproduce'],
    ],
    compute: 'laptop',
    skills: 'code',
    transparency: 'opaque',
    uncertainty: 'poor',
    hosted: true,
    avoid:
      'Look elsewhere if a deterministic script with one or two language model calls could complete the workflow reliably.',
    steps: [
      'Implement the pipeline as a fixed script first, adding agentic autonomy only at the specific steps where rigid logic breaks down.',
      'Log every prompt, tool call and intermediate result so outputs can be audited step by step.',
      'Set strict limits on permissions, spending and any external actions the agent can trigger.',
    ],
    tools: [
      ['LangGraph', 'https://langchain-ai.github.io/langgraph/'],
      ['Inspect (evaluation)', 'https://inspect.aisi.org.uk/'],
    ],
    reading: [['Kapoor et al. (2024), AI Agents That Matter', 'https://arxiv.org/abs/2407.01502']],
  },
  {
    id: 'ftllm',
    name: 'Fine-tuned language model',
    family: 'language',
    summary:
      'An open-weight language model adapted on your own examples using LoRA — run on your hardware with frozen, repeatable weights.',
    how: 'Low-rank adaptation (LoRA) inserts small trainable matrices into a frozen open-weight model, updating only a tiny fraction of its parameters. That lets you teach specialised output formats, coding conventions or domain style while avoiding the compute cost of full retraining.',
    goals: { extract: 8, classify: -2, generate: 6 },
    data: { text: 12, mixed: -2 },
    rules: [
      [{ size: ['tens'] }, -25, 'Too few worked examples to teach a consistent format or judgement reliably'],
      [{ size: ['hundreds'] }, -2, 'Sits at the lower edge of what yields reliable gains over prompting'],
      [
        { size: ['thousands', 'many'] },
        14,
        'Enough worked examples to teach specialised conventions or structured extraction',
      ],
      [{ texttask: ['same'] }, 5, 'Learns one fixed extraction schema cleanly and consistently'],
      [
        { texttask: ['search', 'multi'] },
        -15,
        'Fine-tuning teaches style and format far more reliably than new factual knowledge',
        evidence.newFacts,
      ],
    ],
    never: [[{ size: ['none'] }, 'Requires worked input–output examples for adaptation']],
    compute: 'gpu',
    skills: 'deep',
    transparency: 'opaque',
    uncertainty: 'poor',
    avoid: 'Skip this if a well-tested prompt already meets your accuracy and reproducibility targets.',
    steps: [
      'Measure a carefully prompted baseline model first so fine-tuning must prove a clear gain.',
      'Adapt a compact open-weight model using LoRA (low-rank adaptation) before considering larger models.',
      'Evaluate on documents from a different source or time period to catch memorised phrasing rather than genuine understanding.',
    ],
    tools: [
      ['Hugging Face PEFT', 'https://huggingface.co/docs/peft/index'],
      ['vLLM (serving)', 'https://docs.vllm.ai/en/latest/'],
    ],
    reading: [['Hu et al. (2021), LoRA', 'https://arxiv.org/abs/2106.09685']],
  },

  /* ---------- Choosing what to do next ---------- */
  {
    id: 'bo',
    name: 'Bayesian optimisation',
    family: 'acting',
    summary:
      'Uses a probabilistic surrogate of your results so far to propose the next experiment, balancing promising regions against unexplored ones.',
    how: 'After each trial, a lightweight surrogate model (usually a Gaussian process) updates both its best guess and its uncertainty across the search space. An acquisition rule picks the next experiment where high reward and high uncertainty offer the greatest expected gain — saving costly runs compared with grid or random search.',
    goals: { optimise: 20, simulate: -5 },
    data: { table: 8, series: 0, field: 0, graph: -5 },
    rules: [
      [{ acttask: ['experiments'] }, 20, 'Designed for costly experiments run individually or in small batches'],
      [{ acttask: ['control'] }, -25, 'Treats each trial independently and cannot plan multi-step action sequences'],
      [{ simtask: ['params'] }, 15, 'Calibrates a slow simulator in very few evaluations, returning a single best fit'],
      [{ size: ['tens', 'hundreds'] }, 12, 'Extracts maximum information from a tight experimental budget'],
      [{ size: ['thousands'] }, -10, 'When evaluations are cheap, simpler search methods often keep pace'],
      [{ size: ['many'] }, -20, 'The underlying surrogate model becomes slow with this many observations'],
    ],
    never: [
      [
        { simtask: ['faster', 'combine', 'equations'] },
        'Optimises settings rather than emulating fields, assimilating sensors or finding formulas',
      ],
    ],
    compute: 'laptop',
    skills: 'code',
    transparency: 'partial',
    uncertainty: 'native',
    avoid:
      'Look elsewhere if you have more than about 20 parameters to tune simultaneously, or if trials are cheap enough to search exhaustively.',
    steps: [
      'Define a single clear objective (or explicit trade-off) and the safe operating bounds for every parameter.',
      'Open with roughly ten space-filling initial trials (such as Latin hypercube sampling) to sketch the landscape.',
      'Repeat a few identical settings to quantify experimental noise so the optimiser does not chase random fluctuations.',
    ],
    tools: [
      ['BoTorch', 'https://botorch.org/'],
      ['Ax', 'https://ax.dev/'],
    ],
    reading: [
      [
        'Shields et al. (2021), Bayesian optimisation of chemical reactions',
        'https://doi.org/10.1038/s41586-021-03213-y',
      ],
    ],
  },
  {
    id: 'rl',
    name: 'Reinforcement learning',
    family: 'acting',
    summary:
      'Trains a control policy through trial-and-error feedback over sequences of actions — nearly always inside a fast simulator.',
    how: 'An agent repeatedly observes a system’s state, chooses an action and receives a delayed reward signal, gradually learning which actions maximise cumulative outcomes over time. Because early exploration is erratic and sample-hungry, training almost always happens in simulation before careful transfer to physical hardware.',
    goals: { optimise: 5 },
    data: {},
    rules: [
      [{ acttask: ['control'] }, 28, 'Learns policies for actions whose consequences unfold over time'],
      [{ acttask: ['experiments'] }, -25, 'Requires far more trials than standalone experimental campaigns allow'],
      [{ size: ['tens', 'hundreds'] }, -32, 'Typically needs many thousands to millions of interactions to converge'],
      [{ size: ['thousands'] }, -8, 'Feasible only for small, tightly constrained control problems'],
      [{ size: ['many'] }, 12, 'Provides enough interaction budget to learn a policy inside a simulator'],
    ],
    compute: 'gpu',
    skills: 'deep',
    transparency: 'opaque',
    uncertainty: 'poor',
    avoid:
      'Skip this if you lack a fast, trustworthy simulator, or if a classical controller already meets performance needs.',
    steps: [
      'Validate your simulator thoroughly against real hardware before training a policy inside it.',
      'Benchmark against a classical baseline first — such as PID (proportional-integral-derivative) or model predictive control.',
      'Train and evaluate across many random seeds, because reinforcement learning performance can vary sharply between runs.',
    ],
    tools: [
      ['Gymnasium', 'https://gymnasium.farama.org/'],
      ['Stable-Baselines3', 'https://stable-baselines3.readthedocs.io/en/master/'],
    ],
    reading: [['Degrave et al. (2022), control of tokamak plasmas', 'https://doi.org/10.1038/s41586-021-04301-9']],
  },

  /* ---------- Networks trained on your data ---------- */
  {
    id: 'mlp',
    name: 'Feed-forward network',
    family: 'trained',
    summary:
      'Stacked layers of fully connected neurons (a multilayer perceptron) — the simplest neural network for numerical columns.',
    how: 'Inputs pass through layers of weighted sums and simple non-linear activations, letting the network approximate smooth functions flexibly. On ordinary tables it offers no built-in advantage over decision trees, though it shines when smooth gradients or fast batched evaluation are needed.',
    goals: { classify: -2, regress: -2, simulate: 8 },
    data: { table: -3, series: -8, mixed: 4 },
    dataNotes: { table: 'Boosted trees usually match or outperform plain networks on tabular data with less tuning' },
    rules: [
      [{ size: ['tens'] }, -28, 'Far too flexible — will memorise fewer than 100 examples'],
      [{ size: ['hundreds'] }, -16, 'Prone to overfitting at this sample size without strong constraints'],
      [{ size: ['many'] }, 10, 'Enough examples to compete effectively with tree-based models'],
      [
        { simtask: ['faster'] },
        10,
        'Very fast to evaluate and differentiable, making it handy inside optimisation loops',
      ],
    ],
    never: [
      [
        { simtask: ['combine', 'params', 'equations'] },
        'Does not incorporate governing equations or return formulas on its own',
      ],
    ],
    needsLabels: true,
    compute: 'laptop',
    skills: 'deep',
    transparency: 'opaque',
    uncertainty: 'addon',
    avoid: 'Look elsewhere if your data is an ordinary research table — try boosted trees or regression first.',
    steps: [
      'Standardise numerical inputs to mean zero and unit variance so training stays stable.',
      'Start small — two or three hidden layers with early stopping when validation error stops improving.',
      'Compare rigorously against boosted trees on the same cross-validation folds.',
    ],
    tools: [['PyTorch', 'https://pytorch.org/']],
    reading: [['Gorishniy et al. (2021), deep learning models for tabular data', 'https://arxiv.org/abs/2106.11959']],
  },
  {
    id: 'cnn',
    name: 'Convolutional network from scratch',
    short: 'Convolutional network',
    family: 'trained',
    summary:
      'Stacks of small sliding filters learn local patterns in images, grids or signals — trained entirely from your own data.',
    how: 'Convolutional filters scan across space or time reusing the same weights everywhere, so a motif learned in one corner is recognised anywhere else. Stacking layers builds from simple edges and peaks up to complex shapes, though learning those filters from scratch takes substantial labelled data.',
    goals: { classify: 5, regress: 5, locate: -8, forecast: 3 },
    data: { image: 12, volume: 10, field: 10, series: 8, audio: 5, sequence: 3 },
    dataNotes: {
      audio: 'Typically applied to spectrograms, which represent sound frequency over time as a 2D image',
      series: 'One-dimensional convolutions suit waveforms, spectra and sensor traces',
    },
    rules: [
      [{ size: ['tens'] }, -32, 'Far too few examples — will memorise images instead of generalising'],
      [{ size: ['hundreds'] }, -18, 'Likely to overfit heavily when trained from scratch at this size'],
      [{ size: ['many'] }, 15, 'Provides enough labelled examples to learn visual or signal filters from scratch'],
      [
        { pretrained: ['similar'] },
        -12,
        'Starting from pretrained weights nearly always beats random initialisation',
        evidence.transfer,
      ],
      [{ pretrained: ['exact'] }, -16, 'Duplicates work that a published specialist model has already completed'],
      [{ pretrained: ['none'] }, 10, 'Sensible when your instrument or modality looks unlike any public dataset'],
    ],
    never: [[{ size: ['none'] }, 'Requires labelled examples for training']],
    compute: 'gpu',
    skills: 'deep',
    transparency: 'opaque',
    uncertainty: 'addon',
    avoid: 'Skip this if a pretrained network exists for anything reasonably close to your data type.',
    steps: [
      'Start with a compact ResNet (residual network) rather than a huge custom architecture.',
      'Apply data augmentation — rotations, crops or noise — only when the transformation leaves the true label valid.',
      'Plot training and validation loss side by side after every epoch to detect overfitting early.',
    ],
    tools: [
      ['PyTorch', 'https://pytorch.org/'],
      ['torchvision', 'https://docs.pytorch.org/vision/stable/index.html'],
    ],
    reading: [['He et al. (2015), residual networks', 'https://arxiv.org/abs/1512.03385']],
  },
  {
    id: 'unet',
    name: 'U-Net segmentation',
    family: 'trained',
    summary:
      'An encoder–decoder network that labels every pixel or voxel — with nnU-Net providing a strong self-configuring default for scientific imagery.',
    how: 'The encoder path compresses the image to recognise broad context (what is in the scene), while the decoder path restores full spatial resolution using skip connections so boundaries stay sharp. Every single image contributes thousands of pixel-level labels, helping U-Net learn accurately even from modest image counts.',
    goals: { locate: 18 },
    data: { image: 15, volume: 20, series: -12, audio: -12 },
    rules: [
      [{ loctask: ['outline'] }, 12, 'Labels every pixel or voxel, enabling exact area, shape and volume measurements'],
      [{ loctask: ['count'] }, -12, 'Tracing full masks is unnecessary overhead if boxes or counts suffice'],
      [{ size: ['tens'] }, 0, 'Can succeed because each image supplies thousands of pixel-level labels', evidence.unet],
      [
        { size: ['hundreds', 'thousands', 'many'] },
        13,
        'Plenty of outlined examples to train a strong segmentation model',
      ],
      [{ pretrained: ['exact'] }, -12, 'A published segmentation model may save you from training from scratch'],
    ],
    never: [[{ size: ['none'] }, 'Requires hand-outlined training masks']],
    compute: 'gpu',
    skills: 'deep',
    transparency: 'opaque',
    uncertainty: 'addon',
    avoid: 'Look elsewhere if positions or counts are enough and exact object outlines are unnecessary.',
    steps: [
      'Trace 20 to 50 diverse images carefully, having two people outline a shared subset to measure human agreement.',
      'Run nnU-Net with its default self-configured settings as a strong, reproducible baseline.',
      'Report both Dice score (mask overlap from 0 to 1) and a boundary-distance error alongside inter-annotator agreement.',
    ],
    tools: [
      ['nnU-Net', 'https://github.com/MIC-DKFZ/nnUNet'],
      ['micro-sam (to speed up labelling)', 'https://computational-cell-analytics.github.io/micro-sam/'],
    ],
    reading: [['Isensee et al. (2020), nnU-Net', 'https://doi.org/10.1038/s41592-020-01008-z']],
  },
  {
    id: 'detector',
    name: 'Object detector',
    family: 'trained',
    summary:
      'Models such as YOLO, Faster R-CNN and DETR draw a bounding box around every target object, starting from pretrained weights.',
    how: 'Rather than classifying every pixel, detectors predict box coordinates and class probabilities for each distinct object in a single image. Labelling boxes is much faster than tracing outlines, making detectors well suited to counting, tracking and locating discrete objects.',
    goals: { locate: 18 },
    data: { image: 15, volume: 4, audio: 0 },
    dataNotes: {
      audio: 'Works on spectrograms, where each call or acoustic event forms a distinct shape',
      volume: 'Runs frame by frame, paired with a tracker for video sequences',
    },
    rules: [
      [{ loctask: ['count'] }, 12, 'Bounding boxes are fast to annotate and give accurate positions and counts'],
      [
        { loctask: ['outline'] },
        -15,
        'Outputs rectangular boxes rather than the exact contours needed to measure shape',
      ],
      [{ size: ['tens'] }, -12, 'Tends to miss objects or raise false alarms when trained on very few images'],
      [{ size: ['hundreds'] }, 6, 'Enough labelled images to adapt a pretrained detector cleanly'],
      [{ size: ['thousands', 'many'] }, 13, 'Plenty of labelled images to train an accurate detector'],
      [{ pretrained: ['exact'] }, -12, 'A published detector for your target may save the annotation and training'],
    ],
    never: [[{ size: ['none'] }, 'Requires training images with labelled bounding boxes']],
    compute: 'gpu',
    skills: 'deep',
    transparency: 'opaque',
    uncertainty: 'poor',
    avoid: 'Look elsewhere if target objects overlap heavily or occupy only a few pixels across.',
    steps: [
      'Annotate every visible instance in each training image — missing objects teach the model to suppress real detections.',
      'Include empty background images containing zero target objects to keep false positives down.',
      'Report precision (share of detections that are real) and recall (share of real objects found) at the threshold you will deploy.',
    ],
    tools: [
      ['torchvision', 'https://docs.pytorch.org/vision/stable/index.html'],
      ['Ultralytics YOLO (AGPL licence)', 'https://docs.ultralytics.com/'],
      ['Detectron2', 'https://github.com/facebookresearch/detectron2'],
    ],
    reading: [['Ren et al. (2015), Faster R-CNN', 'https://arxiv.org/abs/1506.01497']],
  },
  {
    id: 'rnn',
    name: 'Recurrent or temporal network',
    short: 'Recurrent network',
    family: 'trained',
    summary:
      'LSTMs and temporal convolutional networks process ordered signals step by step while carrying memory of earlier values.',
    how: 'Recurrent cells update an internal memory state at each time step, whereas temporal convolutional networks scan causal windows in parallel across the sequence. Both capture delayed dependencies across rich, multi-channel signals when ample training histories exist.',
    goals: { classify: 5, regress: 5, forecast: 8, locate: 2, simulate: -2 },
    data: { series: 14, audio: 3, sequence: 0, text: -16 },
    rules: [
      [{ size: ['tens'] }, -32, 'Too few sequences — will memorise rather than generalise'],
      [{ size: ['hundreds'] }, -18, 'Likely to overfit at this sample size'],
      [{ size: ['thousands'] }, 2, 'Enough data to test a compact architecture with regularisation'],
      [{ size: ['many'] }, 15, 'Plenty of examples to learn long-range temporal dependencies'],
      [{ pretrained: ['similar'] }, -12, 'Starting from a pretrained model is almost always more effective'],
      [{ simtask: ['faster'] }, 8, 'Capable of emulating dynamical systems that evolve step by step through time'],
    ],
    never: [
      [{ size: ['none'] }, 'Requires labelled sequences for training'],
      [{ simtask: ['combine', 'params', 'equations'] }, 'Does not incorporate or return explicit equations'],
    ],
    compute: 'gpu',
    skills: 'deep',
    transparency: 'opaque',
    uncertainty: 'poor',
    avoid:
      'Skip this if you have a single short time series — statistical forecasting will be faster, clearer and stronger.',
    steps: [
      'Try a temporal convolutional network (TCN) first; it trains in parallel and is often easier to stabilise than an LSTM.',
      'Split strictly by time window or subject — never randomly — so overlapping slices do not leak future information.',
      'Compare against boosted trees trained on lag and rolling-summary features.',
    ],
    tools: [
      ['PyTorch', 'https://pytorch.org/'],
      ['Darts', 'https://github.com/unit8co/darts'],
    ],
    reading: [
      ['Bai et al. (2018), convolutional and recurrent networks for sequences', 'https://arxiv.org/abs/1803.01271'],
    ],
  },
  {
    id: 'transformer',
    name: 'Transformer from scratch',
    family: 'trained',
    summary:
      'Self-attention lets every element of an input weigh every other element directly — expressive, but extremely data-hungry without pretraining.',
    how: 'Instead of assuming information flows only between neighbours, attention layers compute pairwise relevance across the entire sequence or image patch grid. Because that flexibility builds in very few assumptions about structure, training from scratch demands huge datasets and substantial GPU compute.',
    goals: { classify: -2, regress: -2, forecast: -2, generate: -4 },
    data: {
      sequence: 14,
      text: 6,
      mixed: 4,
      image: 3,
      audio: 3,
      series: 3,
      field: 3,
      volume: 0,
      graph: -5,
      table: -14,
    },
    rules: [
      [{ size: ['tens'] }, -42, 'Orders of magnitude too few examples to learn attention patterns from scratch'],
      [{ size: ['hundreds'] }, -32, 'Far too few examples to train without pretraining'],
      [{ size: ['thousands'] }, -18, 'Usually still too small to outperform simpler architectures without pretraining'],
      [{ size: ['many'] }, 12, 'Reaches the scale where learned global attention can outperform smaller models'],
      [
        { pretrained: ['similar', 'exact'] },
        -18,
        'Fine-tuning an existing transformer achieves similar or better results at a fraction of the cost',
      ],
      [{ pretrained: ['none'] }, 8, 'Justifiable only when your data modality has no comparable public transformer'],
    ],
    never: [[{ size: ['none'] }, 'Requires a large dataset of examples to train']],
    compute: 'cluster',
    skills: 'deep',
    transparency: 'opaque',
    uncertainty: 'poor',
    avoid: 'Look elsewhere if any pretrained transformer already covers data reasonably close to yours.',
    steps: [
      'Demonstrate first that a smaller, cheaper architecture has hit a clear performance ceiling even as data grows.',
      'Estimate total GPU hours, financial cost and carbon footprint before launching full training.',
      'Budget for multiple full runs to tune hyperparameters and measure seed-to-seed variance.',
    ],
    tools: [
      ['PyTorch', 'https://pytorch.org/'],
      ['Hugging Face Transformers', 'https://huggingface.co/docs/transformers/index'],
    ],
    reading: [
      [
        'Dosovitskiy et al. (2020), transformers and the scale of image data they need',
        'https://arxiv.org/abs/2010.11929',
      ],
    ],
  },
  {
    id: 'gnn',
    name: 'Graph neural network',
    family: 'trained',
    summary:
      'Learns directly on molecules, meshes and networks by passing information along the links connecting each node to its neighbours.',
    how: 'At each layer, every node aggregates numerical messages from the nodes directly linked to it and updates its own state. Repeating that step encodes chemical neighbourhoods, mesh physics or network topology without forcing irregular structures into a flat grid.',
    goals: { classify: 10, regress: 10, simulate: 8, explore: -10 },
    data: { graph: 20 },
    rules: [
      [{ size: ['tens'] }, -28, 'Will memorise fewer than 100 graphs instead of learning transferable structure'],
      [
        { size: ['hundreds'] },
        -12,
        'Classical models on computed descriptors or fingerprints often outperform GNNs at this size',
      ],
      [{ size: ['thousands'] }, 8, 'Enough graphs to learn useful structural representations'],
      [{ size: ['many'] }, 14, 'Plenty of graphs for message passing to shine'],
      [{ simtask: ['faster'] }, 12, 'Forms the backbone of modern learned interatomic potentials and mesh emulators'],
    ],
    never: [
      [{ size: ['none'] }, 'Requires labelled graphs for supervised training'],
      [
        { simtask: ['combine', 'params', 'equations'] },
        'Predicts from graph structure rather than enforcing or returning equations',
      ],
    ],
    compute: 'gpu',
    skills: 'deep',
    transparency: 'opaque',
    uncertainty: 'addon',
    avoid:
      'Skip this if the links carry little real signal — test by randomly shuffling edges and checking whether accuracy drops.',
    steps: [
      'Benchmark against boosted trees on simple graph descriptors or molecular fingerprints first.',
      'Split by molecular scaffold or distinct network (rather than random rows) so test graphs test genuine generalisation.',
      'For atomistic simulations, check for a pretrained universal interatomic potential before training one from scratch.',
    ],
    tools: [
      ['PyTorch Geometric', 'https://pytorch-geometric.readthedocs.io/en/latest/'],
      ['MACE (interatomic potentials)', 'https://github.com/ACEsuit/mace', ['graph']],
    ],
    reading: [['Corso et al. (2024), a primer on graph neural networks', 'https://doi.org/10.1038/s43586-024-00294-7']],
  },
  {
    id: 'ssl',
    name: 'Self-supervised pretraining',
    family: 'trained',
    summary:
      'Learns representations directly from your large unlabelled pool by reconstructing hidden parts, making a small labelled set go much further.',
    how: 'Before seeing any human labels, the network practises an automatic task on raw data — such as reconstructing masked image patches or matching two augmented views of the same clip. That teaches domain-specific structure across tens of thousands of items so later fine-tuning needs far fewer labels.',
    goals: { classify: 5, regress: 3, locate: 3 },
    data: { image: 10, volume: 12, audio: 10, sequence: 10, series: 10, graph: 3, field: 3 },
    rules: [
      [{ unlabelled: ['yes'] }, 25, 'Turns your large unlabelled archive into a domain-specific foundation model'],
      [
        { size: ['none'] },
        -4,
        'Learns representations from your unlabelled pool, though you will still need a small labelled set afterwards',
      ],
      [{ size: ['many'] }, -15, 'With abundant labels already in hand, ordinary supervised training is simpler'],
      [{ size: ['thousands'] }, -6, 'The advantage over supervised training narrows as labelled data grows'],
      [{ pretrained: ['similar'] }, -22, 'Public pretraining on similar data already saves you this costly step'],
      [{ pretrained: ['exact'] }, -35, 'A published model already solves the task directly'],
      [{ pretrained: ['none'] }, 10, 'Valuable when no suitable public pretrained model exists for your instrument'],
    ],
    never: [[{ unlabelled: ['no'] }, 'Requires a large unlabelled pool of matching data']],
    needsLabels: true,
    compute: 'cluster',
    skills: 'deep',
    transparency: 'opaque',
    uncertainty: 'addon',
    avoid: 'Skip this if a public pretrained model already performs well on your data modality.',
    steps: [
      'Confirm first that frozen features from existing public models genuinely fall short on your data.',
      'Start from an established recipe such as a masked autoencoder (MAE) or DINO with minimal modification.',
      'Track representation quality with a simple linear probe (a linear classifier fitted on frozen features).',
    ],
    tools: [['LightlySSL', 'https://docs.lightly.ai/self-supervised-learning/']],
    reading: [
      ['Balestriero et al. (2023), a cookbook of self-supervised learning', 'https://arxiv.org/abs/2304.12210'],
    ],
  },

  /* ---------- Generative models ---------- */
  {
    id: 'ae',
    name: 'Autoencoder',
    family: 'generative',
    summary:
      'Compresses each item through a narrow bottleneck and reconstructs it — the variational version (VAE) can also generate plausible new samples.',
    how: 'An encoder maps high-dimensional inputs into a compact latent code, and a decoder tries to rebuild the original from that code alone. Learning to squeeze data through the bottleneck reveals low-dimensional structure, flags anomalies that rebuild poorly and — with variational regularisation — defines a smooth space for sampling.',
    goals: { explore: 8, generate: 3 },
    data: { table: 0, image: 4, volume: 4, series: 6, audio: 2, sequence: 2, graph: -5, field: 6, mixed: 2 },
    rules: [
      [{ size: ['tens'] }, -30, 'Too few items — will memorise rather than learn a meaningful compression'],
      [{ size: ['hundreds'] }, -15, 'Likely to overfit without strong regularisation'],
      [{ size: ['thousands'] }, 4, 'Enough items to learn a useful compressed representation'],
      [{ size: ['many'] }, 12, 'Plenty of items to learn a smooth, reliable latent space'],
      [
        { goal: ['generate'], data: ['table'] },
        16,
        'Variational autoencoders are well established for generating synthetic tables',
      ],
      [
        { goal: ['explore'], pretrained: ['similar'] },
        -10,
        'Pretrained embeddings require no training and often separate groups better',
      ],
    ],
    never: [[{ size: ['none'] }, 'Requires example data to learn a compression']],
    compute: 'gpu',
    skills: 'deep',
    transparency: 'opaque',
    uncertainty: 'addon',
    avoid: 'Look elsewhere if linear PCA already captures the variation or separation you care about.',
    steps: [
      'Compare reconstruction error against PCA using the exact same number of latent dimensions.',
      'For anomaly detection, rank held-out items by reconstruction error and inspect the worst rebuilds manually.',
      'Verify across multiple training runs that the learned latent dimensions remain consistent and interpretable.',
    ],
    tools: [
      ['PyTorch', 'https://pytorch.org/'],
      ['scvi-tools (single-cell data)', 'https://scvi-tools.org/'],
    ],
    reading: [
      ['Kingma and Welling (2019), an introduction to variational autoencoders', 'https://arxiv.org/abs/1906.02691'],
      ['Lopez et al. (2018), generative modelling of single-cell data', 'https://doi.org/10.1038/s41592-018-0229-2'],
    ],
  },
  {
    id: 'diffusion',
    name: 'Diffusion model',
    family: 'generative',
    summary:
      'Learns to reverse gradual noise addition, turning random noise into realistic images, structures or fields — largely superseding GANs.',
    how: 'During training, the model sees data progressively blurred with random noise and learns to predict how to remove a tiny fraction of it at each step. At generation time it runs that process backwards from pure noise, producing sharp, diverse outputs with more stable training than older adversarial networks.',
    goals: { generate: 18 },
    data: { image: 15, volume: 10, audio: 10, sequence: 10, graph: 12, field: 10, series: 3, table: -6, text: -20 },
    dataNotes: { text: 'Autoregressive language models remain far stronger for text generation' },
    rules: [
      [{ size: ['none'] }, -5, 'Without domain examples, outputs are limited to what a pretrained model already knows'],
      [{ size: ['tens'] }, -8, 'Enough only to nudge a pretrained model lightly towards a narrow style'],
      [{ size: ['thousands'] }, 5, 'Enough examples to adapt a pretrained diffusion model reliably'],
      [{ size: ['many'] }, 12, 'Enough examples to train a domain-specific generator'],
      [
        { pretrained: ['similar', 'exact'] },
        12,
        'Adapting an existing model avoids most of the data and computing cost',
      ],
      [{ pretrained: ['none'] }, -8, 'Training a diffusion model from scratch is computationally expensive'],
    ],
    compute: 'gpu',
    skills: 'deep',
    transparency: 'opaque',
    uncertainty: 'addon',
    avoid:
      'Never use generated items as empirical evidence — a generator can only reflect patterns present in its training data.',
    steps: [
      'Define clearly how you will evaluate realism, diversity and downstream utility before generating anything.',
      'Compare generated samples against their nearest training neighbours to catch verbatim memorisation or privacy leakage.',
      'Mark every synthetic item unambiguously in file names, metadata and published figures.',
    ],
    tools: [['Hugging Face Diffusers', 'https://huggingface.co/docs/diffusers/index']],
    reading: [
      ['Yang et al. (2022), a survey of diffusion models', 'https://arxiv.org/abs/2209.00796'],
      ['Watson et al. (2023), protein design with RFdiffusion', 'https://doi.org/10.1038/s41586-023-06415-8'],
    ],
  },

  /* ---------- Scientific machine learning ---------- */
  {
    id: 'pinn',
    name: 'Physics-informed neural network',
    short: 'Physics-informed network',
    family: 'scientific',
    summary:
      'Trains a neural network to fit sparse sensor measurements while simultaneously penalising violations of your governing differential equations.',
    how: 'Automatic differentiation computes exact space and time derivatives of the network’s output, letting the training loss measure both mismatch against observed sensors and residual error against a known PDE. That bridges gaps where measurements are sparse or boundary conditions are imperfectly known.',
    goals: { simulate: 10, regress: -8, forecast: -5 },
    data: { field: 12, series: 8, table: -12 },
    rules: [
      [
        { simtask: ['combine'] },
        22,
        'Built specifically to reconstruct fields by blending sparse measurements with known physics',
      ],
      [{ simtask: ['params'] }, 6, 'Can infer unknown equation coefficients alongside the reconstructed field'],
      [
        { simtask: ['faster'] },
        -20,
        'Typically must be retrained for each new scenario and is slower than a classical solver',
        evidence.pinnFem,
      ],
      [{ physics: ['full', 'partial'] }, 8, 'Known governing equations guide training where measurements are missing'],
      [{ size: ['tens', 'hundreds'] }, 7, 'Physical constraints compensate effectively for scarce sensor readings'],
    ],
    never: [
      [{ physics: ['none'] }, 'Requires governing equations to penalise during training'],
      [{ simtask: ['equations'] }, 'Requires equations as input rather than discovering them'],
    ],
    needsLabels: true,
    compute: 'gpu',
    skills: 'deep',
    transparency: 'opaque',
    uncertainty: 'poor',
    avoid:
      'Skip this if you simply need to solve a fully specified PDE — finite element and finite volume solvers are faster, better understood and come with error bounds.',
    steps: [
      'Verify your implementation first on a textbook case with an exact analytical solution.',
      'Benchmark total wall-clock time (including training) against a standard numerical solver at equal accuracy.',
      'Monitor the weighting between data-fit and equation-residual terms, as imbalanced losses often stall training.',
    ],
    tools: [['DeepXDE', 'https://github.com/lululxvi/deepxde']],
    reading: [
      ['Raissi et al. (2019), physics-informed neural networks', 'https://doi.org/10.1016/j.jcp.2018.10.045'],
      ['Grossmann et al. (2024), comparison with the finite element method', 'https://doi.org/10.1093/imamat/hxae011'],
    ],
  },
  {
    id: 'operator',
    name: 'Neural operator',
    family: 'scientific',
    summary:
      'Learns a mapping directly between whole functions or spatial fields — for example, from initial conditions to future weather or flow states.',
    how: 'Rather than tying predictions to one fixed pixel grid, neural operators (such as Fourier neural operators) learn transformations across continuous fields. Once trained on many expensive simulator runs, evaluating a new boundary condition or initial state takes milliseconds.',
    goals: { simulate: 15, forecast: 10, regress: -16 },
    data: { field: 18, series: -6 },
    rules: [
      [
        { simtask: ['faster'] },
        15,
        'Once trained, serves as a rapid surrogate across many new input fields',
        evidence.fno,
      ],
      [
        { simtask: ['combine', 'params'] },
        -10,
        'Useful as a fast forward model, though it needs a separate inference loop around it',
      ],
      [{ size: ['tens'] }, -28, 'Needs far more simulation runs to learn how the whole field responds'],
      [{ size: ['hundreds'] }, -2, 'Sits at the lower limit for training an accurate operator'],
      [{ size: ['thousands', 'many'] }, 13, 'Provides enough simulator runs to capture field-to-field dynamics'],
    ],
    never: [[{ simtask: ['equations'] }, 'Outputs predicted fields rather than explicit symbolic equations']],
    needsLabels: true,
    compute: 'gpu',
    skills: 'deep',
    transparency: 'opaque',
    uncertainty: 'poor',
    avoid:
      'Look elsewhere if you need trustworthy predictions outside the parameter range covered by your training simulations.',
    steps: [
      'Include the upfront cost of generating training simulations when reporting any claimed speed-up.',
      'Compare against a standard numerical solver on a coarser grid at matched accuracy — not only a fine-grid solver.',
      'Test physical sanity directly by checking conserved quantities (such as mass or energy) and long multi-step roll-outs.',
    ],
    tools: [
      ['neuraloperator', 'https://github.com/neuraloperator/neuraloperator'],
      ['DeepXDE', 'https://github.com/lululxvi/deepxde'],
    ],
    reading: [
      [
        'Azizzadenesheli et al. (2024), neural operators for simulation and design',
        'https://doi.org/10.1038/s42254-024-00712-5',
      ],
      ['Li et al. (2020), the Fourier neural operator', 'https://arxiv.org/abs/2010.08895'],
      [
        'McGreivy and Hakim (2024), weak baselines in machine learning for fluids',
        'https://doi.org/10.1038/s42256-024-00897-5',
      ],
    ],
  },
  {
    id: 'symreg',
    name: 'Symbolic regression',
    family: 'scientific',
    summary:
      'Searches directly for a concise mathematical expression that fits your data — returning an equation you can inspect, test and extrapolate.',
    how: 'Instead of tuning thousands of opaque weights, evolutionary search (PySR) or sparse regression over candidate terms (SINDy) builds compact combinations of arithmetic operators and known functions. Balancing accuracy against formula length helps uncover interpretable candidate laws rather than overfitted curves.',
    goals: { simulate: 8, regress: 3 },
    data: { table: 8, series: 10, field: -4 },
    dataNotes: {
      field: 'Usually requires estimating spatial derivatives from the grid, which amplifies measurement noise',
    },
    rules: [
      [{ simtask: ['equations'] }, 28, 'Directly returns candidate analytical equations'],
      [
        { simtask: ['faster'] },
        -12,
        'A compact closed-form formula rarely captures all the detail of a full simulator',
      ],
      [
        { simtask: ['combine', 'params'] },
        -20,
        'Discovers new formulas rather than calibrating parameters of a known model',
      ],
      [{ size: ['tens'] }, -4, 'Too few observations — many distinct formulas can fit them equally well'],
      [{ size: ['hundreds', 'thousands'] }, 6, 'Enough data to distinguish competing candidate formulas reliably'],
      [{ physics: ['partial'] }, 4, 'Known terms narrow the search space and improve recovery'],
    ],
    needsLabels: true,
    compute: 'laptop',
    skills: 'code',
    transparency: 'open',
    uncertainty: 'addon',
    avoid:
      'Look elsewhere if you have more than about ten input variables, or if heavy measurement noise obscures the signal.',
    steps: [
      'Convert inputs into dimensionless groups first to shrink the search space and enforce physical unit consistency.',
      'Inspect the full Pareto front — the trade-off curve of candidate formulas balancing accuracy against simplicity.',
      'Test surviving equations on held-out conditions outside the fitted range before treating them as physical laws.',
    ],
    tools: [
      ['PySR', 'https://github.com/MilesCranmer/PySR'],
      ['PySINDy', 'https://pysindy.readthedocs.io/en/latest/'],
    ],
    reading: [
      ['Cranmer (2023), interpretable machine learning for science with PySR', 'https://arxiv.org/abs/2305.01582'],
      ['Brunton et al. (2016), sparse identification of dynamics', 'https://doi.org/10.1073/pnas.1517384113'],
    ],
  },
  {
    id: 'sbi',
    name: 'Simulation-based inference',
    family: 'scientific',
    summary:
      'Uses a neural density estimator trained on simulated data to infer the full range of plausible parameters for an observation.',
    how: 'When a mechanistic simulator is too complex to write down its exact likelihood equation, you draw candidate parameters from a prior, run the simulator and train a neural network on the resulting pairs. Given real observations, the network returns a posterior distribution showing both likely parameter values and correlations between them.',
    goals: { simulate: 8 },
    data: { table: 7, series: 7, field: 3, graph: 0 },
    rules: [
      [
        { simtask: ['params'] },
        30,
        'Returns the full posterior distribution of plausible parameters, including uncertainty',
      ],
      [{ size: ['tens'] }, -24, 'Too few simulator runs to learn a reliable parameter distribution'],
      [{ size: ['hundreds'] }, 0, 'Workable only when inferring two or three parameters'],
      [{ size: ['thousands', 'many'] }, 12, 'Enough simulated runs to estimate multi-parameter posteriors reliably'],
    ],
    never: [
      [
        { simtask: ['faster', 'combine', 'equations'] },
        'Built specifically to infer simulator parameters rather than emulate fields or discover formulas',
      ],
    ],
    compute: 'laptop',
    skills: 'code',
    transparency: 'opaque',
    uncertainty: 'native',
    avoid:
      'Skip this if you can write down the likelihood explicitly — standard MCMC (for example in Stan or PyMC) is exact and better tested.',
    steps: [
      'Run a prior predictive check: verify that simulated datasets drawn from your prior actually resemble your real observations.',
      'Test recovery on synthetic observations whose true generating parameters are known in advance.',
      'Run simulation-based calibration (SBC) to confirm that 90% posterior intervals truly contain the true parameter about 90% of the time.',
    ],
    tools: [['sbi', 'https://sbi.readthedocs.io/en/stable/']],
    reading: [
      ['Cranmer et al. (2020), the frontier of simulation-based inference', 'https://doi.org/10.1073/pnas.1912789117'],
    ],
  },
];
