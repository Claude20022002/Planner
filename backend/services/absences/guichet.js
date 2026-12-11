import { Users } from "../../models/index.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { absencesDe } from "./etatAbsence.js";
import { deposerPour } from "./depot.js";

/**
 * Guichet de la scolarité (VSC-03a, lot 3, question 12 du plan) : l'étudiant sans téléphone remet son
 * papier, la scolarité le photographie ou le scanne et le dépose à sa place. Mêmes contrôles de fichier
 * et mêmes plafonds que le dépôt de l'étudiant ; seul le délai ne s'applique pas, car seule la scolarité
 * peut justifier une absence passé le délai. Le dépôt reste « en attente » : il se décide ensuite comme
 * les autres, sous le nom de celui qui décide.
 */

/** « 7 » → 7 ; tout autre texte donne 400. */
export const lireEtudiant = (valeur) => {
    const id = Number(valeur);
    if (!Number.isInteger(id) || id <= 0) throw new ErreurMetier("Choisissez un étudiant", 400, "ETUDIANT_INVALIDE");
    return id;
};

/** L'étudiant existe, a un compte actif d'étudiant et n'est pas anonymisé : sinon 404, sans dire lequel. */
const etudiantOuErreur = async (id) => {
    const etudiant = await Users.findOne({ where: { id_user: id, role: "etudiant", actif: true, anonymise_le: null }, attributes: ["id_user"] });
    if (!etudiant) throw new ErreurMetier("Étudiant introuvable", 404, "ETUDIANT_INTROUVABLE");
    return etudiant.id_user;
};

/**
 * Les absences d'un étudiant, vues par la scolarité : le même calcul que pour l'étudiant, sans le délai
 * (la scolarité peut déposer pour toute absence qui n'est ni justifiée ni déjà en attente) et sans
 * le motif de refus, qui n'a pas à circuler ici.
 */
export const absencesAuGuichet = async (etudiant, periode) => {
    const id = await etudiantOuErreur(lireEtudiant(etudiant));
    const absences = await absencesDe(id, periode);
    return absences.map(({ motif_refus: _motif, ...absence }) => ({ ...absence, peut_deposer: !["justifiee", "en_attente"].includes(absence.etat) }));
};

/** Dépôt à la place de l'étudiant, sans délai. */
export const deposerAuGuichet = async (user, { etudiant, seances, fichier }, contexte = null) => {
    const id = await etudiantOuErreur(lireEtudiant(etudiant));
    return deposerPour(id, user, { seances, fichier }, contexte, { sansDelai: true });
};
