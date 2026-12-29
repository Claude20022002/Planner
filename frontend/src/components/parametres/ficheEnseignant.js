/** Champs, aperçu et erreurs de la fiche que l'enseignant montre à ses étudiants (MOB-22). */

export const CHAMPS_TEXTE = ['email_contact', 'lien_linkedin', 'lien_site', 'presentation', 'bureau', 'horaires_reception'];

export const LIMITES = {
  email_contact: 254,
  lien_linkedin: 300,
  lien_site: 300,
  presentation: 600,
  bureau: 120,
  horaires_reception: 200,
};

export const ficheVide = () => ({
  titre: '',
  email_contact: '',
  lien_linkedin: '',
  lien_site: '',
  presentation: '',
  bureau: '',
  horaires_reception: '',
  photo_visible: false,
});

export const depuisServeur = (fiche) => ({
  ...ficheVide(),
  titre: fiche?.titre ?? '',
  ...Object.fromEntries(CHAMPS_TEXTE.map((champ) => [champ, fiche?.[champ] ?? ''])),
  photo_visible: fiche?.photo_visible === true,
});

/** Corps du PUT : une chaîne vide efface le champ. */
export const corpsEnvoi = (valeurs) => ({
  titre: valeurs?.titre ?? '',
  ...Object.fromEntries(CHAMPS_TEXTE.map((champ) => [champ, String(valeurs?.[champ] ?? '').trim()])),
  photo_visible: valeurs?.photo_visible === true,
});

/** Ce que l'étudiant voit : les champs remplis, jamais un champ vide. */
export const champsApercu = (valeurs) =>
  Object.fromEntries(CHAMPS_TEXTE.filter((champ) => String(valeurs?.[champ] ?? '').trim()).map((champ) => [champ, String(valeurs[champ]).trim()]));

const MESSAGES = [
  [/titre parmi/i, 'titre'],
  [/e-mail valide/i, 'email'],
  [/adresse LinkedIn/i, 'linkedin'],
  [/https:\/\//i, 'lien'],
  [/limite de \d+ caractères/i, 'tropLong'],
  [/texte brut/i, 'texteBrut'],
  [/vrai ou faux/i, 'photo'],
  [/texte/i, 'texte'],
];

/** Clé de traduction d'un refus `FICHE_ENSEIGNANT_INVALIDE`, sinon une erreur générique. */
export const cleErreurFiche = (erreur) => {
  const code = erreur?.response?.data?.code;
  const message = erreur?.response?.data?.message || erreur?.message || '';
  if (code === 'FICHE_ENSEIGNANT_INVALIDE' || erreur?.status === 400) {
    const trouve = MESSAGES.find(([motif]) => motif.test(message));
    return trouve ? trouve[1] : 'invalide';
  }
  if (erreur?.status === 403) return 'interdit';
  if (erreur?.status === 0 || erreur?.isConnectionError) return 'reseau';
  return 'echec';
};
