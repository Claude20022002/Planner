// Lit uniquement les instantanés actifs du compte étudiant.
import { col, Op, Transaction } from "sequelize";
import { enTransaction } from "../../models/acces.js";
import { ContexteEvaluation, EpreuvePublieeEvaluation, PublicationEvaluation, ResultatEvaluation } from "../../models/index.js";
import { aDroit } from "../habilitations/matrice.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { introuvable, pagination, refuse } from "./validation.js";

const attributs = ["id_contexte", "lignes_modules", "moyenne_semestre", "credits_acquis", "decision"];

function publicationsActives(user, filtre = {}, alias = "publication") {
    if (!aDroit(user, "notes.lire.siennes")) throw refuse();
    return {
        where: { id_etudiant: user.id_user }, attributes: attributs,
        include: [{
            model: PublicationEvaluation, as: "publication", required: true, attributes: ["id_publication", "publie_le"],
            include: [{
                model: ContexteEvaluation, as: "contexte", required: true,
                where: { id_publication_active: { [Op.eq]: col(`${alias}.id_publication`) }, ...filtre },
                attributes: ["id_annee", "id_periode", "id_filiere", "niveau", "semestre_cursus"],
            }],
        }],
        subQuery: false, logging: false,
    };
}

// Entier positif borné à un INT signé : une valeur hors de là répond 400, jamais une erreur SQL.
function entierPositif(valeur) {
    if (
        Array.isArray(valeur) || !["string", "number"].includes(typeof valeur) || !/^\d{1,10}$/.test(String(valeur))
        || Number(valeur) < 1 || Number(valeur) > 2147483647
    ) {
        throw new ErreurMetier("Le filtre d'année ou de semestre est invalide.", 400, "FILTRE_INVALIDE");
    }
    return Number(valeur);
}

function filtreDemande(query) {
    const filtre = {};
    if (query?.annee !== undefined) filtre.id_annee = entierPositif(query.annee);
    if (query?.periode !== undefined) filtre.id_periode = entierPositif(query.periode);
    return filtre;
}

function vueEtudiante(resultat) {
    const { id_contexte, moyenne_semestre, credits_acquis, decision, lignes_modules, publication } = resultat;
    const { id_annee, id_periode, id_filiere, niveau, semestre_cursus } = publication.contexte;
    return {
        id_contexte, id_annee, id_periode, id_filiere, niveau, semestre_cursus, publie_le: publication.publie_le,
        moyenne_semestre, credits_acquis, decision,
        lignes_modules: lignes_modules.map(({ id_module, libelle, moyenne, credits_acquis, etat }) => ({
            id_module, libelle, moyenne, credits_acquis, etat,
        })),
    };
}

export async function listerPublicationsEtudiant(user, query) {
    const filtre = filtreDemande(query);
    const { page, limite, offset } = pagination(query);
    const { rows, count } = await ResultatEvaluation.findAndCountAll({
        ...publicationsActives(user, filtre), order: [["id_contexte", "DESC"]], limit: limite, offset,
    });
    return { publications: rows.map(vueEtudiante), total: count, page, limite };
}

export async function lirePublicationEtudiant(user, idContexte) {
    const options = publicationsActives(user);
    return enTransaction({ isolationLevel: Transaction.ISOLATION_LEVELS.REPEATABLE_READ, readOnly: true }, async (transaction) => {
        const resultat = await ResultatEvaluation.findOne({
            ...options, where: { ...options.where, id_contexte: idContexte },
            attributes: [...attributs, "id_resultat", "lignes_unites", "echelle_publiee"], transaction,
        });
        if (!resultat) throw introuvable();
        const vue = vueEtudiante(resultat);
        if (resultat.lignes_unites == null) return vue;
        const epreuves = await EpreuvePublieeEvaluation.findAll({
            where: { id_resultat: resultat.id_resultat }, order: [["id_epreuve_publiee", "ASC"]],
            transaction, logging: false,
        });
        return { ...vue, format: "unites", echelle: resultat.echelle_publiee, unites: vueUnites(resultat, epreuves) };
    });
}

function vueEpreuve({ id_epreuve, libelle, type, date, tentative, etat, note, bareme, note_retenue }) {
    return { id_epreuve, libelle, type, date, tentative, etat, note, bareme, ...(note_retenue != null && { note_retenue }) };
}

function vueUnites(resultat, epreuves) {
    const modules = new Map(resultat.lignes_modules.map((ligne) => [ligne.id_module, ligne]));
    const parMatiere = new Map();
    for (const epreuve of epreuves) {
        if (!parMatiere.has(epreuve.id_module)) parMatiere.set(epreuve.id_module, []);
        parMatiere.get(epreuve.id_module).push(vueEpreuve(epreuve));
    }
    return resultat.lignes_unites.map(({ id_unite, libelle, moyenne, credits, credits_acquis, etat, matieres }) => ({
        id_unite, libelle, moyenne, credits, credits_acquis, etat,
        matieres: matieres.map((id) => {
            const { id_module, libelle, moyenne, etat } = modules.get(id);
            return { id_module, libelle, moyenne, etat, epreuves: parMatiere.get(id) ?? [] };
        }),
    }));
}

export function listerEpreuvesEtudiant(user, query) {
    const filtre = filtreDemande(query);
    const { where, include } = publicationsActives(user, filtre, "resultat->publication");
    const { page, limite, offset } = pagination(query);
    return enTransaction({ isolationLevel: Transaction.ISOLATION_LEVELS.REPEATABLE_READ, readOnly: true }, async (transaction) => {
        const { rows, count } = await EpreuvePublieeEvaluation.findAndCountAll({
            include: [{ model: ResultatEvaluation, as: "resultat", required: true, where, include, attributes: ["id_contexte"] }],
            order: [["date", "DESC"], ["id_epreuve_publiee", "DESC"]], limit: limite, offset,
            subQuery: false, transaction, logging: false,
        });
        const epreuves = rows.map((ligne) => ({
            ...vueEpreuve(ligne), id_unite: ligne.id_unite, id_module: ligne.id_module,
            libelle_unite: ligne.libelle_unite, libelle_matiere: ligne.libelle_matiere,
            id_contexte: ligne.resultat.id_contexte,
        }));
        return { epreuves, total: count, page, limite };
    });
}
