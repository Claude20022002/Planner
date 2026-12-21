// Rôle : règles pures du brouillon et du lot scellé hors ligne (MOB-08) : choix complet, contenu du
// lot, issue d'un envoi, échéance. Aucune règle de droits n'est recopiée ici, le serveur les relit.
/**
 * Les codes sont ceux du serveur (`backend/services/presences/horsLigne.js` et `repereHorsLigne.js`).
 */

/** États visibles d'une préparation, dans l'ordre où l'enseignant les traverse. */
export const ETATS = ['brouillon', 'attente', 'envoye', 'refuse'];

/** Statuts qu'une coche hors ligne peut porter (les motifs restent en ligne). */
export const STATUTS_CHOISIS = ['present', 'retard', 'absent'];

export const statutChoisi = (choisis, idUser) => {
  const statut = choisis?.[idUser]?.statut;
  return STATUTS_CHOISIS.includes(statut) ? statut : null;
};

/** Étudiants sans choix : distincts d'une absence explicite, ils empêchent le scellement. */
export const manquants = (attendus = [], choisis = {}) => attendus.filter((e) => !statutChoisi(choisis, e.id_user));

export const choixComplet = (attendus = [], choisis = {}) => attendus.length > 0 && manquants(attendus, choisis).length === 0;

/** Compteur d'un brouillon : les retards comptent comme présents, comme dans l'appel en ligne. */
export const resumeChoix = (attendus = [], choisis = {}) => ({
  attendus: attendus.length,
  choisis: attendus.length - manquants(attendus, choisis).length,
  presents: attendus.filter((e) => ['present', 'retard'].includes(statutChoisi(choisis, e.id_user))).length,
  retards: attendus.filter((e) => statutChoisi(choisis, e.id_user) === 'retard').length,
});

/**
 * Lot scellé envoyé au serveur : `{ lot, fin, choix }`, choix triés par identifiant comme le contrat
 * du serveur (`lireLot`). Le serveur refuse un choix postérieur à la fin ou une heure incohérente.
 */
export const lotDe = (attendus = [], choisis = {}, id, fin) => {
  const choix = attendus
    .map((e) => {
      const coche = choisis[e.id_user];
      return {
        id: e.id_user,
        statut: coche.statut,
        declare: coche.declare,
        ecoule: coche.ecoule,
        ...(coche.provisoire ? { provisoire: true } : {}),
      };
    })
    .sort((a, b) => a.id - b.id);
  const provisoire = Boolean(fin?.provisoire) || choix.some((c) => c.provisoire);
  return { lot: id, fin, choix, ...(provisoire ? { provisoire: true } : {}) };
};

/** Vrai quand la préparation porte au moins une mesure mesurée sur l'heure murale après redémarrage. */
export const cochesProvisoires = (ligne) =>
  Boolean(ligne) &&
  (Boolean(ligne.repere_rompu) ||
    Boolean(ligne.lot?.provisoire) ||
    Boolean(ligne.fin?.provisoire) ||
    Object.values(ligne.choisis ?? {}).some((choix) => Boolean(choix?.provisoire)));

/** Un choix postérieur au scellement n'a pas de sens : le serveur le refuserait. */
export const choixAnterieurs = (choisis = {}, fin) =>
  Object.values(choisis).every((c) => c.declare <= fin.declare && c.ecoule <= fin.ecoule);

/**
 * Issue d'un refus d'envoi. `purger` : les noms doivent disparaître du téléphone (droit retiré,
 * préparation échue) ; sinon le brouillon reste comparable à l'appel officiel.
 */
export const decisionApresEnvoi = (erreur) => {
  const code = erreur?.code;
  if (erreur?.statut === 401) return { etat: 'attente', code: 'SESSION', purger: false };
  if (code === 'DROIT_RETIRE' || erreur?.statut === 403) return { etat: 'refuse', code: 'DROIT_RETIRE', purger: true };
  if (code === 'REPERE_INDISPONIBLE' || code === 'DELAI_DEPASSE') return { etat: 'refuse', code, purger: true };
  if (['APPEL_MODIFIE', 'HEURE_INCOHERENTE', 'LOT_INCOMPLET', 'LOT_INVALIDE', 'LOT_REUTILISE'].includes(code)) {
    return { etat: 'refuse', code, purger: false };
  }
  return { etat: 'attente', code: code ?? 'RESEAU', purger: false };
};

/** Un brouillon ne s'ouvre plus une fois la session ou la préparation échue. */
export const preparationExpiree = (expireLe, maintenant = Date.now()) => Number(expireLe) <= maintenant;

/** Ce qu'un écran peut montrer d'une préparation, dans l'ordre de priorité des bandeaux. */
export const bandeauDe = ({ etat, code, expireLe }, maintenant = Date.now()) => {
  if (etat === 'refuse') return code ?? 'REFUS';
  if (preparationExpiree(expireLe, maintenant)) return 'EXPIRE';
  if (etat === 'envoye') return 'ENVOYE';
  return null;
};
