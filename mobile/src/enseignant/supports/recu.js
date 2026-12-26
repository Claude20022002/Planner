// Rôle : reçu d'un dépôt de support (MOB-16, lot 3) : nom de la section, et support retrouvé dans l'espace relu après une réponse perdue.

/** Identifiants des supports de l'espace, pris avant l'envoi : ce qui n'y est pas est arrivé depuis. */
export const idsSupports = (espace) =>
  new Set((espace?.sections ?? []).flatMap((s) => (s.supports ?? []).map((x) => x.id_support)));

/** Titre de la section, tel que l'espace le renvoie ; vide si elle n'y est pas. */
export const titreSection = (espace, idSection) =>
  (espace?.sections ?? []).find((s) => s.id_section === idSection)?.titre ?? '';

/** Titre que le serveur donne au support : celui du lien, ou le nom du fichier sans extension (depot.js). */
export const titreAttendu = ({ mode, titreLien, nomFichier }) =>
  String(mode === 'lien' ? titreLien ?? '' : String(nomFichier ?? '').replace(/\.[^.]+$/, '')).trim();

/**
 * Après une réponse perdue : le support arrivé, ou null. Il est dans la section choisie, absent avant
 * l'envoi (`avant`) et du même titre. Un titre vide ne prouve rien.
 */
export const supportArrive = (espace, { idSection, titre, avant }) => {
  if (!titre) return null;
  const section = (espace?.sections ?? []).find((s) => s.id_section === idSection);
  return (section?.supports ?? []).find((x) => !avant?.has(x.id_support) && String(x.titre ?? '').trim() === titre) ?? null;
};

/** Clé du reçu : publié ou gardé en brouillon. */
export const cleRecu = (publier) => (publier === false ? 'app.classes.brouillonEnregistre' : 'app.classes.supportPublie');
