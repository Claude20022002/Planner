// Prépare et fige les appartenances du semestre en conservant les identités historiques.
import { Op, col, fn, where as conditionSql } from "sequelize";
import { ContexteEvaluation, InscriptionEvaluation, InscriptionModuleEvaluation } from "../../models/index.js";
import { lireContexte, modifierContexte, tracer, verifierEtat, verifierRevision } from "./contextes.js";
import { preparerEffectif } from "./groupesEffectif.js";
import { lireMaquette } from "./maquettes.js";
import { libellerAnomalies } from "./identites.js";
import { identifiant, liste, objet, pagination } from "./validation.js";

async function chercherTransferts(contexte, effectif, transaction) {
    const contextes = await ContexteEvaluation.findAll({
        where: { id_contexte: { [Op.ne]: contexte.id_contexte }, id_annee: contexte.id_annee, id_periode: contexte.id_periode,
            [Op.or]: [{ id_filiere: { [Op.ne]: contexte.id_filiere } }, { niveau: { [Op.ne]: contexte.niveau } }] },
        attributes: ["id_contexte"], transaction,
    });
    const inscriptions = await InscriptionEvaluation.findAll({
        where: { id_contexte: contextes.map(({ id_contexte }) => id_contexte), id_etudiant: effectif.map(({ id_etudiant }) => id_etudiant) },
        attributes: ["id_etudiant"], transaction,
    });
    return [...new Set(inscriptions.map(({ id_etudiant }) => id_etudiant))];
}

function memeGroupes(a, b) {
    return JSON.stringify(a) === JSON.stringify(b);
}

async function enregistrer(contexte, effectif, transaction) {
    const id_contexte = contexte.id_contexte;
    const existantes = await InscriptionEvaluation.findAll({ where: { id_contexte }, transaction });
    const parEtudiant = new Map(existantes.map((inscription) => [inscription.id_etudiant, inscription]));
    const modules = await InscriptionModuleEvaluation.findAll({ where: { id_contexte }, transaction });
    const parInscription = new Map();
    for (const ligne of modules) {
        if (!parInscription.has(ligne.id_inscription)) parInscription.set(ligne.id_inscription, new Map());
        parInscription.get(ligne.id_inscription).set(ligne.id_module, ligne);
    }
    for (const { id_etudiant, groupes, modules: rattachements } of effectif) {
        const inscription = parEtudiant.get(id_etudiant)
            ?? await InscriptionEvaluation.create({ id_contexte, id_etudiant, groupes }, { transaction });
        if (!memeGroupes(inscription.groupes, groupes)) await inscription.update({ groupes }, { transaction });
        parEtudiant.delete(id_etudiant);
        const lignes = parInscription.get(inscription.id_inscription);
        for (const rattachement of rattachements) {
            const ligne = lignes?.get(rattachement.id_module);
            if (!ligne) {
                await InscriptionModuleEvaluation.create({
                    id_contexte, id_inscription: inscription.id_inscription, ...rattachement,
                }, { transaction });
            } else if (!memeGroupes(ligne.groupes, rattachement.groupes)) {
                await ligne.update({ groupes: rattachement.groupes }, { transaction });
            }
            lignes?.delete(rattachement.id_module);
        }
    }
    for (const inscription of parEtudiant.values()) {
        if (inscription.groupes.length) await inscription.update({ groupes: [] }, { transaction });
    }
    for (const lignes of parInscription.values()) {
        for (const ligne of lignes.values()) {
            if (ligne.groupes.length) await ligne.update({ groupes: [] }, { transaction });
        }
    }
}

export function actualiserEffectif(user, id, corps) {
    const donnees = objet(corps);
    const transfertsConfirmes = new Set(liste(donnees.transferts_confirmes ?? []).map(identifiant));
    return modifierContexte(user, "notes.effectif.ecrire", id, async (contexte, transaction) => {
        verifierRevision(contexte, donnees.revision);
        verifierEtat(contexte, "brouillon", "saisie_ouverte", "remis");
        const maquette = await lireMaquette(contexte, transaction);
        const { effectif, anomalies } = await preparerEffectif(contexte, maquette, transaction);
        const transferts = await chercherTransferts(contexte, effectif, transaction);
        for (const id_etudiant of transferts.filter((idEtudiant) => !transfertsConfirmes.has(idEtudiant))) {
            anomalies.push({ code: "transfert_a_confirmer", id_etudiant });
        }
        if (anomalies.length) return { enregistre: false, anomalies: await libellerAnomalies(anomalies, maquette, transaction) };
        const avant = await InscriptionModuleEvaluation.findAll({
            where: { id_contexte: id }, attributes: ["id_inscription", "id_module", "groupes"], raw: true, transaction,
        });
        if (contexte.etat === "remis") return { enregistre: false, anomalies: [{ code: "revision_a_rouvrir" }] };
        await enregistrer(contexte, effectif, transaction);
        await tracer(contexte, user, "effectif_rapproche", transaction, {
            avant, apres: { id_maquette: maquette.id_maquette, effectif, transferts },
        });
        return { enregistre: true, nombre_etudiants: effectif.length, anomalies };
    });
}

// La portée et la présence d'une inscription active s'appliquent avant la pagination.
export async function listerEffectif(user, id, query) {
    await lireContexte(user, "notes.lire.gestion", id);
    const { page, limite, offset } = pagination(query);
    const { rows, count } = await InscriptionEvaluation.findAndCountAll({
        where: { id_contexte: id, [Op.and]: [conditionSql(fn("JSON_LENGTH", col("groupes")), { [Op.gt]: 0 })] },
        attributes: ["id_inscription", "id_etudiant", "groupes"], order: [["id_inscription", "ASC"]], limit: limite, offset,
    });
    return { inscriptions: rows, total: count, page, limite };
}
