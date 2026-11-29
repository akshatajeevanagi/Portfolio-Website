// Everything here comes from the résumé. Edit this file to update the site.

export const profile = {
  firstName: 'Akshata',
  middleInitial: 'S',
  lastName: 'Jeevanagi',
  /** Used everywhere the name is written out. The monogram ("AJ") keeps first and last initials only. */
  fullName: 'Akshata S Jeevanagi',
  role: 'B.Sc. Anesthesia & Operation Theatre Technology',
  shortRole: 'Anesthesia & OT Technology',
  email: 'akshatajeevanagi@gmail.com',
  university: 'Dayananda Sagar University',
  summary:
    'Third-year B.Sc. Anesthesia and Operation Theatre Technology student with clinical postings in perioperative care, intensive care, hemodialysis and the cardiac catheterization lab.',

  skills: [
    'Preoperative patient care',
    'Intraoperative patient care',
    'Postoperative patient care',
    'Basic emergency assessment',
  ],

  clinicalPostings: {
    intensiveCare: [
      { name: 'Surgical ICU', code: 'SICU' },
      { name: 'Medical ICU', code: 'MICU' },
      { name: 'Neonatal ICU', code: 'NICU' },
    ],
    specialty: [{ name: 'Hemodialysis' }, { name: 'Cardiac Catheterization Lab' }],
  },

  education: [
    {
      title: 'B.Sc. Anesthesia & Operation Theatre Technology',
      school: 'Dayananda Sagar University',
      period: '2024 – Present',
      score: '74%',
    },
    {
      title: 'Class 12',
      school: 'Gurukul Independent College',
      period: '2022 – 2024',
      score: '75.8%',
    },
    {
      title: 'Class 10',
      school: 'SBR Public School',
      period: '2012 – 2022',
      score: '73.12%',
    },
  ],

  languages: [
    { name: 'Kannada' },
    { name: 'Hindi' },
    { name: 'English' },
    { name: 'Telugu', level: 'Basic' },
    { name: 'Korean', level: 'Basic' },
  ],
} as const
