import { Op } from "sequelize";
import { enTransaction } from "../../models/acces.js";
import { DemandeIdeeProjet, Filiere, IdeeProjet, Users } from "../../models/index.js";
import { createPaginationResponse } from "../../utils/paginationHelper.js";
import { estConfigure, genererJson } from "../ia/client.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { champsInconnus, verifierDemandeIdees, verifierIdee } from "../../../shared/avisStage.js";

/**
 * Idées de projet (STA-03, plan § 6.4) : un étudiant dépose une idée, ou en demande trois à l'IA.
 *
 * Rien d'identifiant ne part au modèle : ni nom, ni adresse, ni identifiant de compte, ni nom
 * d'école. Ce qui part, c'est le code et le nom de la filière, le niveau et les centres d'intérêt
 * saisis par l'étudiant — et rien d'autre. Les idées reçues sont écrites avec `origine = "ia"` et
 * visibles de l'école : une idée utile ne reste pas dans un téléphone.
 *
 * Le quota (trois générations par étudiant et par jour) se compte sur DemandeIdeeProjet, qui garde
 * aussi la trace de l'envoi (EP-13). Le compte et la trace s'écrivent dans une même transaction,
 * après verrou de la ligne du demandeur : deux demandes simultanées ne lisent pas le même compte.
 * Sans réglage d'IA : 503, aucune ligne écrite, aucun appel.
 */

const IDEES_PAR_PAGE = 12;
const QUOTA_JOUR = 3;
const IDEE_MAX_PAR_DEMANDE = 3;

const CHAMPS_IDEE = ["titre", "description", "id_filiere", "niveau", "semaines", "difficulte"];
const CHAMPS_DEMANDE = ["id_filiere", "niveau", "centres_interet"];

const MESSAGES = {
    titre: "Le titre : 5 à 150 caractères",
    description: "La description : 30 à 2 000 caractères",
    niveau: "Le niveau : 50 caractères au plus",
    semaines: "La durée : un nombre de semaines entre 2 et 52",
    difficulte: "La difficulté : facile, moyen ou difficile",
    centres_interet: "Les centres d'intérêt : 500 caractères au plus",
    champ: "La demande contient un champ inconnu",
};

/**
 * Invite du modèle : une constante du code, relue en PR. Aucune école, aucune personne, aucun pays ;
 * la réponse est un JSON à trois entrées au plus, que le service valide ensuite une par une.
 */
const PROMPT = [
    "Tu proposes des idées de projet technique à des étudiants d'une école d'ingénieurs.",
    "Réponds uniquement en JSON, sous la forme { \"idees\": [ { \"titre\", \"description\", \"semaines\", \"difficulte\" } ] },",
    "avec trois idées au plus. Chaque titre fait 5 à 150 caractères, chaque description 30 à 2 000 caractères,",
    "chaque durée un nombre entier de semaines entre 2 et 52, chaque difficulté l'une des valeurs facile, moyen, difficile.",
    "Aucune donnée personnelle, aucun nom d'école, aucune adresse dans les idées.",
].join(" ");

const introuvable = () => new ErreurMetier("Idée de projet introuvable", 404);

const echapperLike = (terme) => terme.replace(/[\\%_]/g, (caractere) => `\\${caractere}`);

const debutDuJour = () => {
    const debut = new Date();
    debut.setHours(0, 0, 0, 0);
    return debut;
};

const quotaDuJour = async (idUser, transaction = null) => {
    const utilisees = await DemandeIdeeProjet.count({ where: { id_user_demandeur: idUser, demandee_le: { [Op.gte]: debutDuJour() } }, transaction });
    return { maximum: QUOTA_JOUR, utilisees, restantes: Math.max(0, QUOTA_JOUR - utilisees) };
};

/** Filière demandée : facultative, mais si elle est donnée elle doit exister (404 sinon). */
const filiereLue = async (valeur) => {
    if (valeur === null || valeur === undefined || valeur === "") return null;
    const id = Number(valeur);
    if (!Number.isInteger(id) || id <= 0) throw new ErreurMetier("Filière invalide", 400, "IDEE_INVALIDE");
    const filiere = await Filiere.findByPk(id, { attributes: ["id_filiere", "code_filiere", "nom_filiere"] });
    if (!filiere) throw new ErreurMetier("Filière introuvable", 404);
    return filiere;
};

/** Vue d'une idée, aux noms des champs que le mobile emploie déjà (§ 6.2) ; sans nom d'auteur. */
const presenter = (idee, user) => ({
    id: idee.id_idee_projet,
    title: idee.titre,
    description: idee.description,
    level: idee.niveau,
    estimated_weeks: idee.semaines,
    difficulty: idee.difficulte,
    origin: idee.origine,
    id_filiere: idee.id_filiere,
    filiere: idee.filiere?.nom_filiere ?? null,
    mine: Boolean(user && idee.id_user_auteur === user.id_user),
    published_at: idee.publiee_le,
});

const AVEC = [{ model: Filiere, as: "filiere", attributes: ["id_filiere", "nom_filiere"] }];

// ── Lecture ──────────────────────────────────────────────────────────────

/** Les idées publiées de l'école, 12 par page ; `q` cherche dans le titre, le texte et le niveau. */
export const ideesPubliees = async (user, { q, page } = {}) => {
    const demandee = Math.max(1, Number.parseInt(page, 10) || 1);
    const where = { retire_le: null };
    const terme = String(q ?? "").trim();
    if (terme) {
        const motif = `%${echapperLike(terme)}%`;
        where[Op.or] = ["titre", "description", "niveau"].map((colonne) => ({ [colonne]: { [Op.like]: motif } }));
    }
    const { rows, count } = await IdeeProjet.findAndCountAll({
        where,
        include: AVEC,
        order: [
            ["publiee_le", "DESC"],
            ["id_idee_projet", "DESC"],
        ],
        limit: IDEES_PAR_PAGE,
        offset: (demandee - 1) * IDEES_PAR_PAGE,
    });
    return createPaginationResponse(rows.map((idee) => presenter(idee, user)), count, demandee, IDEES_PAR_PAGE);
};

// ── Écriture ─────────────────────────────────────────────────────────────

/** Dépôt d'une idée par un étudiant : la même validation partagée que le site et le mobile. */
export const deposerIdee = async (user, corps = {}) => {
    if (champsInconnus(corps, CHAMPS_IDEE).length) throw new ErreurMetier(MESSAGES.champ, 400, "IDEE_INVALIDE");
    const { motif, idee } = verifierIdee(corps);
    if (motif) throw new ErreurMetier(MESSAGES[motif], 400, "IDEE_INVALIDE");
    const filiere = await filiereLue(corps.id_filiere);
    const creee = await IdeeProjet.create({
        ...idee,
        id_filiere: filiere?.id_filiere ?? null,
        origine: "etudiant",
        id_user_auteur: user.id_user,
        publiee_le: new Date(),
    });
    return { idee: presenter(await IdeeProjet.findByPk(creee.id_idee_projet, { include: AVEC }), user) };
};

/** Retrait : l'auteur, ou l'administration. La ligne reste, l'idée sort des listes. */
export const retirerIdee = async (user, id) => {
    const idee = await IdeeProjet.findByPk(id);
    if (!idee || idee.retire_le) throw introuvable();
    if (user.role !== "admin" && idee.id_user_auteur !== user.id_user) throw introuvable();
    await idee.update({ retire_le: new Date() });
    return { retire: true };
};

// ── Idées par l'IA ───────────────────────────────────────────────────────

/** Les générations restantes aujourd'hui, et l'heure de la remise à zéro. */
export const creditsIdees = async (user) => {
    const quota = await quotaDuJour(user.id_user);
    const demain = new Date();
    demain.setHours(24, 0, 0, 0);
    return { ...quota, reinitialisation: demain.toISOString() };
};

const phraseDemande = ({ niveau, centres_interet: centres }, filiere) =>
    [
        `Filière : ${filiere ? `${filiere.code_filiere} — ${filiere.nom_filiere}` : "non précisée"}`,
        `Niveau : ${niveau ?? "non précisé"}`,
        `Centres d'intérêt : ${centres ?? "aucun"}`,
    ].join(" · ");

/** Garde les idées qui passent la validation partagée, trois au plus ; celles qui échouent sont écartées. */
const garderIdees = (donnees, { niveau }) => {
    const brutes = Array.isArray(donnees?.idees) ? donnees.idees.slice(0, IDEE_MAX_PAR_DEMANDE) : [];
    const gardees = [];
    for (const brute of brutes) {
        const { motif, idee } = verifierIdee({ ...brute, niveau: brute?.niveau ?? niveau ?? undefined });
        if (!motif) gardees.push(idee);
    }
    return gardees;
};

/**
 * Trois idées par étudiant et par jour, comptées sur la trace de la demande. Le compte et l'écriture
 * de la trace se font dans une même transaction, après verrou de la ligne du demandeur
 * (`SELECT … FOR UPDATE`) : deux demandes parties ensemble ne peuvent pas lire le même compte, et
 * une seule des deux écrit sa trace. L'appel au modèle, lui, reste hors de la transaction — il dure
 * des secondes et n'écrit rien en base. La ligne est écrite avant l'appel — c'est la trace de ce qui
 * part (EP-13) — et garde le motif d'un échec.
 */
export const demanderIdees = async (user, corps = {}) => {
    if (champsInconnus(corps, CHAMPS_DEMANDE).length) throw new ErreurMetier(MESSAGES.champ, 400, "DEMANDE_INVALIDE");
    const { motif, demande } = verifierDemandeIdees(corps);
    if (motif) throw new ErreurMetier(MESSAGES[motif], 400, "DEMANDE_INVALIDE");

    // Sans réglage, rien ne part et aucune ligne n'est écrite
    if (!estConfigure()) throw new ErreurMetier("Les idées par IA ne sont pas configurées sur ce serveur", 503);

    const filiere = await filiereLue(corps.id_filiere);

    let trace;
    let utilisees;
    await enTransaction(async (transaction) => {
        // Verrou de la ligne du demandeur : les demandes d'un même étudiant passent une par une
        const demandeur = await Users.findByPk(user.id_user, { attributes: ["id_user"], transaction, lock: transaction.LOCK.UPDATE });
        if (!demandeur) throw new ErreurMetier("Compte introuvable", 404);
        const quota = await quotaDuJour(user.id_user, transaction);
        if (quota.utilisees >= QUOTA_JOUR) throw new ErreurMetier("Trois générations d'idées par jour : revenez demain", 429, "QUOTA_IDEES");
        trace = await DemandeIdeeProjet.create(
            {
                id_user_demandeur: user.id_user,
                id_filiere: filiere?.id_filiere ?? null,
                niveau: demande.niveau,
                centres_interet: demande.centres_interet,
                demandee_le: new Date(),
                idees_recues: 0,
            },
            { transaction }
        );
        utilisees = quota.utilisees;
    });

    let reponse;
    try {
        reponse = await genererJson({ systeme: PROMPT, utilisateur: phraseDemande(demande, filiere), temperature: 0.8, maxJetons: 1_200 });
    } catch (erreur) {
        await trace.update({ motif_echec: String(erreur.message ?? "appel impossible").slice(0, 191) });
        throw erreur;
    }

    const gardees = garderIdees(reponse.donnees, { niveau: demande.niveau });
    if (!gardees.length) {
        await trace.update({ modele: reponse.modele, motif_echec: "aucune idée valide reçue" });
        throw new ErreurMetier("L'IA n'a proposé aucune idée utilisable : réessayez", 502, "IA_SANS_IDEE");
    }

    const publiee = new Date();
    const creees = await IdeeProjet.bulkCreate(
        gardees.map((idee) => ({
            ...idee,
            id_filiere: filiere?.id_filiere ?? null,
            origine: "ia",
            id_user_auteur: user.id_user,
            id_demande: trace.id_demande,
            publiee_le: publiee,
        }))
    );
    await trace.update({ idees_recues: creees.length, modele: reponse.modele });

    const restantes = Math.max(0, QUOTA_JOUR - utilisees - 1);
    const relues = await IdeeProjet.findAll({ where: { id_idee_projet: creees.map((idee) => idee.id_idee_projet) }, include: AVEC });
    return { idees: relues.map((idee) => presenter(idee, user)), restantes };
};

export { CHAMPS_IDEE, CHAMPS_DEMANDE, QUOTA_JOUR };
