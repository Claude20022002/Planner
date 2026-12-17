// Contrôle la portée et sérialise les écritures d'un contexte d'évaluation.
import { UniqueConstraintError } from "sequelize";
import { anneeDepuisNiveau, periodeDuSemestre } from "../../config/referentiel.js";
import { ContexteEvaluation, Filiere, HistoriqueEvaluation, Periode } from "../../models/index.js";
import { enTransaction } from "../../models/acces.js";
import { aDroit, droitSansPortee } from "../habilitations/matrice.js";
import { conditionPortee, objetDansPortee } from "../habilitations/portee.js";
import { conflit, identifiant, introuvable, invalide, objet, pagination, refuse, texte } from "./validation.js";

export function couvreContexte(user, droit, contexte) {
    return droitSansPortee(user, droit) || objetDansPortee(user, [contexte], droit);
}

export async function couvreContexteEnBase(user, droit, contexte, transaction) {
    if (droitSansPortee(user, droit)) return true;
    const filiere = await Filiere.findByPk(contexte.id_filiere, { attributes: ["cycle"], transaction });
    return couvreContexte(user, droit, { ...contexte.get(), cycle: filiere?.cycle });
}

export async function lireContexte(user, droit, id, { transaction, verrou = false, portee = true } = {}) {
    if (!aDroit(user, droit)) throw refuse();
    const contexte = await ContexteEvaluation.findByPk(id, {
        transaction, ...(verrou && { lock: transaction.LOCK.UPDATE }),
    });
    if (!contexte) throw introuvable();
    if (portee && !(await couvreContexteEnBase(user, droit, contexte, transaction))) throw introuvable();
    return contexte;
}

export function modifierContexte(user, droit, id, operation, options = {}) {
    return enTransaction(async (transaction) => {
        const contexte = await lireContexte(user, droit, id, { transaction, verrou: true, ...options });
        return operation(contexte, transaction);
    });
}

export function verifierRevision(contexte, revision) {
    if (contexte.revision !== identifiant(revision)) {
        throw conflit("La révision a changé. Rechargez le semestre.", "revision_obsolete");
    }
}

export function verifierEtat(contexte, ...etats) {
    if (!etats.includes(contexte.etat)) throw conflit("Cette action est indisponible à cette étape du semestre.");
}

export function tracer(contexte, user, action, transaction, details = {}) {
    return HistoriqueEvaluation.create({
        id_contexte: contexte.id_contexte, revision: contexte.revision,
        id_acteur: user.id_user, action, le: new Date(), ...details,
    }, { transaction, logging: false });
}

export function verifierSemestre(niveau, semestre, codePeriode) {
    const match = /^S([1-9]\d*)$/.exec(semestre);
    if (!match || Math.ceil(Number(match[1]) / 2) !== anneeDepuisNiveau(niveau) || periodeDuSemestre(semestre) !== codePeriode) {
        throw invalide("Le semestre de cursus ne correspond pas au niveau et à la période.");
    }
}

export async function creerContexte(user, corps) {
    const droit = "notes.maquette.ecrire";
    if (!aDroit(user, droit)) throw refuse();
    const donnees = objet(corps);
    const id_annee = identifiant(donnees.id_annee);
    const id_periode = identifiant(donnees.id_periode);
    const id_filiere = identifiant(donnees.id_filiere);
    const niveau = texte(donnees.niveau, 255);
    const semestre_cursus = texte(donnees.semestre_cursus, 32).toUpperCase();
    try {
        return await enTransaction(async (transaction) => {
            const filiere = await Filiere.findByPk(id_filiere, { transaction });
            if (!filiere || !couvreContexte(user, droit, { id_filiere, niveau, cycle: filiere.cycle })) throw introuvable();
            const periode = await Periode.findOne({ where: { id_periode, id_annee }, transaction });
            if (!periode) throw invalide("La période doit appartenir à l'année sélectionnée.");
            verifierSemestre(niveau, semestre_cursus, periode.code);
            const contexte = await ContexteEvaluation.create({ id_annee, id_periode, id_filiere, niveau, semestre_cursus }, { transaction });
            await tracer(contexte, user, "contexte_cree", transaction);
            return contexte;
        });
    } catch (erreur) {
        if (erreur instanceof UniqueConstraintError) throw conflit("Ce contexte existe déjà.");
        throw erreur;
    }
}

export async function listerContextes(user, query) {
    const droit = "notes.lire.gestion";
    if (!aDroit(user, droit)) throw refuse();
    const { page, limite, offset } = pagination(query);
    const where = droitSansPortee(user, droit) ? {} : await conditionPortee(user, { droit });
    const { rows, count } = await ContexteEvaluation.findAndCountAll({
        where, order: [["id_contexte", "DESC"]], limit: limite, offset,
    });
    return { contextes: rows, total: count, page, limite };
}
