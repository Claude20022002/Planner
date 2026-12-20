// Liste des captures VIT-29b, VIT-29c et VIT-30 (campus et vacataire), et contrôle : un écran attendu absent arrête le script.

export const ECRANS = [
  'semaine-groupe', 'seance-non-placee', 'report-valide', 'appel-seance',
  'occupation-salles', 'supports-publies', 'liste-annonces',
  'campus-trajets', 'disponibilites-vacataire',
];
export const LANGUES = ['fr', 'en', 'ar'];
/** Français et anglais seulement. L'arabe reste dans LANGUES, derrière l'option --arabe. */
export const LANGUES_PUBLIEES = ['fr', 'en'];
export const TAILLES = [1440, 720];

/** Nom de fichier d'une langue et d'une largeur : fr-1440.webp */
export const nomFichier = (langue, taille) => `${langue}-${taille}.webp`;

/** Chemins relatifs à vitrine/public/captures/, un par écran, langue et taille. */
export const cheminsAttendus = (langues = LANGUES_PUBLIEES) =>
  ECRANS.flatMap((ecran) => langues.flatMap((langue) => TAILLES.map((taille) => `${ecran}/${nomFichier(langue, taille)}`)));

/** Lève une erreur si un fichier attendu n'a pas été écrit. `presents` : chemins relatifs. */
export function exigerEcrans(presents, langues = LANGUES_PUBLIEES) {
  const manquants = cheminsAttendus(langues).filter((chemin) => !presents.has(chemin));
  if (manquants.length > 0) throw new Error(`Écran attendu absent : ${manquants.join(', ')}`);
}
