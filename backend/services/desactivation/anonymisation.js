// Efface l'identité et les données liées lors de l'anonymisation d'un compte désactivé.
import { Op } from "sequelize";
import { AbonnementCalendrier, AppareilEtudiant, DemandeDocument, Desactivation, DocumentDelivre, Enseignant, Etudiant, FicheEnseignant, MfaCodeSecours, Users } from "../../models/index.js";
import { TYPE_ATTESTATION_TRAVAIL } from "../../../shared/documents.js";
import { enTransaction } from "../../models/acces.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { effacerContributionsQuestions } from "../cours/questions/purge.js";
import { empreinteInutilisable } from "../comptes.js";
import { journaliser } from "../journalSecurite.js";
import { effacerCopiesDe } from "../devoirs/purgerFichiers.js";
import { effacerJustificatifsDe } from "../absences/conservation.js";
import { conditionTypeDocument } from "../documents/porteeRegistre.js";
import { effacerReponsesNominativesDe } from "../studio/conservation.js";
import { effacerRaisonsDe } from "../enseignants/absences.js";
import { effacerObjetCv } from "../enseignants/cv.js";
import { compteOuErreur } from "./regles.js";

/**
 * Anonymisation d'un compte désactivé (loi 09-08 : fin de la durée de conservation, ou demande
 * d'effacement fondée). L'identité part, l'historique reste sans nom : séances données, présences
 * et résultats gardent leur compte, qui ne désigne plus personne. Irréversible.
 */

const verifierAnonymisation = (user) => {
    if (user.actif) throw new ErreurMetier("Désactivez le compte avant de l'anonymiser", 409, "COMPTE_ACTIF");
    if (user.anonymise_le) throw new ErreurMetier("Ce compte est déjà anonymisé", 409, "ANONYMISE");
};

/** Efface l'identité d'un compte déjà désactivé. */
export const anonymiser = async (acteur, idUser, contexte = null) => {
    const user = await compteOuErreur(idUser);
    verifierAnonymisation(user);
    // Copies de cette personne d'abord : si MinIO échoue, le compte n'est pas anonymisé.
    await effacerCopiesDe(user.id_user);
    // Justificatifs d'absence (VSC-03a) : fichiers de santé possibles, effacés avec l'identité
    await effacerJustificatifsDe(user.id_user);
    const empreinte = await empreinteInutilisable();
    await enTransaction(async (transaction) => {
        // Même ordre que la délivrance. Les contraintes DOC suppriment la frise et le PDF avec la demande.
        const compte = await compteOuErreur(idUser, { transaction, lock: transaction.LOCK.UPDATE });
        verifierAnonymisation(compte);
        await DemandeDocument.destroy({ where: { id_user: user.id_user, profil_demandeur: "enseignant" }, transaction });
        await DocumentDelivre.update({ id_user: null }, {
            where: { id_user: user.id_user, [Op.and]: [conditionTypeDocument(Op.eq, TYPE_ATTESTATION_TRAVAIL)] },
            transaction,
        });
        const fiche = await FicheEnseignant.findByPk(user.id_user, { transaction });
        await effacerObjetCv(fiche);
        await effacerContributionsQuestions(idUser, { transaction });
        await effacerReponsesNominativesDe(user.id_user, { transaction });
        await Users.update(
            {
                nom: "Ancien compte",
                prenom: `n° ${user.id_user}`,
                email: `anonyme-${user.id_user}@invalide.local`,
                telephone: null,
                avatar_url: null,
                password_hash: empreinte,
                must_change_password: false,
                mfa_secret: null,
                mfa_active: false,
                mfa_dernier_pas: null,
                desactivation_prevue_le: null,
                anonymise_le: new Date(),
            },
            { where: { id_user: user.id_user }, transaction }
        );
        await Etudiant.update({ numero_etudiant: `ANON-${user.id_user}` }, { where: { id_user: user.id_user }, transaction });
        await Enseignant.update({ bureau: null, entreprise: null }, { where: { id_user: user.id_user }, transaction });
        await FicheEnseignant.destroy({ where: { id_user: user.id_user }, transaction });
        await effacerRaisonsDe(user.id_user, { transaction });
        await MfaCodeSecours.destroy({ where: { id_user: user.id_user }, transaction });
        await AppareilEtudiant.destroy({ where: { id_user: user.id_user }, transaction });
        await AbonnementCalendrier.destroy({ where: { id_user: user.id_user }, transaction });
        await Desactivation.create({ id_user: user.id_user, action: "anonymisation", id_auteur: acteur?.id_user ?? null }, { transaction });
    });
    // Le journal ne garde pas l'ancienne adresse dans ce nouvel événement
    await journaliser(contexte, { evenement: "compte_anonymise", id_user: user.id_user, acteur });
    return { statut: "anonymise" };
};
