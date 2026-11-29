/**
 * Renders a WebP preview set for every file in public/certificates/ and writes a
 * manifest the app reads for image sizes, the file to open, and its kind.
 *
 *   npm run previews
 *
 * Accepts:
 *   <slug>.pdf                   a certificate: page 1 is rendered, plain margins trimmed
 *   <slug>.jpg / .jpeg / .png    a photo (e.g. from an event): the card shows a square crop
 *                                around the most interesting area, the viewer shows it whole
 *
 * Output:
 *   public/certificates/previews/<slug>.webp        full size (viewer)
 *   public/certificates/previews/<slug>-thumb.webp  card size
 *   public/certificates/previews/<slug>-bg.webp     blurred card backdrop
 *   src/data/certificate-previews.json              { slug: { width, height, file, kind } }
 *
 * Run it again whenever you add or replace a file.
 */
import { readdir, mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { pdf } from 'pdf-to-img'
import sharp from 'sharp'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const srcDir = path.join(root, 'public', 'certificates')
const outDir = path.join(srcDir, 'previews')
const manifestPath = path.join(root, 'src', 'data', 'certificate-previews.json')

const FULL_WIDTH = 1800
/** Photos are portrait more often than not, so they are capped on their longer side instead. */
const PHOTO_MAX = 2000
const THUMB_WIDTH = 720
const PDF = /\.pdf$/i
const PHOTO = /\.(jpe?g|png)$/i

/** Page 1 of a PDF, with the plain margin some PDFs carry trimmed off (e.g. a short certificate on an A4 page). */
async function renderPdf(file) {
  const doc = await pdf(file, { scale: 3 })
  const page = await doc.getPage(1)
  const trimmed = await sharp(page).flatten({ background: '#ffffff' }).trim({ threshold: 12 }).toBuffer()
  return {
    kind: 'pdf',
    viewer: sharp(trimmed).resize({ width: FULL_WIDTH, withoutEnlargement: true }),
    card: trimmed,
  }
}

async function renderPhoto(file) {
  const upright = await sharp(await readFile(file)).rotate().toBuffer() // apply EXIF orientation
  const square = await sharp(upright)
    .resize({ width: THUMB_WIDTH, height: THUMB_WIDTH, fit: 'cover', position: sharp.strategy.attention })
    .toBuffer()
  return {
    kind: 'photo',
    viewer: sharp(upright).resize({ width: PHOTO_MAX, height: PHOTO_MAX, fit: 'inside', withoutEnlargement: true }),
    card: square,
  }
}

await mkdir(outDir, { recursive: true })
const files = (await readdir(srcDir)).filter((f) => PDF.test(f) || PHOTO.test(f)).sort()
const manifest = {}

for (const file of files) {
  const slug = file.replace(/\.[^.]+$/, '')
  if (manifest[slug]) throw new Error(`Two files share the id "${slug}". Keep one file per certificate.`)
  const source = path.join(srcDir, file)
  const { kind, viewer, card } = PDF.test(file) ? await renderPdf(source) : await renderPhoto(source)

  const full = await viewer.webp({ quality: 84 }).toBuffer({ resolveWithObject: true })
  await writeFile(path.join(outDir, `${slug}.webp`), full.data)

  const thumb = await sharp(card).resize({ width: THUMB_WIDTH, withoutEnlargement: true }).webp({ quality: 80 }).toBuffer()
  await writeFile(path.join(outDir, `${slug}-thumb.webp`), thumb)

  // Tiny, soft backdrop that fills the card edge-to-edge behind the preview.
  const bg = await sharp(card).resize({ width: 96 }).blur(3).modulate({ saturation: 1.5 }).webp({ quality: 60 }).toBuffer()
  await writeFile(path.join(outDir, `${slug}-bg.webp`), bg)

  manifest[slug] = { width: full.info.width, height: full.info.height, file, kind }
  console.log(`✓ ${slug}  ${kind}  ${full.info.width}×${full.info.height}  (${Math.round(full.data.length / 1024)} KB)`)
}

await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + '\n')
console.log(`\nWrote ${Object.keys(manifest).length} previews → ${path.relative(root, manifestPath)}`)
