// Rôle : valider les séances selon les règles de planification de l'école.
import { FUSEAU_ECOLE as FUSEAU } from "../../config/fuseau.js";
import { evaluerRegles } from "../../../shared/planning/verdict/index.js";
import { chargerContexte } from "./contexteAffectation.js";
import { habiller } from "./violationsAffectation.js";

/**
 * Règles d'une séance (phase B). `validerAffectation` renvoie la liste des violations, sans
 * rien écrire : chacune a un code, un message en français, `bloquant` (vrai = la séance est
 * refusée en 409, sauf forçage justifié par l'administration) et parfois la séance en cause.
 *
 * Bloquant : chevauchement de salle, d'enseignant (co-enseignants compris) ou de groupe
 * (hiérarchie promotion > TD > TP et groupes mutualisés compris), jour et grille du créneau,
 * plage interdite déclarée par l'école, capacité, type de salle et équipements, salle hors
 * service, enseignant indisponible (vacataire opt-in, permanent opt-out), trajet entre campus,
 * événement bloquant, maximum d'heures par jour, date passée.
 * Avertissement : dépassement dans la marge de capacité (MOT-14), plage à éviter déclarée par
 * l'école, vœu « à éviter », plafond hebdomadaire, enseignant hors de l'équipe.
 *
 * Depuis EDT-09 (lot D1), les règles elles-mêmes sont dans `shared/planning/verdict` (le même
 * code que le studio exécute dans le navigateur) : ce fichier lit (`contexteAffectation.js`),
 * appelle `evaluerRegles`, puis écrit messages et preuves (`violationsAffectation.js`).
 */

// Séances qui occupent leur créneau (une séance reportée l'occupe à sa nouvelle date)
export { STATUTS_ACTIFS, minutes, jourDe, seChevauchent, evenementConcerne } from "../../../shared/planning/verdict/index.js";
export { retenirDansCache } from "./seancesEnCache.js";

export const aujourdhui = () => new Date().toLocaleDateString("en-CA", { timeZone: FUSEAU });

/**
 * Valide une séance (création ou modification). `seance` : date_seance, id_creneau, id_salle,
 * id_groupe, id_user_enseignant, id_cours, id_enseignement facultatif, id_affectation si elle
 * existe déjà (exclue des comparaisons). Avec `verrouiller`, les lignes de la salle, des
 * enseignants et des groupes sont verrouillées dans `transaction` : deux enregistrements
 * concurrents sur les mêmes ressources passent l'un après l'autre. Avec `cache`, une passe en
 * série (déploiement) ne relit pas ce qui ne change pas (voir `seancesEnCache.js`).
 */
export const validerAffectation = async (seance, { transaction, verrouiller = false, cache = null, avecPreuves = false } = {}) => {
    const { regles, serveur } = await chargerContexte(seance, { transaction, verrouiller, cache });
    const violations = evaluerRegles({ ...regles, aujourdhui: aujourdhui() }).map((v) => habiller(v, serveur, avecPreuves));
    return { violations, bloquant: violations.some((v) => v.bloquant) };
};
