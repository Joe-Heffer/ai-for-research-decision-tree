/**
 * Plain-English meanings of the hard terms. `match` is a regular expression
 * source, tried without regard to case and only at the start and end of a word.
 * Where two could match at one place, the earlier entry wins.
 */
export const glossary = [
  {
    match: 'data leakage|leakage',
    meaning:
      'information from the test data slipping into training, so the model scores better than it will on new data',
  },
  {
    match: 'held[- ]out(?: test(?: sets?)?| data| points)?',
    meaning: 'data set aside before training and used only to check the finished model',
  },
  {
    match: 'fine-tun(?:e|ed|ing)',
    meaning: 'carrying on the training of an existing model using your own examples',
  },
  {
    match: 'self-supervised',
    meaning: 'learning from unlabelled data by predicting hidden or altered parts of it',
  },
  { match: 'pre-?trained', meaning: 'already trained by someone else, usually on a very large dataset' },
  { match: 'foundation models?', meaning: 'a large model trained on broad data, which can be adapted to many tasks' },
  { match: 'transfer learning', meaning: 'reusing what a model learnt on one task to help with another' },
  {
    match: 'cross-validation',
    meaning: 'splitting the data into parts and testing on each in turn, after training on the rest',
  },
  { match: 'over-?fit(?:ting)?', meaning: 'memorising the training examples instead of learning a general pattern' },
  { match: 'hyperparameters?', meaning: 'a setting you choose before training, such as the depth of a tree' },
  { match: 'embeddings?', meaning: 'a list of numbers summarising an item, so that similar items have similar lists' },
  { match: 'baselines?', meaning: 'a simple method that a more complex one has to beat' },
  { match: 'calibrated', meaning: 'stated confidence matches how often the model is right' },
  {
    match: 'pseudoreplication',
    meaning: 'treating repeated measurements of one thing as if they were separate things',
  },
  { match: 'confounding', meaning: 'a third factor that affects both the supposed cause and the outcome' },
  { match: 'segmentation', meaning: 'marking which pixels belong to each object' },
  { match: 'surrogates?|emulators?', meaning: 'a fast model that imitates a slow simulation' },
  { match: 'GPUs?', meaning: 'a graphics processor, the hardware most neural networks are trained on' },
];
