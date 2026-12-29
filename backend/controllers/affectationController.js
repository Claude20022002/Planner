// Rôle : lire et administrer les séances enregistrées.
import {
    Affectation,
    Cours,
    Groupe,
    Salle,
    Creneau,
    Users,
    Enseignement,
    CoursComposante,
} from "../models/index.js";
import { Op } from "sequelize";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { getPaginationParams, createPaginationResponse } from "../utils/paginationHelper.js";
import { enregistrerSeance, notifierChangementSeance, supprimerSeance, verifierSeance } from "../services/planning/seances.js";
import { STATUTS_ACTIFS, aujourdhui } from "../services/planning/affectationRules.js";
import { pick } from "../utils/validationHelper.js";
import { repondreErreurPlanning } from "../utils/erreursPlanning.js";
import { seancesDeLEnseignant, versionsPourEnseignant } from "../services/planning/seancesDeLEnseignant.js";
import { publierNouvelleSeance } from "../services/calendrier/publicationCreation.js";
import { appliquerRamadan } from "../services/planning/ramadan.js";
import { etudiantAppartientAuGroupe } from "../middleware/accessMiddleware.js";
import { COMPTE_AFFICHE } from "../utils/champsCompte.js";

/**
 * Contrôleur pour les affectations
 */

export { getAllAffectations } from "./listeAffectationsController.js";

// 🔍 Récupérer une affectation par ID
export const getAffectationById = asyncHandler(async (req, res) => {
    // Qui a saisi la séance ne regarde que l'administration
    let affectation = await Affectation.findOne({
        where: { id_affectation: req.params.id },
        include: req.user.role === "admin" ? INCLUDES_AFFECTATION : INCLUDES_SANS_CREATEUR,
    });

    if (req.user.role === "enseignant" && affectation) [affectation] = await versionsPourEnseignant([affectation]);

    // Admin : tout ; enseignant : ses séances ; étudiant : les séances de son groupe.
    // Une séance inaccessible répond 404 pour ne pas révéler son existence.
    const canRead =
        affectation &&
        (req.user.role === "admin" ||
            affectation.id_user_enseignant === req.user.id_user ||
            (req.user.role === "etudiant" &&
                (await etudiantAppartientAuGroupe(req.user.id_user, affectation.id_groupe))));

    if (!canRead) {
        return res.status(404).json({
            message: "Affectation non trouvée",
            error: `Aucune affectation trouvée avec l'ID ${req.params.id}`,
        });
    }

    res.json(affectation);
});

// Champs qu'un administrateur peut renseigner ; id_user_admin vient toujours de la session.
const AFFECTATION_FIELDS = [
    "date_seance",
    "statut",
    "commentaire",
    "id_cours",
    "id_groupe",
    "id_user_enseignant",
    "id_salle",
    "id_creneau",
    "id_enseignement",
];

const INCLUDES_AFFECTATION = [
    { model: Cours, as: "cours" },
    { model: Groupe, as: "groupe" },
    { model: Users, as: "enseignant", attributes: COMPTE_AFFICHE },
    { model: Salle, as: "salle" },
    { model: Creneau, as: "creneau" },
    { model: Users, as: "admin_createur", attributes: COMPTE_AFFICHE },
];
const INCLUDES_SANS_CREATEUR = INCLUDES_AFFECTATION.filter(({ as }) => as !== "admin_createur");

// La date arrive en chaîne « AAAA-MM-JJ » (le validateur ne la convertit plus en Date)
const lireDonnees = (body) => {
    const donnees = pick(body, AFFECTATION_FIELDS);
    if (donnees.date_seance) donnees.date_seance = String(donnees.date_seance).slice(0, 10);
    if (donnees.id_salle === "") donnees.id_salle = null;
    return donnees;
};

// 409 avec la liste des règles enfreintes, 4xx métier, au format commun (A-5) ; sinon l'erreur remonte
const repondreErreur = repondreErreurPlanning;

const jourLisible = (affectation) => `${affectation.date_seance}${affectation.creneau ? ` à ${String(affectation.creneau.heure_debut).slice(0, 5)}` : ""}`;

// 🧪 Vérifier une séance sans l'enregistrer : liste des règles enfreintes
export const verifierAffectation = asyncHandler(async (req, res) => {
    const seance = { ...lireDonnees(req.body), ...(req.body.id_affectation ? { id_affectation: Number(req.body.id_affectation) } : {}) };
    const resultat = await verifierSeance(seance);
    res.json(resultat);
});

// ➕ Créer une affectation (refus 409 si une règle bloque, sauf forçage justifié)
export const createAffectation = asyncHandler(async (req, res) => {
    let resultat;
    try {
        resultat = await enregistrerSeance({
            donnees: lireDonnees(req.body),
            user: req.user,
            forcer: req.body.forcer === true,
            justification: req.body.justification,
        });
    } catch (error) {
        return repondreErreur(res, error);
    }

    const affectationComplete = await Affectation.findByPk(resultat.affectation.id_affectation, { include: INCLUDES_AFFECTATION });
    const publication = await publierNouvelleSeance(affectationComplete, resultat.affectation.id_affectation);

    res.status(201).json({
        message: resultat.force ? "Affectation enregistrée malgré les règles (forçage)" : "Affectation créée avec succès",
        affectation: affectationComplete,
        publication,
        force: resultat.force,
        violations: resultat.violations,
    });
});

// ✏️ Mettre à jour une affectation (mêmes règles que la création)
export const updateAffectation = asyncHandler(async (req, res) => {
    let resultat;
    try {
        resultat = await enregistrerSeance({
            id: Number(req.params.id),
            donnees: lireDonnees(req.body),
            user: req.user,
            forcer: req.body.forcer === true,
            justification: req.body.justification,
        });
    } catch (error) {
        return repondreErreur(res, error);
    }

    const affectationComplete = await Affectation.findByPk(resultat.affectation.id_affectation, { include: INCLUDES_AFFECTATION });
    if (resultat.changement) {
        const annulee = affectationComplete.statut === "annule";
        await notifierChangementSeance({
            affectation: affectationComplete,
            titre: annulee ? "Séance annulée" : "Séance modifiée",
            message: annulee
                ? `${affectationComplete.cours?.nom_cours ?? "Une séance"} du ${resultat.avant.date_seance} est annulée.`
                : `${affectationComplete.cours?.nom_cours ?? "Une séance"} a changé : ${jourLisible(affectationComplete)}${affectationComplete.salle ? `, ${affectationComplete.salle.nom_salle}` : ""}.`,
        });
    }

    res.json({
        message: resultat.force ? "Affectation enregistrée malgré les règles (forçage)" : "Affectation mise à jour avec succès",
        affectation: affectationComplete,
        force: resultat.force,
        violations: resultat.violations,
    });
});

// 🗑️ Supprimer une affectation (ses conflits sont résolus, les personnes concernées prévenues)
export const deleteAffectation = asyncHandler(async (req, res) => {
    const affectation = await Affectation.findByPk(req.params.id, { include: [{ model: Cours, as: "cours" }] });
    if (!affectation) {
        return res.status(404).json({
            message: "Affectation non trouvée",
            error: `Aucune affectation trouvée avec l'ID ${req.params.id}`,
        });
    }
    const etaitActive = STATUTS_ACTIFS.includes(affectation.statut);
    await supprimerSeance(affectation.id_affectation);
    if (etaitActive && affectation.date_seance >= aujourdhui()) {
        await notifierChangementSeance({
            affectation,
            titre: "Séance supprimée",
            message: `${affectation.cours?.nom_cours ?? "Une séance"} du ${affectation.date_seance} est retirée de l'emploi du temps.`,
        });
    }

    res.json({
        message: "Affectation supprimée avec succès",
    });
});

// 🔍 Récupérer les affectations par enseignant (avec pagination)
export const getAffectationsByEnseignant = asyncHandler(async (req, res) => {
    const { page, limit, offset } = getPaginationParams(req, 10);

    const where = { id_user_enseignant: req.params.id_enseignant };
    if (req.query.date_from && req.query.date_to) {
        where.date_seance = { [Op.between]: [req.query.date_from, req.query.date_to] };
    } else if (req.query.date_from) {
        where.date_seance = { [Op.gte]: req.query.date_from };
    }

    const include = [
        ...INCLUDES_SANS_CREATEUR,
        // Modalité : la fiche propose le lien de visio pour une séance à distance (lot EC-11)
        { model: Enseignement, as: "enseignement", attributes: ["id_enseignement"], include: [{ model: CoursComposante, as: "composante", attributes: ["modalite"] }] },
    ];
    if (req.user.role === "enseignant") {
        const du = req.query.date_from || undefined;
        const au = du ? req.query.date_to || undefined : undefined;
        const seances = await seancesDeLEnseignant({ idUser: req.user.id_user, du, au, include });
        seances.sort((a, b) => a.date_seance.localeCompare(b.date_seance) || a.id_affectation - b.id_affectation);
        return res.json(createPaginationResponse(seances.slice(offset, offset + limit), seances.length, page, limit));
    }
    const { count, rows: affectations } = await Affectation.findAndCountAll({
        where,
        include,
        limit,
        offset,
        order: [["date_seance", "ASC"], ["id_affectation", "ASC"]],
    });
    await appliquerRamadan(affectations);

    res.json(createPaginationResponse(affectations, count, page, limit));
});

// 🔍 Récupérer les affectations par groupe (avec pagination)
export const getAffectationsByGroupe = asyncHandler(async (req, res) => {
    const { page, limit, offset } = getPaginationParams(req, 10);

    const where = { id_groupe: req.params.id_groupe };
    if (req.query.date_from && req.query.date_to) {
        where.date_seance = { [Op.between]: [req.query.date_from, req.query.date_to] };
    } else if (req.query.date_from) {
        where.date_seance = { [Op.gte]: req.query.date_from };
    }

    const { count, rows: affectations } = await Affectation.findAndCountAll({
        where,
        include: [
            { model: Cours, as: "cours" },
            { model: Groupe, as: "groupe" },
            {
                model: Users,
                as: "enseignant",
                attributes: COMPTE_AFFICHE,
            },
            { model: Salle, as: "salle" },
            { model: Creneau, as: "creneau" },
            // Modalité : la fiche propose le lien de visio pour une séance à distance (lot EC-11)
            { model: Enseignement, as: "enseignement", attributes: ["id_enseignement"], include: [{ model: CoursComposante, as: "composante", attributes: ["modalite"] }] },
        ],
        limit,
        offset,
        order: [["date_seance", "ASC"], ["id_affectation", "ASC"]],
    });
    await appliquerRamadan(affectations);

    res.json(createPaginationResponse(affectations, count, page, limit));
});
