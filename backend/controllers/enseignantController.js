// Rôle : traiter les requêtes sur les fiches, compétences et charges des enseignants.
import { enTransaction } from "../models/acces.js";
import { Campus, CompetenceEnseignant, Cours, Creneau, Enseignant, Users } from "../models/index.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { getPaginationParams, createPaginationResponse } from "../utils/paginationHelper.js";
import { hashPassword, verifierMotDePasse } from "../utils/passwordHelper.js";
import { pick } from "../utils/validationHelper.js";
import { chargesEnseignants, disponibiliteEnseignant } from "../services/planning/enseignants.js";
import { collisionCleConnexion, creerLienInvitation, empreinteInutilisable, envoyerInvitation, verifierIdentifiant } from "../services/comptes.js";
import { cleAEnregistrer, verifierAdresse } from "../utils/cleConnexion.js";
import { verifierLigne } from "../services/enseignants/ligneImport.js";
import { formeLigneImportPersonne, libelleCelluleImport } from "../utils/formeLigneImportPersonne.js";
import { aUnServiceDansPortee } from "../services/enseignants/portee.js";
import { conditionPortee } from "../services/habilitations/portee.js";
import { aRole, avecRoles, estCompteGere } from "../services/habilitations/roles.js";
import { accorder } from "../../shared/accords.js";
import { COMPTE_ENSEIGNANT, COMPTE_ENSEIGNANT_FICHE } from "../utils/champsCompte.js";
import { aDroit } from "../services/habilitations/matrice.js";

/**
 * Contrôleur pour les enseignants : permanents et vacataires, service dû, compétences.
 */

const ENSEIGNANT_FIELDS = [
    "specialite",
    "departement",
    "grade",
    "bureau",
    "statut",
    "service_annuel_heures",
    "max_heures_semaine",
    "id_campus_prefere",
    "entreprise",
];

const introuvable = (res, id) =>
    res.status(404).json({ message: "Enseignant non trouvé", error: `Aucun enseignant trouvé avec l'ID ${id}` });

// 📊 Charge de chaque enseignant sur l'année (active par défaut) face à son service dû
export const getChargesEnseignants = asyncHandler(async (req, res) => {
    const droit = "enseignants.charges";
    // La direction conserve la charge de tous les enseignants, y compris ceux sans service.
    const porteeCours = aRole(req.user, "direction") ? undefined : await conditionPortee(req.user, { droit });
    res.json(await chargesEnseignants({ idAnnee: req.query.id_annee || null, porteeCours }));
});

// 📊 Charge d'un enseignant (l'enseignant lui-même ou l'administration)
export const getChargeEnseignant = asyncHandler(async (req, res) => {
    const { annee, charges } = await chargesEnseignants({ idAnnee: req.query.id_annee || null, idUser: Number(req.params.id) });
    if (charges.length === 0) return introuvable(res, req.params.id);
    res.json({ annee, ...charges[0] });
});

// 🎓 Modules qu'un enseignant peut prendre
export const getCompetences = asyncHandler(async (req, res) => {
    const enseignant = await Enseignant.findByPk(req.params.id);
    if (!enseignant) return introuvable(res, req.params.id);
    const competences = await CompetenceEnseignant.findAll({ where: { id_user: enseignant.id_user }, attributes: ["id_cours"] });
    const cours = await Cours.findAll({
        where: { id_cours: competences.map((c) => c.id_cours) },
        attributes: ["id_cours", "code_cours", "nom_cours", "semestre", "id_filiere"],
        order: [["code_cours", "ASC"]],
    });
    res.json(cours);
});

// ✏️ Remplacer la liste des compétences (ids de modules)
export const setCompetences = asyncHandler(async (req, res) => {
    const enseignant = await Enseignant.findByPk(req.params.id);
    if (!enseignant) return introuvable(res, req.params.id);
    const ids = [...new Set((req.body.cours || []).map(Number))];
    if ((await Cours.count({ where: { id_cours: ids } })) !== ids.length) {
        return res.status(400).json({ message: "Erreur de validation", error: "Module introuvable" });
    }
    await enTransaction(async (transaction) => {
        await CompetenceEnseignant.destroy({ where: { id_user: enseignant.id_user }, transaction });
        await CompetenceEnseignant.bulkCreate(ids.map((id_cours) => ({ id_user: enseignant.id_user, id_cours })), { transaction });
    });
    res.json({ message: "Compétences enregistrées", cours: ids });
});

// 🕐 Disponibilité sur un créneau à une date (règle permanent / vacataire)
export const getDisponibiliteEnseignant = asyncHandler(async (req, res) => {
    const idUser = Number(req.params.id) || 0;
    if (!(await aUnServiceDansPortee(req.user, idUser))) return introuvable(res, req.params.id);
    const { date, id_creneau } = req.query;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date || "") || !id_creneau) {
        return res.status(400).json({ message: "Erreur de validation", error: "Paramètres date (AAAA-MM-JJ) et id_creneau requis" });
    }
    if (!(await Creneau.findByPk(id_creneau))) {
        return res.status(404).json({ message: "Créneau non trouvé", error: `Aucun créneau avec l'ID ${id_creneau}` });
    }
    res.json(await disponibiliteEnseignant({ idUser, date, idCreneau: Number(id_creneau) }));
});

const campusInconnu = async (data) =>
    data.id_campus_prefere !== undefined && data.id_campus_prefere !== null && !(await Campus.findByPk(data.id_campus_prefere));

// 🔍 Récupérer tous les enseignants (avec pagination). La liste sert aussi aux choix des enseignants et de
// la planification : l'adresse et le téléphone n'y sont que pour qui peut ouvrir la fiche.
export const getAllEnseignants = asyncHandler(async (req, res) => {
    const { page, limit, offset } = getPaginationParams(req, 10);

    const where = {};
    if (req.query.statut) where.statut = req.query.statut;

    const { count, rows: enseignants } = await Enseignant.findAndCountAll({
        where,
        include: [
            {
                model: Users,
                as: "user",
                attributes: aDroit(req.user, "enseignants.fiche") ? COMPTE_ENSEIGNANT_FICHE : COMPTE_ENSEIGNANT,
            },
            { model: Campus, as: "campus_prefere", attributes: ["id_campus", "code", "nom"] },
        ],
        limit,
        offset,
        order: [["id_user", "ASC"]],
    });

    res.json(createPaginationResponse(enseignants, count, page, limit));
});

// 🔍 Récupérer un enseignant par ID
export const getEnseignantById = asyncHandler(async (req, res) => {
    const enseignant = await Enseignant.findByPk(req.params.id, {
        include: [
            {
                model: Users,
                as: "user",
                attributes: COMPTE_ENSEIGNANT_FICHE,
            },
        ],
    });

    if (!enseignant) {
        return res.status(404).json({
            message: "Enseignant non trouvé",
            error: `Aucun enseignant trouvé avec l'ID ${req.params.id}`,
        });
    }

    res.json(enseignant);
});

// ➕ Créer un enseignant
export const createEnseignant = asyncHandler(async (req, res) => {
    // Vérifier que l'utilisateur existe
    const user = await Users.findByPk(req.body.id_user);
    if (!user) {
        return res.status(404).json({
            message: "Utilisateur non trouvé",
            error: `Aucun utilisateur trouvé avec l'ID ${req.body.id_user}`,
        });
    }

    if (!aRole(await avecRoles(user), "enseignant")) {
        return res.status(409).json({ message: "Le compte doit avoir le rôle enseignant", code: "role_enseignant_requis" });
    }

    // Vérifier que l'utilisateur n'est pas déjà un enseignant
    const existingEnseignant = await Enseignant.findByPk(req.body.id_user);
    if (existingEnseignant) {
        return res.status(409).json({
            message: "Enseignant déjà existant",
            error: `L'utilisateur ${req.body.id_user} est déjà un enseignant`,
        });
    }

    const enseignant = await Enseignant.create({
        ...pick(req.body, ENSEIGNANT_FIELDS),
        id_user: user.id_user,
    });

    const enseignantAvecUser = await Enseignant.findByPk(enseignant.id_user, {
        include: [
            {
                model: Users,
                as: "user",
                attributes: COMPTE_ENSEIGNANT_FICHE,
            },
        ],
    });

    res.status(201).json({
        message: "Enseignant créé avec succès",
        enseignant: enseignantAvecUser,
    });
});

// ✏️ Mettre à jour un enseignant
export const updateEnseignant = asyncHandler(async (req, res) => {
    const enseignant = await Enseignant.findByPk(req.params.id);

    if (!enseignant) {
        return res.status(404).json({
            message: "Enseignant non trouvé",
            error: `Aucun enseignant trouvé avec l'ID ${req.params.id}`,
        });
    }

    const data = pick(req.body, ENSEIGNANT_FIELDS);
    if (await campusInconnu(data)) {
        return res.status(400).json({ message: "Erreur de validation", error: "Campus préféré inconnu" });
    }
    await enseignant.update(data);

    const enseignantAvecUser = await Enseignant.findByPk(enseignant.id_user, {
        include: [
            {
                model: Users,
                as: "user",
                attributes: COMPTE_ENSEIGNANT_FICHE,
            },
        ],
    });

    res.json({
        message: "Enseignant mis à jour avec succès",
        enseignant: enseignantAvecUser,
    });
});

// 🗑️ Supprimer un enseignant
export const deleteEnseignant = asyncHandler(async (req, res) => {
    const enseignant = await Enseignant.findByPk(req.params.id);

    if (!enseignant) {
        return res.status(404).json({
            message: "Enseignant non trouvé",
            error: `Aucun enseignant trouvé avec l'ID ${req.params.id}`,
        });
    }

    await enseignant.destroy();

    res.json({
        message: "Enseignant supprimé avec succès",
    });
});

// 📥 Importer des enseignants en masse
export const importEnseignants = asyncHandler(async (req, res) => {
    const { enseignants } = req.body;

    const results = {
        success: [],
        errors: [],
    };

    for (const enseignantData of enseignants) {
        if (!formeLigneImportPersonne(enseignantData, "enseignant")) {
            results.errors.push({ email: libelleCelluleImport(enseignantData?.email), error: "Ligne d'import invalide" });
            continue;
        }
        // Nettoyée une fois : la recherche, le compte, l'invitation et le compte rendu lisent la même
        const email = cleAEnregistrer(enseignantData.email) ?? "";
        try {
            if (!email || !enseignantData.nom || !enseignantData.prenom) {
                results.errors.push({
                    email: email || "N/A",
                    error: "Champs requis manquants (email, nom, prenom)",
                });
                continue;
            }

            const format = verifierIdentifiant(email) ?? verifierAdresse(email);
            if (format) {
                results.errors.push({ email, error: format });
                continue;
            }

            // Spécialité, département et colonnes facultatives : avant toute requête
            const ligne = verifierLigne(enseignantData);
            if (ligne.erreur) {
                results.errors.push({ email, error: ligne.erreur });
                continue;
            }

            let user = await Users.findOne({ where: { email } });

            // Le compte prend son adresse comme identifiant (reprise de 0064) : il ne peut pas
            // reprendre l'identifiant d'un autre compte (condition du chef du 26 nov.)
            const collision = await collisionCleConnexion({
                identifiant: email,
                email,
                idExclu: user?.id_user ?? null,
            });
            if (collision) {
                results.errors.push({ email, error: collision.error });
                continue;
            }

            // Les changements de rôle passent par l'attribution (ADM-01, § 4.6).
            if (user && !aRole(await avecRoles(user), "enseignant")) {
                const error = (await estCompteGere(user.id_user))
                    ? "Les rôles de ce compte sont attribués : changez-les depuis l'écran des rôles"
                    : "Le compte existant doit avoir le rôle enseignant";
                results.errors.push({ email, error });
                continue;
            }

            const compteNouveau = !user;
            let password_hash = null;
            if (compteNouveau) {
                // Mot de passe du fichier (provisoire) ou aléatoire + invitation ; à changer à la connexion.
                // Provisoire, il suit quand même la politique : il reste valable jusqu'à la première connexion
                if (enseignantData.password) {
                    const verification = await verifierMotDePasse(String(enseignantData.password), { user: enseignantData });
                    if (!verification.valid) {
                        results.errors.push({ email, error: verification.errors[0] });
                        continue;
                    }
                    password_hash = await hashPassword(String(enseignantData.password));
                } else {
                    password_hash = await empreinteInutilisable();
                }
            }

            // Nouveau compte et fiche : une transaction par ligne. L'invitation attend la validation.
            let lien = null;
            const fiche = {
                id_user: null,
                specialite: ligne.specialite,
                departement: ligne.departement,
                grade: enseignantData.grade || null,
                bureau: enseignantData.bureau || null,
                ...ligne.colonnes,
            };
            await enTransaction(async (transaction) => {
                if (!user) {
                    user = await Users.create({
                        nom: enseignantData.nom, prenom: enseignantData.prenom, email,
                        role: "enseignant", telephone: enseignantData.telephone || null,
                        actif: enseignantData.actif !== undefined ? enseignantData.actif : true,
                        password_hash, must_change_password: true,
                    }, { transaction });
                }
                if (await Enseignant.findByPk(user.id_user, { transaction })) throw new Error("Enseignant déjà existant");
                fiche.id_user = user.id_user;
                await Enseignant.create(fiche, { transaction });
                if (compteNouveau && !enseignantData.password) lien = await creerLienInvitation(user, transaction);
            });
            if (lien) await envoyerInvitation(user, lien);

            results.success.push(await Enseignant.findByPk(user.id_user, {
                include: [{ model: Users, as: "user", attributes: COMPTE_ENSEIGNANT_FICHE }],
            }));
        } catch (error) {
            if (error.message !== "Enseignant déjà existant") {
                // Sans retour à la ligne : une valeur importée ne peut pas écrire une fausse ligne de journal
                console.error("Erreur lors de la création d'un enseignant importé :", String(error.stack).replace(/\n|\r/g, ""));
            }
            results.errors.push({
                email: email || "N/A",
                error: error.message || "Erreur lors de la création",
            });
        }
    }

    res.status(201).json({
        message: `${accorder(results.success.length, "enseignant créé", "enseignants créés")} avec succès`,
        success: results.success,
        errors: results.errors,
        total: enseignants.length,
        successCount: results.success.length,
        errorCount: results.errors.length,
    });
});
