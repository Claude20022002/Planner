// Rôle : adresses des parties d'une classe de l'enseignant (MOB-25, lot A) : un écran par partie, et les anciennes adresses `?partie=…` qui y mènent.
import { DEVOIRS_FICHIER_ACTIFS } from '../../../shared/fonctions.js';

/** « 2-10 » : cours 2, groupe 10. Autre chose donne des identifiants vides. */
export const idsDe = (classe) => {
  const [idCours, idGroupe] = String(classe ?? '').split('-').map(Number);
  return { idCours: idCours || null, idGroupe: idGroupe || null };
};

// Le Fil répétait les supports récents : son adresse ouvre Supports
const ECRANS = {
  eleves: 'eleves',
  supports: 'supports',
  fil: 'supports',
  annonces: 'annonces',
  questions: 'questions',
  ...(DEVOIRS_FICHIER_ACTIFS ? { devoirs: 'devoirs' } : {}),
};

/** Écran d'une partie ; `saisie` : une annonce s'ouvre avec sa saisie (« Écrire au groupe », depuis une séance). Une partie inconnue ou fermée mène à la page de la classe. */
export const cheminDePartie = (classe, partie, { saisie = false } = {}) => {
  const ecran = Object.hasOwn(ECRANS, String(partie)) ? ECRANS[partie] : null;
  if (!ecran) return `/classes/${classe}`;
  return `/classes/${classe}/${ecran}${saisie && ecran === ECRANS.annonces ? '?ecrire=1' : ''}`;
};

/** Les sondages d'une classe ; `nom` est le titre de leur écran. */
export const cheminDesSondages = (classe, nom) => ({
  pathname: '/formulaires/[classe]',
  params: { classe, nom },
});
