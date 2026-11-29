import images from './research-images.json'
import { profile } from './profile'

/**
 * The research project shown between the hero and the certificates.
 *
 * Figures: run `npm run research-images` to (re)build public/research/*.webp and research-images.json
 * from the project's outputs. Every slide below needs a matching slug in that script.
 *
 * All numbers come from the project's frozen, independently verified results
 * (the private PeriopSignal-AI repository: outputs/05_test_results and outputs/06_paper_figures).
 */

export type ResearchSlide = {
  slug: keyof typeof images
  title: string
  caption: string
  /** Shown as a small label in the viewer. */
  group: 'Method' | 'Result' | 'Examples' | 'Details'
}

export type Slide = ResearchSlide & { src: string; thumb: string; width: number; height: number }

const slidesInput: ResearchSlide[] = [
  {
    slug: 'pipeline',
    group: 'Method',
    title: 'How the study works',
    caption:
      'Eight steps. Recordings, expert labels, 10-second windows and a split by patient build the data set. Features, model fitting (training set) and the alarm threshold (validation set) follow. The test set was scored only once, after everything was frozen.',
  },
  {
    slug: 'flow',
    group: 'Method',
    title: 'From 482 recordings to 43,753 windows',
    caption:
      'Every case and window at each step, with every exclusion. The 419 patients were split into training (294), validation (62) and test (63) sets; no patient appears in two sets.',
  },
  {
    slug: 'reference',
    group: 'Method',
    title: 'What the experts labelled',
    caption:
      'One 10-second window of each class: good; bad quality (QRS visible, P and T waves obscured); noise (QRS unreadable). ECG on top, PPG below. Shading marks the anaesthesiologists’ annotated segments.',
  },
  {
    slug: 'primary',
    group: 'Result',
    title: 'The answer',
    caption:
      'On 6,387 unseen test windows, average precision was 0.926 for ECG only and 0.930 for ECG + PPG. The difference (+0.005, 95% CI −0.008 to +0.022, from 2,000 patient-level bootstrap draws) includes zero, so a benefit of PPG was not shown.',
  },
  {
    slug: 'operating',
    group: 'Result',
    title: 'What the alarm catches',
    caption:
      'At their frozen thresholds both models catch all 150 noise windows and 130 of 152 bad-quality windows, with 7.5–7.8 false flags per hour of good ECG. The published rules (M0) catch more only by flagging most good windows.',
  },
  {
    slug: 'subgroups',
    group: 'Result',
    title: 'The same answer everywhere',
    caption:
      'The ECG + PPG minus ECG-only difference by type of poor ECG, surgical phase, heart rhythm and three other definitions of “poor”. Every interval includes zero.',
  },
  {
    slug: 'shap',
    group: 'Result',
    title: 'What the model looks at',
    caption:
      'The 15 features that drive the ECG + PPG model (SHAP, validation set). Beat-to-beat shape consistency dominates; the PPG and pulse features carry 12.2% of the total.',
  },
  {
    slug: 'examples',
    group: 'Examples',
    title: 'Right and wrong, side by side',
    caption:
      'Real test windows, one per category: noise and bad quality caught, good ECG passed, a miss, a false alarm, and a window where the PPG changed the decision.',
  },
  {
    slug: 'caught-noise',
    group: 'Examples',
    title: 'Noise, caught',
    caption: 'Eight random noise windows from the test set (one per patient). All 150 noise windows were flagged.',
  },
  {
    slug: 'caught-bad-quality',
    group: 'Examples',
    title: 'Bad quality, caught',
    caption: 'Eight random bad-quality windows that were flagged: the QRS stays visible while the P and T waves are obscured.',
  },
  {
    slug: 'passed-good',
    group: 'Examples',
    title: 'Good ECG, left alone',
    caption: 'Eight random good windows that the model correctly passed.',
  },
  {
    slug: 'ppg-helped',
    group: 'Examples',
    title: 'When the pulse helped',
    caption: 'Windows where only the ECG + PPG model was right: 20 such windows in the whole test set.',
  },
  {
    slug: 'ppg-hurt',
    group: 'Examples',
    title: 'When the pulse hurt',
    caption: 'Windows where only the ECG-only model was right: 25 such windows. Together with the previous slide, this is why the overall difference is close to zero.',
  },
  {
    slug: 'missed',
    group: 'Examples',
    title: 'The misses',
    caption: 'Poor windows the model passed as good. All 22 misses were bad quality, never noise.',
  },
  {
    slug: 'false-alarms',
    group: 'Examples',
    title: 'The false alarms',
    caption: 'Good windows the ECG + PPG model flagged (132 of 6,085 good test windows); random examples.',
  },
  {
    slug: 'timeline',
    group: 'Examples',
    title: 'One patient, start to finish',
    caption:
      'Model scores across one test patient’s recording (104 windows, 41 poor), against the experts’ poor segments and the alarm threshold.',
  },
  {
    slug: 'agreement',
    group: 'Details',
    title: 'Two models, almost one opinion',
    caption: 'Scores by expert class, and the ECG + PPG score against the ECG-only score for every test window. They make the same decision for 99.3% of windows.',
  },
  {
    slug: 'calibration',
    group: 'Details',
    title: 'Scores are rankings, not probabilities',
    caption:
      'Class weighting lifts the scores (mean 0.07 against a 4.7% share of poor windows), so the frozen alarm threshold, not the raw score, is what matters. Post hoc, descriptive.',
  },
  {
    slug: 'per-patient',
    group: 'Details',
    title: 'Errors cluster in a few patients',
    caption:
      'Five patients produce 52% of the false flags, and 26 of the 62 patients with at least five minutes of good ECG have none. This is why the confidence intervals resample patients, not windows. Post hoc, descriptive.',
  },
  {
    slug: 'development',
    group: 'Details',
    title: 'Tuned on training data only',
    caption: 'The same 60 settings for every model in 5-fold, patient-grouped cross-validation, and validation performance against it: no sign of overfitting.',
  },
  {
    slug: 'features',
    group: 'Details',
    title: 'The strongest single features',
    caption: 'The 20 features that separate good from poor windows best on their own (training set). The beat-to-template residual leads (AUROC 0.950); 3 of the 20 are PPG features.',
  },
]

export const researchSlides: Slide[] = slidesInput.map((s) => ({
  ...s,
  src: `/research/${s.slug}.webp`,
  thumb: `/research/${s.slug}-thumb.webp`,
  width: images[s.slug].width,
  height: images[s.slug].height,
}))

/** Slugs shown in the section's figure grid (the viewer always has every slide). */
export const featuredSlugs: ResearchSlide['slug'][] = ['primary', 'reference', 'operating', 'subgroups', 'examples', 'shap', 'timeline', 'flow']

export const research = {
  name: 'PeriopSignal AI',
  title:
    'Comparative Evaluation of ECG-Only and ECG–PPG Machine Learning Models for Offline ECG Signal Quality Assessment During Anaesthesia: A Retrospective Study Using VitalDB',
  kind: 'B.Sc. research project',
  author: profile.fullName,
  affiliation: profile.university,
  /**
   * The code repository is private. The "Code & results" button opens a pop-up with a screenshot of the
   * repository page (public/research/code-repository.webp, added by hand; it is not generated by
   * `npm run research-images`) and a link to the repository, which only its collaborators can open.
   * The screenshot loads only when the pop-up is about to open.
   */
  code: {
    label: 'Code & results',
    status: 'Restricted access',
    repo: 'akshatajeevanagi/PeriopSignal-AI',
    url: 'https://github.com/akshatajeevanagi/PeriopSignal-AI',
    screenshot: {
      src: '/research/code-repository.webp',
      width: 2000,
      height: 706,
      alt: 'GitHub page of the private PeriopSignal-AI repository: folders data, kaggle, models, outputs and paper, the README and requirements file, and its description and topics.',
      caption: 'The code, models and results sit in a private GitHub repository:',
    },
  },
  /** The paper is being written; the button shows as "coming soon" until a link is added here. */
  paper: { label: 'Research paper', status: 'Coming soon' },
  coverSlug: 'reference' as ResearchSlide['slug'],

  summary:
    'During anaesthesia, diathermy, movement and loose electrodes can spoil the ECG, and a spoiled trace can look like an arrhythmia. This project trained machine-learning models on real anaesthesia recordings to flag poor-quality ECG, and tested whether adding the pulse-oximeter waveform (PPG) makes them better.',

  facts: [
    { value: '419', label: 'patients' },
    { value: '43,753', label: 'ten-second windows' },
    { value: '61', label: 'signal features' },
    { value: '63', label: 'unseen test patients' },
  ],

  steps: [
    {
      title: 'Real recordings',
      text: '426 anaesthesia recordings from VitalDB, with ECG lead II and the PPG at 500 Hz.',
    },
    {
      title: 'Expert labels',
      text: 'Anaesthesiologists’ quality annotations, cut into 10-second windows: good, bad quality or noise.',
    },
    {
      title: 'Two matched models',
      text: 'XGBoost on 61 features per window: an ECG-only model and an ECG + PPG model, tuned identically on training patients.',
    },
    {
      title: 'One fair test',
      text: 'Protocol, models and alarm thresholds were frozen first; then 63 unseen patients were scored once.',
    },
  ],

  results: [
    { value: '0.926', label: 'Average precision, ECG only' },
    { value: '0.930', label: 'Average precision, ECG + PPG' },
    { value: '+0.005', label: 'Difference (95% CI −0.008 to +0.022)' },
    { value: '150/150', label: 'Noise windows caught by both' },
  ],

  verdict:
    'Adding the pulse waveform did not clearly improve detection. The ECG-only model was already excellent, and every check (by type of poor ECG, surgical phase, rhythm and label definition) gave the same answer. Both models caught every unreadable trace; the hard cases are windows where the QRS stays visible but the P and T waves are lost.',

  tags: ['VitalDB', 'PhysioNet', 'Python', 'XGBoost', 'Signal processing', 'Kaggle'],
  status: 'Analysis complete · not yet peer-reviewed',
} as const

/** Research projects counted in the hero ("1 research project"). The upcoming project is planned, so not counted. */
export const researchProjects = [research]

/** The next project (from the project plan), kept short on purpose. */
export const upcomingProject = {
  label: 'Upcoming project',
  name: 'TrayReady Vision',
  title: 'Computer vision for surgical instrument tray checks',
  text: 'One photo of a prepared tray: the model finds and counts each instrument, compares them with the tray’s reference list and flags anything missing or extra. A fine-tuned YOLO model is compared with a zero-shot detector in a simulated skills lab, as a teaching aid alongside the formal count.',
  tags: ['Computer vision', 'YOLO', 'Grounding DINO', 'Instrument trays'],
} as const
