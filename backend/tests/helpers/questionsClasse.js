/** Données et modèles fictifs pour éprouver COU-04 sans connexion MySQL. */
import { jest } from "@jest/globals";
import { Op } from "sequelize";
import { dansEtablissement } from "../../contexte/etablissement.js";

export const auteur = { id_user: 7, role: "etudiant", actif: true };
export const enseignant = { id_user: 8, role: "enseignant", actif: true };
export const classe = { idCours: 10, idGroupe: 2 };
export const cible = { ...classe, idQuestion: 40, idSignalement: 60 };
export const annee = { id_annee: 9, date_debut: "2026-09-01", date_fin: "2027-08-31" };
export const instant = new Date("2026-12-06T10:00:00.123Z");
export const reference = "3722321c-dae2-4091-bcc8-0326ccf6ee2d";

export const groupe = (id, parent = null, champs = {}) => ({
    id_groupe: id, id_groupe_parent: parent, id_annee: 9, id_filiere: 4, questions_classe_eligibles: true, ...champs,
});

const compte = (id) => id === auteur.id_user ? auteur : enseignant;
const filtrer = (lignes, condition) => lignes.filter((ligne) =>
    Object.entries(condition).every(([champ, valeur]) => Array.isArray(valeur) ? valeur.includes(ligne[champ]) : ligne[champ] === valeur));

export const instance = (champs) => ({
    ...champs, destroy: jest.fn(),
    update: jest.fn(function (valeurs) { return Object.assign(this, valeurs); }),
});

export const bancQuestions = () => {
    const groupes = [groupe(1), groupe(2, 1), groupe(3, 1), groupe(4, 2)];
    const inscriptions = [{ id_user_etudiant: auteur.id_user, id_groupe: 4 }];
    const affectations = [{ id_groupe: 1, id_cours: 10, id_user_enseignant: enseignant.id_user, statut: "confirme" }];
    const fil = instance({
        id_question: 40, id_cours: 10, id_groupe: 2, id_annee: 9, id_filiere: 4, id_user_auteur: auteur.id_user, role_auteur: "etudiant",
        titre: "Faut-il démontrer ?", texte: "Le résultat du cours.", cree_le: instant, expire_le: "2027-11-30",
        visible: true, version_moderation: null,
    });
    const reponse = instance({
        id_reponse: 50, id_question: 40, id_user_auteur: enseignant.id_user, reference_demande: reference,
        texte: "Oui.", cree_le: instant, visible: true,
    });
    const signalement = instance({
        id_signalement: 60, id_question: 40, id_reponse: 50, cible: "reponse", id_user_signalant: 99,
        motif: "autre", cree_le: instant, resolu_le: null, decision: null, id_user_responsable: null, annulation: null, fil,
    });
    const modeles = {
        ConfigurationEtablissement: { findByPk: jest.fn().mockResolvedValue({ questions_classe_actives: true }) },
        Users: {
            findByPk: jest.fn((id) => compte(id)),
            findAll: jest.fn(({ where }) => where.id_user.map((id) => ({ id_user: id, nom: "Nom", prenom: "Professeur" }))),
        },
        Cours: { findByPk: jest.fn((id) => ({ id_cours: id })) },
        Groupe: { findAll: jest.fn().mockResolvedValue(groupes) },
        Appartenir: {
            findOne: jest.fn(({ where }) => filtrer(inscriptions, where)[0]),
            findAll: jest.fn(({ where }) => filtrer(inscriptions, where)),
        },
        AnneeUniversitaire: { findOne: jest.fn().mockResolvedValue(annee), findByPk: jest.fn().mockResolvedValue(annee) },
        Periode: { findAll: jest.fn().mockResolvedValue([]) },
        EnseignementEnseignant: { findAll: jest.fn().mockResolvedValue([]) },
        Enseignement: { findAll: jest.fn().mockResolvedValue([]) },
        CoursComposante: { findAll: jest.fn().mockResolvedValue([]) },
        Affectation: { findAll: jest.fn(({ where }) => {
            const { date_seance: _date, ...conditions } = where;
            return filtrer(affectations, conditions);
        }) },
        ResponsableFiliere: { findAll: jest.fn(({ where }) => filtrer([{ id_filiere: 4, id_user: enseignant.id_user }], where)) },
        QuestionClasse: {
            findOne: jest.fn(({ where }) => {
                const { expire_le, ...conditions } = where;
                return fil.expire_le > expire_le?.[Op.gt] || !expire_le ? filtrer([fil], conditions)[0] : null;
            }),
            findAll: jest.fn().mockResolvedValue([]),
            create: jest.fn((valeurs) => ({ id_question: 41, ...valeurs })),
            destroy: jest.fn().mockResolvedValue(1), update: jest.fn(),
        },
        ReponseQuestionClasse: {
            findOne: jest.fn(({ where }) => filtrer([reponse], where)[0]),
            create: jest.fn((valeurs) => ({ id_reponse: 51, ...valeurs })),
            destroy: jest.fn(),
        },
        SignalementQuestionClasse: {
            findOne: jest.fn(({ where }) => filtrer([signalement], where)[0]),
            create: jest.fn(), count: jest.fn().mockResolvedValue(1), findAll: jest.fn().mockResolvedValue([signalement]),
            destroy: jest.fn().mockResolvedValue(2), update: jest.fn(),
        },
        Notification: { create: jest.fn(), bulkCreate: jest.fn() },
    };
    const tx = { LOCK: { UPDATE: "UPDATE", SHARE: "SHARE" } };
    const sequelize = {
        transaction: jest.fn((...args) => args.at(-1)(tx)),
        query: jest.fn((sql) => sql.startsWith("SELECT") ? [[{ compteur: 1, expire_ms: 0 }]] : []),
    };
    return {
        executer: (action) => dansEtablissement({ nom: "essai", sequelize, modeles }, action),
        modeles, groupes, inscriptions, affectations, tx, sequelize, fil, reponse, signalement,
    };
};
