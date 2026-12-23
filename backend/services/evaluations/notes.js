// Valide et écrit les notes d'un mandat dans une révision de saisie ouverte.
import { Op, col, fn, where as conditionSql } from "sequelize";
import { Etudiant, InscriptionEvaluation, InscriptionModuleEvaluation, NoteEvaluation, Users } from "../../models/index.js";
import { lireContexte, modifierContexte, tracer, verifierEtat, verifierRevision } from "./contextes.js";
import { trouverMandat } from "./mandats.js";
import { lireMaquette } from "./maquettes.js";
import { remisesCourantes } from "./remises.js";
import { conflit, decimal, identifiant, introuvable, invalide, objet, pagination, texte } from "./validation.js";

const ETATS = ["a_saisir", "absent", "note"];
const CHAMPS_NOTE = ["id_note", "id_inscription_module", "id_epreuve", "tentative", "etat", "valeur", "motif_absence"];

export function validerNote(corps, epreuve) {
    const { etat, valeur, motif_absence, tentative: numero } = objet(corps);
    const tentative = identifiant(numero);
    if (tentative > 2 || (tentative === 2 && !epreuve.regle_rattrapage)) throw invalide("Cette tentative n'est pas autorisée.");
    if (!ETATS.includes(etat) || (etat !== "note" && valeur != null) || (etat !== "absent" && motif_absence != null)) {
        throw invalide("L'état, la valeur et le motif de la note doivent concorder.");
    }
    return {
        tentative, etat,
        valeur: etat === "note" ? decimal(valeur, { maximum: epreuve.bareme }) : null,
        motif_absence: motif_absence == null ? null : texte(motif_absence, 80),
    };
}

export function conditionGroupe(idGroupe) {
    return conditionSql(fn("JSON_CONTAINS", col("InscriptionModuleEvaluation.groupes"), JSON.stringify(idGroupe)), 1);
}

export function trouverNote(where, transaction) {
    return NoteEvaluation.findOne({ where, transaction, logging: false });
}

function cleNote(contexte, epreuve, inscription) {
    return { id_module: epreuve.id_module, id_inscription_module: inscription, id_epreuve: epreuve.id_epreuve, revision: contexte.revision };
}

function vueNote(note) {
    return Object.fromEntries(CHAMPS_NOTE.map((champ) => [champ, note[champ]]));
}

async function epreuveActive(contexte, mandat, transaction) {
    const maquette = await lireMaquette(contexte, transaction);
    if (mandat.epreuve.module.id_maquette !== maquette.id_maquette) throw introuvable();
    return mandat.epreuve;
}

export async function lireSaisieMandat(user, id, idMandat, query) {
    const contexte = await lireContexte(user, "notes.saisir", id);
    const mandat = await trouverMandat(contexte, idMandat, undefined, { user, actif: true });
    verifierEtat(contexte, "saisie_ouverte", "remis", "delibere");
    const epreuve = await epreuveActive(contexte, mandat);
    const { page, limite, offset } = pagination(query);
    const { rows, count } = await InscriptionModuleEvaluation.findAndCountAll({
        where: { id_contexte: id, id_module: epreuve.id_module, [Op.and]: [conditionGroupe(mandat.id_groupe)] },
        include: [{
            model: InscriptionEvaluation, as: "inscription", required: true, attributes: ["id_etudiant"],
            include: [{
                model: Etudiant, as: "etudiant", required: true, attributes: ["id_user"],
                include: [{ model: Users, as: "user", required: true, attributes: ["nom", "prenom"] }],
            }],
        }],
        attributes: ["id_inscription_module"], order: [["id_inscription_module", "ASC"]], limit: limite, offset,
    });
    const notes = await NoteEvaluation.findAll({
        where: { id_inscription_module: rows.map((ligne) => ligne.id_inscription_module), id_epreuve: epreuve.id_epreuve, revision: contexte.revision },
        logging: false,
    });
    return {
        revision: contexte.revision, etat: contexte.etat, bareme: epreuve.bareme, epreuve: epreuve.libelle, total: count, page, limite,
        inscriptions: rows.map((ligne) => ({
            id_inscription_module: ligne.id_inscription_module, id_etudiant: ligne.inscription.id_etudiant,
            nom: ligne.inscription.etudiant.user.nom, prenom: ligne.inscription.etudiant.user.prenom,
            notes: notes.filter((note) => note.id_inscription_module === ligne.id_inscription_module).map(vueNote),
        })),
    };
}

export function saisirNote(user, id, idMandat, idInscription, corps) {
    return modifierContexte(user, "notes.saisir", id, async (contexte, transaction) => {
        const mandat = await trouverMandat(contexte, idMandat, transaction, { user, actif: true });
        const epreuve = await epreuveActive(contexte, mandat, transaction);
        const inscription = await InscriptionModuleEvaluation.findOne({
            where: { id_inscription_module: idInscription, id_contexte: id, id_module: epreuve.id_module },
            transaction,
        });
        if (!inscription?.groupes.includes(mandat.id_groupe)) throw introuvable();
        verifierRevision(contexte, objet(corps).revision);
        verifierEtat(contexte, "saisie_ouverte");
        const remises = await remisesCourantes(contexte, transaction);
        if (remises.some((remise) => remise.id_epreuve === epreuve.id_epreuve && inscription.groupes.includes(remise.id_groupe))) {
            throw conflit("La note fait partie d'un mandat déjà remis.");
        }
        const note = validerNote(corps, epreuve);
        const cle = cleNote(contexte, epreuve, idInscription);
        if (note.tentative === 2) {
            const premiere = await trouverNote({ ...cle, tentative: 1 }, transaction);
            if (!premiere || premiere.etat === "a_saisir") throw conflit("Terminez la première tentative avant le rattrapage.");
        }
        if (note.tentative === 1 && note.etat === "a_saisir" && await trouverNote({ ...cle, tentative: 2 }, transaction)) {
            throw conflit("Le rattrapage est déjà ouvert pour cette épreuve.");
        }
        const existante = await trouverNote({ ...cle, tentative: note.tentative }, transaction);
        const avant = existante ? vueNote(existante) : null;
        const donnees = { ...note, saisi_par: user.id_user, saisi_le: new Date() };
        const options = { transaction, logging: false };
        const resultat = existante ? await existante.update(donnees, options) : await NoteEvaluation.create({ ...cle, ...donnees }, options);
        const apres = vueNote(resultat);
        await tracer(contexte, user, "note_saisie", transaction, { avant, apres });
        return apres;
    });
}
