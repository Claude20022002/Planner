/** Fonctions partagées par les écrans du Studio quiz (hors composants, pour le rechargement à chaud). */
import { CODES_TYPES, questionVide } from '../../../../shared/quiz/studio/types.js';

export const TYPES_ORDONNES = CODES_TYPES;
export const TYPES_QUESTIONNAIRE = ['choix_unique', 'choix_multiple', 'liste_deroulante', 'echelle_lineaire', 'grille_choix', 'numerique', 'reponse_courte', 'reponse_libre'];
export const TYPES_NOMINATIFS = ['reponse_courte', 'reponse_libre'];
export const TYPES_A_SAUT = ['choix_unique', 'liste_deroulante'];

/** Types proposés selon la nature ; en anonyme, le texte libre est retiré. */
export const typesSelonNature = (nature, anonyme) => {
  if (nature !== 'questionnaire') return TYPES_ORDONNES;
  return TYPES_QUESTIONNAIRE.filter((type) => !(anonyme && TYPES_NOMINATIFS.includes(type)));
};

export const typeCompatible = (type, nature, anonyme) => typesSelonNature(nature, anonyme).includes(type);

/** Question vide prête pour une carte, selon la nature (échelle 1–5, une coche par ligne). */
export const questionInitiale = (type, nature = 'quiz') => {
  if (nature !== 'questionnaire') return { ...questionVide(type), obligatoire: false, sauts: {}, id_section: null };
  const options = [
    { id: 'o1', texte: '' },
    { id: 'o2', texte: '' },
  ];
  const donnees = {
    choix_unique: { options },
    choix_multiple: { options },
    liste_deroulante: { options },
    echelle_lineaire: { minimum: 1, maximum: 5, libelle_min: '', libelle_max: '' },
    grille_choix: {
      lignes: [
        { id: 'l1', texte: '' },
        { id: 'l2', texte: '' },
      ],
      colonnes: [
        { id: 'c1', texte: '' },
        { id: 'c2', texte: '' },
      ],
    },
    numerique: { unite: '' },
    reponse_courte: {},
    reponse_libre: { longueur_max: 1500 },
  }[type] ?? { options };
  return { type, enonce: '', points: 0, explication: '', id_media: null, extrait: null, duree_s: null, donnees, obligatoire: false, sauts: {}, id_section: null };
};

/** « 1:05 » à partir de secondes. */
export const minutage = (secondes) => {
  if (secondes === null || secondes === undefined || Number.isNaN(Number(secondes))) return '';
  const s = Math.max(0, Math.round(Number(secondes)));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

/** Prochain identifiant libre (« o5 ») pour une nouvelle option, paire ou élément. */
export const idLibre = (liste, prefixe) => {
  const pris = new Set(liste.map((e) => e.id));
  let n = liste.length + 1;
  while (pris.has(`${prefixe}${n}`)) n += 1;
  return `${prefixe}${n}`;
};

/** Adresse qu'ouvre le QR code d'une passation (le téléphone de l'étudiant arrive sur le quiz). */
export const lienQuiz = (code) => `${window.location.origin}/quiz/code/${code}`;

/** Quiz de la banque prêt à diffuser : des questions, aucune à relire, pas de génération en cours (même règle que l'éditeur). */
export const pretADiffuser = (quiz) => quiz.nb_questions > 0 && !quiz.a_relire && quiz.generation?.statut !== 'en_cours';

/** La question a-t-elle une réponse (vide, liste vide ou objet vide : non) ? */
export const aUneReponse = (valeur) => valeur !== undefined && valeur !== null && valeur !== '' && !(Array.isArray(valeur) && !valeur.length) && !(typeof valeur === 'object' && !Array.isArray(valeur) && !Object.keys(valeur).length);

/** Raccourci clavier 1 à 9 : la n-ième option (choix) ; rend la nouvelle valeur ou undefined. */
export const choixAuClavier = (question, valeur, chiffre) => {
  if (question.type === 'vrai_faux') return chiffre === 1 ? true : chiffre === 2 ? false : undefined;
  const option = question.options?.[chiffre - 1];
  if (!option) return undefined;
  if (question.type === 'choix_unique') return option.id;
  if (question.type === 'choix_multiple') {
    const choisies = Array.isArray(valeur) ? valeur : [];
    const suivantes = choisies.includes(option.id) ? choisies.filter((x) => x !== option.id) : [...choisies, option.id];
    return suivantes.length ? suivantes : null;
  }
  return undefined;
};
