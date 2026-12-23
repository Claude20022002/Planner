/** Scan QR de l’étudiant et contrôle du téléphone, sous le verrou de la séance. */
import crypto from "node:crypto";
import { Transaction, UniqueConstraintError } from "sequelize";
import { AppareilEtudiant, AppelSeance, Presence, SignalementPresence } from "../../models/index.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { APPAREIL, empreinteAppareil } from "./appareil.js";
import { CODE, etudiantsAttendus, fenetreDe, resume, seanceOuErreur, signature } from "./appel.js";
import { avecAppelVerrouille, avancerRevision } from "./transactionAppel.js";

const egal = (a, b) => a.length === b.length && crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));

const signalerAppareilPartage = async (idSeance, a, b, transaction) => {
    for (const [id_user, id_user_lie] of [[a, b], [b, a]]) {
        await SignalementPresence.findOrCreate({ where: { id_affectation: idSeance, id_user, id_user_lie, motif: "appareil_partage" }, transaction });
    }
};

const refusAppareilPartage = () =>
    new ErreurMetier("Ce téléphone a déjà servi à l'appel d'un autre étudiant pour cette séance : chacun scanne avec son propre téléphone. L'enseignant en est averti.", 409, "TELEPHONE_PARTAGE");

/**
 * Un compte = un téléphone. Premier scan : le compte est lié à ce téléphone. Ensuite, refus et
 * signalement si le compte est lié à un autre téléphone, ou si ce téléphone est lié à un autre compte.
 */
const verifierTelephoneDuCompte = async (idSeance, idUser, empreinte, maintenant, transaction) => {
    const [duCompte, duTelephone] = await Promise.all([AppareilEtudiant.findByPk(idUser, { transaction }), AppareilEtudiant.findOne({ where: { appareil: empreinte }, transaction })]);
    if (duCompte?.appareil === empreinte) return;
    if (duCompte) {
        await SignalementPresence.findOrCreate({ where: { id_affectation: idSeance, id_user: idUser, motif: "autre_telephone" }, transaction });
        throw new ErreurMetier("Votre compte est lié à un autre téléphone. Pointez avec votre téléphone habituel ; si vous en avez changé, demandez à l'administration de délier l'ancien. L'enseignant en est averti.", 409, "COMPTE_AUTRE_TELEPHONE");
    }
    const refusTelephoneDUnAutre = async (proprietaire) => {
        await SignalementPresence.findOrCreate({ where: { id_affectation: idSeance, id_user: idUser, id_user_lie: proprietaire, motif: "telephone_d_un_autre" }, transaction });
        return new ErreurMetier("Ce téléphone est lié au compte d'un autre étudiant : chacun pointe avec son propre téléphone. L'enseignant en est averti.", 409, "TELEPHONE_AUTRE_ETUDIANT_SIGNALE");
    };
    if (duTelephone) throw await refusTelephoneDUnAutre(duTelephone.id_user);
    try {
        await AppareilEtudiant.create({ id_user: idUser, appareil: empreinte, lie_le: maintenant }, { transaction });
    } catch (erreur) {
        if (!(erreur instanceof UniqueConstraintError)) throw erreur;
        // Deux premiers scans simultanés : on relit qui a gagné
        const gagnant = await AppareilEtudiant.findOne({ where: { appareil: empreinte }, transaction });
        if (gagnant?.id_user === idUser) return;
        if (gagnant) throw await refusTelephoneDUnAutre(gagnant.id_user);
        return verifierTelephoneDuCompte(idSeance, idUser, empreinte, maintenant, transaction);
    }
};

/**
 * Scan d'un code (ou de l'adresse du QR) depuis l'application : présence enregistrée une fois.
 * `appareil` est l'identifiant d'installation de l'application ; seule son empreinte est conservée.
 */
export const scannerCode = async (user, brut, maintenant = new Date(), appareil = null) => {
    if (user.role !== "etudiant") throw new ErreurMetier("Réservé aux étudiants", 403, "ETUDIANTS_SEULEMENT");
    if (typeof appareil !== "string" || !APPAREIL.test(appareil)) throw new ErreurMetier("Scannez le QR code avec l'application Planner à jour (icône QR de l'accueil)", 403, "APPLICATION_TELEPHONE_REQUISE");
    let texte = String(brut ?? "").trim();
    // Le QR contient une adresse « …/presence?c=CODE » : on en extrait le code
    const dansAdresse = /[?&]c=([^&#]+)/.exec(texte);
    if (dansAdresse) texte = decodeURIComponent(dansAdresse[1]);
    const morceaux = CODE.exec(texte);
    if (!morceaux) throw new ErreurMetier("Ce QR code n'est pas un appel Planner", 400, "QR_APPEL_INVALIDE");
    const [, idTexte, fenetreTexte, sig] = morceaux;
    const resultat = await avecAppelVerrouille(Number(idTexte), async (transaction) => {
        const appel = await AppelSeance.findByPk(Number(idTexte), { transaction });
        if (!appel || appel.ferme_le) throw new ErreurMetier("L'appel de cette séance est fermé", 409, "APPEL_FERME");
        const fenetre = Number(fenetreTexte);
        const courante = fenetreDe(maintenant);
        if (fenetre !== courante && fenetre !== courante - 1) throw new ErreurMetier("Code expiré : scannez le QR affiché maintenant", 410, "CODE_APPEL_EXPIRE");
        if (!egal(sig, signature(appel.secret, appel.id_affectation, fenetre))) throw new ErreurMetier("Code invalide", 400, "CODE_INVALIDE");

        const seance = await seanceOuErreur(appel.id_affectation, transaction);
        if (!(await etudiantsAttendus(seance, transaction)).some((e) => e.id_user === user.id_user)) throw new ErreurMetier("Vous n'êtes pas inscrit dans un groupe de cette séance", 403, "APPEL_HORS_GROUPE");
        if (await Presence.findOne({ where: { id_affectation: seance.id_affectation, id_user: user.id_user }, transaction })) return { seance: resume(seance), deja: true };

        // Un téléphone = un étudiant par séance
        const empreinte = empreinteAppareil(appareil);
        const dejaPointe = await Presence.findOne({ where: { id_affectation: seance.id_affectation, appareil: empreinte }, transaction });
        if (dejaPointe) {
            await signalerAppareilPartage(seance.id_affectation, user.id_user, dejaPointe.id_user, transaction);
            await avancerRevision(seance.id_affectation, transaction);
            return refusAppareilPartage();
        }
        // Un compte = un téléphone (au-delà de cette séance)
        try {
            await verifierTelephoneDuCompte(seance.id_affectation, user.id_user, empreinte, maintenant, transaction);
        } catch (erreur) {
            // Le signalement d'un refus métier doit survivre au refus.
            if (erreur instanceof ErreurMetier) {
                await avancerRevision(seance.id_affectation, transaction);
                return erreur;
            }
            throw erreur;
        }
        try {
            await Presence.create({ id_affectation: seance.id_affectation, id_user: user.id_user, source: "qr", marque_le: maintenant, appareil: empreinte }, { transaction });
        } catch (erreur) {
            if (!(erreur instanceof UniqueConstraintError)) throw erreur;
            // Deux scans simultanés : même étudiant (déjà présent) ou même téléphone (partagé)
            const gagnant = await Presence.findOne({ where: { id_affectation: seance.id_affectation, appareil: empreinte }, transaction });
            if (gagnant && gagnant.id_user !== user.id_user) {
                await signalerAppareilPartage(seance.id_affectation, user.id_user, gagnant.id_user, transaction);
                await avancerRevision(seance.id_affectation, transaction);
                return refusAppareilPartage();
            }
            return { seance: resume(seance), deja: true };
        }
        await avancerRevision(seance.id_affectation, transaction);
        return { seance: resume(seance), deja: false };
    }, { isolationLevel: Transaction.ISOLATION_LEVELS.READ_COMMITTED });
    if (resultat instanceof ErreurMetier) throw resultat;
    return resultat;
};

/** Mes présences récentes (étudiant) : séances passées de mes groupes, présent ou non. */
export const mesPresences = async (user) => {
    if (user.role !== "etudiant") throw new ErreurMetier("Réservé aux étudiants", 403, "ETUDIANTS_SEULEMENT");
    const presences = await Presence.findAll({ where: { id_user: user.id_user }, attributes: ["id_affectation", "marque_le"], order: [["marque_le", "DESC"]], limit: 100 });
    return presences.map((p) => ({ id_affectation: p.id_affectation, marque_le: p.marque_le }));
};
