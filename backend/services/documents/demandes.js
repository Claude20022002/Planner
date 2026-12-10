import { DemandeDocument, EtapeDemandeDocument, ModeleDocument, Users } from "../../models/index.js";
import { enTransaction } from "../../models/acces.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { creerNotification } from "../../utils/notificationHelper.js";
import { ETATS_DEMANDE, ETATS_DEMANDE_OUVERTS, LIMITES_DEMANDE, MOTIFS_BLOCAGE, limiteDemande, transitionPermise } from "../../../shared/documents.js";
import { documentIntrouvable, exigerAdmin } from "./commun.js";
import { emettreDocument } from "./delivrance.js";
import { identite } from "../etablissement/identite.js";
import { LIBELLES_ETAT, PARTICIPES_GESTE, alerteDe, lienDemande, presenterDemande, presenterModeleDemandable } from "./demandesVues.js";

/**
 * Demandes de documents et leur suivi (DOC-03, docs/conception/documents/doc-03-demandes.md).
 * L'étudiant demande un document d'un modèle `demandable`, suit sa demande, la retire tant qu'elle
 * est `envoyee` ou `bloquee`. L'administration crée une demande au guichet, la prend, la bloque, la
 * débloque, la refuse ou la délivre : délivrer appelle la délivrance de DOC-01 et lie le document.
 *
 * Chaque geste ajoute une étape (la frise) dans la même transaction que le changement d'état, la
 * ligne de la demande verrouillée : deux guichets ne délivrent jamais deux fois la même demande.
 * L'alerte part après la transaction ; le push suit chaque Notification (services/push.js).
 *
 * Un 404 ne distingue jamais « inexistant » de « pas à vous » (plan, § 7). Les routes ne font que
 * traduire (routes/demandeDocumentRoutes.js) ; les vues et les textes sont dans demandesVues.js.
 */

const introuvable = () => documentIntrouvable("Demande");

const exigerEtudiantOuAdmin = (user) => {
    if (!["admin", "etudiant"].includes(user?.role)) throw new ErreurMetier("Réservé à l'administration et aux étudiants", 403);
};

const entierPositif = (valeur) => {
    const nombre = Number(valeur);
    return Number.isInteger(nombre) && nombre > 0 ? nombre : null;
};

/** Un texte court, espaces resserrés ; vide : null, sauf s'il est requis. */
const texteCourt = (valeur, { champ, max, min = 0, requis = false, code = "DEMANDE_INVALIDE" }) => {
    const propre = String(valeur ?? "").replace(/\s+/g, " ").trim();
    if (!propre && !requis) return null;
    if (propre.length < Math.max(min, 1) || propre.length > max) {
        throw new ErreurMetier(requis ? `${champ} : ${min} à ${max} caractères` : `${champ} : ${max} caractères au plus`, 400, code);
    }
    return propre;
};

/** Le motif d'un blocage ou d'un refus : un code de la liste et le texte montré à l'étudiant (Q6, Q7). */
const lireMotif = (donnees = {}) => {
    const code = String(donnees.motif ?? "");
    if (!MOTIFS_BLOCAGE.includes(code)) {
        throw new ErreurMetier("Le motif : situation administrative, situation financière, pièce manquante ou autre", 400, "MOTIF_INVALIDE");
    }
    const texte = texteCourt(donnees.texte, { champ: "Le texte pour l'étudiant", min: LIMITES_DEMANDE.texteMin, max: LIMITES_DEMANDE.texteMax, requis: true, code: "MOTIF_INVALIDE" });
    return { motif_code: code, motif_texte: texte };
};

const inclusions = ({ admin, etapes = false }) => [
    { model: ModeleDocument, as: "modele" },
    ...(etapes ? [{ model: EtapeDemandeDocument, as: "etapes" }] : []),
    ...(admin ? [{ model: Users, as: "etudiant", attributes: ["id_user", "nom", "prenom"] }] : []),
];

/** L'alerte d'un geste, une fois la transaction validée : son échec ne défait pas le geste. */
const prevenir = async (geste, demande) => {
    try {
        const modele = await ModeleDocument.findByPk(demande.id_modele, { attributes: ["titre"] });
        const alerte = alerteDe(geste, demande, modele?.titre ?? "Document");
        if (alerte) await creerNotification({ id_user: demande.id_user, ...alerte, lien: lienDemande(demande.id_demande) });
    } catch (erreur) {
        console.error("Alerte de la demande de document :", erreur.message);
    }
};

// ── Lecture ──────────────────────────────────────────────────────────────

/** Les modèles qu'un étudiant peut demander : demandables et actifs, avec leur délai indicatif (Q8). */
export const listeModelesDemandables = async (user) => {
    exigerEtudiantOuAdmin(user);
    const modeles = await ModeleDocument.findAll({ where: { demandable: true, actif: true }, order: [["titre", "ASC"]] });
    return modeles.map(presenterModeleDemandable);
};

/**
 * L'étudiant lit ses demandes, les plus récentes d'abord. L'administration lit la file, les plus
 * anciennes d'abord (l'âge de chaque demande, plan § 10), filtrée par état ou par étudiant.
 */
export const listeDemandes = async (user, filtres = {}) => {
    exigerEtudiantOuAdmin(user);
    const admin = user.role === "admin";
    const where = {};
    if (admin) {
        if (filtres.id_user) where.id_user = entierPositif(filtres.id_user) ?? -1;
    } else {
        where.id_user = user.id_user;
    }
    if (filtres.etat) {
        if (filtres.etat === "ouvertes") where.etat = ETATS_DEMANDE_OUVERTS;
        else if (ETATS_DEMANDE.includes(filtres.etat)) where.etat = filtres.etat;
        else throw new ErreurMetier(`L'état : ${ETATS_DEMANDE.join(", ")} ou ouvertes`, 400, "DEMANDE_INVALIDE");
    }
    const demandes = await DemandeDocument.findAll({
        where,
        include: inclusions({ admin }),
        order: [["createdAt", admin ? "ASC" : "DESC"], ["id_demande", admin ? "ASC" : "DESC"]],
        limit: 200,
    });
    return demandes.map((demande) => presenterDemande(demande, { admin }));
};

/** Une demande et sa frise : l'administration, ou l'étudiant concerné (404 pour tout autre). */
export const detailDemande = async (user, id) => {
    const admin = user?.role === "admin";
    const demande = await DemandeDocument.findByPk(id, { include: inclusions({ admin, etapes: true }) });
    if (!demande || (!admin && demande.id_user !== user?.id_user)) throw introuvable();
    return presenterDemande(demande, { admin });
};

// ── Création ─────────────────────────────────────────────────────────────

/**
 * Crée une demande : l'étudiant pour lui-même (un `id_user` envoyé est ignoré), ou l'administration
 * au guichet pour un étudiant (Q9). Une seule demande ouverte par modèle, 5 au plus (Q5) : le compte
 * de l'étudiant est verrouillé le temps du contrôle, pour que deux envois simultanés ne passent pas.
 */
export const creerDemande = async (user, donnees = {}) => {
    exigerEtudiantOuAdmin(user);
    const guichet = user.role === "admin";
    const idEtudiant = guichet ? entierPositif(donnees.id_user) : user.id_user;
    if (!idEtudiant) throw new ErreurMetier("Au guichet, indiquez l'étudiant", 400, "DEMANDE_INVALIDE");
    const usage = texteCourt(donnees.usage, { champ: "L'usage", max: LIMITES_DEMANDE.usageMax });

    const idModele = entierPositif(donnees.id_modele);
    const modele = idModele ? await ModeleDocument.findByPk(idModele) : null;
    if (!modele || !modele.demandable || !modele.actif) throw new ErreurMetier("Ce document ne se demande pas en ligne", 400, "MODELE_NON_DEMANDABLE");

    const demande = await enTransaction(async (transaction) => {
        const etudiant = await Users.findByPk(idEtudiant, { transaction, lock: transaction.LOCK.UPDATE });
        if (!etudiant) throw new ErreurMetier("Étudiant introuvable", 404);
        if (etudiant.role !== "etudiant") throw new ErreurMetier("Une demande se fait pour un étudiant", 400, "DEMANDE_INVALIDE");
        if (etudiant.anonymise_le) throw new ErreurMetier("Ce compte a été anonymisé : aucune demande ne peut plus être faite", 409, "COMPTE_ANONYMISE");

        const ouvertes = await DemandeDocument.findAll({ where: { id_user: idEtudiant, etat: ETATS_DEMANDE_OUVERTS }, attributes: ["id_modele"], transaction });
        const limite = limiteDemande(ouvertes, modele.id_modele);
        if (limite === "doublon") throw new ErreurMetier("Une demande de ce document est déjà en cours", 409, "DEMANDE_EN_DOUBLE");
        if (limite === "trop") {
            throw new ErreurMetier(`${LIMITES_DEMANDE.ouvertesMax} demandes en cours au plus : attendez qu'une se termine, ou retirez-en une`, 409, "DEMANDES_TROP_NOMBREUSES");
        }
        const creee = await DemandeDocument.create(
            { id_user: idEtudiant, id_modele: modele.id_modele, usage, etat: "envoyee", creee_par: user.id_user },
            { transaction }
        );
        await EtapeDemandeDocument.create({ id_demande: creee.id_demande, etat: "envoyee", par: user.id_user, le: new Date() }, { transaction });
        return creee;
    });
    // L'étudiant qui demande lui-même n'est pas prévenu : il vient de le faire (précision du chef, § 3)
    if (guichet) await prevenir("guichet", demande);
    return detailDemande(user, demande.id_demande);
};

// ── Gestes ───────────────────────────────────────────────────────────────

/**
 * Fait passer une demande d'un état à un autre, ajoute l'étape et prévient l'étudiant. `avant`
 * s'exécute sous le verrou, une fois la transition contrôlée (la délivrance de DOC-01) ; il rend des
 * champs à écrire en plus ; il reçoit la transaction, et doit tout y faire : une seconde connexion
 * prise sous le verrou épuiserait le pool dès quelques délivrances simultanées. `depuis` restreint encore l'état de départ : « prendre » et « débloquer »
 * mènent tous deux à `en_cours`, mais l'un depuis `envoyee`, l'autre depuis `bloquee`. Un geste
 * impossible dans l'état courant répond 409.
 */
const changerEtat = async (user, id, geste, vers, { motif = null, avant = null, depuis = null } = {}) => {
    const demande = await enTransaction(async (transaction) => {
        const trouvee = await DemandeDocument.findByPk(id, { transaction, lock: transaction.LOCK.UPDATE });
        if (!trouvee) throw introuvable();
        if (geste === "retirer" && trouvee.id_user !== user.id_user) throw introuvable();
        if (!transitionPermise(trouvee.etat, vers) || (depuis && !depuis.includes(trouvee.etat))) {
            throw new ErreurMetier(`Cette demande est ${LIBELLES_ETAT[trouvee.etat]} : elle ne peut pas être ${PARTICIPES_GESTE[geste]}`, 409, "ETAT_INCOMPATIBLE");
        }
        const enPlus = avant ? await avant(trouvee, transaction) : {};
        await trouvee.update({ etat: vers, ...(motif ?? {}), ...enPlus }, { transaction });
        await EtapeDemandeDocument.create(
            { id_demande: trouvee.id_demande, etat: vers, motif_code: motif?.motif_code ?? null, motif_texte: motif?.motif_texte ?? null, par: user.id_user, le: new Date() },
            { transaction }
        );
        return trouvee;
    });
    if (geste !== "retirer") await prevenir(geste, demande);
    return detailDemande(user, demande.id_demande);
};

/** L'étudiant retire sa demande, tant qu'elle est `envoyee` ou `bloquee`. */
export const retirerDemande = async (user, id) => {
    if (user?.role !== "etudiant") throw new ErreurMetier("Seul l'étudiant retire sa demande", 403);
    return changerEtat(user, id, "retirer", "retiree");
};

export const prendreDemande = async (user, id) => {
    exigerAdmin(user);
    return changerEtat(user, id, "prendre", "en_cours", { depuis: ["envoyee"] });
};

export const bloquerDemande = async (user, id, donnees = {}) => {
    exigerAdmin(user);
    return changerEtat(user, id, "bloquer", "bloquee", { motif: lireMotif(donnees) });
};

/** Débloquer : la demande reprend `en_cours`, où elle en était (critère 4) ; rien n'est à refaire. */
export const debloquerDemande = async (user, id) => {
    exigerAdmin(user);
    return changerEtat(user, id, "debloquer", "en_cours", { depuis: ["bloquee"] });
};

export const refuserDemande = async (user, id, donnees = {}) => {
    exigerAdmin(user);
    return changerEtat(user, id, "refuser", "refusee", { motif: lireMotif(donnees) });
};

/**
 * Délivre la demande par le service de DOC-01 (même contrôle du modèle et du compte, même sceau),
 * dans la transaction de la demande, puis lie le document créé : les deux sont validés ensemble.
 * `filiere` et `mention` facultatives, comme à la délivrance directe.
 */
export const delivrerDemande = async (user, id, donnees = {}) => {
    exigerAdmin(user);
    // L'identité de l'école est lue (et gardée en mémoire) avant le verrou : emettreDocument la relit
    // sans prendre de seconde connexion
    await identite();
    return changerEtat(user, id, "delivrer", "prete", {
        avant: async (demande, transaction) => {
            const corps = { id_modele: demande.id_modele, id_user: demande.id_user, filiere: donnees.filiere, mention: donnees.mention };
            const document = await emettreDocument(user, corps, { transaction });
            return { id_document: document.id };
        },
    });
};
