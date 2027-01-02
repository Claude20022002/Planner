// Rôle : logo du module et pastille de type d'une ligne du fil des alertes (lot 13o). Le serveur n'a pas de type métier : le module vient du lien, le titre ne sert qu'en repli et pour la pastille ; titres et liens relevés dans le serveur le 14 déc.

/** Le module d'après le lien ; le premier qui correspond l'emporte. */
const MODULES_PAR_LIEN = [
  [/^\/annonces\/\d+$/, 'annonces'],
  [/^\/emploi-du-temps(?:[/?]|$)/, 'planning'],
  [/^\/mes-examens(?:[/?]|$)/, 'evaluations'],
  [/^\/mes-cours\//, 'cours'],
  [/^\/mes-classes\/.*\?perdu=/, 'cours'],
  [/^\/(?:jeux|quiz)(?:[/?]|$)/, 'activites'],
  [/^\/absences$/, 'presences'],
  [/^\/demandes\/\d+$/, 'documents'],
];

/** Repli quand le lien ne dit rien : le changement de téléphone n'a pas de lien. */
const MODULES_PAR_TITRE = [[/^(?:nouveau téléphone|changement de téléphone)/, 'presences']];

/** Pastille dans un module, d'après le début du titre. */
const PASTILLES = {
  annonces: [[/^rappel/, 'rappel'], [/./, 'nouvelle']],
  planning: [
    [/^séance (?:annulée|supprimée)/, 'annulee'],
    [/^changement de salle/, 'salle'],
    [/^(?:séance reportée|séances à reprogrammer)/, 'report'],
    [/^séance confiée/, 'remplacant'],
    [/^séance modifiée/, 'modifiee'],
    [/^examen planifié/, 'examen'],
    [/^emploi du temps/, 'calendrier'],
    [/^(?:horaires|retour aux horaires)/, 'horaires'],
  ],
  evaluations: [[/./, 'examen']],
  cours: [[/^nouveau sondage/, 'sondage'], [/perdus$/, 'perdus']],
  activites: [[/^quiz/, 'quiz'], [/^résultats/, 'resultats'], [/^devoir corrigé/, 'corrige'], [/^nouveau devoir/, 'devoir']],
  presences: [[/^justificatif accepté/, 'accepte'], [/^justificatif/, 'examine'], [/téléphone/, 'telephone']],
};

/** Pastille d'après le type général du serveur : le repli de toute ligne. */
const PAR_TYPE = { warning: 'avertissement', error: 'erreur', success: 'succes', info: 'info' };
const parType = (type) => PAR_TYPE[type] ?? 'info';

/** Demandes de documents : la pastille dit l'issue, d'après le type (refusée, bloquée, sinon en cours). */
const DOCUMENTS = { error: 'refus', warning: 'bloque' };

const premier = (regles, texte) => regles.find(([motif]) => motif.test(texte))?.[1] ?? null;
const normaliser = (titre) => String(titre ?? '').trim().toLocaleLowerCase('fr');

/** `{ module, pastille }` : `module` vaut null quand rien ne le dit (la ligne prend alors une cloche). */
export const apparenceDe = ({ lien, titre, type } = {}) => {
  const texte = normaliser(titre);
  const module = (typeof lien === 'string' && premier(MODULES_PAR_LIEN, lien)) || premier(MODULES_PAR_TITRE, texte);
  if (module === 'documents') return { module, pastille: DOCUMENTS[type] ?? 'document' };
  const pastille = (module && premier(PASTILLES[module] ?? [], texte)) || parType(type);
  return { module, pastille };
};

/** Toutes les pastilles possibles, pour vérifier que chacune a son icône. */
export const TOUTES_PASTILLES = [
  ...new Set([
    ...Object.values(PASTILLES).flatMap((regles) => regles.map(([, p]) => p)),
    ...Object.values(PAR_TYPE),
    ...Object.values(DOCUMENTS),
    'document',
  ]),
];
