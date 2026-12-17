// Raccorde les instantanés de VSC-08 aux documents scellés de DOC-01.
import { AnneeUniversitaire, DocumentDelivre, Filiere, ModeleDocument, ReleveEvaluation, ResultatEvaluation } from "../../models/index.js";
import { aDroit } from "../habilitations/matrice.js";
import { lireContexte, modifierContexte, tracer } from "../evaluations/contextes.js";
import { identifiant, introuvable, objet, refuse } from "../evaluations/validation.js";
import { identite } from "../etablissement/identite.js";
import { presenterDocument } from "./commun.js";
import { creerDocumentScelle, programmerArchive } from "./emission.js";
import { assurerModelesDeDepart } from "./modelesDeDepart.js";

const DROIT_DELIVRER = "notes.releve.delivrer";

async function modeleDeReleve(id, transaction) {
    const where = { code_type: "releve", actif: true, ...(id != null && { id_modele: id }) };
    const options = { where, order: [["id_modele", "ASC"]], transaction };
    const modele = await ModeleDocument.findOne(options);
    if (modele || id != null) return modele;
    await assurerModelesDeDepart({ transaction });
    return ModeleDocument.findOne({ ...options, lock: transaction.LOCK.UPDATE });
}

async function contenuAcademique(contexte, resultat, transaction) {
    const [annee, filiere] = await Promise.all([
        AnneeUniversitaire.findByPk(contexte.id_annee, { attributes: ["libelle"], transaction }),
        Filiere.findByPk(contexte.id_filiere, { attributes: ["nom_filiere"], transaction }),
    ]);
    if (!annee || !filiere) throw introuvable();
    return {
        id_contexte: contexte.id_contexte,
        id_publication: resultat.id_publication,
        annee: annee.libelle,
        semestre: contexte.semestre_cursus,
        niveau: contexte.niveau,
        filiere: filiere.nom_filiere,
        ...lignesReleveAcademique(resultat),
        moyenne_semestre: resultat.moyenne_semestre,
        credits_acquis: resultat.credits_acquis,
        decision: resultat.decision,
    };
}

/** Projette l'instantané dans le seul périmètre du relevé privé. */
export function lignesReleveAcademique(resultat) {
    if (!Array.isArray(resultat.lignes_unites)) {
        return {
            lignes_modules: resultat.lignes_modules.map(({ libelle, moyenne, credits_acquis }) => ({ libelle, moyenne, credits_acquis })),
        };
    }
    const matieres = new Map(resultat.lignes_modules.map(({ id_module, libelle, moyenne }) => [id_module, { libelle, moyenne }]));
    return {
        version: 2,
        lignes_unites: resultat.lignes_unites.map(({ libelle, moyenne, credits_acquis, matieres: ids }) => ({
            libelle, moyenne, credits_acquis, matieres: ids.map((id) => matieres.get(id)),
        })),
    };
}

export async function delivrerReleveAcademique(user, corps, { transaction } = {}) {
    if (!aDroit(user, DROIT_DELIVRER)) throw refuse();
    const donnees = objet(corps);
    const id_contexte = identifiant(donnees.id_contexte);
    const id_publication = identifiant(donnees.id_publication);
    const id_etudiant = identifiant(donnees.id_etudiant);
    const id_modele = donnees.id_modele == null ? null : identifiant(donnees.id_modele);
    async function delivrer(contexte, transaction) {
        if (contexte.id_publication_active !== id_publication) throw introuvable();
        const resultat = await ResultatEvaluation.findOne({
            where: { id_contexte, id_publication, id_etudiant },
            transaction,
            logging: false,
        });
        if (!resultat) throw introuvable();

        const modeleParDefaut = id_modele == null ? await modeleDeReleve(null, transaction) : null;
        const idModeleChoisi = id_modele ?? modeleParDefaut?.id_modele;
        if (!idModeleChoisi) throw introuvable();
        const paire = { id_resultat: resultat.id_resultat, id_modele: idModeleChoisi };
        const existant = await ReleveEvaluation.findOne({
            where: paire, include: [{ model: DocumentDelivre, as: "document", required: true }],
            transaction, logging: false,
        });
        if (existant) {
            programmerArchive(existant.document, transaction);
            return presenterDocument(existant.document);
        }

        const modele = modeleParDefaut ?? await modeleDeReleve(idModeleChoisi, transaction);
        if (!modele) throw introuvable();
        const releve = await contenuAcademique(contexte, resultat, transaction);
        const document = await creerDocumentScelle(user, modele, { id_user: id_etudiant }, { transaction, releve });
        const lien = await ReleveEvaluation.create({ ...paire, id_document: document.id_document }, { transaction });
        await tracer(contexte, user, "releve_delivre", transaction, {
            id_publication,
            apres: { id_releve: lien.id_releve, id_document: document.id_document, ...paire },
        });
        await document.reload({ transaction, logging: false });
        return presenterDocument(document);
    }

    if (transaction) {
        // L'appelant prépare l'identité avant de prendre le verrou de la demande.
        const contexte = await lireContexte(user, DROIT_DELIVRER, id_contexte, { transaction, verrou: true });
        return delivrer(contexte, transaction);
    }
    await identite();
    return modifierContexte(user, DROIT_DELIVRER, id_contexte, delivrer);
}

/** Appelé sous le même verrou de contexte que la délivrance, dans la transaction de republication. */
export async function invaliderRelevesAcademiques(contexte, idPublication, user, date, transaction) {
    if (!idPublication) return 0;
    const liens = await ReleveEvaluation.findAll({
        attributes: ["id_document"], transaction,
        include: [{
            model: ResultatEvaluation, as: "resultat", attributes: [], required: true,
            where: { id_contexte: contexte.id_contexte, id_publication: idPublication },
        }],
    });
    if (!liens.length) return 0;
    const [nombre] = await DocumentDelivre.update({
        statut: "revoque", revoque_le: date, revoque_par: user.id_user,
        motif_revocation: "Résultats du semestre republiés.",
    }, { where: { id_document: liens.map(({ id_document }) => id_document), statut: "delivre" }, transaction });
    return nombre;
}
