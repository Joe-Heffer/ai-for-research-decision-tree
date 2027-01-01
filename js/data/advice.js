/**
 * Advice that depends on the answers and not on the method:
 * baselines to beat, a checklist, and worked examples.
 * Conditions are explained in questions.js.
 */

/** The first entry whose condition matches is shown. Put specific ones first. */
export const baselines = [
  [{ goal: ['locate'], data: ['image', 'volume'] }, 'Thresholding and watershed in ImageJ or scikit-image, scored on the same hand-labelled images.'],
  [{ goal: ['locate'] }, 'A threshold on energy or amplitude, scored on the same hand-labelled events.'],
  [{ goal: ['forecast'] }, 'A seasonal naive forecast, which repeats the last cycle.'],
  [{ goal: ['explore'] }, 'PCA on the same data, and the same method run on shuffled data to see what groups appear by chance.'],
  [{ goal: ['explain'] }, 'A plot of the raw data, and the simplest regression that answers the question.'],
  [{ goal: ['extract'], texttask: ['same'] }, 'Keyword rules, and the level of agreement between two people coding the same documents.'],
  [{ goal: ['extract'] }, 'An ordinary keyword search by someone who knows the collection.'],
  [{ goal: ['convert'] }, 'A sample converted by hand, so that you can state an error rate.'],
  [{ goal: ['generate'], data: ['table'] }, 'Resampling your own rows, or the simple sequential models in the synthpop package.'],
  [{ goal: ['generate'] }, 'The nearest existing example in your data or a public database.'],
  [{ simtask: ['params'] }, 'A least-squares fit, or a grid search over the two most important parameters.'],
  [{ simtask: ['equations'] }, 'A low-order polynomial or power-law fit.'],
  [{ goal: ['simulate'] }, 'A standard numerical solver on a coarser grid, compared at equal accuracy.'],
  [{ acttask: ['control'] }, 'A PID or model predictive controller.'],
  [{ goal: ['optimise'] }, 'The same number of trials chosen at random or spread evenly.'],
  [{ goal: ['regress'] }, 'The average of the training data, then a linear regression on a few sensible features.'],
  [{ goal: ['classify'] }, 'Always guessing the most common class, then a logistic regression on a few sensible features.'],
];

/** Every entry whose condition matches is shown. */
export const checks = [
  [{ goal: ['classify', 'regress', 'locate', 'explore', 'extract'] }, 'Keep a test set that nobody looks at until the end. Put all data from one person, site or specimen on the same side of the split.', ['Kapoor and Narayanan (2023), leakage in machine-learning-based science', 'https://doi.org/10.1016/j.patter.2023.100804']],
  [{ goal: ['forecast'] }, 'Split by date. Training data must always come before test data.', ['Kapoor and Narayanan (2023), leakage in machine-learning-based science', 'https://doi.org/10.1016/j.patter.2023.100804']],
  [{ goal: ['classify', 'regress'], size: ['tens', 'hundreds'] }, 'Use repeated, nested cross-validation, and report intervals. One split of a small dataset says very little.'],
  [{ goal: ['classify', 'locate', 'extract'], size: ['none', 'tens'] }, 'Budget time for labelling. Two people should label the same subset, so that you can report how often they agree.'],
  [{ stakes: ['high'], goal: ['classify', 'regress', 'forecast'] }, 'Report against a published standard. Clinical prediction models use TRIPOD+AI.', ['TRIPOD+AI statement (2024)', 'https://doi.org/10.1136/bmj-2023-078378']],
  [{ stakes: ['high'] }, 'Measure errors separately for each group that could be affected, and decide who can overrule the output.'],
  [{ stakes: ['high'], explanation: ['drivers', 'accuracy'] }, 'Ask whether a readable model would do nearly as well. For high-stakes decisions, that is often the better trade.', ['Rudin (2019), interpretable models for high-stakes decisions', 'https://doi.org/10.1038/s42256-019-0048-x']],
  [{ stakes: ['medium'] }, 'Work out how the model’s errors carry through to your conclusions, and correct for them in the analysis.'],
  [{ privacy: ['institution', 'restricted'] }, 'Ask your information governance team whether you need a data protection impact assessment before any data moves.', ['ICO guidance on impact assessments', 'https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/accountability-and-governance/data-protection-impact-assessments-dpias/']],
  [{ privacy: ['restricted'] }, 'Ask the secure environment which packages and model weights it will let in. Approval can take weeks. Trained models may also need checking before they leave.'],
  [{ goal: ['extract', 'convert'] }, 'Record the model version, prompt and settings. Hosted models change, and some are withdrawn.'],
  [{ goal: ['generate'] }, 'Check the licence and consent for the examples you learn from, and mark generated items as synthetic wherever they appear.'],
  [{ goal: ['simulate', 'optimise'] }, 'State the range of conditions you trained on, and refuse to predict outside it.'],
  [{ compute: ['gpu', 'cluster'] }, 'Log the energy used in training and report it.', ['CodeCarbon', 'https://docs.codecarbon.io/']],
  [{}, 'Use the REFORMS checklist when you write up. It covers what reviewers need in order to trust and repeat the work.', ['REFORMS (2024)', 'https://doi.org/10.1126/sciadv.adk3452']],
];

/** Worked examples. The expected method is checked by the tests. */
export const examples = [
  {
    title: 'Naming plant species from herbarium scans',
    expect: 'finetune',
    answers: { goal: 'classify', data: 'image', size: 'thousands', pretrained: 'similar', explanation: 'accuracy', stakes: 'medium', privacy: 'open', compute: 'gpu', skills: 'deep' },
  },
  {
    title: 'Predicting hospital readmission from 600 patient records',
    expect: 'glm',
    answers: { goal: 'classify', data: 'table', size: 'hundreds', explanation: 'full', stakes: 'high', privacy: 'restricted', compute: 'laptop', skills: 'code' },
  },
  {
    title: 'Coding interview transcripts against a codebook',
    expect: 'llm',
    answers: { goal: 'extract', texttask: 'same', data: 'text', size: 'tens', stakes: 'medium', privacy: 'institution', compute: 'laptop', skills: 'code' },
  },
  {
    title: 'Measuring cells in 20 annotated micrographs',
    expect: 'promptseg',
    answers: { goal: 'locate', loctask: 'outline', data: 'image', size: 'tens', pretrained: 'similar', stakes: 'medium', privacy: 'open', compute: 'gpu', skills: 'code' },
  },
  {
    title: 'Replacing a slow flood simulation',
    expect: 'operator',
    answers: { goal: 'simulate', simtask: 'faster', data: 'field', size: 'thousands', physics: 'full', explanation: 'accuracy', stakes: 'medium', compute: 'cluster', skills: 'deep' },
  },
  {
    title: 'Finding the best conditions for a reaction',
    expect: 'bo',
    answers: { goal: 'optimise', acttask: 'experiments', size: 'tens', stakes: 'low', compute: 'laptop', skills: 'code' },
  },
  {
    title: 'Testing whether a bus fare cap raised school attendance',
    expect: 'causal',
    answers: { goal: 'explain', claim: 'cause', data: 'table', size: 'thousands', explanation: 'full', stakes: 'high', privacy: 'institution', compute: 'laptop', skills: 'code' },
  },
  {
    title: 'Transcribing oral history recordings',
    expect: 'ready',
    answers: { goal: 'convert', data: 'audio', stakes: 'medium', privacy: 'institution', compute: 'laptop', skills: 'none' },
  },
];
