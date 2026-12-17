// Attribue et contrôle les mandats actifs par épreuve et groupe.
import { Op, UniqueConstraintError } from "sequelize";
import { EpreuveEvaluation, Groupe, MandatEvaluation, ModuleEvaluation, Users } from "../../models/index.js";
import { aDroit } from "../habilitations/matrice.js";
import { inclureHabilitations } from "../habilitations/roles.js";
import { couvreContexteEnBase, lireContexte, modifierContexte, tracer, verifierEtat, verifierRevision } from "./contextes.js";
import { listerGroupesMandatables } from "./groupesEffectif.js";
import { lireMaquette } from "./maquettes.js";
import { identitesComptes, nomsGroupes } from "./identites.js";
import { conflit, identifiant, introuvable, invalide, objet, pagination, refuse } from "./validation.js";

export function conditionMandatActif(maintenant = new Date()) {
    return {
        commence_le: { [Op.lte]: maintenant }, termine_le: { [Op.gt]: maintenant },
        termine_par: null,
    };
}

function expiration(valeur, maintenant) {
    if (typeof valeur !== "string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/.test(valeur)) {
        throw invalide("Indiquez une date de fin au format UTC.");
    }
    const date = new Date(valeur);
    if (!Number.isFinite(date.getTime()) || date <= maintenant || date.toISOString().replace(".000Z", "Z") !== valeur.replace(".000Z", "Z")) {
        throw invalide("La fin du mandat doit être une date future valide.");
    }
    date.setUTCMilliseconds(0);
    if (date <= maintenant) throw invalide("La fin du mandat doit être une date future valide.");
    return date;
}

export async function trouverMandat(contexte, idMandat, transaction, { user, actif = false } = {}) {
    const where = {
        id_mandat: idMandat, ...(user && { id_user: user.id_user }), ...(actif && conditionMandatActif()),
    };
    const mandat = await MandatEvaluation.findOne({ where, transaction, include: [{
        model: EpreuveEvaluation, as: "epreuve", required: true,
        include: [{ model: ModuleEvaluation, as: "module", required: true, where: { id_contexte: contexte.id_contexte } }],
    }] });
    if (!mandat) throw introuvable();
    return mandat;
}

export function accorderMandat(user, id, corps) {
    const donnees = objet(corps);
    const id_epreuve = identifiant(donnees.id_epreuve);
    const id_groupe = identifiant(donnees.id_groupe);
    const id_user = identifiant(donnees.id_user);
    return modifierContexte(user, "notes.mandats.gerer", id, async (contexte, transaction) => {
        verifierRevision(contexte, donnees.revision);
        verifierEtat(contexte, "brouillon", "saisie_ouverte");
        const maintenant = new Date();
        const fin = expiration(donnees.termine_le, maintenant);
        const maquette = await lireMaquette(contexte, transaction);
        const groupe = await Groupe.findOne({
            where: { id_groupe, id_annee: contexte.id_annee, id_filiere: contexte.id_filiere, niveau: contexte.niveau }, transaction,
        });
        if (!groupe || !maquette.modules.some((module) => module.epreuves.some((epreuve) => epreuve.id_epreuve === id_epreuve))) {
            throw introuvable();
        }
        const compte = await Users.findByPk(id_user, { include: inclureHabilitations(), transaction });
        if (!compte?.actif || !aDroit(compte, "notes.saisir")) throw invalide("Ce compte ne peut pas recevoir un mandat de saisie.");
        const cible = { id_epreuve, id_groupe, id_user };
        const precedent = await MandatEvaluation.findOne({ where: { ...cible, ...conditionMandatActif(maintenant) }, transaction });
        if (precedent) throw conflit("Un mandat actif existe déjà pour ce compte, cette épreuve et ce groupe.");
        let mandat;
        try {
            mandat = await MandatEvaluation.create({
                ...cible, accorde_par: user.id_user, commence_le: maintenant, termine_le: fin,
            }, { transaction });
        } catch (erreur) {
            if (erreur instanceof UniqueConstraintError) throw conflit("Un mandat vient d'être modifié. Réessayez.");
            throw erreur;
        }
        await tracer(contexte, user, "mandat_accorde", transaction, { apres: { id_mandat: mandat.id_mandat, ...cible, termine_le: fin } });
        return { ...mandat.get({ plain: true }), prenom: compte.prenom, nom: compte.nom };
    });
}

export function retirerMandat(user, id, idMandat, corps) {
    return modifierContexte(user, "notes.mandats.gerer", id, async (contexte, transaction) => {
        verifierRevision(contexte, objet(corps).revision);
        // Le retrait prend effet même si le semestre est verrouillé.
        const mandat = await trouverMandat(contexte, idMandat, transaction);
        if (!mandat.termine_par && mandat.termine_le > new Date()) {
            const avant = { id_mandat: idMandat, termine_le: mandat.termine_le };
            await mandat.update({ termine_le: new Date(), termine_par: user.id_user }, { transaction });
            await tracer(contexte, user, "mandat_retire", transaction, { avant, apres: { ...avant, termine_le: mandat.termine_le } });
        }
        const comptes = await identitesComptes([mandat.id_user], transaction);
        return { id_mandat: idMandat, termine_le: mandat.termine_le, ...comptes.get(mandat.id_user) };
    });
}

// Applique la contrainte du compte ou du contexte avant la pagination.
async function lireMandats(filtre, contexte, query) {
    const { page, limite, offset } = pagination(query);
    const { rows, count } = await MandatEvaluation.findAndCountAll({
        where: filtre, order: [["id_mandat", "ASC"]], limit: limite, offset,
        include: [{
            model: EpreuveEvaluation, as: "epreuve", required: true, attributes: ["libelle", "bareme"],
            include: [{
                model: ModuleEvaluation, as: "module", required: true, attributes: ["id_contexte", "libelle"],
                ...(contexte != null && { where: { id_contexte: contexte } }),
            }],
        }],
    });
    const [comptes, groupes] = await Promise.all([
        identitesComptes(rows.map(({ id_user }) => id_user)),
        contexte == null ? nomsGroupes(rows.map(({ id_groupe }) => id_groupe)) : null,
    ]);
    const mandats = rows.map((ligne) => ({
        ...ligne.get({ plain: true }),
        ...comptes.get(ligne.id_user),
        ...groupes?.get(ligne.id_groupe),
    }));
    return { mandats, total: count, page, limite };
}

export function listerMesMandats(user, query) {
    if (!aDroit(user, "notes.saisir")) throw refuse();
    return lireMandats({ id_user: user.id_user, ...conditionMandatActif() }, null, query);
}

export async function listerMandats(user, id, query) {
    const contexte = await lireContexte(user, "notes.lire.gestion", id);
    const resultat = await lireMandats({}, id, query);
    const droit = "notes.mandats.gerer";
    if (!aDroit(user, droit) || !(await couvreContexteEnBase(user, droit, contexte))) return resultat;
    const maquette = await lireMaquette(contexte, undefined, { facultative: true });
    const groupes_mandatables = maquette ? await listerGroupesMandatables(contexte, maquette) : [];
    return { ...resultat, groupes_mandatables };
}
