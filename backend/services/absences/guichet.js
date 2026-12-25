import { Op } from "sequelize";
import { Etudiant, Users } from "../../models/index.js";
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

const RESULTATS_MAX = 20;

/**
 * Recherche d'un étudiant par nom, prénom ou numéro, pour choisir à qui on dépose. Les champs rendus se
 * limitent à ce qu'il faut pour le reconnaître : la liste générale des étudiants (réservée à l'ancien rôle
 * administrateur) rend aussi adresse et téléphone, et un compte de la scolarité n'y entre pas toujours.
 */
export const chercherEtudiants = async (recherche) => {
    const texte = String(recherche ?? "").trim().slice(0, 60);
    if (texte.length < 2) throw new ErreurMetier("Tapez au moins deux lettres", 400, "RECHERCHE_COURTE");
    const motif = { [Op.like]: `%${texte.replace(/[\\%_]/g, "\\$&")}%` };
    const lignes = await Etudiant.findAll({
        attributes: ["id_user", "numero_etudiant"],
        include: [{ model: Users, as: "user", required: true, attributes: ["nom", "prenom"], where: { role: "etudiant", actif: true, anonymise_le: null } }],
        where: { [Op.or]: [{ "$user.nom$": motif }, { "$user.prenom$": motif }, { numero_etudiant: motif }] },
        order: [[{ model: Users, as: "user" }, "nom", "ASC"], [{ model: Users, as: "user" }, "prenom", "ASC"]],
        limit: RESULTATS_MAX,
    });
    return lignes.map((e) => ({ id_user: e.id_user, nom: e.user.nom, prenom: e.user.prenom, numero_etudiant: e.numero_etudiant }));
};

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
