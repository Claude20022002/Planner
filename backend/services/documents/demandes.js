// Crée et traite les demandes DOC-03 avec leur frise et leurs alertes.
import { Transaction } from "sequelize";
import { DemandeDocument, EtapeDemandeDocument, FichierDemandeDocument, ModeleDocument, ReglageCatalogueDemandeDocument, Users } from "../../models/index.js";
import { enTransaction } from "../../models/acces.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { creerNotification } from "../../utils/notificationHelper.js";
import { ETATS_DEMANDE, ETATS_DEMANDE_OUVERTS, LIMITES_DEMANDE, MOTIFS_BLOCAGE, transitionPermise } from "../../../shared/documents.js";
import { CODES_CATALOGUE, LIBELLE_DEMANDE_MAX, MOTIF_FRAIS, limiteCatalogue, reprisePermise } from "../../../shared/catalogueDemandes.js";
import { aDroit } from "../habilitations/matrice.js";
import { DROIT_TRAITER_DEMANDES } from "../habilitations/droitsDocuments.js";
import { documentIntrouvable } from "./commun.js";
import { effectuerDelivranceDemande } from "./delivranceDemande.js";
import { retirerPdfDemande } from "./fichierDemande.js";
import { BLOCAGE_FRAIS, exigeReglement } from "./fraisDemande.js";
import { identite } from "../etablissement/identite.js";
import { LIBELLES_ETAT, PARTICIPES_GESTE, alerteDe, lienDemande, presenterDemande, presenterModeleDemandable, titreDemande } from "./demandesVues.js";

const introuvable = () => documentIntrouvable("Demande");

const gereFile = (user) => aDroit(user, DROIT_TRAITER_DEMANDES);
const exigerScolarite = (user) => {
    if (!gereFile(user)) throw new ErreurMetier("Accès refusé", 403, "DROIT_REQUIS");
};
const accesFile = (user) => {
    const admin = gereFile(user);
    if (!admin && user?.role !== "etudiant") throw new ErreurMetier("Réservé à la scolarité et aux étudiants", 403);
    return admin;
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
    { model: FichierDemandeDocument, as: "fichier", attributes: ["nom", "type_mime", "taille"] },
    ...(etapes ? [{ model: EtapeDemandeDocument, as: "etapes" }] : []),
    ...(admin ? [
        { model: Users, as: "etudiant", attributes: ["id_user", "nom", "prenom"] },
        { model: ReglageCatalogueDemandeDocument, as: "reglageCatalogue", attributes: ["exige_reglement_frais"] },
    ] : []),
];

/** L'alerte d'un geste, une fois la transaction validée : son échec ne défait pas le geste. */
const prevenir = async (geste, demande, ancienMode) => {
    try {
        const modele = demande.id_modele && await ModeleDocument.findByPk(demande.id_modele, { attributes: ["titre"] });
        const alerte = alerteDe(geste, demande, titreDemande(demande, modele), ancienMode);
        if (alerte) await creerNotification({ id_user: demande.id_user, ...alerte, lien: lienDemande(demande.id_demande) });
    } catch (erreur) {
        console.error("Alerte de la demande de document :", erreur.message);
    }
};

// ── Lecture ──────────────────────────────────────────────────────────────

/** Les modèles qu'un étudiant peut demander : demandables et actifs, avec leur délai indicatif (Q8). */
export const listeModelesDemandables = async (user) => {
    accesFile(user);
    const modeles = await ModeleDocument.findAll({ where: { demandable: true, actif: true }, order: [["titre", "ASC"]] });
    return modeles.map(presenterModeleDemandable);
};

/**
 * L'étudiant lit ses demandes, les plus récentes d'abord. L'administration lit la file, les plus
 * anciennes d'abord (l'âge de chaque demande, plan § 10), filtrée par état ou par étudiant.
 */
export const listeDemandes = async (user, filtres = {}) => {
    const admin = accesFile(user);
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
    const admin = gereFile(user);
    const demande = await DemandeDocument.findByPk(id, { include: inclusions({ admin, etapes: true }) });
    if (!demande || (!admin && (user?.role !== "etudiant" || demande.id_user !== user.id_user))) throw introuvable();
    return presenterDemande(demande, { admin });
};

// ── Création ─────────────────────────────────────────────────────────────

async function lireAncrage(donnees, transaction) {
    const { code_catalogue, libelle, id_modele } = donnees;
    const presents = [id_modele, code_catalogue, libelle].filter((valeur) => valeur != null);
    if (presents.length > 1) throw new ErreurMetier("Choisissez un seul document.", 400, "DEMANDE_INVALIDE");
    if (code_catalogue != null) {
        if (!CODES_CATALOGUE.includes(code_catalogue)) throw new ErreurMetier("Document du catalogue inconnu.", 400, "DEMANDE_INVALIDE");
        return { code_catalogue };
    }
    if (libelle != null) {
        const propre = typeof libelle === "string" ? libelle.trim() : "";
        if (!propre || propre.length > LIBELLE_DEMANDE_MAX) {
            throw new ErreurMetier(`Indiquez un libellé de 1 à ${LIBELLE_DEMANDE_MAX} caractères.`, 400, "DEMANDE_INVALIDE");
        }
        return { libelle_libre: propre };
    }
    const idModele = entierPositif(id_modele);
    const modele = idModele && await ModeleDocument.findByPk(idModele, { transaction });
    if (!modele?.demandable || !modele.actif) throw new ErreurMetier("Ce document ne se demande pas en ligne", 400, "MODELE_NON_DEMANDABLE");
    return { id_modele: idModele };
}

/** Verrouille le compte de l'étudiant avant de compter ses demandes ouvertes. */
export const creerDemande = async (user, donnees = {}) => {
    const guichet = accesFile(user);
    const idEtudiant = guichet ? entierPositif(donnees.id_user) : user.id_user;
    if (!idEtudiant) throw new ErreurMetier("Au guichet, indiquez l'étudiant", 400, "DEMANDE_INVALIDE");
    const usage = texteCourt(donnees.usage, { champ: "L'usage", max: LIMITES_DEMANDE.usageMax });

    const demande = await enTransaction(async (transaction) => {
        const etudiant = await Users.findByPk(idEtudiant, { transaction, lock: transaction.LOCK.UPDATE });
        if (!etudiant) throw new ErreurMetier("Étudiant introuvable", 404);
        if (etudiant.role !== "etudiant") throw new ErreurMetier("Une demande se fait pour un étudiant", 400, "DEMANDE_INVALIDE");
        if (etudiant.anonymise_le) throw new ErreurMetier("Ce compte a été anonymisé : aucune demande ne peut plus être faite", 409, "COMPTE_ANONYMISE");

        const ancrage = await lireAncrage(donnees, transaction);
        const ouvertes = await DemandeDocument.findAll({
            where: { id_user: idEtudiant, etat: ETATS_DEMANDE_OUVERTS },
            attributes: ["id_modele", "code_catalogue", "libelle_libre"], transaction,
        });
        const limite = limiteCatalogue(ouvertes, ancrage);
        if (limite === "doublon") throw new ErreurMetier("Une demande de ce document est déjà en cours", 409, "DEMANDE_EN_DOUBLE");
        if (limite === "trop") {
            throw new ErreurMetier(`${LIMITES_DEMANDE.ouvertesMax} demandes en cours au plus : attendez qu'une se termine, ou retirez-en une`, 409, "DEMANDES_TROP_NOMBREUSES");
        }
        const creee = await DemandeDocument.create(
            { id_user: idEtudiant, ...ancrage, usage, etat: "envoyee", creee_par: user.id_user },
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

/** Le geste, la frise et les écritures de délivrance partagent le verrou et la transaction. */
const changerEtat = async (user, id, geste, vers, { motif = null, avant = null, depuis = null } = {}) => {
    if (geste !== "retirer") exigerScolarite(user);
    // Le bulletin sélectionne une publication avant le verrou VSC-08. Les lectures
    // suivantes doivent voir un relevé qui a été validé pendant l'attente du verrou.
    const options = geste === "delivrer" ? { isolationLevel: Transaction.ISOLATION_LEVELS.READ_COMMITTED } : {};
    const { demande, gesteFinal, ancienMode } = await enTransaction(options, async (transaction) => {
        const trouvee = await DemandeDocument.findByPk(id, { transaction, lock: transaction.LOCK.UPDATE });
        if (!trouvee) throw introuvable();
        if (geste === "retirer" && trouvee.id_user !== user.id_user) throw introuvable();
        const possible = geste === "reprendre"
            ? reprisePermise(trouvee.etat, trouvee.mode_delivrance)
            : transitionPermise(trouvee.etat, vers) && (!depuis || depuis.includes(trouvee.etat));
        if (!possible) {
            throw new ErreurMetier(`Cette demande est ${LIBELLES_ETAT[trouvee.etat]} : elle ne peut pas être ${PARTICIPES_GESTE[geste]}`, 409, "ETAT_INCOMPATIBLE");
        }
        const ancienMode = trouvee.mode_delivrance;
        const le = new Date();
        const effet = avant ? await avant(trouvee, transaction, le) : {};
        const etat = effet.etat ?? vers;
        const raison = effet.motif ?? motif;
        const effacerFrais = trouvee.motif_code === MOTIF_FRAIS && etat !== "bloquee" && !raison;
        await trouvee.update({
            etat, ...(effacerFrais && { motif_code: null, motif_texte: null }), ...raison, ...effet.champs,
        }, { transaction });
        await EtapeDemandeDocument.create({
            id_demande: id, etat, par: user.id_user, le, ...raison,
            ...(effet.confirmee && { frais_confirmes_par: user.id_user, frais_confirmes_le: le }),
        }, { transaction });
        return { demande: trouvee, gesteFinal: effet.geste ?? geste, ancienMode };
    });
    if (gesteFinal !== "retirer") await prevenir(gesteFinal, demande, ancienMode);
    return detailDemande(user, demande.id_demande);
};

/** L'étudiant retire sa demande, tant qu'elle est `envoyee` ou `bloquee`. */
export const retirerDemande = async (user, id) => {
    if (user?.role !== "etudiant") throw new ErreurMetier("Seul l'étudiant retire sa demande", 403);
    return changerEtat(user, id, "retirer", "retiree");
};

export const prendreDemande = async (user, id) => {
    return changerEtat(user, id, "prendre", "en_cours", { depuis: ["envoyee"] });
};

export const bloquerDemande = async (user, id, donnees = {}) => {
    exigerScolarite(user);
    if (donnees.motif === MOTIF_FRAIS) {
        return changerEtat(user, id, "bloquer", "bloquee", {
            depuis: ["en_cours"], motif: BLOCAGE_FRAIS,
            avant: async (demande, transaction) => {
                if (!(await exigeReglement(demande, transaction))) {
                    throw new ErreurMetier("Ce document n'est pas soumis au règlement des frais.", 400, "MOTIF_INVALIDE");
                }
                return {};
            },
        });
    }
    return changerEtat(user, id, "bloquer", "bloquee", { motif: lireMotif(donnees) });
};

/** Débloquer : la demande reprend `en_cours`, où elle en était (critère 4) ; rien n'est à refaire. */
export const debloquerDemande = async (user, id) => {
    return changerEtat(user, id, "debloquer", "en_cours", { depuis: ["bloquee"] });
};

export const refuserDemande = async (user, id, donnees = {}) => {
    exigerScolarite(user);
    return changerEtat(user, id, "refuser", "refusee", { motif: lireMotif(donnees) });
};

export const delivrerDemande = async (user, id, donnees = {}) => {
    exigerScolarite(user);
    if (donnees.frais_regles !== undefined && typeof donnees.frais_regles !== "boolean") {
        throw new ErreurMetier("La confirmation des frais doit être un booléen.", 400, "DEMANDE_INVALIDE");
    }
    // Précharge l'identité utilisée par le sceau, avant le verrou de la demande.
    await identite();
    return changerEtat(user, id, "delivrer", "prete", {
        avant: (demande, transaction, le) => effectuerDelivranceDemande(user, demande, donnees, transaction, le),
    });
};

export const reprendreDemande = (user, id) => changerEtat(user, id, "reprendre", "en_cours", {
    avant: async (demande, transaction) => {
        if (demande.mode_delivrance === "fichier") await retirerPdfDemande(id, transaction);
        return { champs: { mode_delivrance: null, pret_guichet_le: null } };
    },
});
