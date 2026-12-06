import { Op } from "sequelize";
import { AncienEleve, Filiere, Users } from "../../models/index.js";
import { createPaginationResponse } from "../../utils/paginationHelper.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { nomAfficheAncien, verifierAncien } from "../../../shared/anciens.js";

/**
 * Annuaire des anciens élèves (STA-04, espace Carrière ; docs/conception/stages/sta-04-anciens-eleves.md).
 *
 * Une fiche n'existe qu'avec le consentement de la personne : la date est posée par le serveur, le
 * retrait aussi. La lecture ne rend jamais l'identifiant de compte ni une coordonnée — la vue est
 * une liste blanche, pas un `res.json` de la ligne.
 *
 * Deux absences volontaires dans le filtre de lecture : une fiche retirée (`retire_le`) et la fiche
 * d'un compte anonymisé (`Users.anonymise_le`) ne sortent jamais du serveur, même si la ligne vit
 * encore pour l'audit.
 */

const MESSAGES = {
    promotion: "L'année de sortie : entre 2000 et l'année en cours",
    filiere: "La filière choisie n'existe pas",
    niveau: "Le niveau atteint : 50 caractères au plus",
    situation: "La situation : poursuite d'études, en poste, en recherche ou autre",
    entreprise: "L'entreprise : 150 caractères au plus",
    ville: "La ville : 100 caractères au plus",
    secteur: "Le secteur : 100 caractères au plus",
    presentation: "Votre présentation doit faire 20 caractères au moins, 1 000 au plus",
    lien: "Le lien doit commencer par http:// ou https://",
    consentement: "La fiche ne peut paraître sans votre accord",
    champ: "La fiche contient un champ inconnu",
};

/** Le compte ne sort jamais tel quel : seuls le prénom et le nom servent au nom affiché. */
const AVEC = [
    { model: Users, as: "compte", attributes: ["id_user", "prenom", "nom"], required: true, where: { anonymise_le: null } },
    { model: Filiere, as: "filiere", attributes: ["id_filiere", "nom_filiere"], required: false },
];

export const ANCIENS_PAR_PAGE = 20;

const introuvable = () => new ErreurMetier("Fiche d'ancien introuvable", 404);

/** Vue publique d'une fiche : liste blanche de champs, aucun identifiant de compte. */
const presenter = (fiche) => ({
    nom: nomAfficheAncien({ prenom: fiche.compte?.prenom, nom: fiche.compte?.nom, nom_complet: fiche.nom_complet }),
    promotion: fiche.promotion,
    id_filiere: fiche.id_filiere,
    filiere: fiche.filiere?.nom_filiere ?? null,
    niveau_atteint: fiche.niveau_atteint,
    situation: fiche.situation,
    entreprise: fiche.entreprise,
    ville: fiche.ville,
    secteur: fiche.secteur,
    presentation: fiche.presentation,
    lien_externe: fiche.lien_externe,
    depuis: fiche.createdAt,
    modifiee_le: fiche.updatedAt,
});

const relire = (id) => AncienEleve.findByPk(id, { include: AVEC });

/** Filtres de la page d'annuaire : filière, promotion, secteur et recherche libre. */
const ouChercher = (recherche) => {
    const terme = String(recherche ?? "").trim();
    if (!terme) return {};
    const like = { [Op.like]: `%${terme}%` };
    return {
        [Op.or]: [{ entreprise: like }, { ville: like }, { secteur: like }, { niveau_atteint: like }, { presentation: like }],
    };
};

// ── Lecture ──────────────────────────────────────────────────────────────

/** Les fiches vivantes de l'école, 20 par page, de la promotion la plus récente à la plus ancienne. */
export const annuaire = async ({ page, filiere, promotion, secteur, recherche } = {}) => {
    const demandee = Math.max(1, Number.parseInt(page, 10) || 1);
    const where = { retire_le: null };

    const idFiliere = Number.parseInt(filiere, 10);
    if (Number.isInteger(idFiliere) && idFiliere > 0) where.id_filiere = idFiliere;

    const annee = Number.parseInt(promotion, 10);
    if (Number.isInteger(annee)) where.promotion = annee;

    const secteurLu = String(secteur ?? "").trim();
    if (secteurLu) where.secteur = { [Op.like]: `%${secteurLu}%` };

    Object.assign(where, ouChercher(recherche));

    const { rows, count } = await AncienEleve.findAndCountAll({
        where,
        include: AVEC,
        order: [
            ["promotion", "DESC"],
            ["updatedAt", "DESC"],
        ],
        limit: ANCIENS_PAR_PAGE,
        offset: (demandee - 1) * ANCIENS_PAR_PAGE,
    });
    return createPaginationResponse(rows.map(presenter), count, demandee, ANCIENS_PAR_PAGE);
};

/**
 * Sa fiche, y compris retirée : la personne doit pouvoir la reprendre. `nom_complet` ne sort que
 * par cette route — c'est un réglage personnel, pas une donnée de l'annuaire.
 */
export const maFiche = async (user) => {
    const fiche = await AncienEleve.findByPk(user.id_user, { include: AVEC });
    if (!fiche) return { fiche: null, retire: false, nom_complet: false };
    return { fiche: presenter(fiche), retire: Boolean(fiche.retire_le), nom_complet: Boolean(fiche.nom_complet) };
};

/** Nombre de fiches vivantes, par promotion et par filière (administration). */
export const statistiques = async () => {
    const fiches = await AncienEleve.findAll({
        where: { retire_le: null },
        attributes: ["promotion", "id_filiere"],
        include: [
            { model: Users, as: "compte", attributes: [], required: true, where: { anonymise_le: null } },
            { model: Filiere, as: "filiere", attributes: ["nom_filiere"], required: false },
        ],
    });

    const compter = (cle) => {
        const compte = new Map();
        for (const fiche of fiches) {
            const valeur = cle(fiche) ?? "non renseigné";
            compte.set(valeur, (compte.get(valeur) ?? 0) + 1);
        }
        return [...compte.entries()].map(([libelle, total]) => ({ libelle, total })).sort((a, b) => b.total - a.total);
    };

    return {
        total: fiches.length,
        par_promotion: compter((fiche) => fiche.promotion).sort((a, b) => Number(b.libelle) - Number(a.libelle)),
        par_filiere: compter((fiche) => fiche.filiere?.nom_filiere ?? null),
    };
};

// ── Écriture ─────────────────────────────────────────────────────────────

/**
 * Crée ou met à jour sa fiche : consentement exigé, date posée par le serveur. Une fiche retirée
 * redevient visible par cette action seulement — le retrait n'est jamais annulé par un booléen.
 */
export const enregistrerFiche = async (user, corps = {}) => {
    const { motif, fiche } = verifierAncien(corps);
    if (motif) {
        throw new ErreurMetier(MESSAGES[motif] ?? MESSAGES.champ, 400, motif === "consentement" ? "CONSENTEMENT_REQUIS" : "FICHE_INVALIDE");
    }

    if (fiche.id_filiere !== null) {
        const filiere = await Filiere.findByPk(fiche.id_filiere);
        if (!filiere) throw new ErreurMetier(MESSAGES.filiere, 400, "FILIERE_INCONNUE");
    }

    const maintenant = new Date();
    const existante = await AncienEleve.findByPk(user.id_user);
    const reactivation = Boolean(existante?.retire_le);

    if (existante) {
        await existante.update({ ...fiche, consentement_le: maintenant, retire_le: null });
    } else {
        await AncienEleve.create({ ...fiche, id_user: user.id_user, consentement_le: maintenant });
    }

    return { fiche: presenter(await relire(user.id_user)), reactivation, cree: !existante };
};

/** Retrait par la personne elle-même : la ligne reste, la fiche sort de l'annuaire. */
export const retirerMaFiche = async (user) => {
    const fiche = await AncienEleve.findByPk(user.id_user);
    if (!fiche || fiche.retire_le) throw introuvable();
    await fiche.update({ retire_le: new Date() });
    return { retire: true };
};

/** Retrait par l'administration : la personne ne peut revenir que par un nouveau consentement. */
export const retirerFiche = async (idUser) => {
    const fiche = await AncienEleve.findByPk(idUser);
    if (!fiche || fiche.retire_le) throw introuvable();
    await fiche.update({ retire_le: new Date() });
    return { retire: true };
};
