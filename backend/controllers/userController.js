import { Op } from "sequelize";
import { AuthSession, Users } from "../models/index.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { getPaginationParams, createPaginationResponse } from "../utils/paginationHelper.js";
import { hashPassword, comparePassword, verifierMotDePasse } from "../utils/passwordHelper.js";
import { pick } from "../utils/validationHelper.js";
import { photoVerifiee } from "../utils/photoCompte.js";
import { collisionCleConnexion, creerCompte, importerComptes, verifierIdentifiant } from "../services/comptes.js";
import { cleAEnregistrer, verifierAdresse } from "../utils/cleConnexion.js";
import { contexteDe, journaliser } from "../services/journalSecurite.js";
import { changerActif } from "../services/desactivation/desactivation.js";
import { aUnHistorique } from "../services/desactivation/regles.js";
import { ErreurMetier } from "../services/planning/enseignements.js";
import { aDroit } from "../services/habilitations/matrice.js";
import { estCompteGere } from "../services/habilitations/roles.js";
import { accorder } from "../../shared/accords.js";
import { filtreComptes, ordreComptes } from "../services/recherche/listes.js";

// Champs dont un changement est une décision de sécurité (journalisée avec avant / après)
const CHAMPS_SENSIBLES = ["role", "actif", "identifiant", "email", "nom", "prenom"];

/**
 * Contrôleur pour les utilisateurs
 */

// Champs modifiables par l'utilisateur sur son propre profil
const SELF_EDITABLE_FIELDS = ["nom", "prenom", "telephone", "avatar_url"];
// Champs modifiables par un administrateur
const ADMIN_EDITABLE_FIELDS = [...SELF_EDITABLE_FIELDS, "identifiant", "email", "role", "actif"];

/**
 * Le compte lu en base est celui de la session, ou la session porte le droit donné. Ce contrôle
 * porte sur la ligne réellement lue : il double celui de la route, fait sur l'adresse.
 */
const estSienOuDroit = (req, user, droit) => user.id_user === req.user.id_user || aDroit(req.user, droit);
const refuserCompte = (res) =>
    res.status(403).json({ message: "Accès refusé", error: "Votre rôle ne permet pas cette action", code: "DROIT_REQUIS" });

// 🔍 Récupérer tous les utilisateurs (avec pagination)
export const getAllUsers = asyncHandler(async (req, res) => {
    const { page, limit, offset } = getPaginationParams(req, 10);

    // Filtre facultatif par rôle (ex. comptes enseignants sans fiche, page Enseignants)
    // La recherche (?q=) s'y ajoute ; le tri (?tri=&sens=) ne prend qu'une colonne de sa liste fermée
    const where = { ...(["admin", "enseignant", "etudiant"].includes(req.query.role) ? { role: req.query.role } : {}), ...filtreComptes(req.query.q) };
    const { count, rows: users } = await Users.findAndCountAll({
        where,
        limit,
        offset,
        order: ordreComptes(req.query.tri, req.query.sens),
    });

    res.json(createPaginationResponse(users, count, page, limit));
});

// 🔍 Récupérer un utilisateur par ID
export const getUserById = asyncHandler(async (req, res) => {
    const user = await Users.findByPk(req.params.id);

    if (!user) {
        return res.status(404).json({
            message: "Utilisateur non trouvé",
            error: `Aucun utilisateur trouvé avec l'ID ${req.params.id}`,
        });
    }
    if (!estSienOuDroit(req, user, "comptes.lire")) return refuserCompte(res);

    res.json(user);
});

// ➕ Créer un utilisateur
export const createUser = asyncHandler(async (req, res) => {
    // Les règles de la création (identifiant ou adresse, Q-2, Q-8, unicité, collision entre les deux
    // clés de connexion) vivent dans services/comptes.js, partagées avec l'import.
    const { refus, user, lien, envoyee } = await creerCompte(req.body);
    if (refus) return res.status(refus.statut).json(refus.corps);

    await journaliser(contexteDe(req), { evenement: "compte_cree", user, acteur: req.user, details: { role: user.role } });

    // Retourner l'utilisateur sans le mot de passe
    const userResponse = user.toJSON();
    delete userResponse.password_hash;

    res.status(201).json({
        message: lien ? "Compte créé : invitation envoyée" : "Utilisateur créé avec succès",
        user: userResponse,
        // Le lien reste visible par l'administration : à transmettre si l'email n'est pas parti
        invitation: lien ? { envoyee, lien } : null,
    });
});

// ✏️ Mettre à jour un utilisateur
export const updateUser = asyncHandler(async (req, res) => {
    const user = await Users.findByPk(req.params.id);

    if (!user) {
        return res.status(404).json({
            message: "Utilisateur non trouvé",
            error: `Aucun utilisateur trouvé avec l'ID ${req.params.id}`,
        });
    }
    if (!estSienOuDroit(req, user, "comptes.ecrire")) return refuserCompte(res);

    // Liste blanche selon le rôle : un utilisateur ne peut jamais modifier son propre rôle, ni
    // son statut actif. L'identifiant (clé de connexion, VSC-03) et l'adresse sont réservés à
    // l'administrateur ; seuls le téléphone, la photo et le mot de passe restent au titulaire.
    const isAdmin = req.user.role === "admin";
    const updateData = pick(req.body, isAdmin ? ADMIN_EDITABLE_FIELDS : SELF_EDITABLE_FIELDS);

    // Le nom s'imprime sur les documents officiels : seul qui gère les comptes le change. Un nom
    // identique reste accepté, les pages déjà ouvertes renvoyant l'objet entier.
    if (!aDroit(req.user, "comptes.ecrire")) {
        if (["nom", "prenom"].some((champ) => champ in updateData && updateData[champ] !== user[champ])) {
            throw new ErreurMetier("Pour corriger votre nom, contactez l'administration", 400, "NOM_RESERVE");
        }
        delete updateData.nom;
        delete updateData.prenom;
    }

    // Une photo déjà enregistrée peut revenir telle quelle ; toute nouvelle photo est vérifiée
    if ("avatar_url" in updateData) {
        if (updateData.avatar_url === user.avatar_url) delete updateData.avatar_url;
        else updateData.avatar_url = photoVerifiee(updateData.avatar_url);
    }

    // Un compte géré tient ses rôles de l'attribution (ADM-01, § 4.6) : l'ancien formulaire ne les
    // change pas. Un rôle identique reste accepté, les clients renvoyant l'objet entier.
    if ("role" in updateData && updateData.role !== user.role && (await estCompteGere(user.id_user))) {
        throw new ErreurMetier("Les rôles de ce compte sont attribués : changez-les depuis l'écran des rôles", 409, "role_gere");
    }

    // La base tient pour égaux deux textes qui ne diffèrent que par un caractère sans largeur : corriger
    // un tel compte ne doit pas le trouver « déjà pris » par lui-même
    const saufLui = { id_user: { [Op.ne]: user.id_user } };

    // Si l'identifiant est modifié, vérifier qu'il n'est pas déjà pris (c'est la clé de connexion)
    if (updateData.identifiant !== undefined) {
        updateData.identifiant = cleAEnregistrer(updateData.identifiant);
        if (!updateData.identifiant) {
            return res.status(400).json({ message: "Identifiant requis", error: "L'identifiant ne peut pas être vide" });
        }
        const format = verifierIdentifiant(updateData.identifiant);
        if (format) return res.status(400).json({ message: format, error: format });
        if (updateData.identifiant !== user.identifiant) {
            const existingUser = await Users.findOne({ where: { identifiant: updateData.identifiant, ...saufLui } });
            if (existingUser) {
                return res.status(409).json({
                    message: "Identifiant déjà utilisé",
                    error: "Un compte utilise déjà cet identifiant",
                });
            }
        }
    }

    // L'adresse est facultative (VSC-03) : une saisie vide vaut « pas d'adresse », jamais une
    // chaîne vide, qui serait unique et enverrait des courriels dans le vide
    if (updateData.email !== undefined) {
        const email = cleAEnregistrer(updateData.email);
        const format = email === null ? "L'email doit être valide" : email && verifierAdresse(email);
        if (format) return res.status(400).json({ message: format, error: format });
        updateData.email = email || null;
    }

    // Si l'email est modifié, vérifier qu'il n'existe pas déjà
    if (updateData.email && updateData.email !== user.email) {
        const existingUser = await Users.findOne({ where: { email: updateData.email, ...saufLui } });
        if (existingUser) {
            return res.status(409).json({
                message: "Email déjà utilisé",
                error: "Un utilisateur avec cet email existe déjà",
            });
        }
    }

    // Ni l'identifiant ni l'adresse ne peuvent reprendre l'autre clé de connexion d'un autre compte
    // (condition du chef du 26 nov.) : la connexion trouverait le mauvais compte
    const collision = await collisionCleConnexion({
        identifiant: updateData.identifiant ?? user.identifiant,
        email: updateData.email !== undefined ? updateData.email : user.email,
        idExclu: user.id_user,
    });
    if (collision) return res.status(409).json(collision);

    if (req.body.password) {
        const verification = await verifierMotDePasse(String(req.body.password), { user: { ...user.get({ plain: true }), ...updateData } });
        if (!verification.valid) {
            return res.status(400).json({ message: verification.errors[0], error: verification.errors[0], errors: verification.errors });
        }

        // Changer son propre mot de passe exige l'actuel (session volée ≠ compte volé).
        // L'administrateur qui réinitialise le mot de passe d'un autre compte n'en a pas besoin.
        const isOwnAccount = user.id_user === req.user.id_user;
        if (isOwnAccount) {
            const withHash = await Users.scope("withPassword").findByPk(user.id_user);
            const currentOk =
                typeof req.body.current_password === "string" &&
                (await comparePassword(req.body.current_password, withHash.password_hash));
            if (!currentOk) {
                return res.status(400).json({
                    message: "Mot de passe actuel incorrect",
                    error: "Saisissez votre mot de passe actuel pour en définir un nouveau",
                });
            }
        }

        updateData.password_hash = await hashPassword(String(req.body.password));
        // Son propre mot de passe : l'obligation tombe ; celui d'un autre (admin) : provisoire, à changer
        updateData.must_change_password = !isOwnAccount;
    }

    const changements = Object.fromEntries(
        CHAMPS_SENSIBLES.filter((champ) => champ in updateData && String(updateData[champ]) !== String(user[champ])).map((champ) => [champ, { avant: user[champ], apres: updateData[champ] }])
    );
    // Désactiver ou réactiver passe par les règles de la désactivation (lot ME-17)
    if ("actif" in updateData) await changerActif(req.user, user, updateData.actif, contexteDe(req));
    await user.update(updateData);
    if (Object.keys(changements).length) {
        await journaliser(contexteDe(req), { evenement: "compte_modifie", user, acteur: req.user, details: changements });
    }

    // Nouveau mot de passe : les sessions ouvertes avec l'ancien sont fermées (un compte volé ne
    // reste pas ouvert chez le voleur). Son propre compte : toutes sauf la session courante.
    if (updateData.password_hash) {
        const isOwnAccount = user.id_user === req.user.id_user;
        await AuthSession.update(
            { revoked_at: new Date(), revoked_reason: isOwnAccount ? "password_change" : "password_reset_admin" },
            {
                where: {
                    id_user: user.id_user,
                    revoked_at: null,
                    ...(isOwnAccount ? { session_id: { [Op.ne]: req.auth?.sessionId ?? "" } } : {}),
                },
            }
        );
        await journaliser(contexteDe(req), { evenement: isOwnAccount ? "mot_de_passe_change" : "mot_de_passe_reinitialise_admin", user, acteur: req.user });
    }

    // Recharger l'utilisateur pour obtenir les données à jour
    await user.reload();

    // Retourner l'utilisateur sans le mot de passe
    const userResponse = user.toJSON();
    delete userResponse.password_hash;

    res.json({
        message: "Utilisateur mis à jour avec succès",
        user: userResponse,
    });
});

// 🗑️ Supprimer un utilisateur
export const deleteUser = asyncHandler(async (req, res) => {
    const user = await Users.findByPk(req.params.id);

    if (!user) {
        return res.status(404).json({
            message: "Utilisateur non trouvé",
            error: `Aucun utilisateur trouvé avec l'ID ${req.params.id}`,
        });
    }

    if (await aUnHistorique(user.id_user)) throw new ErreurMetier("Ce compte a un historique : désactivez-le au lieu de le supprimer", 409, "A_UN_HISTORIQUE");
    await user.destroy();
    await journaliser(contexteDe(req), { evenement: "compte_supprime", user, acteur: req.user, details: { role: user.role } });

    res.json({
        message: "Utilisateur supprimé avec succès",
    });
});

// 📥 Importer des utilisateurs en masse
export const importUsers = asyncHandler(async (req, res) => {
    const { users } = req.body;

    if (!Array.isArray(users) || users.length === 0) {
        return res.status(400).json({
            message: "Données invalides",
            error: "Un tableau d'utilisateurs est requis",
        });
    }

    // Chaque ligne suit les règles de la création unitaire (Q-2, Q-8, unicité, collisions) :
    // voir services/comptes.js
    const results = await importerComptes(users);
    await journaliser(contexteDe(req), { evenement: "comptes_importes", acteur: req.user, id_user: req.user.id_user, details: { crees: results.success.length, erreurs: results.errors.length } });
    res.status(201).json({
        message: `${accorder(results.success.length, "utilisateur créé", "utilisateurs créés")} avec succès`,
        success: results.success,
        errors: results.errors,
        total: users.length,
        successCount: results.success.length,
        errorCount: results.errors.length,
    });
});
