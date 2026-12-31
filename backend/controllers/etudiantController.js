// Rôle : traiter les requêtes sur les fiches et les appartenances des étudiants.
import { enTransaction } from "../models/acces.js";
import { Etudiant, Users, Groupe, Appartenir, Filiere } from "../models/index.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { getPaginationParams, createPaginationResponse } from "../utils/paginationHelper.js";
import { hashPassword, verifierMotDePasse } from "../utils/passwordHelper.js";
import { pick } from "../utils/validationHelper.js";
import { resumeErreur } from "../utils/erreurJournal.js";
import { formeLigneImportPersonne, libelleCelluleImport } from "../utils/formeLigneImportPersonne.js";
import { collisionCleConnexion, creerLienInvitation, empreinteInutilisable, envoyerInvitation, verifierIdentifiant } from "../services/comptes.js";
import { cleAEnregistrer, verifierAdresse } from "../utils/cleConnexion.js";
import { changerDeGroupe, groupeDemande, placerDansGroupe } from "../services/etudiants/groupe.js";
import { groupesDansPortee } from "../services/etudiants/portee.js";
import { filtreEtudiants } from "../services/recherche/listes.js";
import { aRole, avecRoles, estCompteGere } from "../services/habilitations/roles.js";
import { accorder } from "../../shared/accords.js";
import { COMPTE_FICHE } from "../utils/champsCompte.js";

/**
 * Contrôleur pour les étudiants
 */

const ETUDIANT_FIELDS = ["numero_etudiant", "niveau", "date_inscription"];
const refuserGroupe = (res, refus) => res.status(400).json({ message: refus, error: refus, code: "GROUPE_INCONNU" });

// 🔍 Récupérer tous les étudiants (avec pagination)
export const getAllEtudiants = asyncHandler(async (req, res) => {
    const { page, limit, offset } = getPaginationParams(req, 10);

    // Filtres optionnels — uniquement les colonnes de la table Etudiants. La recherche (?q=) s'y ajoute :
    // elle ne touche pas à la condition de portée, posée plus bas sur l'appartenance
    const where = { ...filtreEtudiants(req.query.q) };
    if (req.query.niveau) {
        where.niveau = req.query.niveau;
    }

    // Filtre par groupe : via l'association Appartenir (not a direct column)
    const appartienIncludes = [];
    if (req.query.id_groupe) {
        appartienIncludes.push({
            model: Groupe,
            as: "groupe",
            where: { id_groupe: req.query.id_groupe },
            required: true,
            include: [{ model: Filiere, as: "filiere" }],
        });
    } else {
        appartienIncludes.push({
            model: Groupe,
            as: "groupe",
            required: false,
            include: [{ model: Filiere, as: "filiere" }],
        });
    }

    // Portée (annexe R154) : le responsable pédagogique ne voit que les étudiants de ses filières
    // et niveaux ; null pour un compte sans limite de portée (scolarité, direction, vie scolaire).
    // Un étudiant sans groupe n'est alors pas dans la portée : il sort de la liste.
    const groupesAutorises = await groupesDansPortee(req.user, "etudiants.lire");
    const appartenance = {
        model: Appartenir,
        as: "appartenance",
        required: groupesAutorises !== null,
        where: groupesAutorises === null ? undefined : { id_groupe: groupesAutorises },
        include: appartienIncludes,
    };

    const { count, rows: etudiantsRaw } = await Etudiant.findAndCountAll({
        where,
        distinct: true,
        include: [
            {
                model: Users,
                as: "user",
                attributes: COMPTE_FICHE,
            },
            appartenance,
        ],
        limit,
        offset,
        order: [["numero_etudiant", "ASC"]],
    });

    // Aplatir groupe pour correspondre à la structure attendue par le frontend
    const etudiants = etudiantsRaw.map((e) => {
        const data = e.toJSON();
        data.groupe    = data.appartenance?.groupe || null;
        data.id_groupe = data.appartenance?.groupe?.id_groupe || null;
        return data;
    });

    res.json(createPaginationResponse(etudiants, count, page, limit));
});

// 🔍 Récupérer un étudiant par ID
export const getEtudiantById = asyncHandler(async (req, res) => {
    // R155 : une appartenance couverte ouvre la fiche et le filtre régit aussi la réponse.
    const groupesAutorises = req.estSoi ? null : await groupesDansPortee(req.user, "etudiants.lire");
    const etudiant = await Etudiant.findByPk(req.params.id, {
        include: [
            {
                model: Users,
                as: "user",
                attributes: COMPTE_FICHE,
            },
            {
                model: Appartenir,
                as: "appartenance",
                required: groupesAutorises !== null,
                where: groupesAutorises === null ? undefined : { id_groupe: groupesAutorises },
                include: [
                    {
                        model: Groupe,
                        as: "groupe",
                        include: [
                            {
                                model: Filiere,
                                as: "filiere",
                            },
                        ],
                    },
                ],
            },
        ],
    });

    if (!etudiant) {
        return res.status(404).json({
            message: "Étudiant non trouvé",
            error: "Aucun étudiant trouvé",
        });
    }

    // Transformer la réponse pour avoir la structure attendue par le frontend
    const etudiantData = etudiant.toJSON();
    if (etudiantData.appartenance?.groupe) {
        etudiantData.groupe = etudiantData.appartenance.groupe;
        etudiantData.id_groupe = etudiantData.appartenance.groupe.id_groupe;
    } else {
        etudiantData.groupe = null;
        etudiantData.id_groupe = null;
    }

    res.json(etudiantData);
});

// ➕ Créer un étudiant
export const createEtudiant = asyncHandler(async (req, res) => {
    // Vérifier que l'utilisateur existe
    const user = await Users.findByPk(req.body.id_user);
    if (!user) {
        return res.status(404).json({
            message: "Utilisateur non trouvé",
            error: `Aucun utilisateur trouvé avec l'ID ${req.body.id_user}`,
        });
    }

    if (!aRole(await avecRoles(user), "etudiant")) {
        return res.status(409).json({ message: "Le compte doit avoir le rôle étudiant", code: "role_etudiant_requis" });
    }

    // Vérifier que l'utilisateur n'est pas déjà un étudiant
    const existingEtudiant = await Etudiant.findByPk(req.body.id_user);
    if (existingEtudiant) {
        return res.status(409).json({
            message: "Étudiant déjà existant",
            error: `L'utilisateur ${req.body.id_user} est déjà un étudiant`,
        });
    }

    // Vérifier l'unicité du numéro étudiant
    if (req.body.numero_etudiant) {
        const existingNumero = await Etudiant.findOne({
            where: { numero_etudiant: req.body.numero_etudiant },
        });
        if (existingNumero) {
            return res.status(409).json({
                message: "Numéro étudiant déjà utilisé",
                error: `Le numéro étudiant "${req.body.numero_etudiant}" est déjà utilisé`,
            });
        }
    }

    const groupe = await groupeDemande(req.body.id_groupe);
    if (groupe.refus) return refuserGroupe(res, groupe.refus);

    // La fiche et sa classe ensemble : jamais de fiche créée sans la classe demandée
    const etudiant = await enTransaction(async (transaction) => {
        const fiche = await Etudiant.create({ ...pick(req.body, ETUDIANT_FIELDS), id_user: user.id_user }, { transaction });
        await placerDansGroupe(fiche.id_user, groupe.id, transaction);
        return fiche;
    });

    const etudiantAvecUser = await Etudiant.findByPk(etudiant.id_user, {
        include: [
            {
                model: Users,
                as: "user",
                attributes: COMPTE_FICHE,
            },
            {
                model: Appartenir,
                as: "appartenance",
                required: false,
                include: [{ model: Groupe, as: "groupe" }],
            },
        ],
    });

    const result = etudiantAvecUser.toJSON();
    result.groupe    = result.appartenance?.groupe || null;
    result.id_groupe = result.appartenance?.groupe?.id_groupe || null;

    res.status(201).json({
        message: "Étudiant créé avec succès",
        etudiant: result,
    });
});

// ✏️ Mettre à jour un étudiant
export const updateEtudiant = asyncHandler(async (req, res) => {
    const etudiant = await Etudiant.findByPk(req.params.id);

    if (!etudiant) {
        return res.status(404).json({
            message: "Étudiant non trouvé",
            error: `Aucun étudiant trouvé avec l'ID ${req.params.id}`,
        });
    }

    // Vérifier l'unicité du numéro étudiant si modifié
    if (req.body.numero_etudiant && req.body.numero_etudiant !== etudiant.numero_etudiant) {
        const existingNumero = await Etudiant.findOne({
            where: { numero_etudiant: req.body.numero_etudiant },
        });
        if (existingNumero) {
            return res.status(409).json({
                message: "Numéro étudiant déjà utilisé",
                error: `Le numéro étudiant "${req.body.numero_etudiant}" est déjà utilisé`,
            });
        }
    }

    // Le groupe est vérifié avant la moindre écriture : refusé, l'étudiant garde sa classe
    const groupe = await groupeDemande(req.body.id_groupe);
    if (groupe.refus) return refuserGroupe(res, groupe.refus);

    // id_user (clé) n'est jamais modifiable
    await enTransaction(async (transaction) => {
        await etudiant.update(pick(req.body, ETUDIANT_FIELDS), { transaction });
        if (req.body.id_groupe !== undefined) await changerDeGroupe(etudiant.id_user, groupe.id, transaction);
    });

    const etudiantAvecUser = await Etudiant.findByPk(etudiant.id_user, {
        include: [
            {
                model: Users,
                as: "user",
                attributes: COMPTE_FICHE,
            },
            {
                model: Appartenir,
                as: "appartenance",
                required: false,
                include: [{ model: Groupe, as: "groupe" }],
            },
        ],
    });

    const result = etudiantAvecUser.toJSON();
    result.groupe    = result.appartenance?.groupe || null;
    result.id_groupe = result.appartenance?.groupe?.id_groupe || null;

    res.json({
        message: "Étudiant mis à jour avec succès",
        etudiant: result,
    });
});

// 🗑️ Supprimer un étudiant
export const deleteEtudiant = asyncHandler(async (req, res) => {
    const etudiant = await Etudiant.findByPk(req.params.id);

    if (!etudiant) {
        return res.status(404).json({
            message: "Étudiant non trouvé",
            error: `Aucun étudiant trouvé avec l'ID ${req.params.id}`,
        });
    }

    await etudiant.destroy();

    res.json({
        message: "Étudiant supprimé avec succès",
    });
});

// 📥 Importer des étudiants en masse
export const importEtudiants = asyncHandler(async (req, res) => {
    const { etudiants } = req.body;

    const results = {
        success: [],
        errors: [],
    };

    for (const [index, etudiantData] of etudiants.entries()) {
        if (!formeLigneImportPersonne(etudiantData, "etudiant")) {
            results.errors.push({ identifiant: libelleCelluleImport(etudiantData?.identifiant ?? etudiantData?.email), error: "Ligne d'import invalide" });
            continue;
        }
        let identifiant = "";
        try {
            // L'identifiant est la clé de connexion (VSC-03) ; l'adresse est facultative. À défaut
            // d'identifiant, l'adresse en tient lieu (valeur réelle, comme la reprise de 0064).
            identifiant = cleAEnregistrer(etudiantData.identifiant ?? etudiantData.email) ?? "";
            const adresse = cleAEnregistrer(etudiantData.email);
            const email = adresse || null;
            // Vérifier les champs requis
            if (!identifiant || !etudiantData.nom || !etudiantData.prenom || !etudiantData.numero_etudiant || !etudiantData.niveau) {
                results.errors.push({
                    identifiant: identifiant || "N/A",
                    error: "Champs requis manquants (identifiant, nom, prenom, numero_etudiant, niveau)",
                });
                continue;
            }

            // Un compte sans adresse et sans mot de passe serait inaccessible : la ligne est refusée.
            if (!email && !etudiantData.password) {
                results.errors.push({ identifiant, error: "Sans adresse, un mot de passe initial est requis" });
                continue;
            }

            // Q-2 : l'identifiant n'a pas d'espace et tient dans la colonne
            const format = verifierIdentifiant(identifiant) ?? (adresse === "" ? null : verifierAdresse(adresse ?? ""));
            if (format) {
                results.errors.push({ identifiant, error: format });
                continue;
            }

            let user = await Users.findOne({ where: { identifiant } });
            if (!user && email) user = await Users.findOne({ where: { email } });

            // Ni l'identifiant ni l'adresse ne reprennent l'autre clé de connexion d'un autre compte
            const collision = await collisionCleConnexion({ identifiant, email, idExclu: user?.id_user ?? null });
            if (collision) {
                results.errors.push({ identifiant, error: collision.error });
                continue;
            }

            // Les changements de rôle passent par l'attribution (ADM-01, § 4.6).
            if (user && !aRole(await avecRoles(user), "etudiant")) {
                const error = (await estCompteGere(user.id_user))
                    ? "Les rôles de ce compte sont attribués : changez-les depuis l'écran des rôles"
                    : "Le compte existant doit avoir le rôle étudiant";
                results.errors.push({ identifiant, error });
                continue;
            }

            // Tout est vérifié avant la première écriture : une ligne refusée ne laisse pas de compte
            if (user && (await Etudiant.findByPk(user.id_user))) {
                results.errors.push({ identifiant, error: "Étudiant déjà existant" });
                continue;
            }
            const existingNumero = await Etudiant.findOne({ where: { numero_etudiant: etudiantData.numero_etudiant } });
            if (existingNumero) {
                results.errors.push({ identifiant, error: `Numéro étudiant "${etudiantData.numero_etudiant}" déjà utilisé` });
                continue;
            }
            const groupe = await groupeDemande(etudiantData.id_groupe);
            if (groupe.refus) {
                results.errors.push({ identifiant, error: groupe.refus });
                continue;
            }

            const compteNouveau = !user;
            let password_hash = null;
            if (compteNouveau) {
                // Mot de passe du fichier (provisoire) ou aléatoire + invitation ; à changer à la connexion.
                // Provisoire, il suit quand même la politique : il reste valable jusqu'à la première connexion
                if (etudiantData.password) {
                    const verification = await verifierMotDePasse(String(etudiantData.password), { user: etudiantData });
                    if (!verification.valid) {
                        results.errors.push({ identifiant, error: verification.errors[0] });
                        continue;
                    }
                }
                password_hash = etudiantData.password ? await hashPassword(String(etudiantData.password)) : await empreinteInutilisable();
            }

            // Compte, fiche et classe : une transaction par ligne. L'invitation attend la validation.
            let lien = null;
            await enTransaction(async (transaction) => {
                if (compteNouveau) {
                    user = await Users.create({
                        nom: etudiantData.nom, prenom: etudiantData.prenom, identifiant, email,
                        role: "etudiant", telephone: etudiantData.telephone || null,
                        actif: etudiantData.actif !== undefined ? etudiantData.actif : true,
                        password_hash, must_change_password: true,
                    }, { transaction });
                }
                await Etudiant.create({
                    id_user: user.id_user,
                    numero_etudiant: etudiantData.numero_etudiant,
                    niveau: etudiantData.niveau,
                    date_inscription: etudiantData.date_inscription || new Date(),
                }, { transaction });
                await placerDansGroupe(user.id_user, groupe.id, transaction);
                if (compteNouveau && !etudiantData.password) lien = await creerLienInvitation(user, transaction);
            });
            if (lien) await envoyerInvitation(user, lien);

            const etudiantAvecUser = await Etudiant.findByPk(user.id_user, {
                include: [{ model: Users, as: "user", attributes: COMPTE_FICHE }],
            });

            results.success.push(etudiantAvecUser);
        } catch (error) {
            console.error(`Import d'étudiants, ligne ${index + 1} non créée : ${resumeErreur(error)}`);
            results.errors.push({
                identifiant: identifiant || "N/A",
                error: "Erreur lors de la création",
            });
        }
    }

    res.status(201).json({
        message: `${accorder(results.success.length, "étudiant créé", "étudiants créés")} avec succès`,
        success: results.success,
        errors: results.errors,
        total: etudiants.length,
        successCount: results.success.length,
        errorCount: results.errors.length,
    });
});

// 🔧 Réparer les liens groupe manquants (Admin)
// Infer le groupe depuis le pattern du numero_etudiant "ETU-{nom_groupe}-{n}"
export const syncGroupesEtudiants = asyncHandler(async (req, res) => {
    const etudiants = await Etudiant.findAll({
        include: [{ model: Appartenir, as: "appartenance", required: false }],
    });

    const groupes = await Groupe.findAll();
    const groupesByNom = {};
    groupes.forEach((g) => { groupesByNom[g.nom_groupe] = g; });

    let created = 0;
    let skipped = 0;

    for (const etu of etudiants) {
        // Si Appartenir existe déjà, on skip
        if (etu.appartenance) { skipped++; continue; }

        // Pattern: "ETU-IIIA-3A-001" → groupe = "IIIA-3A"
        const match = etu.numero_etudiant?.match(/^ETU-(.+)-\d+$/);
        if (!match) { skipped++; continue; }

        const nomGroupe = match[1];
        const groupe = groupesByNom[nomGroupe];
        if (!groupe) { skipped++; continue; }

        await Appartenir.findOrCreate({
            where: { id_user_etudiant: etu.id_user, id_groupe: groupe.id_groupe },
            defaults: { id_user_etudiant: etu.id_user, id_groupe: groupe.id_groupe },
        });
        created++;
    }

    res.json({
        message: `Synchronisation terminée : ${accorder(created, "lien créé", "liens créés")}, ${accorder(skipped, "ignoré", "ignorés")}`,
        created,
        skipped,
    });
});
