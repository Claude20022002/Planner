/** Type of work for an assignment, and accepted formats (COU-19). */
export default {
  titre: 'Type of work',
  natures: { rapport: 'Report', presentation: 'Presentation', manuscrit: 'Handwritten work', autre: 'Other work' },
  formats: {
    rapport: 'PDF or Word (.docx)',
    presentation: 'PowerPoint (.pptx) or PDF',
    manuscrit: 'photo (JPEG, PNG, WebP) or PDF',
    autre: 'PDF, Word (.docx), PowerPoint (.pptx) or photo',
  },
  formatsAcceptes: 'Accepted formats: {{formats}}.',
  aRendreEn: 'Accepted formats: {{formats}}.',
  mauvaisFormat: 'This file isn’t in the right format. Accepted formats: {{formats}}. Choose another file.',
  accepter: 'Accept all formats',
  confirmer: 'Accept all formats for this assignment?',
  effet: 'Students can hand in any of these formats: {{formats}}. You can’t go back to “{{nature}}”.',
  ouverts: 'All formats are accepted.',
  nonConfirme: 'The change wasn’t confirmed. Try again.',
};
