import type { LucideIcon } from 'lucide-react'
import {
  Ambulance,
  Award,
  Brain,
  BrainCircuit,
  Droplets,
  HeartPulse,
  Hospital,
  Leaf,
  ShieldPlus,
  Syringe,
} from 'lucide-react'
import previews from './certificate-previews.json'

/**
 * Courses & certificates shown in the gallery.
 *
 * To add a certificate with a document:
 *   1. Put the PDF in public/certificates/<id>.pdf
 *   2. Run `npm run previews` (renders the preview images)
 *   3. Add an entry below with the same `id`
 *
 * Entries whose `id` has no PDF still show, as a designed card without a document.
 * A photo (public/certificates/<id>.jpg or .png, e.g. from an event) works the same way as a PDF.
 *
 * Order: the list below is ranked by importance and weight, most important first:
 *   1. major courses and programmes from national / global bodies
 *   2. formally accredited credits (CPD, CME), most credits first
 *   3. in-person conference in her own field
 *   4. completed online courses and tutorials with an assessment or certificate ID
 *   5. participation and attendance (longest first)
 * On the site, entries with a document (PDF or photo) always come first, each group keeping this order.
 *
 * The detail panel reads, top to bottom:
 *   back button → format → title → "by issuer" → stat + statNote → description
 *   → "Covers" chips (topics) → "Recognition" chips → certificate ID → buttons → excerpt quote
 */
export type CertificateInput = {
  id: string
  title: string
  issuer: string
  issuerShort: string
  category: 'Webinar' | 'Course' | 'Tutorial' | 'Programme' | 'Conference' | 'Workshop' | 'Recognition' | 'CME Event'
  /** Small uppercase line above the title. */
  format: string
  /** Large figure beside the note, e.g. "1.5 CPD". */
  stat: string
  statNote: string
  date?: string
  credits?: string
  credentialId?: string
  description: string
  topics?: string[]
  recognition?: string[]
  /** Exact wording from the certificate, shown as a quote. */
  excerpt?: string
  accent: string
  icon: LucideIcon
}

export type Certificate = CertificateInput & {
  /** Present only when a PDF or photo exists for this certificate. */
  document?: {
    kind: DocumentKind
    /** The original file: what "Open" and "Download" point to. */
    file: string
    image: string
    thumb: string
    backdrop: string
    width: number
    height: number
  }
}

type DocumentKind = 'pdf' | 'photo'

const sizes: Record<string, { width: number; height: number; file: string; kind: string }> = previews

const list: CertificateInput[] = [
  // 1. Major courses and programmes
  {
    id: 'who-basic-emergency-care',
    title: 'Basic Emergency Care',
    issuer: 'World Health Organization (WHO Academy)',
    issuerShort: 'WHO',
    category: 'Course',
    format: 'Online course · 28 November 2026',
    stat: 'Completed',
    statNote: 'Award of completion · WHO Academy',
    date: '28 November 2026',
    description:
      "Completed WHO's Basic Emergency Care course: the systematic ABCDE approach, taking a SAMPLE history, and recognising and managing trauma, difficulty in breathing, shock and altered mental status, including key points for paediatric patients.",
    topics: ['ABCDE approach', 'SAMPLE history', 'Trauma', 'Shock', 'Altered mental status'],
    recognition: ['WHO Academy', 'All learning activities completed'],
    excerpt: 'for successfully completing the course Basic Emergency Care',
    accent: '#2E7DB5',
    icon: Ambulance,
  },
  {
    id: 'nbems-ai-in-healthcare',
    title: 'AI in Healthcare',
    issuer: 'National Board of Examinations in Medical Sciences (NBEMS)',
    issuerShort: 'NBEMS',
    category: 'Programme',
    format: 'Six-month programme · Jan – Jun 2026',
    stat: '6 months',
    statNote: '12 of 20 live modules attended',
    date: '21 January – 10 June 2026',
    credentialId: 'NBE-AIH-2026-67799',
    description:
      'A six-month certificate programme on emerging applications of artificial intelligence in healthcare, run by NBEMS under the Ministry of Health & Family Welfare, Government of India.',
    topics: ['Clinical decision support', 'Medical imaging', 'Data analytics', 'Digital health', 'Ethics & governance'],
    recognition: ['Live attendance', 'Guinness World Record™ initiative'],
    excerpt: 'This certificate is awarded in recognition of the participant’s active participation.',
    accent: '#1F3A6B',
    icon: BrainCircuit,
  },

  // 2. Accredited credits
  {
    id: 'actacc-webinar-cpd',
    title: 'ACTACC Webinar',
    issuer: 'Association for Cardiothoracic Anaesthesia and Critical Care (ACTACC)',
    issuerShort: 'ACTACC',
    category: 'Webinar',
    format: 'Webinar · 19 November 2026',
    stat: '1.5 CPD',
    statNote: 'points awarded',
    date: '19 November 2026',
    credits: '1.5 CPD points',
    description:
      'Attended the ACTACC webinar on Thursday 19 November 2026 and was awarded 1.5 CPD points by the Association for Cardiothoracic Anaesthesia and Critical Care.',
    topics: ['Cardiothoracic anaesthesia', 'Critical care'],
    recognition: ['1.5 CPD points', 'RCoA accredited'],
    excerpt: 'has been awarded 1.5 CPD points for attending the ACTACC Webinar on Thursday 19 November 2026',
    accent: '#2B4C9B',
    icon: HeartPulse,
  },
  {
    id: 'esaic-perioperative-care-ageing-population',
    title: 'Perioperative Care for an Ageing Population',
    issuer: 'European Society of Anaesthesiology and Intensive Care (ESAIC)',
    issuerShort: 'ESAIC',
    category: 'CME Event',
    format: 'CME event · 24 November 2026',
    stat: '1 ECMEC®',
    statNote: 'European CME credit',
    date: '24 November 2026',
    credits: '1 European CME credit (ECMEC®)',
    description:
      'An ESAIC session on "Perioperative care for an ageing population: a growing challenge": caring for older patients before, during and after surgery.',
    topics: ['Perioperative care', 'Older patients', 'Anaesthesiology'],
    recognition: ['EACCME® accredited', 'ESAIC Academy'],
    excerpt: 'has been awarded 1 European CME Credits (ECMEC®s) for his/her attendance at this event.',
    accent: '#2F7D6D',
    icon: Hospital,
  },

  // 3. In-person conference in her field
  {
    id: 'nimhans-ceat-2026',
    title: 'CEAT-2026: Continuing Education in Anaesthesia Technology',
    issuer: 'Department of Neuroanaesthesia and Neurocritical Care, NIMHANS, Bengaluru',
    issuerShort: 'NIMHANS',
    category: 'Conference',
    format: 'In-person conference · 14 November 2026',
    stat: 'CEAT-2026',
    statNote: '“Tech Behind the Breath”',
    date: '14 November 2026',
    description:
      'Attended CEAT-2026, "Tech Behind the Breath", a continuing-education conference in anaesthesia technology organised by the Department of Neuroanaesthesia and Neurocritical Care at the National Institute of Mental Health and Neurosciences (NIMHANS), held at the Platinum Jubilee Auditorium, NIMHANS, Bengaluru.',
    topics: ['Anaesthesia equipment', 'Patient safety', 'Airway & ventilation', 'Monitoring & technology', 'Workplace management'],
    recognition: ['Attended in person', 'NIMHANS, Bengaluru'],
    accent: '#2A5DA8',
    icon: Brain,
  },

  // 4. Completed online courses and tutorials
  {
    id: 'asa-epidemiology-fundamentals-of-patient-safety',
    title: 'Epidemiology: Fundamentals of Patient Safety',
    issuer: 'American Society of Anesthesiologists via SURGhub (UNITAR)',
    issuerShort: 'ASA · SURGhub',
    category: 'Course',
    format: 'Online course · 6 November 2026',
    stat: 'Completed',
    statNote: 'Certificate of completion',
    date: '6 November 2026',
    credentialId: '6aed910c1170d4c643067364',
    description:
      'Completed "Epidemiology – Fundamentals of Patient Safety 2024", developed by the American Society of Anesthesiologists and delivered through SURGhub, the UN Global Surgery Learning Hub run by UNITAR.',
    topics: ['Epidemiology', 'Patient safety'],
    recognition: ['ASA', 'UNITAR · SURGhub'],
    excerpt: 'has successfully completed the Epidemiology - Fundamentals of Patient Safety 2024',
    accent: '#B8892B',
    icon: ShieldPlus,
  },
  {
    id: 'surghub-local-anaesthetic-systemic-toxicity',
    title: 'Understanding Local Anaesthetic Systemic Toxicity (LAST)',
    issuer: 'Perioperative CPD via SURGhub (UNITAR)',
    issuerShort: 'Perioperative CPD',
    category: 'Course',
    format: 'Online course · 6 November 2026',
    stat: 'Completed',
    statNote: 'Certificate of completion',
    date: '6 November 2026',
    credentialId: '6aedaa1a722f089102007a72',
    description:
      'Completed "Understanding Local Anaesthetic Systemic Toxicity (LAST)", developed by Perioperative CPD and delivered through SURGhub, the UN Global Surgery Learning Hub run by UNITAR. LAST is a rare but serious reaction that can follow toxic blood levels of local anaesthetic.',
    topics: ['Local anaesthetics', 'Toxicity', 'Patient safety'],
    recognition: ['Perioperative CPD', 'UNITAR · SURGhub'],
    excerpt: 'has successfully completed the Understanding Local Anaesthetic Systemic Toxicity (LAST) developed by Perioperative CPD',
    accent: '#7A5BA8',
    icon: Droplets,
  },
  {
    id: 'wfsa-propofol-infusion-syndrome-atotw-435',
    title: 'Propofol Infusion Syndrome',
    issuer: 'World Federation of Societies of Anaesthesiologists (WFSA)',
    issuerShort: 'WFSA',
    category: 'Tutorial',
    format: 'Anaesthesia Tutorial of the Week · 21 November 2026',
    stat: 'ATOTW 435',
    statNote: 'Tutorial and online test',
    date: '21 November 2026',
    description:
      'Completed the Anaesthesia Tutorial of the Week on propofol infusion syndrome, a rare but potentially fatal complication of prolonged propofol infusion, and passed the online test.',
    topics: ['Propofol', 'Infusion safety', 'Pharmacology'],
    recognition: ['Online test passed', 'WFSA'],
    excerpt: 'has completed the tutorial and passed the online test for: Propofol Infusion Syndrome – ATOTW 435',
    accent: '#3E8E4F',
    icon: Syringe,
  },

  // 5. Participation and attendance
  {
    id: 'star-research-writing-workshop',
    title: 'Research Writing Skill Enhancement',
    issuer: 'Star International Foundation for Research and Education (SIFRE)',
    issuerShort: 'Star International',
    category: 'Workshop',
    format: 'Seven-day online workshop · 21–27 October 2026',
    stat: '7 days',
    statNote: 'e-Certificate of Recognition',
    date: '21–27 October 2026',
    description:
      'Took an active part in "A Research Writing Skill Enhancement", a seven-day online workshop organised by the Star International Foundation for Research and Education, Tiruchengode, Tamil Nadu.',
    topics: ['Research writing'],
    recognition: ['e-Certificate of Recognition', 'Active participation'],
    excerpt: 'has actively participated in “7 Days Online Workshop on A Research Writing Skill Enhancement”',
    accent: '#C4652E',
    icon: Award,
  },
  {
    id: 'eactaic-sustainability-cardiothoracic-vascular-care',
    title: 'Sustainability in Cardiothoracic & Vascular Care',
    issuer: 'European Association of Cardiothoracic Anaesthesia and Intensive Care (EACTAIC)',
    issuerShort: 'EACTAIC',
    category: 'Webinar',
    format: 'Live online webinar · 12 November 2026',
    stat: '1 hour',
    statNote: '18:00–19:00 CET',
    date: '12 November 2026',
    description:
      'Attended the EACTAIC live online webinar "Building a Greener Future for Patients, People and Planet", on sustainability in cardiothoracic and vascular care.',
    topics: ['Sustainability', 'Cardiothoracic care', 'Vascular care'],
    recognition: ['Attendee', 'EACTAIC'],
    excerpt: 'has participated as ATTENDEE in the EACTAIC Webinar entitled Sustainability In Cardiothoracic & Vascular Care',
    accent: '#9E2B3A',
    icon: Leaf,
  },
]

export const certificates: Certificate[] = list
  .map((c): Certificate => {
    const entry = sizes[c.id]
    if (!entry) return c
    const base = `/certificates/previews/${c.id}`
    return {
      ...c,
      document: {
        kind: entry.kind === 'photo' ? 'photo' : 'pdf',
        file: `/certificates/${entry.file}`,
        image: `${base}.webp`,
        thumb: `${base}-thumb.webp`,
        backdrop: `${base}-bg.webp`,
        width: entry.width,
        height: entry.height,
      },
    }
  })
  // Entries with a document first; the sort is stable, so each group keeps the ranking above.
  .sort((a, b) => Number(!!b.document) - Number(!!a.document))

/** Topics the certificates cover, shown in the gallery side panel. */
export const focusAreas = [
  'Emergency care',
  'Perioperative care',
  'Patient safety',
  'Anaesthesia technology',
  'Anaesthesia pharmacology',
  'Cardiothoracic care',
  'AI in healthcare',
  'Research writing',
]

export const certificateStats = {
  total: certificates.length,
  /** Certificates with the certificate itself on file (event photos don't count). */
  withCertificate: certificates.filter((c) => c.document?.kind === 'pdf').length,
  organisations: new Set(certificates.map((c) => c.issuerShort.split(' · ')[0])).size,
}
