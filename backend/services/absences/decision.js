import { Affectation, Enseignement, EnseignementEnseignant, JustificatifAbsence, JustificatifSeance, Users } from "../../models/index.js";
import { enTransaction } from "../../models/acces.js";
import { aDroit } from "../habilitations/matrice.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { journaliser } from "../journalSecurite.js";
import { creerNotification } from "../../utils/notificationHelper.js";
import { lireJustificatif } from "./fichier.js";
import { MOTIF_REFUS_MAX, SEANCES_MAX_PAR_DEPOT } from "./regles.js";
import { accorder, inclureLignes, presenterDepot, presenterDepotFile } from "./vues.js";

/**
 * Travail de la scolarité (VSC-03a, plan § 4) : la file des dépôts, la lecture du fichier, la
 * décision séance par séance. Le droit est contrôlé par la route (justificatifs.traiter) ; ce
 * service garde seul l'appartenance : le fichier d'un étudiant ne se lit que par lui et par la scolarité.
 * La décision se prend sous le verrou de la ligne : deux membres de la scolarité qui décident
 * ensemble, le second reçoit 409.
 */

const introuvable = () => new ErreurMetier("Justificatif introuvable", 404, "JUSTIFICATIF_INTROUVABLE");
const LIMITE_FILE = 200;

/** La file : les dépôts à traiter (ou déjà traités), les plus anciens d'abord, avec l'étudiant et le poids du fichier. */
export const file = async (statut = "en_attente") => {
    if (!["en_attente", "traite"].includes(statut)) throw new ErreurMetier("L'état demandé est « en_attente » ou « traite »", 400, "STATUT_INVALIDE");
    const [depots, total] = await Promise.all([
        JustificatifAbsence.findAll({
            where: { statut },
            include: [...inclureLignes(), { model: Users, as: "etudiant", attributes: ["nom", "prenom"] }],
            order: [["createdAt", statut === "en_attente" ? "ASC" : "DESC"], ["id_justificatif", "ASC"]],
            limit: LIMITE_FILE,
        }),
        JustificatifAbsence.count({ where: { statut } }),
    ]);
    return { total, data: depots.map(presenterDepotFile) };
};

/**
 * Le fichier d'un dépôt : son étudiant (droit de déposer) ou la scolarité (droit de traiter). Tout autre
 * compte reçoit 404, sans dire si le dépôt existe. Rend le dépôt et le flux ; la lecture par la scolarité
 * est journalisée (qui, quel dépôt), jamais le contenu.
 */
export const lireFichier = async (user, id, contexte = null) => {
    const depot = await JustificatifAbsence.findByPk(id);
    const proprietaire = Boolean(depot) && depot.id_user === user.id_user && aDroit(user, "justificatifs.deposer");
    const scolarite = aDroit(user, "justificatifs.traiter");
    if (!depot || !(proprietaire || scolarite)) throw introuvable();
    if (!depot.cle_objet) throw new ErreurMetier("Ce fichier n'est plus conservé", 410, "FICHIER_EFFACE");
    const flux = await lireJustificatif(depot.cle_objet);
    if (!proprietaire) await journaliser(contexte, { evenement: "justificatif_lu", user, details: { id_justificatif: depot.id_justificatif } });
    return { depot, flux };
};

/** Les absences acceptées : un tableau d'entiers positifs, trente au plus (vide permis : refus total). Sinon 400. */
const entiersDe = (valeur) => {
    const valide = Array.isArray(valeur) && valeur.length <= SEANCES_MAX_PAR_DEPOT && valeur.every((n) => Number.isInteger(n) && n > 0);
    if (!valide) throw new ErreurMetier(`Les absences acceptées se donnent en une liste de numéros (${SEANCES_MAX_PAR_DEPOT} au plus)`, 400, "SEANCES_INVALIDES");
    return valeur;
};

/** Le motif d'un refus : obligatoire dès qu'une absence est refusée, 300 caractères au plus, espaces resserrés. */
const lireMotif = (valeur) => {
    const texte = String(valeur ?? "").replace(/\s+/g, " ").trim();
    if (!texte) throw new ErreurMetier("Dites à l'étudiant pourquoi une absence n'est pas acceptée", 400, "MOTIF_REQUIS");
    if (texte.length > MOTIF_REFUS_MAX) throw new ErreurMetier(`Le motif tient en ${MOTIF_REFUS_MAX} caractères au plus`, 400, "MOTIF_TROP_LONG");
    return texte;
};

const messageEtudiant = (acceptees, refusees) => {
    if (!acceptees) return { titre: "Justificatif examiné", message: "Votre justificatif n'a pas été accepté. Ouvrez vos absences pour lire le motif." };
    const justifiees = accorder(acceptees, "absence justifiée", "absences justifiées");
    if (!refusees) return { titre: "Justificatif accepté", message: `Votre justificatif a été accepté : ${justifiees}.` };
    return { titre: "Justificatif examiné", message: `Votre justificatif a été examiné : ${justifiees}, ${accorder(refusees, "refusée", "refusées")}. Ouvrez vos absences pour lire le motif.` };
};

/** Enseignants des séances : l'enseignant de la séance et ses co-enseignants non refusés. */
const enseignantsDe = async (idsAffectation) => {
    const seances = await Affectation.findAll({
        where: { id_affectation: idsAffectation },
        attributes: ["id_affectation", "id_user_enseignant", "date_seance"],
        include: [{ model: Enseignement, as: "enseignement", attributes: ["id_enseignement"], required: false, include: [{ model: EnseignementEnseignant, as: "services", attributes: ["id_user", "role", "statut_service"], required: false }] }],
    });
    const parEnseignant = new Map();
    for (const s of seances) {
        const equipe = [s.id_user_enseignant, ...(s.enseignement?.services ?? []).filter((x) => x.role === "co_enseignant" && x.statut_service !== "refuse").map((x) => x.id_user)];
        for (const id of new Set(equipe)) parEnseignant.set(id, [...(parEnseignant.get(id) ?? []), s]);
    }
    return parEnseignant;
};

/**
 * Alertes d'une décision, après la transaction : l'étudiant à chaque fois, chaque enseignant seulement
 * si une absence de ses séances est devenue justifiée. Aucun texte ne cite le fichier ni le motif ; leur
 * échec ne défait pas la décision.
 */
const prevenir = async (depot, acceptees, refusees) => {
    try {
        await creerNotification({ id_user: depot.id_user, ...messageEtudiant(acceptees.length, refusees.length), type_notification: acceptees.length ? "success" : "info", lien: "/absences" });
        if (!acceptees.length) return;
        const etudiant = await Users.findByPk(depot.id_user, { attributes: ["nom", "prenom"] });
        const nom = `${etudiant?.prenom ?? ""} ${etudiant?.nom ?? ""}`.trim() || "Un étudiant";
        for (const [idEnseignant, seances] of await enseignantsDe(acceptees)) {
            const message = seances.length === 1 ? `${nom} : l'absence du ${String(seances[0].date_seance).slice(0, 10)} est justifiée.` : `${nom} : ${accorder(seances.length, "absence justifiée", "absences justifiées")} dans vos séances.`;
            await creerNotification({ id_user: idEnseignant, titre: "Absence justifiée", message, type_notification: "info" });
        }
    } catch (erreur) {
        console.error("Alerte du justificatif :", erreur.message);
    }
};

/**
 * Décide d'un dépôt : `seances_acceptees` (les autres sont refusées, avec un motif obligatoire).
 * @param {object} user membre de la scolarité
 * @param {{ seances_acceptees?: number[], motif?: string }} corps
 */
export const decider = async (user, id, corps = {}, contexte = null) => {
    const demandees = entiersDe(corps.seances_acceptees);
    // Un motif qui n'est pas un texte est refusé même si tout est accepté : jamais « [object Object] » en base
    if (corps.motif != null && typeof corps.motif !== "string") throw new ErreurMetier("Le motif est un texte", 400, "MOTIF_INVALIDE");
    const { depot, acceptees, refusees } = await enTransaction(async (transaction) => {
        const verrouille = await JustificatifAbsence.findByPk(id, { lock: transaction.LOCK.UPDATE, transaction });
        if (!verrouille) throw introuvable();
        if (verrouille.statut !== "en_attente") throw new ErreurMetier("Ce justificatif est déjà traité", 409, "DEJA_TRAITE");
        const lignes = await JustificatifSeance.findAll({ where: { id_justificatif: verrouille.id_justificatif }, transaction });
        const connues = new Set(lignes.map((l) => l.id_affectation));
        if (demandees.some((n) => !connues.has(n))) throw new ErreurMetier("Une absence choisie n'appartient pas à ce justificatif", 400, "SEANCES_INCONNUES");
        const oui = new Set(demandees);
        const aRefuser = lignes.filter((l) => !oui.has(l.id_affectation));
        const motif = aRefuser.length ? lireMotif(corps.motif) : null;
        for (const ligne of lignes) await ligne.update({ accepte: oui.has(ligne.id_affectation) }, { transaction });
        await verrouille.update({ statut: "traite", motif_refus: motif, decide_par: user.id_user, decide_le: new Date() }, { transaction });
        return { depot: verrouille, acceptees: lignes.filter((l) => oui.has(l.id_affectation)).map((l) => l.id_affectation), refusees: aRefuser.map((l) => l.id_affectation) };
    });
    await journaliser(contexte, { evenement: "justificatif_decide", user, details: { id_justificatif: depot.id_justificatif, acceptees: acceptees.length, refusees: refusees.length } });
    await prevenir(depot, acceptees, refusees);
    return presenterDepot(await JustificatifAbsence.findByPk(depot.id_justificatif, { include: inclureLignes() }));
};
