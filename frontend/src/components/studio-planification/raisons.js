/**
 * Raisons d'un verdict (EDT-09 E2, pas 5), pures : pour chaque violation, le libellé et la solution (catalogue
 * d'EDT-03 dans `planification.explications`, sinon les raisons propres au studio, sinon « motif non décrit »), et
 * la ressource en cause, nommée par les libellés de la semaine. Un événement n'est jamais nommé : le jeu n'a pas
 * son titre. Jamais de proposition calculée : elle vient avec N-b (réponse 3 bis).
 */
import { nomDe } from './formats.js';

const DE_LA_SALLE = ['conflit_salle', 'capacite', 'marge_capacite', 'type_salle', 'equipements', 'salle_indisponible', 'salle_distanciel'];
const DU_GROUPE = ['conflit_groupe', 'max_heures_groupe', 'grille_regime'];

/** Cours et groupe d'une autre séance de la semaine (« Réseaux · L2 TD1 »). */
const nomDeLaSeance = (jeu, libelles, idAffectation) => {
  const s = jeu.seances.find((x) => x.id_affectation === idAffectation);
  if (!s) return null;
  return [libelles?.cours?.[s.id_cours]?.nom, nomDe(libelles, 'groupe', s.id_groupe)].filter(Boolean).join(' · ') || null;
};

/** La ressource en cause d'une violation, ou null. */
export const ressourceDe = (v, { seance, jeu, libelles }) => {
  if (v.id_affectation) return nomDeLaSeance(jeu, libelles, v.id_affectation);
  if (v.id_user) return nomDe(libelles, 'enseignant', v.id_user);
  if (DE_LA_SALLE.includes(v.code) && seance.id_salle) return nomDe(libelles, 'salle', seance.id_salle);
  if (DU_GROUPE.includes(v.code)) return nomDe(libelles, 'groupe', seance.id_groupe);
  return null;
};

/** Clé de traduction du texte d'un code : catalogue d'EDT-03, raisons du studio, ou motif non décrit. */
export const cleDuTexte = (code, existe) => {
  if (existe(`planification.explications.${code}`)) return `planification.explications.${code}`;
  if (existe(`studioPlanification.raisons.${code}`)) return `studioPlanification.raisons.${code}`;
  return 'studioPlanification.raisons.inconnu';
};

/**
 * @param {object[]} violations celles du verdict, dans l'ordre de `validerAffectation`
 * @param {object} contexte t, existe (i18n.exists), seance, jeu, libelles
 * @returns {{ code: string, bloquant: boolean, libelle: string, solution: string, ressource: string|null }[]}
 */
export const raisonsDe = (violations, { t, existe, seance, jeu, libelles }) => violations.map((v) => {
  const cle = cleDuTexte(v.code, existe);
  return {
    code: v.code, bloquant: Boolean(v.bloquant), libelle: t(`${cle}.libelle`), solution: t(`${cle}.solution`),
    ressource: ressourceDe(v, { seance, jeu, libelles }),
  };
});

/** Une raison et sa ressource, selon la langue (`detail.raison` : « Groupe déjà pris : Réseaux · L2 TD1 »). */
export const avecRessource = (r, formater) => (r.ressource ? formater(r.libelle, r.ressource) : r.libelle);

/** Une ligne courte : la première raison et sa ressource. */
export const raisonCourte = (raisons, formater = (raison, ressource) => `${raison} : ${ressource}`) =>
  (raisons[0] ? avecRessource(raisons[0], formater) : '');
