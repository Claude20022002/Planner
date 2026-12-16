// Crée les résultats figés et bascule la publication active dans la même transaction.
import { NoteEvaluation, PublicationEvaluation, ResultatEvaluation } from "../../models/index.js";
import { invaliderRelevesAcademiques } from "../documents/relevesAcademiques.js";
import { modifierContexte, tracer, verifierEtat, verifierRevision } from "./contextes.js";
import { calculerDossiers, deliberationCourante, validerDecisions } from "./deliberation.js";
import { lireDossiers } from "./dossiers.js";
import { enregistrerEpreuvesPubliees } from "./epreuvesPubliees.js";
import { exigerMembre } from "./jury.js";
import { conflit, identifiant, objet, texte } from "./validation.js";

function vuePublication(publication) {
    return {
        id_publication: publication.id_publication, id_contexte: publication.id_contexte,
        revision: publication.revision, publie_le: publication.publie_le,
    };
}

export function publier(user, id, corps) {
    const revision = identifiant(objet(corps).revision);
    return modifierContexte(user, "notes.jury.publier", id, async (contexte, transaction) => {
        await exigerMembre(contexte, user, "peut_publier", transaction);
        const precedente = await PublicationEvaluation.findOne({ where: { id_contexte: id, revision }, transaction });
        if (precedente?.publie_par === user.id_user) return vuePublication(precedente);
        verifierRevision(contexte, revision);
        verifierEtat(contexte, "delibere");
        const acte = await deliberationCourante(contexte, transaction);
        const dossiers = await lireDossiers(contexte, transaction);
        if (acte?.apres.id_maquette !== dossiers.maquette.id_maquette) {
            throw conflit("La délibération ne correspond plus à la maquette.");
        }
        const calculs = calculerDossiers(dossiers);
        const decisions = new Map(validerDecisions(acte.apres.decisions, calculs).map((ligne) => [ligne.id_inscription, ligne.decision]));
        const publie_le = new Date();
        publie_le.setUTCMilliseconds(0);
        const publication = await PublicationEvaluation.create({
            id_contexte: id, id_maquette: dossiers.maquette.id_maquette, revision,
            delibere_par: acte.id_acteur, delibere_le: acte.le, publie_par: user.id_user, publie_le,
        }, { transaction });
        const resultats = calculs.map(({ id_inscription, id_etudiant, lignes_modules, moyenne_semestre, credits_acquis, lignes_unites }) => ({
            id_contexte: id, id_publication: publication.id_publication,
            id_inscription, id_etudiant, lignes_modules, moyenne_semestre, credits_acquis, decision: decisions.get(id_inscription),
            ...(dossiers.maquette.mode_unites && { lignes_unites, echelle_publiee: dossiers.maquette.echelle }),
        }));
        await ResultatEvaluation.bulkCreate(resultats, { transaction, logging: false });
        if (dossiers.maquette.mode_unites) await enregistrerEpreuvesPubliees(publication.id_publication, dossiers, transaction);
        const avant = contexte.id_publication_active;
        const releves_invalides = await invaliderRelevesAcademiques(contexte, avant, user, publie_le, transaction);
        await contexte.update({ id_publication_active: publication.id_publication, etat: "publie" }, { transaction });
        await tracer(contexte, user, "semestre_publie", transaction, {
            id_publication: publication.id_publication, avant: { id_publication: avant },
            apres: { id_publication: publication.id_publication, nombre_dossiers: resultats.length, releves_invalides },
        });
        return vuePublication(publication);
    });
}

async function nouvelleRevision(contexte, user, motif, action, transaction) {
    const { inscriptions, tentatives } = await lireDossiers(contexte, transaction);
    const revision = contexte.revision + 1;
    const notes = [...tentatives.values()].map(({ id_note: _id, createdAt: _cree, updatedAt: _modifie, ...note }) => ({
        ...note, revision,
    }));
    await NoteEvaluation.bulkCreate(notes, { transaction, logging: false });
    const avant = { revision: contexte.revision, etat: contexte.etat };
    await contexte.update({ revision, etat: "saisie_ouverte" }, { transaction });
    await tracer(contexte, user, action, transaction, {
        motif, avant, id_publication: contexte.id_publication_active,
        apres: { revision, nombre_inscriptions: inscriptions.length },
    });
    return contexte;
}

export function rouvrirAvantPublication(user, id, corps) {
    const donnees = objet(corps);
    const motif = texte(donnees.motif, 2000);
    return modifierContexte(user, "notes.jury.deliberer", id, async (contexte, transaction) => {
        await exigerMembre(contexte, user, "peut_deliberer", transaction);
        verifierRevision(contexte, donnees.revision);
        verifierEtat(contexte, "remis", "delibere");
        return nouvelleRevision(contexte, user, motif, "saisie_rouverte", transaction);
    });
}

export function ouvrirCorrection(user, id, corps) {
    const donnees = objet(corps);
    const motif = texte(donnees.motif, 2000);
    return modifierContexte(user, "notes.correction.ouvrir", id, async (contexte, transaction) => {
        verifierRevision(contexte, donnees.revision);
        verifierEtat(contexte, "publie");
        return nouvelleRevision(contexte, user, motif, "correction_ouverte", transaction);
    });
}
