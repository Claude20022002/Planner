/**
 * Problèmes tenus par les données de la période (EDT-09 P2, plan § 4.2) : enseignements sans
 * enseignant, vacataires sans disponibilité, demandes de report en attente. Mêmes règles que la
 * préparation (`etapesFiliere` de `preparation.js`). Module pur ; jamais le motif d'une demande.
 */

/** Un enseignement est pourvu quand il a un enseignant principal qui a accepté. */
const estPourvu = (e) => e.services.some((s) => s.role === "principal" && s.statut_service === "accepte");

/** Enseignements sans enseignant : « propose » si un service attend une réponse, sinon « aucun ». */
export const enseignementsSansEnseignant = (enseignements) =>
    enseignements.filter((e) => !estPourvu(e)).map((e) => {
        const etat = e.services.some((s) => s.statut_service === "propose") ? "propose" : "aucun";
        return {
            id: `sans_enseignant:enseignement:${e.id_enseignement}`, section: "enseignements_sans_enseignant", code: "sans_enseignant",
            ressource: { type: "enseignement", id: e.id_enseignement }, seances: [], groupes: e.groupes,
            sous_groupes: [{ cle: "etat", id: etat }],
        };
    });

/**
 * Vacataires engagés sur la période (service non refusé) sans aucune disponibilité déclarée.
 * @param {object[]} enseignements avec `services`
 * @param {number[]} vacataires identifiants des enseignants vacataires
 * @param {Set<number>} declarants enseignants qui ont au moins une disponibilité sur la période
 */
export const disponibilitesManquantes = (enseignements, vacataires, declarants) => {
    const estVacataire = new Set(vacataires);
    const parEnseignant = new Map();
    for (const e of enseignements) {
        for (const s of e.services) {
            if (s.statut_service === "refuse" || !estVacataire.has(s.id_user) || declarants.has(s.id_user)) continue;
            if (!parEnseignant.has(s.id_user)) parEnseignant.set(s.id_user, { enseignements: new Set(), groupes: new Set() });
            parEnseignant.get(s.id_user).enseignements.add(e.id_enseignement);
            for (const g of e.groupes) parEnseignant.get(s.id_user).groupes.add(g);
        }
    }
    return [...parEnseignant].map(([idUser, { enseignements: ids, groupes }]) => ({
        id: `disponibilite_manquante:enseignant:${idUser}`, section: "disponibilites_manquantes", code: "disponibilite_manquante",
        ressource: { type: "enseignant", id: idUser }, seances: [], groupes: [...groupes],
        sous_groupes: [...ids].sort((a, b) => a - b).map((id) => ({ cle: "enseignement", id })),
    }));
};

/** États d'une demande de report qui attendent quelqu'un. */
export const ETATS_EN_ATTENTE = ["en_attente", "a_confirmer"];

/**
 * Demandes de report en attente : une par demande, avec sa séance et son état.
 * @param {object[]} demandes [{ id_demande, statut_demande, id_affectation, id_user_enseignant, id_groupe }]
 */
export const demandesEnAttente = (demandes) =>
    demandes.filter((d) => ETATS_EN_ATTENTE.includes(d.statut_demande)).map((d) => ({
        id: `demande_report:demande:${d.id_demande}`, section: "demandes_report", code: "demande_report",
        ressource: { type: "enseignant", id: d.id_user_enseignant }, id_demande: d.id_demande,
        seances: [d.id_affectation], groupes: d.id_groupe ? [d.id_groupe] : [],
        sous_groupes: [{ cle: "etat", id: d.statut_demande }],
    }));
