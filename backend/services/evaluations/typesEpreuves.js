// Gère le catalogue de types d'épreuve dans la base de l'école courante.
import { Transaction, UniqueConstraintError } from "sequelize";
import { enTransaction } from "../../models/acces.js";
import { TypeEpreuveEvaluation } from "../../models/index.js";
import { aDroit } from "../habilitations/matrice.js";
import { booleen, conflit, introuvable, invalide, liste, objet, refuse, texte } from "./validation.js";

const DROIT = "parametres.modifier";
const ordreLecture = [["ordre", "ASC"], ["id_type_epreuve", "ASC"]];
const normaliser = (libelle) => libelle.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/\s+/g, " ");
const vue = ({ id_type_epreuve, code, libelle, ordre, actif }) => ({ id_type_epreuve, code, libelle, ordre, actif });

function validerType(valeur, avecCode) {
    const donnees = objet(valeur);
    const { ordre } = donnees;
    if (!Number.isInteger(ordre) || ordre < 0 || ordre > 4294967295) throw invalide("Ordre de type invalide.");
    const type = { libelle: texte(donnees.libelle, 255), ordre, actif: booleen(donnees.actif ?? true) };
    if (avecCode) {
        const code = texte(donnees.code, 80);
        if (!/^[a-z0-9]+(?:_[a-z0-9]+)*$/.test(code)) throw invalide("Code de type invalide.");
        type.code = code;
    }
    return type;
}

function verifierLibelles(types) {
    const actifs = types.filter(({ actif }) => actif).map(({ libelle }) => normaliser(libelle));
    if (new Set(actifs).size !== actifs.length) throw conflit("Un type actif porte déjà ce libellé.");
}

function droitCatalogue(user) {
    if (!aDroit(user, DROIT)) throw refuse();
}

async function modifierCatalogue(user, operation) {
    droitCatalogue(user);
    for (let essai = 0; ; essai += 1) {
        try {
            return await enTransaction({ isolationLevel: Transaction.ISOLATION_LEVELS.REPEATABLE_READ }, async (transaction) => {
                // Le balayage verrouille aussi les intervalles d'insertion du catalogue.
                const lignes = await TypeEpreuveEvaluation.findAll({
                    order: [["id_type_epreuve", "ASC"]], lock: transaction.LOCK.UPDATE, transaction,
                });
                return operation(lignes, transaction);
            });
        } catch (erreur) {
            if (erreur instanceof UniqueConstraintError) throw conflit("Ce code de type existe déjà.");
            if (erreur.parent?.code !== "ER_LOCK_DEADLOCK") throw erreur;
            if (essai >= 2) throw conflit("Le catalogue est en cours de modification. Réessayez.");
        }
    }
}

export async function listerTypesActifs() {
    const types = await TypeEpreuveEvaluation.findAll({ where: { actif: true }, order: ordreLecture });
    return { types: types.map(vue) };
}

export async function lireCatalogue(user) {
    droitCatalogue(user);
    const types = await TypeEpreuveEvaluation.findAll({ order: ordreLecture });
    return { types: types.map(vue) };
}

export function initialiserCatalogue(user, corps) {
    const types = liste(objet(corps).types).map((type) => validerType(type, true));
    if (!types.length || new Set(types.map(({ code }) => code)).size !== types.length) {
        throw invalide("Fournissez des types avec des codes distincts.");
    }
    verifierLibelles(types);
    return modifierCatalogue(user, async (lignes, transaction) => {
        if (!lignes.length) await TypeEpreuveEvaluation.bulkCreate(types, { transaction });
        const catalogue = await TypeEpreuveEvaluation.findAll({ order: ordreLecture, transaction });
        return { types: catalogue.map(vue) };
    });
}

export function ajouterType(user, corps) {
    const type = validerType(corps, true);
    return modifierCatalogue(user, async (lignes, transaction) => {
        verifierLibelles([...lignes, type]);
        return vue(await TypeEpreuveEvaluation.create(type, { transaction }));
    });
}

export function modifierType(user, id, corps) {
    const type = validerType(corps, false);
    return modifierCatalogue(user, async (lignes, transaction) => {
        const ligne = lignes.find(({ id_type_epreuve }) => id_type_epreuve === id);
        if (!ligne) throw introuvable();
        if (corps.code !== undefined && corps.code !== ligne.code) throw invalide("Le code d'un type est permanent.");
        verifierLibelles([...lignes.filter((autre) => autre !== ligne), type]);
        return vue(await ligne.update(type, { transaction }));
    });
}
