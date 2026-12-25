// Rôle : regrouper les créneaux bloqués d'une tentative datée par règle, cible et occupation.
import { ligneExplication } from "./preuvesGeneration.js";

/** Chaque ligne décrit toute la tentative et précise les créneaux où la violation a été constatée. */
export const preuvesDeploiement = ({ lecon, date, creneaux, blocages }) => {
    const preuves = new Map();
    const { id_enseignement, module, groupes = [] } = lecon.info;
    const seances = [{ id: lecon.id, date, creneaux: creneaux.map((c) => c.id_creneau) }];
    for (const { creneauId, violation } of blocages) {
        const { code, message, preuve = {}, id_user, id_evenement, id_contrainte, source, id_occupation, id_affectation } = violation;
        const { cibles = [], occupation, ...details } = preuve;
        const faits = { ...details, id_contrainte, id_affectation, occupation: occupation ?? (source ? { source, id: id_occupation } : undefined) };
        const ressources = [
            { type: "enseignement", id: id_enseignement, libelle: module },
            ...cibles,
            ...(id_user == null ? [] : [{ type: "enseignant", id: id_user }]),
            ...(id_evenement == null ? [] : [{ type: "evenement", id: id_evenement }]),
        ];
        const cle = JSON.stringify([code, ressources, faits]);
        if (!preuves.has(cle)) {
            const toutes = new Map([...ressources, ...groupes].map((cible) => [`${cible.type}:${cible.id}`, cible]));
            preuves.set(cle, ligneExplication(code, {
                source: "deploiement", cibles: [...toutes.values()], seances, faits: { ...faits, message, creneauxBloques: [] },
            }));
        }
        const bloques = preuves.get(cle).faits.creneauxBloques;
        if (!bloques.includes(creneauId)) bloques.push(creneauId);
    }
    return [...preuves.values()];
};
