/**
 * Planning figures for each method: data needed, effort and the main risk.
 * Like the points in methods.js, the ranges are expert judgement and not measurements.
 *
 * phrase   The method inside a sentence, for the draft methods paragraph.
 * needs    Typical data needed, for the comparison table.
 * labels   [low, high] labelled items for a first usable version, including a test set.
 *          Needed only for methods that can sort, locate, extract or convert.
 * compute  Computing for a whole project, including tuning and repeat runs.
 * weeks    [low, high] weeks of full-time work for someone who already has the skills,
 *          from data that is ready to use to an evaluated result.
 * risk     The most common way for a project using this method to go wrong.
 */
export const plans = {
  glm: {
    phrase: 'a regression model',
    needs: 'Tens to thousands of rows, with roughly 10 to 20 observations per input',
    labels: [100, 1000],
    compute: 'Minutes on a laptop',
    weeks: [1, 4],
    risk: 'A wrongly specified model, such as a missed curve or ignored grouping, gives precise estimates of the wrong quantity.',
  },
  causal: {
    phrase: 'a causal inference design',
    needs: 'Hundreds of observations or more, with treatment, outcome and confounders all recorded',
    compute: 'Minutes to hours on a laptop',
    weeks: [4, 12],
    risk: 'An unmeasured confounder can produce a convincing effect that does not exist, and more data will not remove it.',
  },
  gbm: {
    phrase: 'boosted trees or a random forest',
    needs: 'Hundreds to millions of rows with informative columns',
    labels: [500, 5000],
    compute: 'Minutes to hours on a laptop',
    weeks: [1, 4],
    risk: 'Information about the outcome can leak in through a column or a careless split, so accuracy collapses on new data.',
  },
  gp: {
    phrase: 'a Gaussian process',
    needs: 'Tens to a few thousand points, with fewer than about 20 inputs',
    labels: [50, 500],
    compute: 'Minutes to hours on a laptop',
    weeks: [1, 5],
    risk: 'A badly chosen kernel gives confident intervals that do not cover the truth, especially away from the data.',
  },
  cluster: {
    phrase: 'clustering and dimension reduction',
    needs: 'Hundreds of items or more, summarised as comparable numerical columns',
    compute: 'Minutes to hours on a laptop',
    weeks: [1, 4],
    risk: 'Clustering algorithms return groups even from random noise, so unstable groups can be reported as findings.',
  },
  statfc: {
    phrase: 'a statistical forecasting model',
    needs: 'One regular series covering at least two or three full seasonal cycles',
    compute: 'Minutes on a laptop',
    weeks: [1, 3],
    risk: 'A change in the underlying process makes past patterns a poor guide, and the intervals will not warn of it.',
  },
  ready: {
    phrase: 'a ready-made specialist model',
    needs: 'No training data, but 100 to 200 checked items to measure its errors',
    labels: [100, 200],
    compute: 'Hours on a laptop, or less with a GPU',
    weeks: [1, 3],
    risk: 'Published accuracy may not carry over to your instrument, population or recording conditions.',
  },
  embed: {
    phrase: 'pretrained embeddings with a simple model',
    needs: 'Roughly 100 to 1,000 labelled items, or unlabelled items for clustering',
    labels: [100, 1000],
    compute: 'Hours on a laptop, or minutes on a GPU',
    weeks: [1, 4],
    risk: 'The frozen features may miss the details that matter in your field, which limits accuracy however much you label.',
  },
  finetune: {
    phrase: 'a fine-tuned pretrained network',
    needs: 'Roughly 500 to 5,000 labelled items close to the data you will use it on',
    labels: [500, 5000],
    compute: '5 to 100 GPU hours',
    weeks: [3, 10],
    risk: 'The network can learn shortcuts such as the site, instrument or background, and fail on data from elsewhere.',
  },
  promptseg: {
    phrase: 'a promptable segmentation model',
    needs: 'No training data, but 20 to 50 hand-outlined images to check it',
    labels: [20, 50],
    compute: '1 to 10 GPU hours',
    weeks: [1, 4],
    risk: 'Plausible outlines can be systematically too large, too small or merged, which biases every measurement taken from them.',
  },
  tabpfn: {
    phrase: 'a tabular foundation model',
    needs: 'Tens to around 10,000 rows with up to a few hundred columns',
    labels: [100, 1000],
    compute: 'Minutes to hours on a laptop, or less with a GPU',
    weeks: [1, 3],
    risk: 'Its predictions are hard to explain, and the licence on the weights may not permit your use.',
  },
  tsfm: {
    phrase: 'a time-series foundation model',
    needs: 'A short history for each series, with enough recent data held back to test it',
    compute: 'Minutes to hours on a laptop',
    weeks: [1, 3],
    risk: 'Public benchmark series may have been in its training data, so published accuracy can overstate what you will see.',
  },
  llm: {
    phrase: 'a prompted language model',
    needs: 'No training data, but 100 to 200 human-coded items to check it',
    labels: [100, 200],
    compute: 'Pay per use, from a few pounds to a few hundred for 1,000 to 10,000 documents',
    weeks: [1, 4],
    risk: 'Fluent but wrong answers go unnoticed unless a sample is checked against human coding.',
  },
  rag: {
    phrase: 'retrieval-augmented generation',
    needs: 'A searchable document collection and 50 to 100 test questions with known answers',
    labels: [50, 100],
    compute: 'Pay per use, typically tens to hundreds of pounds, plus a laptop for the index',
    weeks: [3, 8],
    risk: 'When the search step misses a relevant passage, the answer still reads as if it were complete.',
  },
  agents: {
    phrase: 'a language model agent with tools',
    needs: 'Working access to each source or tool, and 30 to 100 test tasks with known answers',
    labels: [30, 100],
    compute: 'Pay per use, often tens to thousands of pounds because each task makes many calls',
    weeks: [4, 12],
    risk: 'Small errors compound across steps, and runs on the same task can take different routes.',
  },
  ftllm: {
    phrase: 'a fine-tuned language model',
    needs: 'Roughly 500 to 5,000 worked examples of inputs with correct outputs',
    labels: [500, 5000],
    compute: '5 to 100 GPU hours on a card with 16 GB of memory or more',
    weeks: [4, 12],
    risk: 'The model can memorise the style and errors of your examples without improving on a well-written prompt.',
  },
  bo: {
    phrase: 'Bayesian optimisation',
    needs: 'Around ten starting trials, then tens more, with up to about 20 settings to vary',
    compute: 'Minutes on a laptop between trials',
    weeks: [1, 4],
    risk: 'If the measured objective is noisy or is a poor proxy for your goal, the search settles on the wrong optimum.',
  },
  rl: {
    phrase: 'reinforcement learning',
    needs: 'A fast, accurate simulator that can supply millions of steps',
    compute: '50 to 2,000 GPU hours',
    weeks: [12, 40],
    risk: 'The policy can exploit flaws in the simulator and then fail on the physical system.',
  },
  mlp: {
    phrase: 'a feed-forward network',
    needs: 'Thousands of rows or more',
    labels: [1000, 10000],
    compute: 'Minutes to hours on a laptop',
    weeks: [2, 6],
    risk: 'After careful tuning it may still do no better than boosted trees, at greater cost.',
  },
  cnn: {
    phrase: 'a convolutional network trained from scratch',
    needs: 'Roughly 5,000 to 50,000 labelled items',
    labels: [5000, 50000],
    compute: '20 to 500 GPU hours',
    weeks: [6, 16],
    risk: 'Without enough varied labels it memorises the training set and misses new sites, instruments or conditions.',
  },
  unet: {
    phrase: 'a U-Net segmentation network',
    needs: 'Roughly 20 to 200 fully outlined images or scans',
    labels: [20, 200],
    compute: '20 to 300 GPU hours',
    weeks: [4, 12],
    risk: 'Inconsistent hand-drawn outlines set the limit on accuracy, and tracing often takes longer than planned.',
  },
  detector: {
    phrase: 'an object detector',
    needs: 'Roughly 200 to 2,000 images with every object boxed',
    labels: [200, 2000],
    compute: '5 to 100 GPU hours',
    weeks: [3, 10],
    risk: 'Small, crowded or rare objects are missed more often than others, which biases the counts.',
  },
  rnn: {
    phrase: 'a recurrent or temporal network',
    needs: 'Thousands of sequences or one very long record',
    labels: [1000, 10000],
    compute: '10 to 200 GPU hours',
    weeks: [4, 12],
    risk: 'Overlapping windows from the same record can fall on both sides of the split and inflate accuracy.',
  },
  transformer: {
    phrase: 'a transformer trained from scratch',
    needs: 'Roughly 50,000 to 500,000 examples or more',
    labels: [50000, 500000],
    compute: '500 to 10,000 GPU hours or more',
    weeks: [12, 40],
    risk: 'The computing budget can run out before the model beats a smaller or pretrained one.',
  },
  gnn: {
    phrase: 'a graph neural network',
    needs: 'Thousands of labelled graphs, or one large network with many labelled nodes',
    labels: [1000, 10000],
    compute: '10 to 300 GPU hours',
    weeks: [6, 16],
    risk: 'Random splits place near-identical graphs in training and test sets and hide poor generalisation.',
  },
  ssl: {
    phrase: 'self-supervised pretraining',
    needs: 'Tens of thousands of unlabelled items, plus roughly 100 to 1,000 labelled ones',
    labels: [100, 1000],
    compute: '200 to 5,000 GPU hours',
    weeks: [12, 30],
    risk: 'Costly pretraining may bring no gain over features from an existing public model.',
  },
  ae: {
    phrase: 'an autoencoder',
    needs: 'Thousands of unlabelled items',
    compute: '5 to 100 GPU hours',
    weeks: [4, 12],
    risk: 'The compressed dimensions can change between training runs, so interpretations built on them may not hold.',
  },
  diffusion: {
    phrase: 'a diffusion model',
    needs: 'Tens to hundreds of examples to adapt an existing model, or tens of thousands to train one',
    compute: '10 to 100 GPU hours to adapt a model, or thousands to train one',
    weeks: [6, 20],
    risk: 'Realistic samples can copy training items or under-represent rare cases.',
  },
  pinn: {
    phrase: 'a physics-informed neural network',
    needs: 'Known equations and boundary conditions, with tens to thousands of measurements',
    compute: '5 to 200 GPU hours',
    weeks: [6, 20],
    risk: 'Training can stall on a smooth, wrong solution while the reported loss still looks small.',
  },
  operator: {
    phrase: 'a neural operator',
    needs: 'Roughly 1,000 to 10,000 solver runs across the conditions you care about',
    compute: '50 to 1,000 GPU hours, plus the solver runs used for training',
    weeks: [8, 26],
    risk: 'Errors grow without warning outside the training conditions or over long roll-outs.',
  },
  symreg: {
    phrase: 'symbolic regression',
    needs: 'Tens to thousands of low-noise measurements with fewer than about ten inputs',
    compute: 'Hours to days on a laptop or desktop',
    weeks: [2, 6],
    risk: 'Several different formulas may fit equally well, and noise makes a wrong one look convincing.',
  },
  sbi: {
    phrase: 'simulation-based inference',
    needs: 'A simulator you can run roughly 1,000 to 100,000 times',
    compute: 'Hours on a laptop, plus the simulator runs',
    weeks: [4, 12],
    risk: 'If the simulator does not match reality, the inferred parameters can be precise and wrong.',
  },
};

/**
 * Minutes for one person to label or check one item. The first match is used.
 * No match means that people do not normally label this kind of data by hand.
 */
export const labellingMinutes = [
  [{ goal: ['locate'], loctask: ['outline', undefined], data: ['image'] }, [10, 60]],
  [{ goal: ['locate'], loctask: ['outline', undefined], data: ['volume'] }, [60, 480]],
  [{ goal: ['locate'], data: ['image'] }, [1, 10]],
  [{ goal: ['locate'], data: ['volume'] }, [10, 60]],
  [{ goal: ['locate'] }, [1, 10]],
  [{ goal: ['classify'], data: ['image'] }, [0.2, 1]],
  [{ goal: ['classify'], data: ['volume'] }, [2, 15]],
  [{ goal: ['classify'], data: ['text', 'audio', 'series'] }, [0.5, 3]],
  [{ goal: ['classify'], data: ['mixed', undefined] }, [0.5, 5]],
  [{ goal: ['extract'], texttask: ['search', 'multi'] }, [10, 30]],
  [{ goal: ['extract'] }, [5, 30]],
  [{ goal: ['convert'], data: ['image', 'text', 'audio', undefined] }, [5, 20]],
];

/** Shown where nobody labels by hand. The first match is used. */
export const noLabelling = [
  [
    { simtask: ['faster', 'params'] },
    'Producing the simulation runs is usually the largest cost, so time one run and multiply.',
  ],
  [{ goal: ['simulate'] }, 'The cost lies in collecting measurements or simulation runs.'],
  [{ acttask: ['experiments'] }, 'The cost lies in the trials, so multiply your trial budget by the cost of one.'],
  [{ goal: ['optimise'] }, 'The cost lies in building and checking the simulator.'],
  [
    { goal: ['classify', 'regress'] },
    'The outcome is usually recorded or measured already. More examples means collecting more data.',
  ],
  [{ goal: ['generate'] }, 'Allow time for specialists to review a sample of the generated items.'],
  [{ goal: ['explore'] }, 'Allow time for a specialist to inspect the patterns it finds.'],
  [{ goal: ['convert'] }, 'Check the results against published or experimental references.'],
  [{}, 'The outcome is usually in your records already.'],
];
