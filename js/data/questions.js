/**
 * The questions, in the order they are asked.
 *
 * id      Stable identifier used by the rules in methods.js and advice.js.
 * key     One letter used in shared links. Never reuse or change one.
 * text    The question. Either a string or { default, <goal id>: … } to vary by goal.
 * help    Optional explanation, in the same two forms as text.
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

const LABELLED = ['classify', 'regress', 'locate'];

export const questions = [
  {
    id: 'goal',
    key: 'g',
    name: 'Goal',
    text: 'What do you want the method to do?',
    help: 'Pick the output you need. If your project has several stages, run through the questions once for each.',
    options: [
      { id: 'classify', code: 'c', label: 'Assign categories', hint: 'Species, diagnosis, sentiment, pass or fail', short: 'assigning categories' },
      { id: 'regress', code: 'r', label: 'Predict a number', hint: 'Yield, risk, concentration, age', short: 'predicting a number' },
      { id: 'locate', code: 'l', label: 'Find, outline or count things', hint: 'Cells, craters, animals, sound events', short: 'finding, outlining or counting things' },
      { id: 'forecast', code: 'f', label: 'Forecast what happens next', hint: 'Demand, disease incidence, weather', short: 'forecasting' },
      { id: 'explore', code: 'x', label: 'Discover groups, patterns or outliers', hint: 'No right answers known in advance', short: 'discovering patterns without labels' },
      { id: 'explain', code: 'e', label: 'Test a hypothesis or estimate an effect', hint: 'Does this exposure or policy change the outcome?', short: 'testing hypotheses and estimating effects' },
      { id: 'extract', code: 't', label: 'Code, query or extract from documents', hint: 'Interviews, papers, archives, records', short: 'getting information out of documents' },
      { id: 'convert', code: 'v', label: 'Convert one form into another', hint: 'Transcribe, translate, read handwriting, predict a protein structure', short: 'converting one form of data into another' },
      { id: 'simulate', code: 's', label: 'Work with a simulation or equations', hint: 'Emulate, calibrate or discover them', short: 'working with simulations and equations' },
      { id: 'optimise', code: 'o', label: 'Choose the next experiment or action', hint: 'Reaction conditions, instrument settings, control', short: 'choosing experiments or actions' },
      { id: 'generate', code: 'n', label: 'Create new examples', hint: 'Molecules, images, synthetic records', short: 'creating new examples' },
    ],
  },

  /* One follow-up question that depends on the goal. */
  {
    id: 'loctask',
    key: 'b',
    name: 'Detail needed',
    text: 'What do you need to know about each object?',
    when: { goal: ['locate'] },
    options: [
      { id: 'outline', code: 'o', label: 'Its exact outline', hint: 'To measure area, shape or volume', short: 'exact outlines' },
      { id: 'count', code: 'c', label: 'Where it is, or how many there are', hint: 'A box or point for each is enough', short: 'positions or counts' },
    ],
  },
  {
    id: 'texttask',
    key: 't',
    name: 'Document task',
    text: 'What does the work on your documents look like?',
    when: { goal: ['extract'] },
    options: [
      { id: 'same', code: 's', label: 'The same questions of every document', hint: 'Coding interviews, pulling sample sizes out of papers', short: 'asking the same questions of every document' },
      { id: 'search', code: 'q', label: 'Different questions across a whole collection', hint: 'Asking an archive or a literature library', short: 'asking questions across a collection' },
      { id: 'multi', code: 'm', label: 'Several steps across sources and tools', hint: 'Search, read, cross-check in a database, then summarise', short: 'several steps across sources and tools' },
    ],
  },
  {
    id: 'claim',
    key: 'h',
    name: 'Claim',
    text: 'What kind of claim do you want to make?',
    when: { goal: ['explain'] },
    options: [
      { id: 'association', code: 'a', label: 'These things are associated', hint: 'Describe how strongly, after adjustment', short: 'a claim about association' },
      { id: 'cause', code: 'c', label: 'This causes that', hint: 'Estimate what an intervention would change', short: 'a causal claim' },
    ],
  },
  {
    id: 'simtask',
    key: 'm',
    name: 'Simulation task',
    text: 'What do you need from the simulation or equations?',
    when: { goal: ['simulate'] },
    options: [
      { id: 'faster', code: 'f', label: 'The same answers, much faster', hint: 'An emulator to run thousands of times', short: 'a fast emulator' },
      { id: 'combine', code: 'c', label: 'Known equations combined with sparse measurements', hint: 'Fill in a field from a few sensors', short: 'combining equations with sparse measurements' },
      { id: 'params', code: 'p', label: 'Parameter values that explain my observations', hint: 'Calibration or inverse problems', short: 'inferring parameters from observations' },
      { id: 'equations', code: 'e', label: 'The equations themselves', hint: 'Discover a formula from data', short: 'discovering equations' },
    ],
  },
  {
    id: 'acttask',
    key: 'a',
    name: 'Kind of decision',
    text: 'What kind of decision is it?',
    when: { goal: ['optimise'] },
    options: [
      { id: 'experiments', code: 'e', label: 'One experiment or design at a time', hint: 'Each trial is costly and stands alone', short: 'choosing separate experiments' },
      { id: 'control', code: 'c', label: 'A sequence of actions, each affecting the next', hint: 'Steering a robot, reactor or telescope schedule', short: 'controlling a sequence of actions' },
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
    when: { goal: ['classify', 'regress', 'locate', 'forecast', 'explore', 'explain', 'extract', 'convert', 'simulate', 'generate'] },
    options: [
      { id: 'table', code: 't', label: 'Tables', hint: 'Rows and columns, survey responses, a few parameters', short: 'tables', when: [{ goal: ['classify', 'regress', 'forecast', 'explore', 'explain', 'generate'] }, { goal: ['simulate'], simtask: ['faster', 'params', 'equations', undefined] }] },
      { id: 'image', code: 'i', label: 'Images', hint: 'Photographs, micrographs, scans of pages', short: 'images', when: { goal: ['classify', 'regress', 'locate', 'explore', 'extract', 'convert', 'generate'] } },
      { id: 'volume', code: 'v', label: '3D scans or video', hint: 'MRI, CT, tomography, footage', short: '3D scans or video', when: { goal: ['classify', 'regress', 'locate', 'explore', 'generate'] } },
      { id: 'text', code: 'x', label: 'Text', hint: 'Transcripts, papers, notes, posts', short: 'text', when: { goal: ['classify', 'regress', 'explore', 'extract', 'convert', 'generate'] } },
      { id: 'series', code: 's', label: 'Time series or signals', hint: 'Sensors, ECG, spectra, economic indicators', short: 'time series or signals', when: { goal: ['classify', 'regress', 'locate', 'forecast', 'explore', 'explain', 'simulate', 'generate'] } },
      { id: 'audio', code: 'a', label: 'Audio', hint: 'Speech, birdsong, machinery', short: 'audio', when: { goal: ['classify', 'regress', 'locate', 'explore', 'convert', 'generate'] } },
      { id: 'sequence', code: 'q', label: 'Biological sequences', hint: 'DNA, RNA or protein', short: 'biological sequences', when: { goal: ['classify', 'regress', 'explore', 'convert', 'generate'] } },
      { id: 'graph', code: 'g', label: 'Molecules, meshes or networks', hint: 'Things joined by links', short: 'molecules, meshes or networks', when: [{ goal: ['classify', 'regress', 'explore', 'generate'] }, { simtask: ['faster'] }] },
      { id: 'field', code: 'f', label: 'Grids or fields in space', hint: 'Climate, flow, temperature, satellite layers', short: 'spatial fields', when: { goal: ['regress', 'forecast', 'explore', 'simulate', 'generate'] } },
      { id: 'mixed', code: 'm', label: 'Several types together', hint: 'Scans with patient records, for example', short: 'several data types together', when: { goal: ['classify', 'regress', 'explore', 'extract'] } },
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
    help: {
      default: 'A labelled example is one item whose right answer is known. Count people, sites or specimens. Repeat measurements of the same one do not add up to new examples.',
      forecast: 'Add up time points across all the series you hold.',
      explore: 'Count people, sites or specimens. Repeat measurements of the same one do not add up to new items.',
      explain: 'Count people, sites or specimens. Repeat measurements of the same one are not independent.',
      extract: 'These let you measure how well any automated method agrees with a person.',
      simulate: 'For sparse measurements, count the sensor readings.',
      optimise: 'Include trials you can run in simulation.',
      generate: 'Count the examples you have permission to use.',
    },
    when: { goal: [...LABELLED, 'forecast', 'explore', 'explain', 'extract', 'simulate', 'optimise', 'generate'] },
    options: [
      { id: 'none', code: '0', label: 'None yet', short: 'no examples', when: { goal: [...LABELLED, 'extract', 'generate'] } },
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
    help: 'Search Hugging Face and recent papers in your field. General photo models often transfer to scientific images, so try one before answering no.',
    when: [
      { goal: [...LABELLED, 'explore', 'generate'], data: ['image', 'volume', 'text', 'audio', 'sequence', 'graph', 'mixed'] },
      { goal: ['simulate'], data: ['graph'] },
    ],
    options: [
      { id: 'exact', code: 'e', label: 'Yes, for this exact task', hint: 'BirdNET for birdsong, TotalSegmentator for CT organs', short: 'a model for this exact task' },
      { id: 'similar', code: 's', label: 'Yes, on similar data', hint: 'General models of photographs, language, speech or proteins', short: 'a model trained on similar data' },
      { id: 'none', code: 'n', label: 'No, nothing close', hint: 'An unusual instrument or format', short: 'no suitable existing model' },
    ],
  },
  {
    id: 'unlabelled',
    key: 'u',
    name: 'Unlabelled pool',
    text: 'Do you have many more examples without labels?',
    help: 'Tens of thousands or more, from the same instrument or source.',
    when: {
      goal: LABELLED,
      data: ['image', 'volume', 'audio', 'sequence', 'series', 'graph'],
      size: ['none', 'tens', 'hundreds', 'thousands'],
      pretrained: ['none', undefined],
    },
    options: [
      { id: 'yes', code: 'y', label: 'Yes, a large pool', short: 'a large unlabelled pool' },
      { id: 'no', code: 'n', label: 'No', short: 'no unlabelled pool' },
    ],
  },
  {
    id: 'physics',
    key: 'f',
    name: 'Known equations',
    text: 'Do you know the equations that govern the system?',
    when: [
      { goal: ['simulate'] },
      { goal: ['forecast', 'regress'], data: ['field'] },
    ],
    options: [
      { id: 'full', code: 'f', label: 'Yes, in full', short: 'fully known equations' },
      { id: 'partial', code: 'p', label: 'In part', hint: 'Some terms or coefficients are missing', short: 'partly known equations' },
      { id: 'none', code: 'n', label: 'No', short: 'no known equations' },
    ],
  },

  {
    id: 'explanation',
    key: 'i',
    name: 'Explanation',
    text: 'How much must you be able to explain about each result?',
    help: 'Explanations added to an opaque model afterwards are approximations. If your conclusion rests on the explanation, choose a method you can read directly.',
    when: { goal: ['classify', 'regress', 'forecast', 'explain', 'simulate'] },
    options: [
      { id: 'full', code: 'f', label: 'Everything', hint: 'Coefficients, equations or rules that I can publish', short: 'a fully readable model' },
      { id: 'drivers', code: 'd', label: 'The main drivers', hint: 'Which inputs mattered most', short: 'an account of the main drivers' },
      { id: 'accuracy', code: 'a', label: 'Only that it works', hint: 'Good accuracy on unseen data is enough', short: 'accuracy alone' },
    ],
  },
  {
    id: 'stakes',
    key: 's',
    name: 'Cost of errors',
    text: 'What happens when it is wrong?',
    options: [
      { id: 'low', code: 'l', label: 'Little harm', hint: 'Errors average out, or a person checks each result', short: 'low-cost errors' },
      { id: 'medium', code: 'm', label: 'It could bias my findings', short: 'errors that could bias findings' },
      { id: 'high', code: 'h', label: 'Someone could be harmed', hint: 'Clinical, safety, legal or policy use', short: 'errors that could harm someone' },
    ],
  },
  {
    id: 'privacy',
    key: 'y',
    name: 'Data handling',
    text: 'Where may the data go?',
    help: 'Check your ethics approval, data-sharing agreement and consent forms. Unpublished manuscripts and licensed texts count too.',
    when: { goal: ['classify', 'regress', 'locate', 'forecast', 'explore', 'explain', 'extract', 'convert', 'generate'] },
    options: [
      { id: 'open', code: 'o', label: 'Anywhere', hint: 'Public, or approved for outside services', short: 'data that may be sent to outside services' },
      { id: 'institution', code: 'i', label: 'Only systems my institution approves', short: 'data limited to approved systems' },
      { id: 'restricted', code: 'r', label: 'Only a secure research environment', hint: 'A safe haven or an isolated machine', short: 'data confined to a secure environment' },
    ],
  },
  {
    id: 'compute',
    key: 'c',
    name: 'Computing',
    text: 'What computing can you use?',
    options: [
      { id: 'laptop', code: 'l', label: 'A laptop or desktop', short: 'a laptop or desktop' },
      { id: 'gpu', code: 'g', label: 'One GPU', hint: 'A workstation, or a cloud notebook', short: 'one GPU' },
      { id: 'cluster', code: 'c', label: 'Several GPUs', hint: 'A university cluster or national facility', short: 'several GPUs' },
    ],
  },
  {
    id: 'skills',
    key: 'k',
    name: 'Skills',
    text: 'Who will build and look after it?',
    options: [
      { id: 'none', code: 'n', label: 'Nobody who writes code', short: 'no one who writes code' },
      { id: 'code', code: 'c', label: 'Someone comfortable in Python or R', short: 'someone comfortable in Python or R' },
      { id: 'deep', code: 'd', label: 'Someone who has trained neural networks', hint: 'Or a research software engineer', short: 'someone who has trained neural networks' },
    ],
  },
];
