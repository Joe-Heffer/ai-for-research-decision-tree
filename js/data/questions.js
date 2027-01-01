/**
 * The questions, in the order they are asked.
 *
 * id      Stable identifier used by the rules in methods.js and advice.js.
 * key     One letter used in shared links. Never reuse or change one.
 * text    The question. Either a string or { default, <goal id>: … } to vary by goal.
 * help    Optional explanation, in the same two forms as text.
 * tip     Optional advice for someone unsure of the answer, in the same forms. Always on show.
 * when    Optional condition. The question is only asked when it holds.
 * options id     Stable identifier used by the rules.
 *         code   One or two characters used in shared links. Never reuse or change one.
 *         label  What the person clicks.
 *         hint   Optional one-line explanation.
 *         short  Wording used inside sentences.
 *         when   Optional condition for offering the option.
 *
 * A condition is an object such as { goal: ['classify', 'regress'], data: ['image'] }.
 * Every key must match, and a key matches when the answer is one of its values.
 * The value undefined matches a question that was skipped or not asked.
 * An array of conditions matches when any one of them does.
 */

/** The goals that learn from labelled examples. */
export const LABELLED = ['classify', 'regress', 'locate'];

export const questions = [
  {
    id: 'goal',
    key: 'g',
    name: 'Goal',
    text: 'What do you want the method to do?',
    help: 'Choose the output your research question actually needs. Prediction, explanation, detection and simulation each favour very different methods — if your project spans several stages, run through the tool once for each.',
    options: [
      {
        id: 'classify',
        code: 'c',
        label: 'Assign categories',
        hint: 'Species, diagnosis, sentiment, pass or fail',
        short: 'assigning categories',
      },
      {
        id: 'regress',
        code: 'r',
        label: 'Predict a number',
        hint: 'Yield, risk score, concentration, age',
        short: 'predicting a number',
      },
      {
        id: 'locate',
        code: 'l',
        label: 'Find, outline or count things',
        hint: 'Cells, craters, wildlife, acoustic calls',
        short: 'finding, outlining or counting things',
      },
      {
        id: 'forecast',
        code: 'f',
        label: 'Forecast what happens next',
        hint: 'Demand, disease incidence, weather, river flow',
        short: 'forecasting',
      },
      {
        id: 'explore',
        code: 'x',
        label: 'Discover groups, patterns or outliers',
        hint: 'Exploratory analysis with no labels in advance',
        short: 'discovering patterns without labels',
      },
      {
        id: 'explain',
        code: 'e',
        label: 'Test a hypothesis or estimate an effect',
        hint: 'Whether an exposure, treatment or policy changes an outcome',
        short: 'testing hypotheses and estimating effects',
      },
      {
        id: 'extract',
        code: 't',
        label: 'Code, search or extract from documents',
        hint: 'Interviews, papers, archives, clinical notes',
        short: 'extracting information from documents',
      },
      {
        id: 'convert',
        code: 'v',
        label: 'Convert one form into another',
        hint: 'Transcription, translation, handwriting recognition, protein folding',
        short: 'converting one form of data into another',
      },
      {
        id: 'simulate',
        code: 's',
        label: 'Work with a simulation or equations',
        hint: 'Emulate, calibrate, combine with sensors or discover formulas',
        short: 'working with simulations and equations',
      },
      {
        id: 'optimise',
        code: 'o',
        label: 'Choose the next experiment or action',
        hint: 'Reaction conditions, instrument settings, real-time control',
        short: 'choosing experiments or actions',
      },
      {
        id: 'generate',
        code: 'n',
        label: 'Create new examples',
        hint: 'Molecules, images, proteins, synthetic records',
        short: 'creating new examples',
      },
    ],
  },

  /* One follow-up question that depends on the goal. */
  {
    id: 'loctask',
    key: 'b',
    name: 'Detail needed',
    text: 'What do you need to know about each object?',
    help: 'Outlines require pixel-by-pixel labelling and a segmentation model, which is much slower to annotate than boxes or points. Ask for exact boundaries only when shape, area or volume genuinely matters.',
    when: { goal: ['locate'] },
    options: [
      {
        id: 'outline',
        code: 'o',
        label: 'Its exact outline',
        hint: 'To measure area, morphology, boundary or volume',
        short: 'exact outlines',
      },
      {
        id: 'count',
        code: 'c',
        label: 'Where it is, or how many there are',
        hint: 'A bounding box or point marker for each object is enough',
        short: 'positions or counts',
      },
    ],
  },
  {
    id: 'texttask',
    key: 't',
    name: 'Document task',
    text: 'What does the work on your documents look like?',
    help: 'Applying fixed rules across every document is very different from searching a library for open-ended answers. The right architecture ensures you do not silently miss documents when completeness matters.',
    when: { goal: ['extract'] },
    options: [
      {
        id: 'same',
        code: 's',
        label: 'Ask the same questions of every document',
        hint: 'Coding interviews, extracting sample sizes from every paper',
        short: 'asking the same questions of every document',
      },
      {
        id: 'search',
        code: 'q',
        label: 'Ask different questions across a whole collection',
        hint: 'Querying an archive, policy corpus or literature library',
        short: 'asking questions across a collection',
      },
      {
        id: 'multi',
        code: 'm',
        label: 'Chain several steps across sources and tools',
        hint: 'Search, read, cross-check a database, then synthesise',
        short: 'chaining steps across sources and tools',
      },
    ],
  },
  {
    id: 'claim',
    key: 'h',
    name: 'Claim',
    text: 'What kind of claim do you want to make?',
    help: 'A predictive model tells you what correlates with an outcome, not what happens if you intervene. Causal claims rely on study design and explicit assumptions about confounding — no algorithm supplies those automatically.',
    when: { goal: ['explain'] },
    options: [
      {
        id: 'association',
        code: 'a',
        label: 'These things are associated',
        hint: 'Describe how strongly two variables relate after adjustment',
        short: 'a claim about association',
      },
      {
        id: 'cause',
        code: 'c',
        label: 'This causes that',
        hint: 'Estimate what an intervention or policy change would produce',
        short: 'a causal claim',
      },
    ],
  },
  {
    id: 'simtask',
    key: 'm',
    name: 'Simulation task',
    text: 'What do you need from the simulation or equations?',
    help: 'Scientific machine learning solves distinct problems: replacing a slow forward solver, assimilating sparse sensors into known physics, inferring unknown parameters, or discovering a compact formula.',
    when: { goal: ['simulate'] },
    options: [
      {
        id: 'faster',
        code: 'f',
        label: 'The same answers, much faster',
        hint: 'A quick stand-in for the simulator, to run thousands of times',
        short: 'a fast emulator',
      },
      {
        id: 'combine',
        code: 'c',
        label: 'Known equations combined with sparse measurements',
        hint: 'Reconstruct a continuous field from a handful of sensors',
        short: 'combining equations with sparse measurements',
      },
      {
        id: 'params',
        code: 'p',
        label: 'Parameter values that explain my observations',
        hint: 'Model calibration or Bayesian inverse problems',
        short: 'inferring parameters from observations',
      },
      {
        id: 'equations',
        code: 'e',
        label: 'The equations themselves',
        hint: 'Discover a concise symbolic law from data',
        short: 'discovering equations',
      },
    ],
  },
  {
    id: 'acttask',
    key: 'a',
    name: 'Kind of decision',
    text: 'What kind of decision is it?',
    help: 'Optimising isolated, expensive trials calls for sample-efficient experimental design. Sequential control — where each action changes the state of the system — needs planning or reinforcement learning.',
    when: { goal: ['optimise'] },
    options: [
      {
        id: 'experiments',
        code: 'e',
        label: 'One experiment or design at a time',
        hint: 'Each trial is costly and evaluated independently',
        short: 'choosing separate experiments',
      },
      {
        id: 'control',
        code: 'c',
        label: 'A sequence of actions, each affecting the next',
        hint: 'Steering a robot, plasma, reactor or telescope schedule',
        short: 'controlling a sequence of actions',
      },
    ],
  },

  {
    id: 'data',
    key: 'd',
    name: 'Data',
    text: {
      default: 'What does your data look like?',
      generate: 'What do you want to create?',
      convert: 'What are you converting from?',
      simulate: 'What do the inputs and outputs look like?',
    },
    help: {
      default:
        'Data structure strongly narrows the field. Neural networks excel where neighbouring pixels, words or atoms carry spatial or sequential meaning, whereas tree-based and statistical models still dominate ordinary tables.',
      generate:
        'Different modalities favour different generative families — language models for prose, diffusion models for images, 3D volumes or molecular structures, and simpler statistical methods for tables.',
      convert:
        'The source format determines which pretrained specialist models are available, such as speech recognisers for audio or layout-aware OCR for scanned pages.',
      simulate:
        'Whether your simulator operates on a handful of numbers, a time series, an irregular mesh or a regular spatial grid determines which surrogate or inference architecture preserves the underlying geometry.',
    },
    when: {
      goal: [
        'classify',
        'regress',
        'locate',
        'forecast',
        'explore',
        'explain',
        'extract',
        'convert',
        'simulate',
        'generate',
      ],
    },
    options: [
      {
        id: 'table',
        code: 't',
        label: 'Tables',
        hint: 'Rows and columns, survey responses, clinical or lab parameters',
        short: 'tables',
        when: [
          { goal: ['classify', 'regress', 'forecast', 'explore', 'explain', 'generate'] },
          { goal: ['simulate'], simtask: ['faster', 'params', 'equations', undefined] },
        ],
      },
      {
        id: 'image',
        code: 'i',
        label: 'Images',
        hint: 'Photographs, micrographs, satellite scenes, scanned pages',
        short: 'images',
        when: { goal: ['classify', 'regress', 'locate', 'explore', 'extract', 'convert', 'generate'] },
      },
      {
        id: 'volume',
        code: 'v',
        label: '3D scans or video',
        hint: 'MRI, CT, tomography, microscope stacks, footage',
        short: '3D scans or video',
        when: { goal: ['classify', 'regress', 'locate', 'explore', 'generate'] },
      },
      {
        id: 'text',
        code: 'x',
        label: 'Text',
        hint: 'Transcripts, papers, field notes, archives, posts',
        short: 'text',
        when: { goal: ['classify', 'regress', 'explore', 'extract', 'convert', 'generate'] },
      },
      {
        id: 'series',
        code: 's',
        label: 'Time series or signals',
        hint: 'Sensors, ECG, spectra, hydrological or economic series',
        short: 'time series or signals',
        when: { goal: ['classify', 'regress', 'locate', 'forecast', 'explore', 'explain', 'simulate', 'generate'] },
      },
      {
        id: 'audio',
        code: 'a',
        label: 'Audio',
        hint: 'Speech, bioacoustics, machinery soundscapes',
        short: 'audio',
        when: { goal: ['classify', 'regress', 'locate', 'explore', 'convert', 'generate'] },
      },
      {
        id: 'sequence',
        code: 'q',
        label: 'Biological sequences',
        hint: 'DNA, RNA or amino acid sequences',
        short: 'biological sequences',
        when: { goal: ['classify', 'regress', 'explore', 'convert', 'generate'] },
      },
      {
        id: 'graph',
        code: 'g',
        label: 'Molecules, meshes or networks',
        hint: 'Entities connected by bonds, edges or physical links',
        short: 'molecules, meshes or networks',
        when: [{ goal: ['classify', 'regress', 'explore', 'generate'] }, { simtask: ['faster'] }],
      },
      {
        id: 'field',
        code: 'f',
        label: 'Grids or fields in space',
        hint: 'Climate grids, fluid flow, temperature maps, remote sensing layers',
        short: 'spatial fields',
        when: { goal: ['regress', 'forecast', 'explore', 'simulate', 'generate'] },
      },
      {
        id: 'mixed',
        code: 'm',
        label: 'Several types together',
        hint: 'Scans paired with patient records, or text with measurements',
        short: 'several data types together',
        when: { goal: ['classify', 'regress', 'explore', 'extract'] },
      },
    ],
  },

  {
    id: 'size',
    key: 'n',
    name: 'Amount of data',
    text: {
      default: 'How many labelled examples do you have?',
      forecast: 'How many past observations do you have?',
      explore: 'How many items do you have?',
      explain: 'How many independent observations do you have?',
      extract: 'How many documents have people already coded or checked?',
      simulate: 'How many simulation runs or measurements can you learn from?',
      optimise: 'How many trials can you afford?',
      generate: 'How many examples can you learn from?',
    },
    tip: {
      default:
        'Count independent units, not readings. 10 patients with 1,000 readings each is 10. Photos of 50 plants, 20 per plant, is 50.',
      forecast: 'Count time points. Daily readings for two years is about 730, however many sensors took them.',
      extract: 'Count documents, not passages or codes. 30 interviews with 200 coded quotes each is 30.',
      simulate: 'Count separate simulator runs or sensor readings. One run saved at 1,000 time steps is one run.',
      optimise:
        'Count the separate trials you can pay for. Three replicates of one condition use three trials of budget.',
    },
    help: {
      default:
        'Count independent sampling units — people, sites or specimens — not repeated measurements of the same unit (which cause pseudoreplication and inflate accuracy). Complex models easily memorise small datasets instead of learning general rules.',
      forecast:
        'Count total time points across the series you hold. A single short series usually favours classical statistical models, whereas thousands of related series let a single flexible model share patterns across them.',
      explore:
        'Count independent people, sites or specimens rather than repeated measurements. With fewer than 100 items, apparent clusters are frequently driven by noise rather than genuine structure.',
      explain:
        'Count independent sampling units such as people, sites or specimens. Repeated measurements of the same unit are correlated and carry less information than their raw row count suggests.',
      extract:
        'Even a small hand-coded reference set (50 to 200 documents) is vital: it gives you an objective benchmark to test whether an automated method matches human judgement.',
      simulate:
        'For emulators and calibration, count completed simulator runs; for sparse assimilation, count sensor readings. Generating training runs is often the dominant computational cost of a surrogate.',
      optimise:
        'Include trials you can run cheaply in simulation. A tight experimental budget rewards sample-efficient methods like Bayesian optimisation over trial-and-error learners.',
      generate:
        'Count only examples you have clear permission and licence to learn from. Training a generative model from scratch demands far more examples than adapting an existing one.',
    },
    when: { goal: [...LABELLED, 'forecast', 'explore', 'explain', 'extract', 'simulate', 'optimise', 'generate'] },
    options: [
      {
        id: 'none',
        code: '0',
        label: 'None yet',
        short: 'no examples',
        when: { goal: [...LABELLED, 'extract', 'generate'] },
      },
      { id: 'tens', code: '1', label: 'Fewer than 100', short: 'fewer than 100 examples' },
      { id: 'hundreds', code: '2', label: '100 to 1,000', short: '100 to 1,000 examples' },
      { id: 'thousands', code: '3', label: '1,000 to 50,000', short: '1,000 to 50,000 examples' },
      { id: 'many', code: '4', label: 'More than 50,000', short: 'more than 50,000 examples' },
    ],
  },

  {
    id: 'pretrained',
    key: 'p',
    name: 'Existing models',
    text: 'Has someone already trained a model on data like yours?',
    tip: 'Not sure? Search Hugging Face and recent papers for your type of data. If you find nothing in half an hour, skip this question.',
    help: 'Transfer learning — starting from a model already trained on vast related datasets — often cuts the labels and computing you need by orders of magnitude. Check Hugging Face and recent papers in your field before assuming you must train from scratch.',
    when: [
      {
        goal: [...LABELLED, 'explore', 'generate'],
        data: ['image', 'volume', 'text', 'audio', 'sequence', 'graph', 'mixed'],
      },
      { goal: ['simulate'], data: ['graph'] },
    ],
    options: [
      {
        id: 'exact',
        code: 'e',
        label: 'Yes, for this exact task',
        hint: 'BirdNET for birdsong, TotalSegmentator for CT organs, AlphaFold for structures',
        short: 'a model for this exact task',
      },
      {
        id: 'similar',
        code: 's',
        label: 'Yes, on similar data',
        hint: 'Foundation models for general photos, language, speech or proteins',
        short: 'a model trained on similar data',
      },
      {
        id: 'none',
        code: 'n',
        label: 'No, nothing close',
        hint: 'A specialised instrument, novel modality or unusual format',
        short: 'no suitable existing model',
      },
    ],
  },
  {
    id: 'unlabelled',
    key: 'u',
    name: 'Unlabelled pool',
    text: 'Do you have many more examples without labels?',
    help: 'Self-supervised pretraining can learn rich structure from tens of thousands of raw recordings, scans or signals without manual labelling — making a small labelled subset go much further afterwards.',
    when: {
      goal: LABELLED,
      data: ['image', 'volume', 'audio', 'sequence', 'series', 'graph'],
      size: ['none', 'tens', 'hundreds', 'thousands'],
      pretrained: ['none', undefined],
    },
    options: [
      {
        id: 'yes',
        code: 'y',
        label: 'Yes, a large pool',
        hint: 'Tens of thousands or more from the same instrument or source',
        short: 'a large unlabelled pool',
      },
      { id: 'no', code: 'n', label: 'No', short: 'no unlabelled pool' },
    ],
  },
  {
    id: 'physics',
    key: 'f',
    name: 'Known equations',
    text: 'Do you know the equations that govern the system?',
    help: 'Building known conservation laws or differential equations into a model gives it strong structural guidance — reducing data requirements and helping it stay physically consistent where observations are sparse.',
    when: [{ goal: ['simulate'] }, { goal: ['forecast', 'regress'], data: ['field'] }],
    options: [
      {
        id: 'full',
        code: 'f',
        label: 'Yes, in full',
        hint: 'The governing equations are established and complete',
        short: 'fully known equations',
      },
      {
        id: 'partial',
        code: 'p',
        label: 'In part',
        hint: 'Some terms, boundary conditions or coefficients are missing',
        short: 'partly known equations',
      },
      {
        id: 'none',
        code: 'n',
        label: 'No',
        hint: 'The underlying mechanism is unknown or too complex to write down',
        short: 'no known equations',
      },
    ],
  },

  {
    id: 'explanation',
    key: 'i',
    name: 'Explanation',
    text: 'How much must you be able to explain about each result?',
    help: 'Post-hoc tools added to opaque models (such as SHAP values or saliency maps) only approximate how the model behaves — they can disagree with each other or mislead. If your scientific claim rests on the explanation, choose a model you can read directly.',
    when: { goal: ['classify', 'regress', 'forecast', 'explain', 'simulate'] },
    options: [
      {
        id: 'full',
        code: 'f',
        label: 'Everything',
        hint: 'Coefficients, equations or rules that can be audited and published',
        short: 'a fully readable model',
      },
      {
        id: 'drivers',
        code: 'd',
        label: 'The main drivers',
        hint: 'A reliable sense of which inputs mattered most',
        short: 'an account of the main drivers',
      },
      {
        id: 'accuracy',
        code: 'a',
        label: 'Only that it works',
        hint: 'Verified accuracy on unseen data is enough',
        short: 'accuracy alone',
      },
    ],
  },
  {
    id: 'stakes',
    key: 's',
    name: 'Cost of errors',
    text: 'What happens when it is wrong?',
    help: 'Higher stakes raise the bar for calibration, uncertainty estimates, subgroup testing and human oversight. Methods that cannot quantify their own doubt become harder to defend when mistakes affect people or conclusions.',
    options: [
      {
        id: 'low',
        code: 'l',
        label: 'Little harm',
        hint: 'Errors average out, or a person checks every result',
        short: 'low-cost errors',
      },
      {
        id: 'medium',
        code: 'm',
        label: 'It could bias my findings',
        hint: 'Systematic errors could distort a research conclusion',
        short: 'errors that could bias findings',
      },
      {
        id: 'high',
        code: 'h',
        label: 'Someone could be harmed',
        hint: 'Clinical, safety, legal, environmental or policy decisions',
        short: 'errors that could harm someone',
      },
    ],
  },
  {
    id: 'privacy',
    key: 'y',
    name: 'Data handling',
    text: 'Where may the data go?',
    help: 'Check your ethics approval, consent forms, data-sharing agreements and publisher licences. Unpublished manuscripts and copyright-protected corpora restrict external APIs just as personal or clinical data do.',
    when: {
      goal: ['classify', 'regress', 'locate', 'forecast', 'explore', 'explain', 'extract', 'convert', 'generate'],
    },
    options: [
      {
        id: 'open',
        code: 'o',
        label: 'Anywhere',
        hint: 'Public, or explicitly approved for external services',
        short: 'data that may be sent to outside services',
      },
      {
        id: 'institution',
        code: 'i',
        label: 'Only systems my institution approves',
        hint: 'Institutional servers or contracted cloud services',
        short: 'data limited to approved systems',
      },
      {
        id: 'restricted',
        code: 'r',
        label: 'Only a secure research environment',
        hint: 'A safe haven, trusted research environment or air-gapped machine',
        short: 'data confined to a secure environment',
      },
    ],
  },
  {
    id: 'compute',
    key: 'c',
    name: 'Computing',
    text: 'What computing can you use?',
    help: 'Training large networks from scratch demands GPUs, energy budgets and longer turnaround times, whereas classical models, pretrained embeddings and inference-only tools often run comfortably on a laptop.',
    options: [
      {
        id: 'laptop',
        code: 'l',
        label: 'A laptop or desktop',
        hint: 'Standard CPU and memory, no dedicated GPU',
        short: 'a laptop or desktop',
      },
      {
        id: 'gpu',
        code: 'g',
        label: 'One GPU',
        hint: 'A workstation card or single cloud notebook GPU',
        short: 'one GPU',
      },
      {
        id: 'cluster',
        code: 'c',
        label: 'Several GPUs',
        hint: 'A university HPC cluster or national compute facility',
        short: 'several GPUs',
      },
    ],
  },
  {
    id: 'skills',
    key: 'k',
    name: 'Skills',
    text: 'Who will build and look after it?',
    help: 'A simple, well-understood method maintained properly by your team usually outperforms a complex pipeline nobody can debug, validate or reproduce six months later.',
    options: [
      {
        id: 'none',
        code: 'n',
        label: 'No one who writes code',
        hint: 'Prefers graphical tools, notebooks run by others or web interfaces',
        short: 'no one who writes code',
      },
      {
        id: 'code',
        code: 'c',
        label: 'Someone comfortable in Python or R',
        hint: 'Familiar with scripting, data preparation and standard packages',
        short: 'someone comfortable in Python or R',
      },
      {
        id: 'deep',
        code: 'd',
        label: 'Someone who has trained neural networks',
        hint: 'Or access to a research software engineer or ML specialist',
        short: 'someone who has trained neural networks',
      },
    ],
  },
];
