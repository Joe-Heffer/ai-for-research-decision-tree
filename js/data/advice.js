/**
 * Advice that depends on the answers rather than on the method:
 * baselines to beat, pre-flight methodological checks, and worked examples.
 * Conditions are explained in questions.js.
 */

/** The first entry whose condition matches is shown. Put specific ones first. */
export const baselines = [
  [
    { goal: ['locate'], data: ['image', 'volume'] },
    'Classical thresholding and watershed segmentation in ImageJ or scikit-image, scored on the same hand-labelled images — showing how much a neural model actually gains.',
  ],
  [{ goal: ['locate'] }, 'A simple threshold on signal energy or amplitude, scored on the same hand-labelled events.'],
  [
    { goal: ['forecast'] },
    'A seasonal naive forecast that simply repeats the previous cycle, establishing the floor any more complex model must beat.',
  ],
  [
    { goal: ['explore'] },
    'PCA (principal component analysis) on the same data, plus the same clustering run on randomly shuffled rows to see what apparent groups emerge by chance.',
  ],
  [
    { goal: ['explain'] },
    'A clear plot of the raw data alongside the simplest regression that answers your research question.',
  ],
  [
    { goal: ['extract'], texttask: ['same'] },
    'Simple keyword or regular-expression rules, paired with the agreement rate between two human coders on the same sample.',
  ],
  [{ goal: ['extract'] }, 'An ordinary keyword search performed by someone who knows the collection well.'],
  [
    { goal: ['convert'] },
    'A small representative sample converted manually, giving you a concrete error rate to compare against.',
  ],
  [
    { goal: ['generate'], data: ['table'] },
    'Bootstrapped resampling of your own rows, or the simple sequential statistical models in the synthpop package.',
  ],
  [{ goal: ['generate'] }, 'The nearest existing example already present in your dataset or a public database.'],
  [
    { simtask: ['params'] },
    'A standard least-squares fit, or a simple grid search across the two most influential parameters.',
  ],
  [
    { simtask: ['equations'] },
    'A low-order polynomial or power-law fit, checking whether complexity is genuinely warranted.',
  ],
  [
    { goal: ['simulate'] },
    'A standard numerical solver run on a coarser grid, compared at matched accuracy — not only against a fine-grid run.',
  ],
  [{ acttask: ['control'] }, 'A classical PID (proportional-integral-derivative) or model predictive controller.'],
  [{ goal: ['optimise'] }, 'The same trial budget chosen at random or spaced evenly across the parameter range.'],
  [
    { goal: ['regress'] },
    'Predicting the training-set mean, followed by a linear regression on a few domain-informed features.',
  ],
  [
    { goal: ['classify'] },
    'Always predicting the most common class, followed by a logistic regression on a few domain-informed features.',
  ],
];

/** Every entry whose condition matches is shown. */
export const checks = [
  [
    { goal: ['classify', 'regress', 'locate', 'explore', 'extract'] },
    'Prevent data leakage by locking away a final test set until the very end. Put all records from the same person, site or specimen on one side of the split so the model cannot recognise individuals instead of general patterns.',
    [
      'Kapoor and Narayanan (2023), leakage in machine-learning-based science',
      'https://doi.org/10.1016/j.patter.2023.100804',
    ],
  ],
  [
    { goal: ['forecast'] },
    'Split strictly by date so training data always precedes test data — random splits leak future information into the past and exaggerate forecast accuracy.',
    [
      'Kapoor and Narayanan (2023), leakage in machine-learning-based science',
      'https://doi.org/10.1016/j.patter.2023.100804',
    ],
  ],
  [
    { goal: ['classify', 'regress'], size: ['tens', 'hundreds'] },
    'Use repeated, nested cross-validation (keeping preprocessing and hyperparameter tuning inside each training fold) and report uncertainty intervals — a single split of a small dataset fluctuates wildly.',
  ],
  [
    { goal: ['classify', 'locate', 'extract'], size: ['none', 'tens'] },
    'Budget dedicated time for labelling. Have two people annotate a shared subset independently so you can report inter-rater agreement — the realistic ceiling any model can reach.',
  ],
  [
    { stakes: ['high'], goal: ['classify', 'regress', 'forecast'] },
    'Follow a recognised reporting guideline for your field. Clinical prediction models, for instance, use the TRIPOD+AI checklist.',
    ['TRIPOD+AI statement (2024)', 'https://doi.org/10.1136/bmj-2023-078378'],
  ],
  [
    { stakes: ['high'] },
    'Evaluate error rates separately across each subgroup that could be affected, and define clearly who holds authority to review or overrule a model output.',
  ],
  [
    { stakes: ['high'], explanation: ['drivers', 'accuracy'] },
    'Check whether an inherently readable model performs nearly as well. In high-stakes settings, transparency and auditability often outweigh a small margin of accuracy.',
    ['Rudin (2019), interpretable models for high-stakes decisions', 'https://doi.org/10.1038/s42256-019-0048-x'],
  ],
  [
    { stakes: ['medium'] },
    'Account for error propagation: work out how mistakes in the AI output carry through into your downstream statistics, and adjust or bound your conclusions accordingly.',
  ],
  [
    { privacy: ['institution', 'restricted'] },
    'Check with your information governance team whether you need a data protection impact assessment before moving, sharing or uploading any data.',
    [
      'ICO guidance on impact assessments',
      'https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/accountability-and-governance/data-protection-impact-assessments-dpias/',
    ],
  ],
  [
    { privacy: ['restricted'] },
    'Confirm early which software packages and model weights your secure or air-gapped environment permits. Vetting can take weeks, and trained models may require disclosure review before leaving.',
  ],
  [
    { goal: ['extract', 'convert'] },
    'Record the exact model version, full prompt, decoding settings and date of run. Hosted models are updated and retired silently, which breaks exact reproducibility.',
  ],
  [
    { goal: ['generate'] },
    'Verify licences and consent covering your training examples, and label every generated item clearly as synthetic wherever it is stored, shared or plotted.',
  ],
  [
    { goal: ['simulate', 'optimise'] },
    'Document the parameter ranges covered during training and decline to extrapolate silently outside them, where errors can grow without warning.',
  ],
  [
    { compute: ['gpu', 'cluster'] },
    'Estimate and log the electricity and carbon footprint of training runs so reviewers can weigh performance gains against resource cost.',
    ['CodeCarbon', 'https://docs.codecarbon.io/'],
  ],
  [
    {},
    'Review the REFORMS checklist when writing up — it summarises the reporting details reviewers need to verify and reproduce machine-learning-based science.',
    ['REFORMS (2024)', 'https://doi.org/10.1126/sciadv.adk3452'],
  ],
];

/** Shown in place of a method when there are no labels and nothing fits without them. */
export const labelling = {
  status: 'No method fits yet',
  title: 'Label some examples first',
  summary:
    'You have no labelled examples, and none of the methods that suit your answers can learn this task without them. Label a sample before choosing a model.',
  steps: [
    'Write down what each label or value means, with examples of difficult cases.',
    'Label a random sample, aiming for at least 100 independent examples.',
    'Have a second person label part of the same sample and measure how often you agree.',
    'Set some labelled examples aside for the final test, then answer these questions again with your new count.',
  ],
  risk: 'Labels made before the definitions are settled are inconsistent, and the time spent on them is lost.',
  tools: [
    ['A spreadsheet, for tables', null],
    ['Label Studio (images, text, audio and time series)', 'https://labelstud.io/'],
  ],
};

/** Shown when a method needs more skill than the person has. */
export const skillsAdvice = {
  text: {
    code: 'This method needs someone who writes Python or R. Find that help before you start, or try a graphical tool that fits simpler models.',
    deep: 'This method needs someone who has trained neural networks. Find that help before you start.',
  },
  /* [condition, name, address, note]. Offered only when nobody writes code. */
  tools: [
    [{ data: ['table'] }, 'JASP', 'https://jasp-stats.org/', 'free point-and-click statistics, including regression.'],
    [
      { data: ['table', 'image', 'text'] },
      'Orange',
      'https://orangedatamining.com/',
      'free visual machine learning, with add-ons for images and text.',
    ],
  ],
  /* [name, address, note] */
  people: [
    [
      'A research software engineer',
      'https://society-rse.org/',
      'ask whether your institution has a central team. The Society of Research Software Engineering is a place to start.',
    ],
    ['A statistics consultancy', null, 'many universities run one, or a drop-in clinic, for staff and students.'],
  ],
};

/** Worked examples. The expected method is checked by the tests. */
export const examples = [
  {
    title: 'Naming plant species from herbarium scans',
    expect: 'finetune',
    takeaway:
      'With thousands of images and related public vision models available, fine-tuning captures far more accuracy than training a network from scratch.',
    answers: {
      goal: 'classify',
      data: 'image',
      size: 'thousands',
      pretrained: 'similar',
      explanation: 'accuracy',
      stakes: 'medium',
      privacy: 'open',
      compute: 'gpu',
      skills: 'deep',
    },
  },
  {
    title: 'Predicting hospital readmission from 600 patient records',
    expect: 'glm',
    takeaway:
      'On small, high-stakes clinical tables where every weight must be auditable, classical regression beats opaque neural networks.',
    answers: {
      goal: 'classify',
      data: 'table',
      size: 'hundreds',
      explanation: 'full',
      stakes: 'high',
      privacy: 'restricted',
      compute: 'laptop',
      skills: 'code',
    },
  },
  {
    title: 'Coding interview transcripts against a codebook',
    expect: 'llm',
    takeaway:
      'A prompted language model can apply a written codebook with very few coded examples — provided you validate it against human coders.',
    answers: {
      goal: 'extract',
      texttask: 'same',
      data: 'text',
      size: 'tens',
      stakes: 'medium',
      privacy: 'institution',
      compute: 'laptop',
      skills: 'code',
    },
  },
  {
    title: 'Measuring cells in 20 annotated micrographs',
    expect: 'promptseg',
    takeaway:
      'When you have only a handful of outlined images, promptable segmentation turns tracing into quick review rather than demanding a large training set.',
    answers: {
      goal: 'locate',
      loctask: 'outline',
      data: 'image',
      size: 'tens',
      pretrained: 'similar',
      stakes: 'medium',
      privacy: 'open',
      compute: 'gpu',
      skills: 'code',
    },
  },
  {
    title: 'Replacing a slow flood simulation',
    expect: 'operator',
    takeaway:
      'A neural operator earns its upfront training cost only when thousands of solver runs let it emulate whole spatial fields repeatedly at high speed.',
    answers: {
      goal: 'simulate',
      simtask: 'faster',
      data: 'field',
      size: 'thousands',
      physics: 'full',
      explanation: 'accuracy',
      stakes: 'medium',
      compute: 'cluster',
      skills: 'deep',
    },
  },
  {
    title: 'Finding the best conditions for a reaction',
    expect: 'bo',
    takeaway:
      'When every lab trial is expensive, Bayesian optimisation uses uncertainty to choose the most informative next experiment instead of wasting runs.',
    answers: {
      goal: 'optimise',
      acttask: 'experiments',
      size: 'tens',
      stakes: 'low',
      compute: 'laptop',
      skills: 'code',
    },
  },
  {
    title: 'Testing whether a bus fare cap raised school attendance',
    expect: 'causal',
    takeaway:
      'Estimating the effect of a policy requires an explicit causal design and identification assumptions — a stronger predictive model cannot replace them.',
    answers: {
      goal: 'explain',
      claim: 'cause',
      data: 'table',
      size: 'thousands',
      explanation: 'full',
      stakes: 'high',
      privacy: 'institution',
      compute: 'laptop',
      skills: 'code',
    },
  },
  {
    title: 'Transcribing oral history recordings',
    expect: 'ready',
    takeaway:
      'Before building anything bespoke, check whether a published specialist model already solves your task — then measure its errors on your own recordings.',
    answers: {
      goal: 'convert',
      data: 'audio',
      stakes: 'medium',
      privacy: 'institution',
      compute: 'laptop',
      skills: 'none',
    },
  },
];
