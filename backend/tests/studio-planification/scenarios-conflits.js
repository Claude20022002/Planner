/**
 * Scénarios de conflit (EDT-09, étape 1) : un seul jeu de cas, traduit de deux façons.
 * - `cachePour` : le cache prérempli de `validerAffectation` (aucune lecture de base) ;
 * - `jeuPour` : le jeu de données d'une semaine, tel que le lit `shared/planning/verdict`.
 * Données fictives seulement. Les groupes liés du cache sont calculés par `groupes.js` (serveur),
 * ceux du jeu par le module partagé : le test de parité compare donc aussi la hiérarchie.
 */
import { ancetres, descendants } from "../../services/planning/groupes.js";
import { STATUTS_ACTIFS } from "../../services/planning/affectationRules.js";

export const DATE = "2035-01-01"; // un lundi, loin dans le futur (pas de « date passée »)

const CRENEAU = { id_creneau: 1, jour_semaine: "lundi", heure_debut: "09:00", heure_fin: "10:00", regime: "initiale" };

// Filière 1 : promotion 1 ⊃ TD 2 ⊃ TP 21, et TD 3 ; filière 2 : groupe 8 ; filière 3 : groupe 7
export const GROUPES = [
    { id_groupe: 1, id_groupe_parent: null, id_filiere: 1 },
    { id_groupe: 2, id_groupe_parent: 1, id_filiere: 1 },
    { id_groupe: 3, id_groupe_parent: 1, id_filiere: 1 },
    { id_groupe: 21, id_groupe_parent: 2, id_filiere: 1 },
    { id_groupe: 8, id_groupe_parent: null, id_filiere: 2 },
    { id_groupe: 7, id_groupe_parent: null, id_filiere: 3 },
];

const salleFictive = (id) => ({ id_salle: id, nom_salle: `Salle B${id}`, capacite: 40, disponible: true, id_campus: 1 });
const SALLES = { 3: salleFictive(3), 6: salleFictive(6) };
const ENSEIGNANTS = {
    5: { id_user: 5, prenom: "Ens", nom: "Cinq" },
    9: { id_user: 9, prenom: "Ens", nom: "Neuf" },
    11: { id_user: 11, prenom: "Ens", nom: "Onze" },
};

// Enseignements : 40 réunit les groupes 2 et 7 (mutualisation) ; 41 a l'enseignant 5 en co-enseignant
const ENSEIGNEMENTS = {
    40: { groupes: [2, 7], co_enseignants: [] },
    41: { groupes: [8], co_enseignants: [5] },
    42: { groupes: [2], co_enseignants: [11] },
};

const base = { id_creneau: 1, id_salle: 3, id_groupe: 2, id_user_enseignant: 5, id_cours: 4 };
const autre = (id, champs = {}) => ({
    id_affectation: id,
    heure_debut: "09:00",
    heure_fin: "10:00",
    id_salle: 6,
    id_groupe: 8,
    id_user_enseignant: 9,
    ...champs,
});
const reservation = { source: "reservation", id: 501, libelle: "Réunion fictive", heure_debut: "09:30", heure_fin: "11:00", salles: [3] };
const surveillance = { source: "examen", id: 502, libelle: "Surveillance fictive", heure_debut: "08:00", heure_fin: "09:30", personnes: [5] };

/** Les scénarios : la séance que l'on pose (`candidat`), les séances du jour et les occupations hors cours. */
export const SCENARIOS = {
    salle_occupee: { candidat: base, autres: [autre(101, { id_salle: 3 })] },
    salle_libre_a_la_suite: { candidat: base, autres: [autre(101, { id_salle: 3, heure_debut: "10:00", heure_fin: "11:00" })] },
    salle_reservee: { candidat: base, occupations: [reservation] },
    enseignant_pris: { candidat: base, autres: [autre(102, { id_user_enseignant: 5 })] },
    enseignant_libre_avant: { candidat: base, autres: [autre(102, { id_user_enseignant: 5, heure_debut: "08:00", heure_fin: "09:00" })] },
    co_enseignant_pris: { candidat: base, autres: [autre(103, { id_enseignement: 41 })] },
    enseignant_pris_hors_cours: { candidat: base, occupations: [surveillance] },
    candidat_co_enseigne: { candidat: { ...base, id_enseignement: 42 }, autres: [autre(104, { id_user_enseignant: 11 })] },
    groupe_pris: { candidat: base, autres: [autre(105, { id_groupe: 2 })] },
    promotion_prise: { candidat: base, autres: [autre(106, { id_groupe: 1 })] },
    tp_pris: { candidat: base, autres: [autre(107, { id_groupe: 21 })] },
    td_voisin_libre: { candidat: base, autres: [autre(108, { id_groupe: 3 })] },
    groupe_mutualise_pris: { candidat: { ...base, id_enseignement: 40 }, autres: [autre(109, { id_groupe: 7 })] },
    deux_seances_deux_violations: {
        candidat: base,
        autres: [autre(110, { id_salle: 3 }), autre(111, { id_user_enseignant: 5, heure_debut: "09:30", heure_fin: "10:30" })],
    },
    une_seance_trois_violations: { candidat: base, autres: [autre(112, { id_salle: 3, id_user_enseignant: 5, id_groupe: 2 })] },
    elle_meme_ignoree: { candidat: { ...base, id_affectation: 113 }, autres: [autre(113, { id_salle: 3, id_user_enseignant: 5, id_groupe: 2 })] },
    seance_annulee_ignoree: { candidat: base, autres: [autre(114, { id_salle: 3, statut: "annule" })] },
    seance_reportee_compte: { candidat: base, autres: [autre(115, { id_salle: 3, statut: "reporte" })] },
};

const lies = (id) => {
    const groupe = GROUPES.find((g) => g.id_groupe === id);
    const famille = GROUPES.filter((g) => g.id_filiere === groupe.id_filiere);
    const parId = new Map(famille.map((g) => [g.id_groupe, g]));
    return [groupe, ...ancetres(groupe, parId), ...descendants(groupe, famille)].map((g) => g.id_groupe);
};
const enseignantsDe = (s) => [...new Set([s.id_user_enseignant, ...(ENSEIGNEMENTS[s.id_enseignement]?.co_enseignants ?? [])])];
const groupesDe = (s) => [...new Set([s.id_groupe, ...(ENSEIGNEMENTS[s.id_enseignement]?.groupes ?? [])])];
const enseignementServeur = (id, titulaire) =>
    id && {
        groupes: ENSEIGNEMENTS[id].groupes.map((g) => ({ id_groupe: g, effectif: 15 })),
        composante: null,
        services: [
            { id_user: titulaire, role: "titulaire" },
            ...ENSEIGNEMENTS[id].co_enseignants.map((u) => ({ id_user: u, role: "co_enseignant" })),
        ],
    };

/**
 * Cache de `validerAffectation` : chaque lecture qu'elle ferait en base est déjà là.
 * Les séances du jour sont filtrées sur `STATUTS_ACTIFS`, comme le fait sa requête (`chargerSeances`).
 */
export const cachePour = ({ candidat, autres = [], occupations = [] }) => {
    const ids = enseignantsDe(candidat);
    const cache = new Map([
        ["creneau|1", CRENEAU],
        [`effectif|1|${DATE}`, CRENEAU],
        [`groupe|${candidat.id_groupe}`, { id_groupe: candidat.id_groupe, effectif: 15, filiere: { regime: "initiale" } }],
        [`salle|${candidat.id_salle}`, SALLES[candidat.id_salle]],
        ["cours|4", { id_cours: 4, id_filiere: 1 }],
        [`enseignants|${[...ids].sort().join(",")}`, ids.map((id) => ENSEIGNANTS[id])],
        [`plages|${DATE}`, []],
        [`margeSalle|${DATE}`, { active: false }],
        ["parametre|max_heures_jour_groupe", 8],
        ["parametre|max_heures_jour_enseignant", 8],
        [`evenements|${DATE}`, []],
    ]);
    if (candidat.id_enseignement) {
        cache.set(`enseignement|${candidat.id_enseignement}`, enseignementServeur(candidat.id_enseignement, candidat.id_user_enseignant));
    }
    for (const id of groupesDe(candidat)) {
        cache.set(`lies|${id}`, lies(id));
        cache.set(`lignees|${id}`, [{ feuille: id, lignee: lies(id) }]);
    }
    for (const id of ids) {
        cache.set(`fiche|${id}`, { statut: "permanent" });
        cache.set(`declarations|${id}`, []);
    }
    const duJour = autres
        .filter((a) => STATUTS_ACTIFS.includes(a.statut ?? "planifie"))
        .map((a) => ({
            ...a,
            statut: a.statut ?? "planifie",
            date_seance: DATE,
            creneau: { heure_debut: a.heure_debut, heure_fin: a.heure_fin },
            salle: SALLES[a.id_salle],
            cours: { nom_cours: `Module ${a.id_affectation}` },
            enseignement: enseignementServeur(a.id_enseignement, a.id_user_enseignant) || null,
        }));
    cache.set(`duJour|${DATE}`, duJour);
    const horsCours = occupations.map((o) => ({ personnes: [], groupes: [], ...o, salles: (o.salles ?? []).map((id) => ({ id_salle: id })) }));
    cache.set(`horsCours|${DATE}`, horsCours);
    return cache;
};

/** Séance à valider, au format de `validerAffectation`. */
export const seancePour = ({ candidat }) => ({ date_seance: DATE, ...candidat });

/** Jeu de données de la semaine, au format du module partagé. */
export const jeuPour = ({ autres = [], occupations = [] }) => ({
    version: 1,
    creneaux: [CRENEAU],
    groupes: GROUPES,
    enseignements: Object.entries(ENSEIGNEMENTS).map(([id, e]) => ({ id_enseignement: Number(id), ...e })),
    seances: autres.map((a) => ({ statut: "planifie", id_enseignement: null, ...a, date_seance: DATE })),
    occupations: occupations.map(({ libelle, ...o }) => ({ salles: [], personnes: [], groupes: [], ...o, date: DATE })),
});

/** Candidat au format du module partagé (le même que celui du serveur). */
export const candidatPour = ({ candidat }) => ({ id_enseignement: null, date_seance: DATE, ...candidat });
