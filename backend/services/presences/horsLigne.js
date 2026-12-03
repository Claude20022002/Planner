/** Préparation, réouverture de la clé et synchronisation atomique d'un appel hors ligne. */
import { randomBytes } from "node:crypto";
import { FUSEAU_ECOLE } from "../../config/fuseau.js";
import { Op, Transaction } from "sequelize";
import { AppelSeance, AuthSession, ChoixAppel, PreparationAppel, Presence, RecuAppel, Users } from "../../models/index.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { etudiantsAttendus, resume, seanceDeLEnseignant, STATUTS_FERMABLES } from "./appel.js";
import { dansLeDelai, plusJours } from "./apresCoup.js";
import { avecAppelVerrouille, avancerRevision } from "./transactionAppel.js";
import { creerRepere, echeanceDe, empreinteDe, erreurRepere, heuresValides, jourDe, lireLot, lireRepere, MAX_ATTENDUS, MAX_PREPARATIONS, UUID } from "./repereHorsLigne.js";

const isolation = { isolationLevel: Transaction.ISOLATION_LEVELS.SERIALIZABLE };
const statutsAdmis = new Set([...STATUTS_FERMABLES, "realise"]);
const refusDroits = () => new ErreurMetier("Accès à cette préparation retiré.", 403, "DROIT_RETIRE");

/** Tous les droits sont relus dans l'école et la transaction qui traite le lot. */
const avecDroits = (contexte, suite) => {
    const id = Number(contexte.id);
    if (!Number.isSafeInteger(id) || id <= 0 || typeof contexte.appareil !== "string" || !UUID.test(contexte.appareil)) {
        throw new ErreurMetier("Appareil ou séance invalide.", 400);
    }
    const courant = { ...contexte, id };
    return avecAppelVerrouille(id, async (transaction) => {
        const { user } = courant;
        const compte = await Users.findByPk(user.id_user, { transaction, lock: transaction.LOCK.UPDATE });
        if (!compte?.actif || compte.role !== "enseignant") throw refusDroits(); // GARDE_MOB08_ROLE
        const maintenant = courant.maintenant ?? new Date();
        const session = await AuthSession.findOne({
            where: { session_id: courant.sessionId, id_user: compte.id_user, revoked_at: null, expires_at: { [Op.gt]: maintenant } },
            transaction,
        });
        if (!session) throw new ErreurMetier("Rouvrez votre session dans Planner.", 401);
        const seance = await seanceDeLEnseignant(compte, id, transaction).catch((erreur) => {
            if (erreur instanceof ErreurMetier && [403, 404].includes(erreur.status)) throw refusDroits();
            throw erreur;
        });
        const expireSession = new Date(session.expires_at).getTime();
        return suite({ ...courant, user: compte, seance, transaction, maintenant, expireSession });
    }, isolation);
};

const instantane = async ({ seance, transaction }) => {
    const id = seance.id_affectation;
    const appel = await AppelSeance.findByPk(id, { transaction });
    const attendus = await etudiantsAttendus(seance, transaction);
    const ids = attendus.map((e) => e.id_user).sort((a, b) => a - b);
    const identite = empreinteDe([
        resume(seance), seance.id_cours, seance.id_groupe, seance.id_enseignement, seance.id_user_enseignant, seance.id_salle, seance.id_creneau,
        seance.date_seance_initiale, seance.id_creneau_initial, statutsAdmis.has(seance.statut),
        Boolean(appel), Boolean(appel?.ferme_le), ids,
    ]);
    return { appel, attendus, ids, identite };
};

const verrou = ({ expireSession, maintenant }, repere) => ({
    serveur_le: maintenant.getTime(),
    repere_le: repere.ancre,
    session_expire_le: expireSession,
    expire_le: repere.echeance,
});

/** Prépare au plus 20 séances distinctes pour ce compte, sans ouvrir l'appel en ligne. */
export const preparerHorsLigne = (contexte) => avecDroits(contexte, async (courant) => {
    const { seance, maintenant, transaction, user, id } = courant;
    const jour = String(seance.date_seance);
    const aujourdhui = jourDe(maintenant);
    if (jour < aujourdhui || jour > plusJours(aujourdhui, 7) || !statutsAdmis.has(seance.statut)) {
        throw new ErreurMetier("Préparez une séance du jour ou des sept prochains jours.", 409, "PREPARATION_IMPOSSIBLE");
    }
    const { appel, attendus, identite } = await instantane(courant);
    if (appel?.ferme_le || attendus.length > MAX_ATTENDUS) {
        throw new ErreurMetier("Cette séance ne peut pas être préparée. Utilisez la page de l'appel.", 409, "PREPARATION_IMPOSSIBLE");
    }
    const autres = await PreparationAppel.count({
        where: { id_user: user.id_user, id_affectation: { [Op.ne]: id }, expire_le: { [Op.gt]: maintenant } }, transaction,
    });
    if (autres >= MAX_PREPARATIONS) throw new ErreurMetier("La limite de 20 séances préparées est atteinte.", 409, "LIMITE_PREPARATIONS");
    const repere = { jour, ancre: maintenant.getTime(), echeance: echeanceDe(jour), identite, revision: seance.revision_appel };
    const signe = creerRepere(courant, repere);
    await PreparationAppel.upsert({ id_user: user.id_user, id_affectation: id, expire_le: new Date(repere.echeance) }, { transaction });
    const presences = await Presence.findAll({ where: { id_affectation: id }, attributes: ["id_user", "statut"], transaction });
    const officiels = new Map(presences.map((p) => [p.id_user, p.statut]));
    return {
        ...signe, ...verrou(courant, repere), fuseau: FUSEAU_ECOLE,
        seance: resume(seance),
        attendus: attendus.map(({ id_user, prenom, nom }) => ({ id_user, prenom, nom, statut: officiels.get(id_user) ?? null })),
    };
});

/** Redonne seulement la clé d'une préparation encore lisible et autorisée. */
export const deverrouillerHorsLigne = (contexte, valeur) => avecDroits(contexte, (courant) => {
    const { repere, cle } = lireRepere(courant, valeur);
    if (courant.maintenant.getTime() >= repere.echeance) throw erreurRepere();
    return { cle, ...verrou(courant, repere) };
});

const refuser = (code, message, etat = 409) => ({ etat, code, message });
const conflit = () => refuser("APPEL_MODIFIE", "L’appel ou la liste a changé. Comparez votre saisie à l’appel officiel.");

const appliquer = async ({ id, user, seance, transaction, maintenant }, lot, appel) => {
    const apresCoup = dansLeDelai(seance.date_seance, jourDe(maintenant));
    const provenance = apresCoup ? "hors_ligne_apres_coup" : "hors_ligne";
    const where = { id_affectation: id };
    await Presence.destroy({ where: { ...where, id_user: lot.choix.filter((c) => c.statut === "absent").map((c) => c.id) }, transaction });
    const nouvellesPresences = lot.choix.filter((c) => c.statut !== "absent").map(({ id: id_user, statut }) =>
        ({ ...where, id_user, statut, marque_le: maintenant, modifie_le: maintenant, source: "manuel", modifie_par: user.id_user }));
    if (nouvellesPresences.length) {
        await Presence.bulkCreate(nouvellesPresences, { updateOnDuplicate: ["statut", "modifie_le", "modifie_par", "updatedAt"], transaction });
    }
    if (appel) await appel.update({ ferme_le: maintenant, provenance, hors_ligne_recu_le: maintenant }, { transaction });
    else await AppelSeance.create({ ...where, ouvert_le: maintenant, ferme_le: maintenant, id_user_ouverture: user.id_user, secret: randomBytes(32).toString("base64url"), provenance, hors_ligne_recu_le: maintenant }, { transaction });
    if (STATUTS_FERMABLES.includes(seance.statut)) await seance.update({ statut: "realise" }, { transaction });
    await avancerRevision(id, transaction);
    return { etat: 200, provenance, recu_le: maintenant.toISOString(), termine_declare_le: new Date(lot.fin.declare).toISOString() };
};

const traiter = async (courant, { repere, lot }) => {
    const { id, user, seance, transaction, maintenant } = courant;
    const empreinte = empreinteDe([repere.nonce, lot]);
    const ancien = await RecuAppel.findByPk(lot.lot, { transaction });
    if (ancien) {
        if (ancien.id_user === user.id_user && ancien.id_affectation === id && ancien.empreinte === empreinte && ancien.revision === repere.revision) return ancien.resultat;
        return refuser("LOT_REUTILISE", "Cet identifiant correspond à un autre appel. Reprenez la saisie en ligne.");
    }
    const { appel, ids, identite } = await instantane(courant);
    let resultat;
    if (seance.revision_appel !== repere.revision || identite !== repere.identite || appel?.ferme_le) resultat = conflit(); // GARDE_MOB08_CONFLIT
    else if (ids.length !== lot.choix.length || ids.some((eleve, index) => eleve !== lot.choix[index].id)) {
        resultat = refuser("LOT_INCOMPLET", "Choisissez un statut pour chaque étudiant.", 400);
    } else if (maintenant.getTime() >= repere.echeance) {
        resultat = refuser("DELAI_DEPASSE", "Le délai d'envoi est passé. Ouvrez le suivi de la séance.", 410);
    } else if (!heuresValides(lot, repere, maintenant.getTime())) {
        resultat = refuser("HEURE_INCOHERENTE", "Les heures de saisie ne correspondent pas à la séance. Reprenez la saisie en ligne.");
    } else {
        resultat = await appliquer(courant, lot, appel);
        await PreparationAppel.destroy({ where: { id_user: user.id_user, id_affectation: id }, transaction });
    }
    await RecuAppel.create({ lot: lot.lot, id_affectation: id, id_user: user.id_user, revision: repere.revision, empreinte, recu_le: maintenant, resultat }, { transaction });
    if (resultat.etat === 200 && lot.choix.length) {
        await ChoixAppel.bulkCreate(lot.choix.map(({ id, statut, declare }) => ({ lot: lot.lot, id_user: id, statut, declare_le: new Date(declare) })), { transaction });
    }
    return resultat;
};

/** Toute relance garde l'identifiant du lot et son résultat, refus métier compris. */
export const synchroniserHorsLigne = (contexte, brut) => {
    const lot = lireLot(brut);
    return avecDroits(contexte, (courant) => {
        const { repere } = lireRepere(courant, brut.repere);
        return traiter(courant, { repere, lot });
    });
};

/** Purge les reçus à 12 mois et leurs choix par cascade, et les préparations à échéance. */
export const purgerAppelsHorsLigne = async (maintenant = new Date()) => {
    const limite = new Date(maintenant.getTime());
    const mois = limite.getUTCMonth();
    limite.setUTCFullYear(limite.getUTCFullYear() - 1);
    if (limite.getUTCMonth() !== mois) limite.setUTCDate(0);
    const recus = await RecuAppel.destroy({ where: { recu_le: { [Op.lte]: limite } } });
    await PreparationAppel.destroy({ where: { expire_le: { [Op.lte]: maintenant } } });
    return recus;
};
