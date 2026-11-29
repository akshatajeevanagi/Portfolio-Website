/**
 * Renders the research-project figures (PeriopSignal AI) as WebP slides and thumbnails, and writes
 * the size manifest the Research section reads.
 *
 *   npm run research-images
 *
 * Source: the figure PNGs of the research project, by default ../Projects/PeriopSignal-AI/outputs
 * (override with RESEARCH_SRC=<path to the project's outputs folder>). Only the WebP files are shipped.
 *
 * Output:
 *   public/research/<slug>.webp         slide (fits inside 2000 × 2400)
 *   public/research/<slug>-thumb.webp   thumbnail (720 wide)
 *   src/data/research-images.json       { slug: { width, height } }
 *
 * The order and the slugs here match src/data/research.ts.
 */
import { mkdir, writeFile, access } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const srcRoot = process.env.RESEARCH_SRC ?? path.resolve(root, '..', 'Projects', 'PeriopSignal-AI', 'outputs')
const outDir = path.join(root, 'public', 'research')
const manifestPath = path.join(root, 'src', 'data', 'research-images.json')

const FIGURES = [
  ['pipeline', '06_paper_figures/figures/Fig2_pipeline.png'],
  ['flow', '06_paper_figures/figures/Fig1_flow.png'],
  ['reference', '06_paper_figures/figures/FigS1_reference_standard.png'],
  ['primary', '06_paper_figures/figures/Fig3_primary_outcome.png'],
  ['operating', '06_paper_figures/figures/Fig5_operating_characteristics.png'],
  ['subgroups', '06_paper_figures/figures/Fig4_forest_subgroups.png'],
  ['shap', '06_paper_figures/figures/Fig6_shap.png'],
  ['examples', '06_paper_figures/figures/Fig7_test_examples.png'],
  ['caught-noise', '05b_showcase/figures/03_caught_noise.png'],
  ['caught-bad-quality', '05b_showcase/figures/04_caught_bad_quality.png'],
  ['passed-good', '05b_showcase/figures/05_passed_good.png'],
  ['ppg-helped', '05b_showcase/figures/06_ppg_helped.png'],
  ['ppg-hurt', '05b_showcase/figures/07_ppg_hurt.png'],
  ['missed', '05b_showcase/figures/08_missed.png'],
  ['false-alarms', '05b_showcase/figures/09_false_alarms.png'],
  ['timeline', '05b_showcase/figures/10_patient_timeline.png'],
  ['agreement', '06_paper_figures/figures/FigS2_scores_agreement.png'],
  ['calibration', '06_paper_figures/figures/FigS3_calibration.png'],
  ['per-patient', '06_paper_figures/figures/FigS4_per_patient.png'],
  ['development', '06_paper_figures/figures/FigS5_development.png'],
  ['features', '06_paper_figures/figures/FigS7_feature_auroc.png'],
]

const SLIDE_MAX_W = 2000
const SLIDE_MAX_H = 2400
const THUMB_WIDTH = 720

await mkdir(outDir, { recursive: true })
const manifest = {}
let total = 0

for (const [slug, rel] of FIGURES) {
  const source = path.join(srcRoot, rel)
  await access(source).catch(() => {
    throw new Error(`Missing figure ${source}. Set RESEARCH_SRC to the project's outputs folder.`)
  })
  // Figures are drawn on white; flatten keeps that when the PNG carries an alpha channel.
  const base = sharp(source).flatten({ background: '#ffffff' })

  const full = await base
    .clone()
    .resize({ width: SLIDE_MAX_W, height: SLIDE_MAX_H, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 86, effort: 5 })
    .toBuffer({ resolveWithObject: true })
  await writeFile(path.join(outDir, `${slug}.webp`), full.data)

  const thumb = await base.clone().resize({ width: THUMB_WIDTH, withoutEnlargement: true }).webp({ quality: 80 }).toBuffer()
  await writeFile(path.join(outDir, `${slug}-thumb.webp`), thumb)

  manifest[slug] = { width: full.info.width, height: full.info.height }
  total += full.data.length + thumb.length
  console.log(`✓ ${slug.padEnd(20)} ${full.info.width}×${full.info.height}  (${Math.round(full.data.length / 1024)} KB + ${Math.round(thumb.length / 1024)} KB thumb)`)
}

await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + '\n')
console.log(`\nWrote ${FIGURES.length} slides (${(total / 1e6).toFixed(1)} MB in total) → ${path.relative(root, manifestPath)}`)
