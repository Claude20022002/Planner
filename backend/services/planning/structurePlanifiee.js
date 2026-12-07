/**
 * EDT-01 : une structure (groupe, enseignement, composante) dont la génération a déjà tiré des
 * séances ne change plus, et ces écritures ne se croisent pas avec une génération de la même école.
 * Plan : docs/conception/emploi-du-temps/edt-01-changement-structurel.md (visé le 5 déc.).
 */
import { Op, QueryTypes } from "sequelize";
import { contexteCourant } from "../../contexte/etablissement.js";
import { Affectation, Enseignement, EnseignementGroupe, Groupe } from "../../models/index.js";
import { enTransaction, requete } from "../../models/acces.js";
import { ErreurMetier } from "./enseignements.js";

export const STRUCTURE_DEJA_PLANIFIEE = "STRUCTURE_DEJA_PLANIFIEE";
export const PLANNING_EN_COURS = "PLANNING_EN_COURS";

const MESSAGE_DEJA_PLANIFIEE =
    "Des séances ont déjà été générées pour cette structure. Préparez le changement pour une période à venir. " +
    "Pour corriger une séance, demandez à l'administration d'ouvrir Affectations.";
const MESSAGE_EN_COURS = "Le planning est en cours de mise à jour. Attendez la fin de la mise à jour, puis réessayez.";

// Une écriture attend qu'une autre écriture finisse ; pendant un calcul, elle reçoit le refus après ce délai
const ATTENTE_VERROU_S = 5;

const refusEnCours = () => new ErreurMetier(MESSAGE_EN_COURS, 409, PLANNING_EN_COURS);

// Nommé par base : deux écoles ne se bloquent pas entre elles (64 caractères au plus)
const nomVerrou = () => `${contexteCourant().sequelize.getDatabaseName()}:planning`.slice(0, 64);

/**
 * Prend le verrou de planification de l'école sur une connexion porteuse (une transaction qui ne
 * lit ni n'écrit rien). Rend la fonction qui le libère ; la génération la garde jusqu'à sa fin.
 */
export const prendreVerrouPlanning = async () => {
    const porteur = await enTransaction();
    const nom = nomVerrou();
    try {
        const [{ obtenu }] = await requete("SELECT GET_LOCK(?, ?) AS obtenu", { replacements: [nom, ATTENTE_VERROU_S], type: QueryTypes.SELECT, transaction: porteur });
        if (Number(obtenu) !== 1) throw refusEnCours();
    } catch (erreur) {
        await porteur.rollback().catch(() => {});
        throw erreur;
    }
    let libere = false;
    return async () => {
        if (libere) return;
        libere = true;
        try {
            await requete("SELECT RELEASE_LOCK(?)", { replacements: [nom], type: QueryTypes.SELECT, transaction: porteur });
        } finally {
            await porteur.commit().catch(() => {});
        }
    };
};

/** Fait `travail(transaction)` sous le verrou de l'école, contrôle et écritures dans la même transaction. */
export const ecrireStructure = async (travail) => {
    const liberer = await prendreVerrouPlanning();
    try {
        return await enTransaction((transaction) => travail(transaction));
    } finally {
        await liberer();
    }
};

/** Le groupe, avec ses sous-groupes à toute profondeur (`descendants`) et ses groupes parents (`ascendants`). */
export const lignee = async (idGroupe, { descendants = true, ascendants = false, transaction } = {}) => {
    if (!idGroupe) return [];
    const tous = await Groupe.findAll({ attributes: ["id_groupe", "id_groupe_parent"], transaction });
    const parent = new Map(tous.map((g) => [g.id_groupe, g.id_groupe_parent]));
    const ids = new Set([Number(idGroupe)]);
    for (let ajoute = descendants; ajoute; ) {
        ajoute = false;
        for (const g of tous) {
            if (!ids.has(g.id_groupe) && ids.has(g.id_groupe_parent)) {
                ids.add(g.id_groupe);
                ajoute = true;
            }
        }
    }
    for (let id = parent.get(Number(idGroupe)); ascendants && id && !ids.has(id); id = parent.get(id)) ids.add(id);
    return [...ids];
};

/**
 * Refuse (409, STRUCTURE_DEJA_PLANIFIEE) si une séance générée touche ces groupes, ces enseignements
 * ou ces composantes. Un groupe compte aussi par les enseignements qu'il suit (mutualisés compris),
 * une composante par ses enseignements et par les groupes qui la suivent dans un enseignement
 * mutualisé. Les séances saisies à la main ne comptent pas : leurs refus existants restent.
 */
export const exigerNonPlanifiee = async ({ groupes = [], enseignements = [], composantes = [] }, transaction) => {
    const idsGroupes = [...new Set(groupes.filter(Boolean).map(Number))];
    const idsEnseignements = new Set(enseignements.filter(Boolean).map(Number));
    const lire = async (modele, where) =>
        (await modele.findAll({ where, attributes: ["id_enseignement"], transaction })).forEach((l) => idsEnseignements.add(l.id_enseignement));
    if (composantes.length) {
        await lire(Enseignement, { id_composante: composantes });
        await lire(EnseignementGroupe, { id_composante_origine: composantes });
    }
    if (idsGroupes.length) await lire(EnseignementGroupe, { id_groupe: idsGroupes });

    const ou = [];
    if (idsGroupes.length) ou.push({ id_groupe: idsGroupes });
    if (idsEnseignements.size) ou.push({ id_enseignement: [...idsEnseignements] });
    if (!ou.length) return;
    const generees = await Affectation.count({ where: { is_generated: true, [Op.or]: ou }, transaction });
    if (generees) throw new ErreurMetier(MESSAGE_DEJA_PLANIFIEE, 409, STRUCTURE_DEJA_PLANIFIEE);
};

/** Ni fusion ni découpage d'enseignements dont la génération a tiré des séances, groupes compris. */
export const refuserSiPlanifies = (enseignements, transaction) =>
    exigerNonPlanifiee(
        { enseignements: enseignements.map((e) => e.id_enseignement), groupes: enseignements.flatMap((e) => e.groupes.map((g) => g.id_groupe)) },
        transaction
    );

/** Vrai si une valeur demandée diffère de la valeur enregistrée (nombres et textes comparés tels quels). */
export const change = (avant, demande, champs) =>
    champs.some((champ) => champ in demande && String(demande[champ] ?? "") !== String(avant[champ] ?? ""));
