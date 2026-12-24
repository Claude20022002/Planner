/**
 * Jeu complet fictif d'une semaine (IAG-02, étape 2) : la semaine du lundi 8 janvier 2035, une grille
 * du jeudi qui passe midi et demi, quatre salles sur deux campus, deux groupes, deux enseignants.
 * La séance 4217 (TD du groupe 21, mardi 8 h 30, salle 101) est celle que l'on déplace. Données inventées.
 */
export const LUNDI = "2035-01-08";
export const MARDI = "2035-01-09";
export const JEUDI = "2035-01-11";

const creneau = (id_creneau, jour_semaine, heure_debut, heure_fin, regime = "initiale") => ({ id_creneau, jour_semaine, heure_debut, heure_fin, regime });
const seance = (id_affectation, date_seance, id_creneau, h, id_salle, id_groupe, id_user_enseignant, id_enseignement) => ({
    id_affectation, date_seance, statut: "planifie", id_creneau, heure_debut: h[0], heure_fin: h[1], id_salle, id_groupe,
    id_user_enseignant, id_enseignement, id_cours: 301, maj: "2035-01-02T09:14:02.000Z",
});

export const SEANCE = seance(4217, MARDI, 11, ["08:30", "10:15"], 101, 21, 11, 501);

/** @returns {object} un jeu neuf, que chaque test peut modifier */
export const jeuFictif = () => ({
    version: "fictif",
    semaine: { lundi: LUNDI, dimanche: "2035-01-14" },
    aujourdhui: "2035-01-08",
    creneaux: [
        creneau(11, "mardi", "08:30", "10:15"),
        creneau(1, "jeudi", "08:30", "10:15"),
        creneau(2, "jeudi", "10:30", "12:15"),
        creneau(3, "jeudi", "12:30", "14:15"),
        creneau(4, "jeudi", "14:30", "16:15"),
        creneau(5, "jeudi", "16:30", "18:15"),
        creneau(9, "jeudi", "18:30", "21:30", "alternance"),
    ],
    horaires: {},
    groupes: [
        { id_groupe: 21, id_groupe_parent: null, id_filiere: 1, effectif: 30, niveau: "L2", annee: 2, regime: "initiale" },
        { id_groupe: 22, id_groupe_parent: null, id_filiere: 1, effectif: 25, niveau: "L2", annee: 2, regime: "initiale" },
    ],
    enseignements: [
        { id_enseignement: 501, groupes: [21], co_enseignants: [], equipe: [11, 13],
            composante: { type: "TD", type_salle_requis: null, equipements_requis: [], modalite: "presentiel" } },
        { id_enseignement: 502, groupes: [22], co_enseignants: [], equipe: [12],
            composante: { type: "TD", type_salle_requis: null, equipements_requis: [], modalite: "presentiel" } },
    ],
    cours: [{ id_cours: 301, id_filiere: 1 }],
    seances: [
        SEANCE,
        seance(4300, JEUDI, 4, ["14:30", "16:15"], 101, 22, 12, 502), // salle 101 prise le jeudi à 14 h 30
        seance(4301, JEUDI, 5, ["16:30", "18:15"], 103, 21, 13, 501), // groupe 21 occupé le jeudi à 16 h 30
    ],
    occupations: [],
    salles: [
        { id_salle: 101, id_campus: 1, disponible: true, capacite: 40, capacite_max: null, marge_places: null, type_salle: "cours", equipements: [] },
        { id_salle: 102, id_campus: 1, disponible: true, capacite: 35, capacite_max: null, marge_places: null, type_salle: "cours", equipements: [] },
        { id_salle: 103, id_campus: 2, disponible: true, capacite: 60, capacite_max: null, marge_places: null, type_salle: "cours", equipements: [] },
        { id_salle: 104, id_campus: 1, disponible: true, capacite: 20, capacite_max: null, marge_places: null, type_salle: "cours", equipements: [] },
    ],
    trajets: { paires: {}, defaut: 0 },
    maxHeures: { groupe: 8, enseignant: 8 },
    evenements: [],
    plages: {},
    marges: {},
    enseignants: [
        { id_user: 11, statut: "permanent", plafond: null },
        { id_user: 12, statut: "permanent", plafond: null },
        { id_user: 13, statut: "permanent", plafond: null },
    ],
    declarations: [],
});
