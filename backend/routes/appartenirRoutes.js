import express from "express";
import { Appartenir, Etudiant, Groupe, Users } from "../models/index.js";
import { authenticateToken } from "../middleware/index.js";
import { exigerDroit, exigerPortee } from "../middleware/habilitationMiddleware.js";
import { detailErreur } from "../middleware/errorHandler.js";
import { pick } from "../utils/validationHelper.js";
import { droitSansPortee } from "../services/habilitations/matrice.js";
import { conditionPortee, couplesDuGroupe } from "../services/habilitations/portee.js";
import { codesRoles } from "../services/habilitations/roles.js";

const router = express.Router();

// Listes : scolarité, direction, responsable pédagogique dans sa portée et vie scolaire (ADM-01,
// R27 à R31 ; un enseignant voit ses élèves par l'espace de cours). Écriture : scolarité seule. Un
// étudiant ne voit que son propre groupe.
router.use(authenticateToken);

// R30 : soi-même, ou le personnel qui suit les élèves (direction, scolarité, rôles 4, 9 et 11,
// enseignants et intervenants). La garde lit les rôles du compte, jamais Users.role, qui vaut
// « personnel » pour la scolarité et fermerait la route à ceux qui la tiennent.
const SUIT_LES_ELEVES = ["admin_systeme", "direction", "scolarite", "resp_pedagogique", "resp_planification", "resp_salles", "vie_scolaire", "enseignant", "intervenant"];
const soiOuPersonnel = (req, res, next) => {
    if (!req.user) return res.status(401).json({ message: "Authentification requise" });
    if (Number(req.params.id_etudiant) === req.user.id_user || codesRoles(req.user).some((code) => SUIT_LES_ELEVES.includes(code))) return next();
    return res.status(403).json({ message: "Accès refusé", error: "Votre rôle ne permet pas cette action", code: "DROIT_REQUIS" });
};

// Identité de l'étudiant, sans téléphone ni avatar
const UTILISATEUR = { model: Users, as: "user", attributes: ["id_user", "nom", "prenom", "email", "actif"] };

// 🔍 Récupérer toutes les appartenances : le rôle 4 ne reçoit que celles de sa portée
router.get("/", exigerDroit("etudiants.lire"), async (req, res) => {
    try {
        const filtre = droitSansPortee(req.user, "etudiants.lire") ? null : await conditionPortee(req.user, { droit: "etudiants.lire" });
        const appartenances = await Appartenir.findAll({
            include: [
                {
                    model: Etudiant,
                    as: "etudiant",
                    include: [UTILISATEUR],
                },
                { model: Groupe, as: "groupe", ...(filtre ? { where: filtre, required: true } : {}) },
            ],
        });
        res.json(appartenances);
    } catch (error) {
        res.status(500).json({
            message: "Erreur de récupération des appartenances",
            error: detailErreur(error),
        });
    }
});

// ➕ Ajouter un étudiant à un groupe (scolarité)
router.post("/", exigerDroit("appartenances.ecrire"), async (req, res) => {
    try {
        const appartenance = await Appartenir.create(pick(req.body, ["id_user_etudiant", "id_groupe"]));
        const appartenanceComplete = await Appartenir.findOne({
            where: {
                id_user_etudiant: appartenance.id_user_etudiant,
                id_groupe: appartenance.id_groupe,
            },
            include: [
                {
                    model: Etudiant,
                    as: "etudiant",
                    include: [UTILISATEUR],
                },
                { model: Groupe, as: "groupe" },
            ],
        });
        res.status(201).json(appartenanceComplete);
    } catch (error) {
        res.status(400).json({
            message: "Erreur lors de l'ajout de l'étudiant au groupe",
            error: detailErreur(error),
        });
    }
});

// 🗑️ Retirer un étudiant d'un groupe (scolarité)
router.delete("/etudiant/:id_etudiant/groupe/:id_groupe", exigerDroit("appartenances.ecrire"), async (req, res) => {
    try {
        const appartenance = await Appartenir.findOne({
            where: {
                id_user_etudiant: req.params.id_etudiant,
                id_groupe: req.params.id_groupe,
            },
        });
        if (!appartenance) {
            return res
                .status(404)
                .json({ message: "Appartenance non trouvée" });
        }
        await appartenance.destroy();
        res.json({ message: "Étudiant retiré du groupe avec succès" });
    } catch (error) {
        res.status(500).json({
            message: "Erreur lors du retrait de l'étudiant",
            error: detailErreur(error),
        });
    }
});

// 🔍 Récupérer le groupe d'un étudiant
router.get("/etudiant/:id_etudiant", soiOuPersonnel, async (req, res) => {
    try {
        const appartenance = await Appartenir.findOne({
            where: { id_user_etudiant: req.params.id_etudiant },
            include: [{ model: Groupe, as: "groupe" }],
        });
        if (!appartenance) {
            return res
                .status(404)
                .json({ message: "L'étudiant n'appartient à aucun groupe" });
        }
        res.json(appartenance);
    } catch (error) {
        res.status(500).json({
            message: "Erreur de récupération du groupe",
            error: detailErreur(error),
        });
    }
});

// 🔍 Récupérer tous les étudiants d'un groupe : 404 hors portée du rôle 4 (R31)
router.get("/groupe/:id_groupe", exigerDroit("etudiants.lire"), exigerPortee("etudiants.lire", (req) => couplesDuGroupe(req.params.id_groupe)), async (req, res) => {
    try {
        const appartenances = await Appartenir.findAll({
            where: { id_groupe: req.params.id_groupe },
            include: [
                {
                    model: Etudiant,
                    as: "etudiant",
                    include: [UTILISATEUR],
                },
            ],
        });
        res.json(appartenances);
    } catch (error) {
        res.status(500).json({
            message: "Erreur de récupération des étudiants",
            error: detailErreur(error),
        });
    }
});

export default router;
