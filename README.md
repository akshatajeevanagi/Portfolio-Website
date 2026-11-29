# Akshata S Jeevanagi · Portfolio

Static portfolio site (no backend). Built with **Vite + React + TypeScript**, animated with **GSAP** (ScrollTrigger), icons from **lucide-react**, self-hosted fonts (Geist, Playfair Display).

## Run it

```bash
npm install
npm run dev        # local dev server → http://localhost:5173
npm run build      # type-check + production build → dist/
npm run preview    # serve the built dist/ locally
npm run lint
```

Node 24 (see `.node-version`).

## Folder structure

```
Website/
├── public/
│   ├── certificates/            ← certificate PDFs (file name = certificate id)
│   │   └── previews/            ← generated WebP images (npm run previews)
│   ├── media/                   ← hero background video (WebM + MP4), 16:9 and portrait cuts, each with a poster frame
│   ├── research/                ← research figures as WebP slides + thumbnails (npm run research-images),
│   │                              plus code-repository.webp (repository screenshot, added by hand)
│   └── favicon.svg
├── scripts/
│   ├── generate-certificate-previews.mjs
│   └── generate-research-images.mjs
├── src/
│   ├── data/                    ← ALL CONTENT LIVES HERE
│   │   ├── profile.ts           ← name, summary, education, postings, skills, languages
│   │   ├── research.ts          ← the research project: text, results, slide titles and captions
│   │   ├── research-images.json (generated: slide image sizes)
│   │   ├── certificates.ts      ← every course / certificate card
│   │   └── certificate-previews.json  (generated: preview image sizes)
│   ├── components/
│   │   ├── Navbar/
│   │   ├── Hero/                ← name with wind-blown letters, petals, copy-email pill
│   │   ├── Research/            ← research section, full-screen slide viewer (← → keys, swipe), repository pop-up
│   │   ├── Certificates/        ← pinned scroll gallery, detail panel, full-screen viewer
│   │   │   └── layout.ts        ← fan / track / selected-card positioning maths
│   │   ├── About/               ← education, clinical postings, skills, languages
│   │   ├── Contact/             ← message pill that opens the visitor's email app
│   │   ├── Footer/
│   │   └── shared/              ← SplitLetters, Petal, glass-pill styles
│   ├── lib/                     ← gsap setup, small math helpers
│   ├── styles/global.css        ← colour tokens, fonts, base styles
│   ├── App.tsx                  ← section order: Hero → Research → Certificates → About → Contact
│   └── main.tsx
├── index.html
├── vercel.json                  ← Vercel build settings and cache headers
└── package.json
```

## Editing content

- **Text from the résumé** → `src/data/profile.ts`
- **Research project** → `src/data/research.ts` (text, results, slide captions). The figures come from the
  PeriopSignal-AI project: run `npm run research-images` (reads `../Projects/PeriopSignal-AI/outputs` by default,
  or set `RESEARCH_SRC`) to rebuild `public/research/` and `research-images.json`.
- **Repository pop-up** ("Code & results · Restricted access") → text and link in `research.code`
  (`src/data/research.ts`). To update the screenshot, replace `public/research/code-repository.webp` (2000 × 706)
  and keep the size in `research.code.screenshot` in step.
- **Add a certificate**
  1. Copy the PDF to `public/certificates/<some-id>.pdf` (or, for an event with no certificate, a photo as
     `<some-id>.jpg` / `.png`: the card shows a square crop of it, the viewer shows it whole)
  2. Run `npm run previews`
  3. Add an entry with the same `id` to `src/data/certificates.ts`
- A certificate with no PDF or photo still shows as a designed card; it just has no View / Download buttons.
- Order: entries in `certificates.ts` are ranked most important first; ones with a PDF or photo always show before the rest.
- **Hero video** → replace the files in `public/media/` (keep the names): `spring-hero.webm/.mp4` (16:9)
  with its first frame as `spring-hero-poster.webp`, plus `spring-hero-portrait.webm/.mp4` and
  `spring-hero-poster-portrait.webp`, a 540×900 cut of the centre that tall phone screens get instead. The video comes from the
  Modulify "Spring Dispatch" template; check that your Modulify terms allow using it outside Modulify,
  or swap in your own footage.

## Deploy on Vercel

The repository root is this `Website` folder, and `vercel.json` holds every setting, so nothing needs typing in.

1. Sign in at [vercel.com](https://vercel.com) with GitHub (the account that owns this repository).
2. **Add New… → Project → Import** this repository. If it is not listed, choose **Adjust GitHub App Permissions** and give Vercel access to it.
3. Vercel reads `vercel.json`: framework **Vite**, install `npm ci`, build `npm run build`, output `dist`, Node 24 (from `package.json`). Leave **Root Directory** as `./` and press **Deploy**.
4. The production branch is `main`: every push to it redeploys the live site; pushes to other branches get preview URLs.

The image scripts (`npm run previews`, `npm run research-images`) run only on your computer. Their output (the WebP
files and the two JSON size manifests) is committed, so Vercel only installs, builds and serves.

`vercel.json` also sets cache headers: hashed build files are cached for a year, certificates and research slides for a day, and the hero video for a week.
No environment variables are needed: the site is fully static.
