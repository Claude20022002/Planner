/** Textes de la nature du travail d'un devoir et des formats d'une copie (COU-19). */
export default {
  titre: 'Nature du travail',
  natures: { rapport: 'Rapport', presentation: 'Présentation', manuscrit: 'Travail écrit à la main', autre: 'Autre travail' },
  formats: {
    rapport: 'PDF ou Word (.docx)',
    presentation: 'PowerPoint (.pptx) ou PDF',
    manuscrit: 'photo (JPEG, PNG, WebP) ou PDF',
    autre: 'PDF, Word (.docx), PowerPoint (.pptx) ou photo',
  },
  formatsAcceptes: 'Formats acceptés : {{formats}}.',
  aRendreEn: 'À rendre en {{formats}}.',
  mauvaisFormat: 'Ce fichier n’a pas le bon format. Ce devoir se rend en {{formats}}. Choisissez un autre fichier.',
  accepter: 'Accepter tous les formats',
  confirmer: 'Accepter tous les formats pour ce devoir ?',
  effet: 'Les étudiants pourront rendre leur copie en {{formats}}. Vous ne pourrez pas revenir à « {{nature}} ».',
  ouverts: 'Tous les formats sont acceptés.',
  nonConfirme: 'Le changement n’a pas été confirmé. Réessayez.',
};
