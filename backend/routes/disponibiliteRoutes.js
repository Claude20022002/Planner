// Rôle : routes des disponibilités (/api/disponibilites) : lire, créer, modifier ou supprimer les disponibilités des enseignants.
import express from "express";
import { Disponibilite, Users, Creneau } from "../models/index.js";
import { enTransaction } from "../models/acces.js";
import {
    authenticateToken,
    requireAdmin,
    requireEnseignant,
} from "../middleware/index.js";
import { detailErreur } from "../middleware/errorHandler.js";
import { exigerDroitOuSoi } from "../middleware/habilitationMiddleware.js";
import { aUnServiceDansPortee } from "../services/enseignants/portee.js";
import { aDroit, droitSansPortee } from "../services/habilitations/matrice.js";
import { isValidDateISO, pick } from "../utils/validationHelper.js";

const router = express.Router();

router.use(authenticateToken);

const lireIdentifiant = (req, res, next, valeur, nom) => {
    const id = Number(valeur);
    if (!/^\d+$/.test(valeur) || id < 1 || id > 2147483647) {
        return res.status(400).json({ message: "Identifiant invalide" });
    }
    req.params[nom] = id;
    return next();
};
router.param("id_enseignant", lireIdentifiant);
router.param("id", lireIdentifiant);

const DROIT_LECTURE = "disponibilites.lire";
const lirePourEnseignant = exigerDroitOuSoi(DROIT_LECTURE, "id_enseignant");
const dansPorteeDeLecture = (user, idEnseignant) =>
    droitSansPortee(user, DROIT_LECTURE) || aUnServiceDansPortee(user, idEnseignant, DROIT_LECTURE);
const introuvable = "Disponibilité non trouvée";

const creneau = { model: Creneau, as: "creneau" };
const associations = [
    { model: Users, as: "enseignant", attributes: ["id_user", "prenom", "nom"] },
    creneau,
];

// 🔍 Récupérer toutes les disponibilités (admin uniquement)
router.get("/", requireAdmin, async (req, res) => {
    try {
        const disponibilites = await Disponibilite.findAll({
            include: associations,
        });
        res.json(disponibilites);
    } catch (error) {
        res.status(500).json({
            message: "Erreur de récupération des disponibilités",
            error: detailErreur(error),
        });
    }
});

// Récupérer les déclarations de l'enseignant, avec ou sans filtre sur les indisponibilités.
const listerPourEnseignant = (filtre = {}) => async (req, res) => {
    try {
        const idEnseignant = req.params.id_enseignant;
        if (!req.estSoi && !(await dansPorteeDeLecture(req.user, idEnseignant))) {
            return res.status(404).json({ message: introuvable });
        }
        const disponibilites = await Disponibilite.findAll({
            where: { id_user_enseignant: idEnseignant, ...filtre },
            include: [creneau],
        });
        res.json(disponibilites);
    } catch (error) {
        res.status(500).json({
            message: "Erreur de récupération des indisponibilités",
            error: detailErreur(error),
        });
    }
};
router.get("/enseignant/:id_enseignant", lirePourEnseignant, listerPourEnseignant());
router.get("/enseignant/:id_enseignant/indisponibilites", lirePourEnseignant, listerPourEnseignant({ disponible: false }));

// Récupérer une disponibilité à partir de son identifiant.
router.get("/:id", async (req, res) => {
    try {
        const disponibilite = await Disponibilite.findByPk(req.params.id, {
            include: associations,
        });
        if (!disponibilite) {
            return res.status(404).json({ message: introuvable });
        }
        const idEnseignant = disponibilite.id_user_enseignant;
        if (idEnseignant !== req.user.id_user &&
            !(aDroit(req.user, DROIT_LECTURE) && await dansPorteeDeLecture(req.user, idEnseignant))) {
            return res.status(404).json({ message: introuvable });
        }
        res.json(disponibilite);
    } catch (error) {
        res.status(500).json({
            message: "Erreur de récupération de la disponibilité",
            error: detailErreur(error),
        });
    }
});

// Champs modifiables d'une déclaration ; l'enseignant concerné vient de la session pour un enseignant
const DISPONIBILITE_FIELDS = ["disponible", "raison_indisponibilite", "preference", "date_debut", "date_fin", "id_creneau", "id_user_enseignant"];

const preparerDisponibilite = (req) => {
    const data = pick(req.body, DISPONIBILITE_FIELDS);
    // Un enseignant ne déclare que pour lui-même ; l'administration peut déclarer pour n'importe qui
    if (req.user.role !== "admin") data.id_user_enseignant = req.user.id_user;
    return data;
};

const proprietaireOuAdmin = (req, disponibilite) =>
    req.user.role === "admin" || disponibilite.id_user_enseignant === req.user.id_user;

// Comparer les dates civiles au format AAAA-MM-JJ normalisé par le modèle.
const datesDansLOrdre = ({ date_debut, date_fin }) =>
    isValidDateISO(date_debut) && isValidDateISO(date_fin) && date_debut <= date_fin;
const datesInvalides = "Choisissez une date de fin égale ou postérieure à la date de début.";

// ➕ Créer une disponibilité (enseignant pour lui-même, ou admin)
router.post("/", requireEnseignant, async (req, res) => {
    try {
        const disponibilite = Disponibilite.build(preparerDisponibilite(req));
        if (!datesDansLOrdre(disponibilite)) {
            return res.status(400).json({ message: datesInvalides });
        }
        await disponibilite.save();
        const disponibiliteComplete = await Disponibilite.findByPk(
            disponibilite.id_disponibilite,
            { include: associations }
        );
        res.status(201).json(disponibiliteComplete);
    } catch (error) {
        res.status(400).json({
            message: "Erreur lors de la création de la disponibilité",
            error: detailErreur(error),
        });
    }
});

// ✏️ Mettre à jour une disponibilité (enseignant ou admin)
router.put("/:id", requireEnseignant, async (req, res) => {
    try {
        const { statut, corps } = await enTransaction(async (transaction) => {
            // La date conservée est lue sous verrou pendant la mise à jour.
            const disponibilite = await Disponibilite.findByPk(req.params.id, { transaction, lock: transaction.LOCK.UPDATE });
            if (!disponibilite) {
                return { statut: 404, corps: { message: introuvable } };
            }
            if (!proprietaireOuAdmin(req, disponibilite)) {
                return { statut: 403, corps: { message: "Accès interdit", error: "Vous ne pouvez modifier que vos propres disponibilités" } };
            }
            disponibilite.set(preparerDisponibilite(req));
            if (!datesDansLOrdre(disponibilite)) {
                return { statut: 400, corps: { message: datesInvalides } };
            }
            await disponibilite.save({ transaction });
            const corps = await Disponibilite.findByPk(disponibilite.id_disponibilite, { include: associations, transaction });
            return { statut: 200, corps };
        });
        res.status(statut).json(corps);
    } catch (error) {
        res.status(400).json({
            message: "Erreur lors de la mise à jour de la disponibilité",
            error: detailErreur(error),
        });
    }
});

// 🗑️ Supprimer une disponibilité (l'enseignant concerné ou l'administration)
router.delete("/:id", requireEnseignant, async (req, res) => {
    try {
        const disponibilite = await Disponibilite.findByPk(req.params.id);
        if (!disponibilite) {
            return res
                .status(404)
                .json({ message: "Disponibilité non trouvée" });
        }
        if (!proprietaireOuAdmin(req, disponibilite)) {
            return res.status(403).json({ message: "Accès interdit", error: "Vous ne pouvez supprimer que vos propres disponibilités" });
        }
        await disponibilite.destroy();
        res.json({ message: "Disponibilité supprimée avec succès" });
    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de la suppression de la disponibilité",
            error: detailErreur(error),
        });
    }
});

export default router;
