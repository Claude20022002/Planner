/**
 * Jeu complet de la semaine (EDT-09 E2, `studio/jeuComplet.js`, `semaineRegles.js`,
 * `semainePersonnes.js`) : forme, aucun texte libre ni nom, plages et trajets réduits à ce que lit
 * le verdict, et verdict complet du navigateur sur le jeu lu. Modèles et lectures simulés : aucune base.
 */
import { jest } from "@jest/globals";
import { Op } from "sequelize";

const JEU_D1 = {
    version: "abc",
    semaine: { lundi: "2035-01-01", dimanche: "2035-01-07" },
    creneaux: [{ id_creneau: 1, jour_semaine: "lundi", heure_debut: "09:00", heure_fin: "10:00", regime: "initiale" }],
    horaires: {},
    groupes: [{ id_groupe: 2, id_groupe_parent: null, id_filiere: 1 }],
    enseignements: [{ id_enseignement: 41, groupes: [2], co_enseignants: [] }],
    seances: [{ id_affectation: 201, date_seance: "2035-01-01", statut: "planifie", id_creneau: 1, heure_debut: "09:00", heure_fin: "10:00",
        id_salle: 3, id_groupe: 2, id_user_enseignant: 5, id_enseignement: 41, id_cours: 4, maj: null }],
    occupations: [],
};
const ligne = (x) => ({ ...x, get: () => x });
const models = {
    Groupe: { findAll: jest.fn(async () => [ligne({ id_groupe: 2, effectif: 30, niveau: "L2", annee: 2, filiere: { regime: "initiale" } })]) },
    Enseignement: { findAll: jest.fn(async () => [ligne({ id_enseignement: 41, composante: { id_cours: 4, type: "TD", type_salle_requis: null,
        equipements_requis: null, modalite: "presentiel" }, services: [{ id_user: 5, role: "titulaire" }] })]) },
    Cours: { findAll: jest.fn(async () => [ligne({ id_cours: 4, id_filiere: 1, nom_cours: "Module fictif" })]) },
    Salle: { findAll: jest.fn(async () => [ligne({ id_salle: 3, nom_salle: "Salle fictive", id_campus: 1, disponible: true, capacite: 40,
        capacite_max: null, marge_places: null, type_salle: "cours", equipements: ["tableau"] })]) },
    TrajetCampus: { findAll: jest.fn(async () => [{ id_campus_a: 2, id_campus_b: 1, minutes: 45 }]) },
    Evenement: { findAll: jest.fn(async () => [{ id_evenement: 71, titre: "Titre libre", date_debut: "2035-01-03", date_fin: "2035-01-03",
        heure_debut: "14:00:00", heure_fin: "16:00:00", portee: "etablissement", id_cible: null, niveau: null }]) },
    Enseignant: { findAll: jest.fn(async () => [{ id_user: 5, statut: "permanent", max_heures_semaine: null }]) },
    Disponibilite: { findAll: jest.fn(async () => [{ id_user_enseignant: 5, id_creneau: 1, date_debut: "2035-01-01", date_fin: "2035-01-31",
        disponible: true, preference: "eviter", raison_indisponibilite: "Motif libre" }]) },
    CoursComposante: {},
    Filiere: {},
};
jest.unstable_mockModule("../../models/index.js", () => models);
jest.unstable_mockModule("../../services/planning/studio/semaine.js", () => ({
    jeuDeLaSemaine: jest.fn(async () => structuredClone(JEU_D1)),
    datesDeLaSemaine: () => ["2035-01-01", "2035-01-02", "2035-01-03", "2035-01-04", "2035-01-05", "2035-01-06", "2035-01-07"],
}));
jest.unstable_mockModule("../../services/planning/seancesEnCache.js", () => ({ INCLUDE_EQUIPE: { as: "services" } }));
jest.unstable_mockModule("../../services/planning/affectationRules.js", () => ({ aujourdhui: () => "2034-12-20" }));
jest.unstable_mockModule("../../services/planning/capaciteSalle.js", () => ({ lireMargeSalle: async () => ({ active: false }) }));
jest.unstable_mockModule("../../services/planning/referentiel.js", () => ({
    lireParametre: async (cle) => ({ trajet_inter_campus_defaut_minutes: 30, max_heures_jour_groupe: 8, max_heures_jour_enseignant: 6 })[cle],
}));
const PLAGE = { id_contrainte: 61, gabarit: "plage_a_eviter", phrase: "Phrase libre", cibles: [{ type: "ecole", nom: "École fictive" }],
    parametres: { jours: ["vendredi"], debut: "14:00", fin: "18:00", note: "libre" }, statut: "appliquee", date_effet: "2034-09-01" };
jest.unstable_mockModule("../../services/moteur/contraintes/enVigueur.js", () => ({
    lireLignesDeContraintes: async () => [PLAGE, { ...PLAGE, id_contrainte: 62, gabarit: "max_par_jour" }],
    contraintesEnVigueur: (lignes) => lignes,
}));

const { jeuCompletDeLaSemaine } = await import("../../services/planning/studio/jeuComplet.js");
const { evaluerPose, indexerJeu } = await import("../../../shared/planning/verdict/index.js");

test("le jeu complet porte ce que lisent toutes les règles", async () => {
    const jeu = await jeuCompletDeLaSemaine("2035-01-03");
    expect(jeu.aujourdhui).toBe("2034-12-20");
    expect(jeu.groupes).toEqual([{ id_groupe: 2, id_groupe_parent: null, id_filiere: 1, effectif: 30, niveau: "L2", annee: 2, regime: "initiale" }]);
    expect(jeu.enseignements).toEqual([{ id_enseignement: 41, groupes: [2], co_enseignants: [], equipe: [5],
        composante: { type: "TD", type_salle_requis: null, equipements_requis: [], modalite: "presentiel" } }]);
    expect(jeu.cours).toEqual([{ id_cours: 4, id_filiere: 1 }]);
    expect(jeu.trajets).toEqual({ paires: { "1|2": 45 }, defaut: 30 });
    expect(jeu.maxHeures).toEqual({ groupe: 8, enseignant: 6 });
    expect(jeu.evenements).toEqual([{ id_evenement: 71, date_debut: "2035-01-03", date_fin: "2035-01-03", heure_debut: "14:00", heure_fin: "16:00",
        portee: "etablissement", id_cible: null, niveau: null }]);
    expect(Object.keys(jeu.plages)).toHaveLength(7);
    expect(jeu.plages["2035-01-05"]).toEqual([{ id_contrainte: 61, gabarit: "plage_a_eviter", cibles: [{ type: "ecole" }],
        parametres: { jours: ["vendredi"], debut: "14:00", fin: "18:00" } }]);
    expect(jeu.marges["2035-01-01"]).toEqual({ active: false });
    expect(jeu.enseignants).toEqual([{ id_user: 5, statut: "permanent", plafond: null }]);
    expect(jeu.declarations).toEqual([{ id_user: 5, id_creneau: 1, date_debut: "2035-01-01", date_fin: "2035-01-31", disponible: true, preference: "eviter" }]);
});

test("aucun texte libre ni nom ne part dans le jeu", async () => {
    const texte = JSON.stringify(await jeuCompletDeLaSemaine("2035-01-03"));
    for (const interdit of ["nom", "titre", "phrase", "raison", "Motif libre", "Titre libre", "Salle fictive", "Module fictif", "École fictive", "note"]) {
        expect(texte).not.toContain(interdit);
    }
});

test("déclarations et événements lus sont ceux qui chevauchent la semaine", async () => {
    await jeuCompletDeLaSemaine("2035-01-03");
    for (const modele of [models.Disponibilite, models.Evenement]) {
        const { where } = modele.findAll.mock.calls.at(-1)[0];
        expect(where.date_debut[Op.lte]).toBe("2035-01-07");
        expect(where.date_fin[Op.gte]).toBe("2035-01-01");
    }
});

test("le verdict complet du navigateur se calcule sur le jeu lu", async () => {
    const index = indexerJeu(await jeuCompletDeLaSemaine("2035-01-03"));
    // La séance reste à sa place : seul le vœu « à éviter » de l'enseignant compte, « Possible, mais »
    expect(evaluerPose(index, { ...JEU_D1.seances[0] })).toEqual({
        verdict: "possible_mais",
        violations: [{ code: "voeu_eviter", bloquant: false, id_user: 5 }],
    });
    // Le mercredi 3 de 14 h à 16 h, l'événement bloquant de l'école la refuse
    const mercredi = { ...JEU_D1.seances[0], date_seance: "2035-01-03" };
    const index2 = indexerJeu({ ...index.jeu, creneaux: [...index.jeu.creneaux, { id_creneau: 2, jour_semaine: "mercredi", heure_debut: "14:00",
        heure_fin: "15:00", regime: "initiale" }] });
    expect(evaluerPose(index2, { ...mercredi, id_creneau: 2 }).violations.map((v) => v.code)).toEqual(["evenement"]);
});
