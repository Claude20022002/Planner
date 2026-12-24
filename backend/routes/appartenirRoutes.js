// Rôle : routes des appartenances (/api/appartenances) : lire et gérer les groupes des étudiants selon les droits.
import express from "express";
import { Appartenir, Etudiant, Groupe, Users } from "../models/index.js";
import { authenticateToken } from "../middleware/index.js";
import { exigerDroit, exigerPortee } from "../middleware/habilitationMiddleware.js";
import { detailErreur } from "../middleware/errorHandler.js";
import { exigerSuiviEleve } from "../middleware/porteeReferentiel.js";
import { pick } from "../utils/validationHelper.js";
import { droitSansPortee } from "../services/habilitations/matrice.js";
import { conditionPortee, couplesDuGroupe } from "../services/habilitations/portee.js";

const router = express.Router();

// Listes : scolarité, direction, responsable pédagogique dans sa portée et vie scolaire (ADM-01,
// R27 à R31 ; un enseignant voit ses élèves par l'espace de cours). Écriture : scolarité seule. Un
// étudiant ne voit que son propre groupe.
router.use(authenticateToken);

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
router.get("/etudiant/:id_etudiant", exigerSuiviEleve, async (req, res) => {
    try {
        const filtre = req.filtreGroupeSuivi;
        const id = Number(req.params.id_etudiant);
        const appartenance = await Appartenir.findOne({
            where: { id_user_etudiant: Number.isSafeInteger(id) && id > 0 ? id : null },
            include: [{ model: Groupe, as: "groupe", ...(filtre ? { where: filtre, required: true } : {}) }],
        });
        if (!appartenance) {
            if (filtre) return res.status(404).json({ message: "Ressource introuvable", error: "Ressource introuvable" });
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
const porteeDuGroupe = exigerPortee("etudiants.lire", (req) => couplesDuGroupe(req.params.id_groupe));
router.get("/groupe/:id_groupe", exigerDroit("etudiants.lire"), porteeDuGroupe, async (req, res) => {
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
