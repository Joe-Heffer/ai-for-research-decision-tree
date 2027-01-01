/**
 * Sources for individual scoring rules. A rule names one as its fourth element.
 *
 * Cite a source only after reading it and finding that it supports the rule's
 * reason. It does not justify the number of points, which is always judgement.
 * A rule without a source is shown to the reader as judgement.
 */

export const evidence = {
  gpScaling: ['Rasmussen and Williams (2006), chapter 8', 'https://gaussianprocess.org/gpml/chapters/RW8.pdf'],
  kriging: ['Rasmussen and Williams (2006), chapter 2', 'https://gaussianprocess.org/gpml/chapters/RW2.pdf'],
  transfer: ['Kornblith et al. (2018)', 'https://arxiv.org/abs/1805.08974'],
  whisper: ['Koenecke et al. (2024)', 'https://arxiv.org/abs/2402.08021'],
  chronos: ['Ansari et al. (2024)', 'https://arxiv.org/abs/2403.07815'],
  sam: ['Kirillov et al. (2023)', 'https://arxiv.org/abs/2304.02643'],
  unet: ['Ronneberger et al. (2015)', 'https://arxiv.org/abs/1505.04597'],
  newFacts: ['Gekhman et al. (2024)', 'https://arxiv.org/abs/2405.05904'],
  pinnFem: ['Grossmann et al. (2024)', 'https://doi.org/10.1093/imamat/hxae011'],
  fno: ['Li et al. (2020)', 'https://arxiv.org/abs/2010.08895'],
};
