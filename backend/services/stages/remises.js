// Lecture et écriture des deux remises d’une convention signée, sous verrou.
import { QueryTypes, Transaction } from "sequelize";
import { enTransaction, requete } from "../../models/acces.js";
import { ConventionStage, FichierRemiseStage, RemiseStage, Users } from "../../models/index.js";
import { journaliser } from "../journalSecurite.js";
import { ErreurMetier } from "../planning/enseignements.js";
import {
    TYPES_REMISE, contenusConserves, dateCivile, dateClotureRemises, datePurgeRemises, dateValide,
    depotsOuverts, echeanceEffective, etatRemise, jourEcole,
} from "./conservation.js";

const introuvable = () => new ErreurMetier("Convention de stage introuvable", 404);
const interdit = (message) => new ErreurMetier(message, 403);
const conflit = (message, code) => new ErreurMetier(message, 409, code);
const invalide = (message) => new ErreurMetier(message, 400);

export const etagRemise = (remise) => `"${remise.version}"`;

const acteurActuel = (user, transaction) => Users.findByPk(user.id_user, { transaction });
const referentActif = (acteur, convention) => Boolean(
    acteur?.actif && !acteur.anonymise_le && convention.referent_id_user === acteur.id_user,
);

export const droitsMonStage = (acteur, convention) => {
    const etudiant = acteur?.role === "etudiant" && convention.id_user_etudiant === acteur.id_user;
    const referent = referentActif(acteur, convention);
    const scolarite = acteur?.role === "admin";
    return { etudiant, referent, scolarite, visible: Boolean(etudiant || referent || scolarite) };
};

const enLecture = (operation) => enTransaction({ isolationLevel: Transaction.ISOLATION_LEVELS.REPEATABLE_READ }, operation);

export const avecMonStage = (user, id, ecriture, operation) => {
    const executer = ecriture ? enTransaction : enLecture;
    return executer(async (transaction) => {
        const convention = await ConventionStage.findByPk(id, { transaction, ...(ecriture && { lock: transaction.LOCK.UPDATE }) });
        if (!convention) throw introuvable();
        const acteur = await acteurActuel(user, transaction);
        const droits = droitsMonStage(acteur, convention);
        if (!droits.visible) throw introuvable();
        return operation({ convention, droits, user: acteur, transaction });
    });
};

const exigerSignee = (convention) => {
    if (convention.statut !== "signee") throw conflit("La convention doit être signée avant les remises.", "CONVENTION_NON_SIGNEE");
};

const lignesDe = (id, transaction) => RemiseStage.findAll({ where: { id_convention: id }, transaction });

const calendrier = (convention, lignes) => {
    const echeances = Object.fromEntries(TYPES_REMISE.map((type) => [
        type, echeanceEffective(lignes.find((l) => l.type === type), convention.date_fin),
    ]));
    const cloture_le = dateClotureRemises(Object.values(echeances));
    return { echeances, cloture_le, purge_le: datePurgeRemises(cloture_le) };
};

const presenter = (type, ligne, { echeance, jour, conserve }) => {
    const confirme = Boolean(ligne?.confirme_le) && conserve;
    return {
        type,
        echeance_le: echeance,
        etat: etatRemise({
            confirme_le: confirme ? ligne.confirme_le : null, remis_le: ligne?.remis_le, canal: ligne?.canal, echeance, jour,
        }),
        version: confirme ? ligne.version : 0,
        canal: confirme ? ligne.canal : null,
        confirme_le: confirme ? ligne.confirme_le : null,
        remis_le: confirme ? dateCivile(ligne.remis_le) : null,
        fichier: confirme && ligne.canal === "numerique" ? {
            nom: ligne.nom_fichier, type_mime: ligne.type_mime, taille: ligne.taille_octets, empreinte: ligne.empreinte_sha256,
        } : null,
    };
};

const vueRemises = async (convention, droits, transaction) => {
    const lignes = await lignesDe(convention.id_convention, transaction);
    const { echeances, cloture_le, purge_le } = calendrier(convention, lignes);
    const jour = jourEcole();
    const conserve = contenusConserves(purge_le, jour);
    const ouvert = convention.statut === "signee" && depotsOuverts(cloture_le, jour) && conserve;
    return {
        cloture_le, purge_le, contenus_conserves: conserve,
        remises: TYPES_REMISE.map((type) => presenter(type, lignes.find((l) => l.type === type), {
            echeance: echeances[type], jour, conserve,
        })),
        capacites: {
            deposer: droits.etudiant && ouvert,
            fixer_echeance: droits.referent && ouvert,
            attester_papier: (droits.referent || droits.scolarite) && ouvert,
            telecharger: (droits.etudiant || droits.referent) && conserve,
            echanger: (droits.etudiant || droits.referent) && convention.statut === "signee" && conserve,
            ecrire_message: (droits.etudiant || droits.referent) && ouvert,
        },
    };
};

export const lireMonStage = (user, id) => avecMonStage(user, id, false, async ({ convention, droits, transaction }) => ({
    id: convention.id_convention,
    statut: convention.statut,
    date_fin: dateCivile(convention.date_fin),
    suivi_ouvert: convention.statut === "signee",
    ...(convention.statut === "signee" ? await vueRemises(convention, droits, transaction) : {
        cloture_le: null, purge_le: null, contenus_conserves: false, remises: [],
        capacites: {
            deposer: false, fixer_echeance: false, attester_papier: false, telecharger: false, echanger: false, ecrire_message: false,
        },
    }),
}));

const assurerLigne = async (convention, type, transaction) => {
    const [ligne] = await RemiseStage.findOrCreate({
        where: { id_convention: convention.id_convention, type },
        defaults: { id_convention: convention.id_convention, type, version: 0 },
        transaction,
    });
    return ligne;
};

const chargerEcriture = async (acces, type) => {
    if (!TYPES_REMISE.includes(type)) throw introuvable();
    exigerSignee(acces.convention);
    const vue = await vueRemises(acces.convention, acces.droits, acces.transaction);
    if (!depotsOuverts(vue.cloture_le) || !vue.contenus_conserves) throw conflit("Les remises de ce stage sont closes.", "REMISES_CLOSES");
    return { vue, ligne: await assurerLigne(acces.convention, type, acces.transaction) };
};

const verifierVersion = (ligne, { siMatch, siAucun }) => {
    if (siMatch == null && siAucun == null) throw new ErreurMetier("Indiquez la version lue avant de déposer.", 428);
    const courant = ligne.version > 0;
    if (siAucun != null ? siMatch == null && siAucun === "*" && !courant : courant && siMatch === etagRemise(ligne)) return;
    throw new ErreurMetier("La remise courante a changé. Relisez-la avant de déposer.", 412);
};

const consigner = (contexte, evenement, user, id, transaction, details = {}) =>
    journaliser(contexte, { evenement, id_user: user.id_user, details: { id_convention: id, ...details } }, { transaction });

export const fixerEcheance = (user, id, type, corps, contexte) => avecMonStage(user, id, true, async (acces) => {
    if (!acces.droits.referent) throw acces.droits.visible ? interdit("L’échéance se fixe par le référent.") : introuvable();
    const { ligne } = await chargerEcriture(acces, type);
    if (!dateValide(corps?.echeance_le)) throw invalide("L’échéance se lit au format AAAA-MM-JJ.");
    await ligne.update({ echeance_le: corps.echeance_le }, { transaction: acces.transaction });
    await consigner(contexte, "stage_echeance_modifiee", acces.user, id, acces.transaction, { type });
    return vueRemises(acces.convention, acces.droits, acces.transaction);
});

export const autoriserDepotRemise = (user, id, type, condition) => avecMonStage(user, id, false, async (acces) => {
    if (!acces.droits.etudiant) throw acces.droits.visible ? interdit("Le dépôt appartient à l’étudiant de la convention.") : introuvable();
    const { ligne } = await chargerEcriture(acces, type);
    if (ligne.canal === "papier") throw conflit("Une remise papier attestée ne se remplace plus.", "REMISE_PAPIER_FIGEE");
    verifierVersion(ligne, condition);
    return type;
});

const enregistrerOctets = (id_remise, contenu, transaction) => requete(`
    INSERT INTO FichiersRemiseStage (id_remise, contenu) VALUES (:id_remise, :contenu) AS nouveau
    ON DUPLICATE KEY UPDATE contenu = nouveau.contenu`,
{ replacements: { id_remise, contenu }, transaction, type: QueryTypes.INSERT });

export const deposerRemise = (user, id, type, condition, fichier, contexte) => avecMonStage(user, id, true, async (acces) => {
    if (!acces.droits.etudiant) throw interdit("Le dépôt appartient à l’étudiant de la convention.");
    const { ligne } = await chargerEcriture(acces, type);
    if (ligne.canal === "papier") throw conflit("Une remise papier attestée ne se remplace plus.", "REMISE_PAPIER_FIGEE");
    verifierVersion(ligne, condition);
    const confirme_le = new Date();
    const vue = await vueRemises(acces.convention, acces.droits, acces.transaction);
    if (!depotsOuverts(vue.cloture_le, jourEcole(confirme_le))) throw conflit("Les remises de ce stage sont closes.", "REMISES_CLOSES");
    await ligne.update({
        canal: "numerique", version: ligne.version + 1, confirme_le, remis_le: null,
        id_deposant: acces.user.id_user, id_attestant: null,
        nom_fichier: fichier.nom, type_mime: fichier.type_mime, taille_octets: fichier.taille, empreinte_sha256: fichier.empreinte,
    }, { transaction: acces.transaction });
    await enregistrerOctets(ligne.id_remise, fichier.contenu, acces.transaction);
    await consigner(contexte, "stage_remise_deposee", acces.user, id, acces.transaction, { type, version: ligne.version });
    return presenter(type, ligne, { echeance: vue.remises.find((r) => r.type === type).echeance_le, jour: jourEcole(confirme_le), conserve: true });
});

export const attesterRemise = (user, id, type, corps, contexte) => avecMonStage(user, id, true, async (acces) => {
    if (!acces.droits.referent && !acces.droits.scolarite) throw interdit("L’attestation papier appartient au référent ou à la scolarité.");
    const { ligne, vue } = await chargerEcriture(acces, type);
    const jour = jourEcole();
    if (!dateValide(corps?.remis_le) || corps.remis_le > jour) throw invalide("Indiquez la date effective de remise, sans date future.");
    if (ligne.confirme_le) {
        if (ligne.canal === "papier" && dateCivile(ligne.remis_le) === corps.remis_le && ligne.id_attestant === acces.user.id_user) {
            return presenter(type, ligne, { echeance: vue.remises.find((r) => r.type === type).echeance_le, jour, conserve: true });
        }
        throw conflit("Une remise est déjà confirmée pour cet emplacement.", "REMISE_DEJA_CONFIRMEE");
    }
    await ligne.update({
        canal: "papier", version: ligne.version + 1, confirme_le: new Date(), remis_le: corps.remis_le,
        id_deposant: acces.convention.id_user_etudiant, id_attestant: acces.user.id_user,
        nom_fichier: null, type_mime: null, taille_octets: null, empreinte_sha256: null,
    }, { transaction: acces.transaction });
    await consigner(contexte, "stage_remise_papier_attestee", acces.user, id, acces.transaction, { type });
    return presenter(type, ligne, { echeance: vue.remises.find((r) => r.type === type).echeance_le, jour, conserve: true });
});

export const lireOctetsRemise = (user, id, type, contexte) => avecMonStage(user, id, false, async (acces) => {
    if (!TYPES_REMISE.includes(type)) throw introuvable();
    if (!acces.droits.etudiant && !acces.droits.referent) throw introuvable();
    exigerSignee(acces.convention);
    const vue = await vueRemises(acces.convention, acces.droits, acces.transaction);
    if (!vue.contenus_conserves) throw introuvable();
    const ligne = (await lignesDe(id, acces.transaction)).find((l) => l.type === type);
    if (!ligne || ligne.canal !== "numerique") throw introuvable();
    const fichier = await FichierRemiseStage.findByPk(ligne.id_remise, { transaction: acces.transaction });
    if (!fichier) throw introuvable();
    await consigner(contexte, "stage_remise_telechargee", acces.user, id, acces.transaction, { type });
    return { nom: ligne.nom_fichier, type_mime: ligne.type_mime, taille: ligne.taille_octets, empreinte: ligne.empreinte_sha256, contenu: fichier.contenu };
});
