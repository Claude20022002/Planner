// Rôle : déposer, retirer et relayer le CV privé d'un enseignant.
import { enTransaction } from "../../models/acces.js";
import { FicheEnseignant, Users } from "../../models/index.js";
import { verifierFichier } from "../../utils/fichiers.js";
import { empreinte } from "../bibliotheque/fichiers.js";
import { deposerObjet, DOMAINE_CV, lireObjet, supprimerObjet } from "../bibliotheque/stockage.js";
import { aDroit } from "../habilitations/matrice.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { enseignantsAccessibles, etatCv, verifierEnseignant, verrouillerEnseignant } from "./fiche.js";

export const REGLES_CV = { types: ["application/pdf"], tailleMax: 5 * 1024 * 1024, libelle: "PDF de 5 Mo au plus", libelleTypes: "PDF" };
const introuvable = () => new ErreurMetier("Ce CV n'est pas disponible.", 404, "CV_INTROUVABLE");

// Le domaine est réservé aux CV. Les chiffres de l'identifiant distinguent les comptes de l'école.
const uidDuCompte = (idUser) => `00000000-0000-0000-0000-${idUser.toString(16).padStart(12, "0")}`;

const nettoyerPremierDepot = (idUser, cle) => enTransaction(async (transaction) => {
    await Users.findByPk(idUser, { attributes: ["id_user"], transaction, lock: transaction.LOCK.UPDATE });
    const fiche = await FicheEnseignant.findByPk(idUser, { transaction });
    // Entre l'annulation et la reprise du verrou, un autre dépôt a pu aboutir.
    if (fiche?.cv_cle !== cle) await supprimerObjet(cle);
});

/** Contrôle le PDF et le dépose sous la clé stable du compte. */
export const deposerCv = async (user, fichier) => {
    verifierEnseignant(user);
    const pdf = verifierFichier(fichier, REGLES_CV);
    const idUser = user.id_user;
    const uid = uidDuCompte(idUser);
    const transaction = await enTransaction();
    let premierDepot;
    let ficheEcrite;
    try {
        await verrouillerEnseignant(idUser, transaction);
        const fiche = await FicheEnseignant.findByPk(idUser, { transaction });
        const cle = await deposerObjet(DOMAINE_CV, uid, { ...pdf, empreinte: empreinte(pdf.contenu) });
        if (!fiche?.cv_cle) premierDepot = cle;
        const deposeLe = new Date();
        deposeLe.setMilliseconds(0); // Même précision que DATETIME dans 0128.
        const champs = { cv_cle: cle, cv_depose_le: deposeLe };
        ficheEcrite = fiche ? await fiche.update(champs, { transaction })
            : await FicheEnseignant.create({ id_user: idUser, ...champs }, { transaction });
    } catch (erreur) {
        await transaction.rollback();
        if (premierDepot) await nettoyerPremierDepot(idUser, premierDepot);
        throw erreur;
    }
    // Si le COMMIT échoue, son résultat peut être inconnu. Un nouvel essai réutilise la même clé.
    await transaction.commit();
    return { cv: etatCv(ficheEcrite) };
};

/** Efface le PDF avant toute suppression des métadonnées. L'appelant tient le verrou du compte. */
export const effacerObjetCv = async (fiche) => {
    if (fiche?.cv_cle) await supprimerObjet(fiche.cv_cle);
};

/** Retire le CV et vide ses métadonnées sous le même verrou que le dépôt. */
export const retirerCv = async (user) => {
    verifierEnseignant(user);
    await enTransaction(async (transaction) => {
        await verrouillerEnseignant(user.id_user, transaction);
        const fiche = await FicheEnseignant.findByPk(user.id_user, { transaction });
        if (!fiche?.cv_cle) return;
        await effacerObjetCv(fiche);
        await fiche.update({ cv_cle: null, cv_depose_le: null }, { transaction });
    });
};

/** Rend le flux privé si l'étudiant suit ce cours avec l'enseignant demandé. */
export const lireCvDuCours = async (user, idCours, idUser) => {
    if (user?.role !== "etudiant" || !aDroit(user, "espace_cours.lire") || !/^\d+$/.test(idUser)) throw introuvable();
    try {
        const enseignants = await enseignantsAccessibles(user, idCours, ["cv_cle"], ["id_user"]);
        const cle = enseignants.find((enseignant) => enseignant.id_user === Number(idUser))?.ficheEnseignant?.cv_cle;
        if (!cle) throw introuvable();
        return await lireObjet(cle, { absenceEn404: true });
    } catch (erreur) {
        if (erreur instanceof ErreurMetier && [403, 404].includes(erreur.status)) throw introuvable();
        throw erreur;
    }
};
