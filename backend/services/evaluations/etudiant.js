// Lit uniquement les instantanés actifs du compte étudiant.
import { col, Op } from "sequelize";
import { ContexteEvaluation, PublicationEvaluation, ResultatEvaluation } from "../../models/index.js";
import { aDroit } from "../habilitations/matrice.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { introuvable, pagination, refuse } from "./validation.js";

const attributs = ["id_contexte", "lignes_modules", "moyenne_semestre", "credits_acquis", "decision"];

function publicationsActives(user, filtre = {}) {
    if (!aDroit(user, "notes.lire.siennes")) throw refuse();
    return {
        where: { id_etudiant: user.id_user }, attributes: attributs,
        include: [{
            model: PublicationEvaluation, as: "publication", required: true, attributes: ["id_publication", "publie_le"],
            include: [{
                model: ContexteEvaluation, as: "contexte", required: true,
                where: { id_publication_active: { [Op.eq]: col("publication.id_publication") }, ...filtre },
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
    const resultat = await ResultatEvaluation.findOne({
        ...options, where: { ...options.where, id_contexte: idContexte },
    });
    if (!resultat) throw introuvable();
    return vueEtudiante(resultat);
}
