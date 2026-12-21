import { AvisStage, Appartenir, Groupe, Filiere, Users } from "../../models/index.js";
import { createPaginationResponse } from "../../utils/paginationHelper.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { nomAbrege, verifierAvis } from "../../../shared/avisStage.js";

/**
 * Avis de stage (STA-03, espace Carrière ; docs/conception/stages/sta-03-avis-idees.md, § 6.3).
 *
 * Un avis parle d'une entreprise et d'un poste ; l'auteur n'apparaît que s'il l'a demandé, sous la
 * forme « prénom + initiale ». Le consentement est posé et daté par le serveur : sans lui, aucune
 * ligne. Un second dépôt par le même auteur corrige l'avis en place au lieu d'en créer un second.
 *
 * Retrait : `retire_le` reçoit l'heure, la ligne reste (un avis retiré ne se réécrit pas sous le
 * même identifiant) et l'identifiant répond 404, comme un avis d'une autre école (PLA-04).
 */

const MESSAGES = {
    entreprise: "Le nom de l'entreprise : 2 à 150 caractères",
    ville: "La ville : 2 à 100 caractères",
    poste: "Le poste : 150 caractères au plus",
    description: "Votre avis doit faire 20 caractères au moins, 3 000 au plus",
    note: "La note : un entier de 1 à 5",
    annee: "L'année du stage : entre 2000 et l'année en cours",
    consentement: "L'avis ne peut être publié sans votre accord",
    champ: "L'avis contient un champ inconnu",
};

const AVEC = [
    { model: Filiere, as: "filiere", attributes: ["id_filiere", "nom_filiere"] },
    { model: Users, as: "auteur", attributes: ["id_user", "nom", "prenom"] },
];

export const AVIS_PAR_PAGE = 12;

const introuvable = () => new ErreurMetier("Avis de stage introuvable", 404);

/**
 * Filière figée au dépôt : celle du groupe le plus récent de l'étudiant, à l'époque de son stage.
 * Nulle pour un membre du personnel, ou pour un étudiant sans groupe. Une seule requête, au dépôt.
 */
const filiereDeLEtudiant = async (user) => {
    if (user.role !== "etudiant") return null;
    const adhesions = await Appartenir.findAll({
        where: { id_user_etudiant: user.id_user },
        include: [{ model: Groupe, as: "groupe", attributes: ["id_filiere", "annee_scolaire"] }],
    });
    return (
        adhesions
            .filter((adhesion) => adhesion.groupe?.id_filiere)
            .sort((a, b) => String(b.groupe.annee_scolaire ?? "").localeCompare(String(a.groupe.annee_scolaire ?? "")))[0]?.groupe.id_filiere ?? null
    );
};

/** Vue d'un avis, aux noms des champs que le mobile emploie déjà (§ 6.2). */
const presenter = (avis, user) => ({
    id: avis.id_avis_stage,
    company: avis.entreprise,
    city: avis.ville,
    position: avis.poste,
    description: avis.description,
    rating: avis.note,
    is_paid: avis.remunere,
    year_done: avis.annee,
    id_filiere: avis.id_filiere,
    filiere: avis.filiere?.nom_filiere ?? null,
    has_photo: Boolean(avis.cle_photo),
    // Anonyme par défaut : le nom abrégé n'apparaît que si l'auteur l'a demandé
    author: avis.auteur_nomme && avis.auteur ? nomAbrege(avis.auteur.prenom, avis.auteur.nom) : null,
    mine: Boolean(user && avis.id_user_auteur === user.id_user),
    published_at: avis.publie_le,
    created_at: avis.createdAt,
    modifiee_le: avis.updatedAt,
});

const relire = (id) => AvisStage.findByPk(id, { include: AVEC });

// ── Lecture ──────────────────────────────────────────────────────────────

/** Les avis publiés de l'école, 12 par page, du plus récent au plus ancien. */
export const avisPublies = async (user, { page } = {}) => {
    const demandee = Math.max(1, Number.parseInt(page, 10) || 1);
    const { rows, count } = await AvisStage.findAndCountAll({
        where: { retire_le: null },
        include: AVEC,
        order: [
            ["publie_le", "DESC"],
            ["id_avis_stage", "DESC"],
        ],
        limit: AVIS_PAR_PAGE,
        offset: (demandee - 1) * AVIS_PAR_PAGE,
    });
    return createPaginationResponse(rows.map((avis) => presenter(avis, user)), count, demandee, AVIS_PAR_PAGE);
};

/** Un avis publié ; un avis retiré répond le 404 d'un avis inexistant. */
const avisPublie = async (id) => {
    const avis = await AvisStage.findOne({ where: { id_avis_stage: id, retire_le: null }, include: AVEC });
    if (!avis) throw introuvable();
    return avis;
};

export const detailAvis = async (user, id) => presenter(await avisPublie(id), user);

/** L'avis que l'utilisateur peut modifier : le sien, ou n'importe lequel pour l'administration. */
export const avisModifiable = async (user, id) => {
    const avis = await AvisStage.findByPk(id);
    if (!avis || avis.retire_le) throw introuvable();
    if (user.role !== "admin" && avis.id_user_auteur !== user.id_user) throw introuvable();
    return avis;
};

// ── Écriture ─────────────────────────────────────────────────────────────

/**
 * Dépôt d'un avis : consentement exigé, date posée par le serveur. Un avis par auteur — le
 * second dépôt modifie la ligne existante, c'est ce qu'attend un étudiant qui corrige une faute.
 */
export const deposerAvis = async (user, corps = {}) => {
    const { motif, avis } = verifierAvis(corps);
    if (motif) throw new ErreurMetier(MESSAGES[motif], 400, motif === "consentement" ? "CONSENTEMENT_REQUIS" : "AVIS_INVALIDE");

    const maintenant = new Date();
    const existant = await AvisStage.findOne({ where: { id_user_auteur: user.id_user, retire_le: null } });
    if (existant) {
        // La filière reste celle du premier dépôt : un avis garde la filière de l'époque du stage
        await existant.update({ ...avis, consentement_le: maintenant });
        return { avis: presenter(await relire(existant.id_avis_stage), user), modifie: true };
    }

    const cree = await AvisStage.create({
        ...avis,
        id_user_auteur: user.id_user,
        id_filiere: await filiereDeLEtudiant(user),
        consentement_le: maintenant,
        publie_le: maintenant,
    });
    return { avis: presenter(await relire(cree.id_avis_stage), user), modifie: false };
};

/** Retrait : l'auteur, ou l'administration. La ligne reste, la photo n'est plus signée. */
export const retirerAvis = async (user, id) => {
    const avis = await avisModifiable(user, id);
    await avis.update({ retire_le: new Date() });
    return { retire: true };
};
