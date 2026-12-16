// Ouvre la saisie, enregistre les remises par mandat et verrouille le semestre.
import { Op } from "sequelize";
import { HistoriqueEvaluation } from "../../models/index.js";
import { modifierContexte, tracer, verifierEtat, verifierRevision } from "./contextes.js";
import { lireDossiers, saisieTerminee, tentativesEpreuve } from "./dossiers.js";
import { trouverMandat } from "./mandats.js";
import { conflit, introuvable, objet } from "./validation.js";

export async function remisesCourantes(contexte, transaction) {
    const where = { id_contexte: contexte.id_contexte, revision: contexte.revision };
    const dernierEffectif = await HistoriqueEvaluation.max("id_historique", {
        where: { ...where, action: "effectif_rapproche" }, transaction, logging: false,
    });
    const actes = await HistoriqueEvaluation.findAll({
        where: { ...where, action: "mandat_remis", id_historique: { [Op.gt]: dernierEffectif || 0 } },
        attributes: ["apres"], transaction, logging: false,
    });
    return actes.map(({ apres }) => apres);
}

export function ouvrirSaisie(user, id, corps) {
    return modifierContexte(user, "notes.saisie.ouvrir", id, async (contexte, transaction) => {
        verifierRevision(contexte, objet(corps).revision);
        verifierEtat(contexte, "brouillon");
        const { maquette, inscriptions } = await lireDossiers(contexte, transaction);
        const rapprochement = await HistoriqueEvaluation.findOne({
            where: { id_contexte: id, revision: contexte.revision, action: "effectif_rapproche" },
            order: [["id_historique", "DESC"]], attributes: ["apres"], transaction, logging: false,
        });
        if (rapprochement?.apres.id_maquette !== maquette.id_maquette || !inscriptions.length) {
            throw conflit("Rapprochez l'effectif de la maquette avant d'ouvrir la saisie.");
        }
        await contexte.update({ etat: "saisie_ouverte" }, { transaction });
        await tracer(contexte, user, "saisie_ouverte", transaction);
        return contexte;
    });
}

export function remettreMandat(user, id, idMandat, corps) {
    return modifierContexte(user, "notes.remettre", id, async (contexte, transaction) => {
        const mandat = await trouverMandat(contexte, idMandat, transaction, { actif: true, user });
        verifierRevision(contexte, objet(corps).revision);
        const remise = { id_mandat: idMandat, id_epreuve: mandat.id_epreuve, id_groupe: mandat.id_groupe };
        const remises = await remisesCourantes(contexte, transaction);
        if (remises.some((acte) => acte.id_mandat === idMandat)) return remise;
        verifierEtat(contexte, "saisie_ouverte");
        const { maquette, inscriptions, tentatives } = await lireDossiers(contexte, transaction);
        if (mandat.epreuve.module.id_maquette !== maquette.id_maquette) throw introuvable();
        const concernees = inscriptions.filter((ligne) => ligne.id_module === mandat.epreuve.id_module && ligne.groupes.includes(mandat.id_groupe));
        if (!concernees.length) throw introuvable();
        if (concernees.some((ligne) => !saisieTerminee(ligne, mandat.epreuve, tentatives))) {
            throw conflit("Terminez la saisie des notes obligatoires et des rattrapages ouverts avant de remettre.");
        }
        await tracer(contexte, user, "mandat_remis", transaction, { apres: remise });
        return remise;
    });
}

export function dossierRemis({ maquette, inscriptions, tentatives }, remises) {
    const epreuvesParModule = new Map(maquette.modules.map(({ id_module, epreuves }) => [id_module, epreuves]));
    return inscriptions.length > 0 && inscriptions.every((ligne) =>
        epreuvesParModule.get(ligne.id_module).every((epreuve) => {
            const { premiere, rattrapage } = tentativesEpreuve(ligne, epreuve, tentatives);
            const aRemettre = epreuve.obligatoire || premiere?.etat === "note" || premiere?.etat === "absent" || rattrapage;
            return !aRemettre || (saisieTerminee(ligne, epreuve, tentatives)
                && remises.some((remise) => remise.id_epreuve === epreuve.id_epreuve && ligne.groupes.includes(remise.id_groupe)));
        }),
    );
}

export function verrouillerSaisie(user, id, corps) {
    return modifierContexte(user, "notes.saisie.verrouiller", id, async (contexte, transaction) => {
        verifierRevision(contexte, objet(corps).revision);
        if (contexte.etat === "remis") return contexte;
        verifierEtat(contexte, "saisie_ouverte");
        const dossiers = await lireDossiers(contexte, transaction);
        if (!dossierRemis(dossiers, await remisesCourantes(contexte, transaction))) {
            throw conflit("Des notes doivent encore être saisies ou remises avant de verrouiller le semestre.");
        }
        await contexte.update({ etat: "remis" }, { transaction });
        await tracer(contexte, user, "saisie_verrouillee", transaction);
        return contexte;
    });
}
