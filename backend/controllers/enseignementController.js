import {
    Affectation,
    Cours,
    CoursComposante,
    Enseignement,
    EnseignementEnseignant,
    EnseignementGroupe,
    Filiere,
    Groupe,
    Periode,
    Users,
} from "../models/index.js";
import { couplesDansPortee } from "../services/habilitations/portee.js";
import { droitSansPortee, porteesDuDroit } from "../services/habilitations/matrice.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import {
    ErreurMetier,
    effectifEnseignement,
    fusionnerEnseignements,
    genererEnseignements,
    scinderEnseignement,
} from "../services/planning/enseignements.js";
import { contientParentEtEnfant } from "../services/planning/groupes.js";
import { change, ecrireStructure, exigerNonPlanifiee } from "../services/planning/structurePlanifiee.js";
import { accorder } from "../../shared/accords.js";

/**
 * Enseignements : ce qui sera réellement planifié (composante × groupes, sur une période).
 * Générés depuis la maquette, puis mutualisés ou découpés par le responsable.
 */

const INCLUDES = [
    {
        model: CoursComposante,
        as: "composante",
        include: [{ model: Cours, as: "cours", include: [{ model: Filiere, as: "filiere", attributes: ["id_filiere", "code_filiere", "nom_filiere"] }] }],
    },
    { model: Groupe, as: "groupes", attributes: ["id_groupe", "nom_groupe", "type_groupe", "effectif", "id_filiere", "annee"], through: { attributes: [] } },
    { model: Periode, as: "periode", attributes: ["id_periode", "code", "id_annee"] },
    {
        model: EnseignementEnseignant,
        as: "services",
        attributes: ["id_user", "role", "statut_service", "heures", "motif_refus"],
        include: [{ model: Users, as: "enseignant", attributes: ["id_user", "nom", "prenom"] }],
    },
];

const serialiser = (enseignement, seancesParId = new Map()) => ({
    ...enseignement.toJSON(),
    effectif: effectifEnseignement(enseignement),
    nb_seances: seancesParId.get(enseignement.id_enseignement) || 0,
});

const repondreErreur = (res, error) => {
    if (error instanceof ErreurMetier) {
        // Un refus codé (EDT-01) garde sa phrase et son code : l'écran le traduit
        const code = error.code ? { code: error.code } : {};
        return res.status(error.status).json({ message: error.code ? error.message : "Opération impossible", error: error.message, ...code });
    }
    throw error;
};

// 🔍 Liste, filtrable par période, filière et groupe
export const getEnseignements = asyncHandler(async (req, res) => {
    const where = {};
    if (req.query.id_periode) where.id_periode = req.query.id_periode;

    let enseignements = await Enseignement.findAll({ where, include: INCLUDES, order: [["id_enseignement", "ASC"]] });
    // Le rôle 4 ne voit que les enseignements de sa portée (ADM-01, R118, § 4.3) : les couples du
    // cours et ceux de ses groupes doivent tous être couverts ; direction, observateur à portée école
    // et scolarité ne sont pas limités.
    if (!droitSansPortee(req.user, "preparation.lire")) {
        const cycles = new Map(
            (
                await Filiere.findAll({
                    where: { id_filiere: [...new Set(enseignements.flatMap((e) => [e.composante.cours.id_filiere, ...e.groupes.map((g) => g.id_filiere)]))] },
                    attributes: ["id_filiere", "cycle"],
                })
            ).map((filiere) => [filiere.id_filiere, filiere.cycle])
        );
        const portees = porteesDuDroit(req.user, "preparation.lire");
        const couple = (idFiliere, niveau) => ({ id_filiere: idFiliere, niveau: niveau ?? null, cycle: cycles.get(idFiliere) ?? null });
        enseignements = enseignements.filter((e) =>
            couplesDansPortee(portees, [
                couple(e.composante.cours.id_filiere, e.composante.cours.niveau),
                ...e.groupes.map((g) => couple(g.id_filiere, g.niveau)),
            ])
        );
    }
    if (req.query.id_filiere) {
        const idFiliere = Number(req.query.id_filiere);
        enseignements = enseignements.filter(
            (e) => e.composante.cours.id_filiere === idFiliere || e.groupes.some((g) => g.id_filiere === idFiliere)
        );
    }
    if (req.query.id_groupe) {
        const idGroupe = Number(req.query.id_groupe);
        enseignements = enseignements.filter((e) => e.groupes.some((g) => g.id_groupe === idGroupe));
    }

    const comptes = enseignements.length
        ? await Affectation.count({
              where: { id_enseignement: enseignements.map((e) => e.id_enseignement) },
              group: ["id_enseignement"],
          })
        : [];
    const seancesParId = new Map(comptes.map((ligne) => [ligne.id_enseignement, ligne.count]));

    res.json(enseignements.map((e) => serialiser(e, seancesParId)));
});

// ⚙️ Générer les enseignements manquants d'une période à partir de la maquette
export const genererDepuisMaquette = asyncHandler(async (req, res) => {
    try {
        const rapport = await genererEnseignements({ id_periode: req.body.id_periode, id_filiere: req.body.id_filiere || null });
        res.status(rapport.crees ? 201 : 200).json({ message: accorder(rapport.crees, "enseignement créé", "enseignements créés"), ...rapport });
    } catch (error) {
        repondreErreur(res, error);
    }
});

// 🔗 Mutualiser plusieurs enseignements en un seul
export const fusionner = asyncHandler(async (req, res) => {
    try {
        const id = await ecrireStructure((transaction) => fusionnerEnseignements(req.body.ids || [], transaction));
        const enseignement = await Enseignement.findByPk(id, { include: INCLUDES });
        res.json({ message: "Enseignements mutualisés", enseignement: serialiser(enseignement) });
    } catch (error) {
        repondreErreur(res, error);
    }
});

// ✂️ Défaire une mutualisation : un enseignement par groupe
export const scinder = asyncHandler(async (req, res) => {
    try {
        const ids = await ecrireStructure((transaction) => scinderEnseignement(Number(req.params.id), transaction));
        res.json({ message: `${ids.length} enseignements après découpage`, ids });
    } catch (error) {
        repondreErreur(res, error);
    }
});

// ✏️ Modifier le volume prévu, le libellé ou les groupes d'un enseignement
export const updateEnseignement = asyncHandler(async (req, res) => {
    const enseignement = await Enseignement.findByPk(req.params.id);
    if (!enseignement) {
        return res.status(404).json({ message: "Enseignement non trouvé", error: `Aucun enseignement avec l'ID ${req.params.id}` });
    }

    const data = {};
    if (req.body.heures_prevues !== undefined) data.heures_prevues = req.body.heures_prevues;
    if (req.body.libelle !== undefined) data.libelle = req.body.libelle || null;
    if (req.body.id_periode !== undefined) data.id_periode = req.body.id_periode;

    let ids = null;
    if (Array.isArray(req.body.groupes)) {
        ids = [...new Set(req.body.groupes.map(Number))];
        if (ids.length === 0) {
            return res.status(400).json({ message: "Erreur de validation", error: "Un enseignement concerne au moins un groupe" });
        }
        const groupes = await Groupe.findAll({ where: { id_groupe: ids } });
        if (groupes.length !== ids.length) {
            return res.status(400).json({ message: "Erreur de validation", error: "Groupe introuvable" });
        }
        const tous = await Groupe.findAll({ where: { id_filiere: [...new Set(groupes.map((g) => g.id_filiere))] } });
        if (contientParentEtEnfant(groupes, tous)) {
            return res.status(400).json({
                message: "Erreur de validation",
                error: "Un groupe et l'un de ses sous-groupes ne peuvent pas suivre le même enseignement",
            });
        }
    }

    const id_enseignement = enseignement.id_enseignement;
    const actuels = (await EnseignementGroupe.findAll({ where: { id_enseignement }, attributes: ["id_groupe"] })).map((l) => l.id_groupe);
    // Un renvoi à l'identique garde les liens et leurs composantes d'origine (EDT-01, § 5)
    const groupesChangent = ids !== null && (ids.length !== actuels.length || ids.some((id) => !actuels.includes(id)));
    const ecrire = async (transaction) => {
        if (groupesChangent) {
            await exigerNonPlanifiee({ enseignements: [id_enseignement], groupes: [...actuels, ...ids] }, transaction);
            await EnseignementGroupe.destroy({ where: { id_enseignement }, transaction });
            await EnseignementGroupe.bulkCreate(ids.map((id_groupe) => ({ id_enseignement, id_groupe })), { transaction });
        } else {
            await exigerNonPlanifiee({ enseignements: [id_enseignement] }, transaction);
        }
        await enseignement.update(data, { transaction });
    };
    // Le libellé seul reste libre ; le volume, la période et les groupes sont figés après génération
    if (groupesChangent || change(enseignement, data, ["heures_prevues", "id_periode"])) await ecrireStructure(ecrire);
    else await enseignement.update(data);

    const aJour = await Enseignement.findByPk(enseignement.id_enseignement, { include: INCLUDES });
    res.json({ message: "Enseignement mis à jour", enseignement: serialiser(aJour) });
});

// 🗑️ Supprimer un enseignement (refusé si des séances sont déjà planifiées)
export const deleteEnseignement = asyncHandler(async (req, res) => {
    const enseignement = await Enseignement.findByPk(req.params.id);
    if (!enseignement) {
        return res.status(404).json({ message: "Enseignement non trouvé", error: `Aucun enseignement avec l'ID ${req.params.id}` });
    }
    const seances = await ecrireStructure(async (transaction) => {
        await exigerNonPlanifiee({ enseignements: [enseignement.id_enseignement] }, transaction);
        const n = await Affectation.count({ where: { id_enseignement: enseignement.id_enseignement }, transaction });
        if (!n) await enseignement.destroy({ transaction });
        return n;
    });
    if (seances > 0) {
        return res.status(409).json({ message: "Enseignement planifié", error: accorder(seances, "séance est déjà planifiée", "séances sont déjà planifiées") });
    }
    res.json({ message: "Enseignement supprimé" });
});
