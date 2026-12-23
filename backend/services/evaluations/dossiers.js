// Assemble les inscriptions actives et les tentatives de la révision courante.
import { InscriptionEvaluation, InscriptionModuleEvaluation, NoteEvaluation } from "../../models/index.js";
import { lireMaquette } from "./maquettes.js";

export const cleTentative = (idInscription, idEpreuve, tentative) => `${idInscription}:${idEpreuve}:${tentative}`;

export async function lireDossiers(contexte, transaction) {
    const maquette = await lireMaquette(contexte, transaction);
    const lignes = await InscriptionModuleEvaluation.findAll({
        where: { id_contexte: contexte.id_contexte, id_module: maquette.modules.map((module) => module.id_module) },
        include: [{ model: InscriptionEvaluation, as: "inscription", required: true, attributes: ["id_inscription", "id_etudiant"] }],
        order: [["id_inscription", "ASC"], ["id_module", "ASC"]],
        transaction,
    });
    const inscriptions = lignes.filter((ligne) => ligne.groupes.length > 0);
    const notes = await NoteEvaluation.findAll({
        where: { id_inscription_module: inscriptions.map((ligne) => ligne.id_inscription_module), revision: contexte.revision },
        raw: true, transaction, logging: false,
    });
    const tentatives = new Map(notes.map((note) => [
        cleTentative(note.id_inscription_module, note.id_epreuve, note.tentative), note,
    ]));
    return { maquette, inscriptions, tentatives };
}

export function tentativesEpreuve(inscription, epreuve, tentatives) {
    const cle = (rang) => cleTentative(inscription.id_inscription_module, epreuve.id_epreuve, rang);
    return { premiere: tentatives.get(cle(1)), rattrapage: tentatives.get(cle(2)) };
}

export function saisieTerminee(inscription, epreuve, tentatives) {
    const { premiere, rattrapage } = tentativesEpreuve(inscription, epreuve, tentatives);
    return (!epreuve.obligatoire || (premiere && premiere.etat !== "a_saisir"))
        && (!rattrapage || rattrapage.etat !== "a_saisir");
}
