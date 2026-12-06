import { STATUTS_ENSEIGNANT } from "../../config/referentiel.js";

/**
 * Validation d'une ligne d'import d'enseignants, avant toute écriture en base :
 * spécialité et département obligatoires, colonnes facultatives contrôlées.
 */

const nombreOuNull = (valeur) =>
    valeur === undefined || valeur === null || String(valeur).trim() === "" || Number.isNaN(Number(valeur)) ? null : Number(valeur);

const colonnesP3Import = (ligne) => {
    const statut = String(ligne.statut || "").trim().toLowerCase();
    if (statut && !STATUTS_ENSEIGNANT.includes(statut)) {
        throw new Error(`Statut inconnu : ${ligne.statut} (permanent ou vacataire)`);
    }
    return {
        ...(statut && { statut }),
        service_annuel_heures: nombreOuNull(ligne.service_annuel_heures),
        max_heures_semaine: nombreOuNull(ligne.max_heures_semaine),
        entreprise: String(ligne.entreprise || "").trim() || null,
    };
};

/**
 * Renvoie { erreur } si la ligne est refusée, sinon la spécialité, le département
 * (tous deux rognés) et les colonnes facultatives prêtes à enregistrer.
 */
export const verifierLigne = (ligne) => {
    const specialite = String(ligne?.specialite ?? "").trim();
    const departement = String(ligne?.departement ?? "").trim();
    const manquants = [];
    if (!specialite) manquants.push("spécialité");
    if (!departement) manquants.push("département");
    if (manquants.length > 0) {
        return { erreur: `Champs requis manquants : ${manquants.join(", ")}` };
    }
    return { specialite, departement, colonnes: colonnesP3Import(ligne) };
};
