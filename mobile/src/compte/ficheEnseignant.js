// Rôle : champs, envoi et erreurs de la fiche que l'enseignant montre à ses étudiants, sur le téléphone (MOB-22).
export const CHAMPS_TEXTE = ['email_contact', 'lien_linkedin', 'lien_site', 'presentation', 'bureau', 'horaires_reception'];

export const ficheVide = () => ({
  titre: '', email_contact: '', lien_linkedin: '', lien_site: '', presentation: '', bureau: '', horaires_reception: '', photo_visible: false,
});

export const depuisServeur = (fiche) => ({
  ...ficheVide(),
  titre: fiche?.titre ?? '',
  ...Object.fromEntries(CHAMPS_TEXTE.map((champ) => [champ, fiche?.[champ] ?? ''])),
  photo_visible: fiche?.photo_visible === true,
});

export const corpsEnvoi = (valeurs) => ({
  titre: valeurs?.titre ?? '',
  ...Object.fromEntries(CHAMPS_TEXTE.map((champ) => [champ, String(valeurs?.[champ] ?? '').trim()])),
  photo_visible: valeurs?.photo_visible === true,
});

const MESSAGES = [
  [/titre parmi/i, 'titre'],
  [/e-mail valide/i, 'email'],
  [/adresse LinkedIn/i, 'linkedin'],
  [/https:\/\//i, 'lien'],
  [/limite de \d+ caractères/i, 'tropLong'],
  [/texte brut/i, 'texteBrut'],
];

export const cleErreurFiche = (erreur) => {
  if (erreur?.code === 'FICHE_ENSEIGNANT_INVALIDE' || erreur?.statut === 400) {
    const texte = typeof erreur.message === 'string' ? erreur.message : '';
    const trouve = MESSAGES.find(([motif]) => motif.test(texte));
    return trouve ? trouve[1] : 'invalide';
  }
  if (erreur?.statut === 403) return 'interdit';
  if (erreur?.code === 'RESEAU' || erreur?.statut === 0) return 'reseau';
  return 'echec';
};
