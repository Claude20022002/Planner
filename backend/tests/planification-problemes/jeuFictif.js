/**
 * Jeu complet fictif d'une semaine pour les tests des problèmes du studio (EDT-09 P2) : une promotion
 * et ses deux TD, une autre filière, deux salles, trois enseignants. Données inventées, aucune école.
 * `seance()` fabrique une séance ; chaque test pose ses séances dans `jeuFictif({ seances })`.
 */
import { indexerJeu } from "../../../shared/planning/verdict/index.js";

export const AUJOURDHUI = "2034-12-31";
export const DATES = ["2035-01-01", "2035-01-02", "2035-01-03", "2035-01-04", "2035-01-05", "2035-01-06", "2035-01-07"];
export const LUNDI = DATES[0];
export const MARDI = DATES[1];

export const CRENEAUX = [
    { id_creneau: 1, jour_semaine: "lundi", heure_debut: "08:30", heure_fin: "10:00", regime: "initiale" },
    { id_creneau: 2, jour_semaine: "lundi", heure_debut: "10:15", heure_fin: "11:45", regime: "initiale" },
    { id_creneau: 3, jour_semaine: "mardi", heure_debut: "08:30", heure_fin: "10:00", regime: "initiale" },
];
const horaireDe = (id) => CRENEAUX.find((c) => c.id_creneau === id);

/** Une séance planifiée ; `id_creneau` donne la date (lundi ou mardi) et les heures. */
export const seance = (id, { id_creneau = 1, ...champs } = {}) => ({
    id_affectation: id,
    date_seance: horaireDe(id_creneau).jour_semaine === "lundi" ? LUNDI : MARDI,
    statut: "planifie",
    id_creneau,
    heure_debut: horaireDe(id_creneau).heure_debut,
    heure_fin: horaireDe(id_creneau).heure_fin,
    id_salle: 1,
    id_groupe: 11,
    id_user_enseignant: 1000,
    id_enseignement: 500,
    id_cours: 100,
    ...champs,
});

const composante = { type: "TD", type_salle_requis: null, equipements_requis: [], modalite: "presentiel" };

/** Le jeu complet, au format de `jeuCompletDeLaSemaine`. */
export const jeuFictif = ({ seances = [], declarations = [], enseignants, salles, maxHeures = { groupe: 8, enseignant: 8 } } = {}) => ({
    aujourdhui: AUJOURDHUI,
    creneaux: CRENEAUX,
    horaires: {},
    groupes: [
        { id_groupe: 10, id_groupe_parent: null, id_filiere: 1, effectif: 60, niveau: "L2", annee: 2, regime: "initiale" },
        { id_groupe: 11, id_groupe_parent: 10, id_filiere: 1, effectif: 30, niveau: "L2", annee: 2, regime: "initiale" },
        { id_groupe: 12, id_groupe_parent: 10, id_filiere: 1, effectif: 30, niveau: "L2", annee: 2, regime: "initiale" },
        { id_groupe: 20, id_groupe_parent: null, id_filiere: 2, effectif: 35, niveau: "L1", annee: 1, regime: "initiale" },
    ],
    enseignements: [
        { id_enseignement: 500, groupes: [11], co_enseignants: [], equipe: [1000], composante },
        { id_enseignement: 501, groupes: [12], co_enseignants: [], equipe: [1001], composante },
        { id_enseignement: 502, groupes: [20], co_enseignants: [], equipe: [1001], composante },
    ],
    cours: [{ id_cours: 100, id_filiere: 1 }, { id_cours: 200, id_filiere: 2 }],
    salles: salles ?? [
        { id_salle: 1, id_campus: 1, disponible: true, capacite: 40, capacite_max: 40, type_salle: "TD", equipements: [] },
        { id_salle: 2, id_campus: 1, disponible: true, capacite: 80, capacite_max: 80, type_salle: "amphi", equipements: [] },
    ],
    seances,
    occupations: [],
    enseignants: enseignants ?? [
        { id_user: 1000, statut: "permanent", plafond: null },
        { id_user: 1001, statut: "permanent", plafond: null },
        { id_user: 1002, statut: "vacataire", plafond: null },
    ],
    declarations,
    plages: {},
    evenements: [],
    marges: {},
    trajets: { paires: {}, defaut: 0 },
    maxHeures,
});

export const indexFictif = (options) => indexerJeu(jeuFictif(options));
