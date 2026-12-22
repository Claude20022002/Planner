/**
 * Scénarios de toutes les règles de `validerAffectation` (EDT-09, suite de l'étape 1, lot D1) :
 * pour chaque code, un cas qui le déclenche et un cas voisin qui ne le déclenche pas. Chaque
 * scénario décrit seulement ce qui change par rapport à la séance de base ; `cacheRegles` en
 * fait le cache prérempli de `validerAffectation` (aucune lecture de base). Données fictives.
 */
import { ancetres, descendants } from "../../services/planning/groupes.js";
import { GROUPES } from "./scenarios-conflits.js";

export const DATE = "2035-01-01"; // un lundi, loin dans le futur
const LUNDI_PASSE = "2020-01-06";
const MARDI = "2035-01-02";

const CRENEAU = { id_creneau: 1, jour_semaine: "lundi", heure_debut: "09:00", heure_fin: "10:00", regime: "initiale" };
const salle = (id, champs = {}) => ({
    id_salle: id,
    nom_salle: `Salle B${id}`,
    capacite: 40,
    capacite_max: null,
    marge_places: null,
    type_salle: "cours",
    equipements: ["tableau"],
    disponible: true,
    id_campus: 1,
    ...champs,
});
const SALLES = { 3: salle(3), 6: salle(6), 7: salle(7, { id_campus: 2, nom_salle: "Salle C7" }) };
const NOMS = { 5: ["Ens", "Cinq"], 9: ["Ens", "Neuf"], 11: ["Ens", "Onze"] };

// Composantes des enseignements de ce fichier (les 40 à 42 sont ceux des conflits)
const ENSEIGNEMENTS = {
    40: { groupes: [2, 7], co_enseignants: [] },
    42: { groupes: [2], co_enseignants: [11] },
    43: {
        groupes: [2],
        co_enseignants: [],
        composante: { type: "TP", type_salle_requis: "labo", equipements_requis: ["tableau", "projecteur"], modalite: "presentiel" },
    },
    44: { groupes: [2], co_enseignants: [], composante: { type: "CM", type_salle_requis: null, equipements_requis: [], modalite: "distanciel" } },
    45: { groupes: [2], co_enseignants: [], titulaire: 9 },
};

const base = { id_creneau: 1, id_salle: 3, id_groupe: 2, id_user_enseignant: 5, id_cours: 4 };
const autre = (id, champs = {}) => ({
    id_affectation: id,
    heure_debut: "10:00",
    heure_fin: "11:00",
    id_salle: 6,
    id_groupe: 8,
    id_user_enseignant: 9,
    ...champs,
});
const plage = (id, gabarit, champs = {}) => ({
    id_contrainte: id,
    gabarit,
    cibles: [{ type: "ecole" }],
    parametres: { jours: ["lundi"], debut: "08:00", fin: "12:00" },
    ...champs,
});
const evenement = (id, champs = {}) => ({
    id_evenement: id,
    titre: `Événement ${id}`,
    portee: "etablissement",
    id_cible: null,
    niveau: null,
    heure_debut: null,
    heure_fin: null,
    date_confirmee: true,
    ...champs,
});
const declaration = (champs) => ({ id_creneau: 1, date_debut: "2035-01-01", date_fin: "2035-01-31", disponible: true, preference: "neutre", ...champs });

/** Les scénarios. Les clés absentes prennent la valeur de la séance de base. */
export const SCENARIOS_REGLES = {
    base_valide: {},
    creneau_introuvable: { manquants: ["creneau"] },
    tout_introuvable: { candidat: { id_enseignement: 40 }, manquants: ["creneau", "groupe", "salle", "cours", "enseignement"] },
    date_passee: { date: LUNDI_PASSE },
    jour_creneau: { date: MARDI },
    grille_regime: { creneau: { regime: "alternance" } },
    plage_interdite: { plages: [plage(61, "plage_interdite")] },
    plage_a_eviter: { plages: [plage(62, "plage_a_eviter")] },
    plage_un_autre_jour: { plages: [plage(63, "plage_interdite", { parametres: { jours: ["mardi"], debut: "08:00", fin: "12:00" } })] },
    plage_apres_la_seance: { plages: [plage(64, "plage_interdite", { parametres: { jours: ["lundi"], debut: "10:00", fin: "12:00" } })] },
    plage_d_une_autre_salle: { plages: [plage(65, "plage_interdite", { cibles: [{ type: "salle", id: 6 }] })] },
    salle_indisponible: { salle: { disponible: false } },
    capacite: { effectif: 50 },
    capacite_au_dela_du_maximum: { effectif: 50, salle: { capacite_max: 45 } },
    capacite_juste: { effectif: 40 },
    marge_capacite: { effectif: 42, salle: { marge_places: 5 }, marge: { active: true, margePct: { cours: 10 }, margePlaces: {} } },
    marge_capacite_inactive: { effectif: 42, salle: { marge_places: 5 } },
    type_salle_et_equipements: { candidat: { id_enseignement: 43 } },
    type_salle_conforme: { candidat: { id_enseignement: 43 }, salle: { type_salle: "labo", equipements: ["tableau", "projecteur"] } },
    salle_distanciel: { candidat: { id_enseignement: 44 } },
    distanciel_sans_salle: { candidat: { id_enseignement: 44, id_salle: null } },
    salle_requise: { candidat: { id_salle: null } },
    trajet_campus: { autres: [autre(201, { id_salle: 7, id_user_enseignant: 5 })], trajets: { "2|1": 30 } },
    trajet_campus_du_groupe_avant: {
        autres: [autre(202, { id_salle: 7, id_groupe: 1, heure_debut: "08:00", heure_fin: "08:45" })],
        trajets: { "2|1": 30 },
    },
    trajet_suffisant: { autres: [autre(203, { id_salle: 7, id_user_enseignant: 5, heure_debut: "11:00", heure_fin: "12:00" })], trajets: { "2|1": 30 } },
    trajet_meme_campus: { autres: [autre(204, { id_salle: 6, id_user_enseignant: 5 })] },
    max_heures_groupe: { autres: [autre(205, { id_groupe: 21 })], parametres: { max_heures_jour_groupe: 1 } },
    max_heures_groupe_voisin: { autres: [autre(206, { id_groupe: 3 })], parametres: { max_heures_jour_groupe: 1 } },
    max_heures_enseignant: { autres: [autre(207, { id_user_enseignant: 5 })], parametres: { max_heures_jour_enseignant: 1 } },
    max_heures_enseignant_juste: { autres: [autre(208, { id_user_enseignant: 5 })], parametres: { max_heures_jour_enseignant: 2 } },
    evenement_etablissement: { evenements: [evenement(71, { date_confirmee: false })] },
    evenement_autre_heure: { evenements: [evenement(72, { heure_debut: "14:00", heure_fin: "16:00" })] },
    evenement_campus: { evenements: [evenement(73, { portee: "campus", id_cible: 1 }), evenement(74, { portee: "campus", id_cible: 2 })] },
    evenement_filiere: { evenements: [evenement(75, { portee: "filiere", id_cible: 1 }), evenement(76, { portee: "filiere", id_cible: 2 })] },
    evenement_niveau: {
        evenements: [evenement(77, { portee: "niveau", id_cible: 1, niveau: "L2" }), evenement(78, { portee: "niveau", niveau: "L3" })],
    },
    evenement_groupe: { evenements: [evenement(79, { portee: "groupe", id_cible: 1 }), evenement(80, { portee: "groupe", id_cible: 3 })] },
    enseignant_indisponible: { declarations: { 5: [declaration({ disponible: false, raison_indisponibilite: "Formation fictive" })] } },
    vacataire_sans_disponibilite: { fiches: { 5: { statut: "vacataire" } } },
    vacataire_disponible: { fiches: { 5: { statut: "vacataire" } }, declarations: { 5: [declaration({})] } },
    voeu_eviter: { declarations: { 5: [declaration({ preference: "eviter" })] } },
    voeu_eviter_autre_creneau: { declarations: { 5: [declaration({ preference: "eviter", id_creneau: 2 })] } },
    max_heures_semaine: { plafonds: { 5: 2 }, semaine: { 5: [{ id_affectation: 301, heure_debut: "08:00", heure_fin: "10:00" }] } },
    max_heures_semaine_juste: { plafonds: { 5: 3 }, semaine: { 5: [{ id_affectation: 302, heure_debut: "08:00", heure_fin: "10:00" }] } },
    hors_equipe: { candidat: { id_enseignement: 45 } },
    // Presque tous les codes à la fois : fige l'ordre entre les familles de règles
    ordre_des_regles: {
        candidat: { id_enseignement: 45 },
        creneau: { regime: "alternance" },
        plages: [plage(66, "plage_a_eviter"), plage(67, "plage_interdite")],
        salle: { disponible: false },
        effectif: 50,
        autres: [autre(210, { id_salle: 3, heure_debut: "09:00", heure_fin: "10:00" }), autre(211, { id_salle: 7, id_user_enseignant: 5 })],
        trajets: { "2|1": 30 },
        parametres: { max_heures_jour_enseignant: 1 },
        evenements: [evenement(81)],
        declarations: { 5: [declaration({ preference: "eviter" })] },
        plafonds: { 5: 1 },
        semaine: { 5: [{ id_affectation: 303, heure_debut: "08:00", heure_fin: "09:00" }] },
    },
    co_enseignant_tout_compte: {
        candidat: { id_enseignement: 42 },
        autres: [autre(209, { id_user_enseignant: 11 })],
        parametres: { max_heures_jour_enseignant: 1 },
        declarations: { 11: [declaration({ preference: "eviter" })] },
    },
};

const lies = (id) => {
    const groupe = GROUPES.find((g) => g.id_groupe === id);
    const famille = GROUPES.filter((g) => g.id_filiere === groupe.id_filiere);
    return [groupe, ...ancetres(groupe, new Map(famille.map((g) => [g.id_groupe, g]))), ...descendants(groupe, famille)].map((g) => g.id_groupe);
};
/** Comme `ligneesDe` (groupes.js) : chaque feuille sous le groupe, avec ses ancêtres. */
const lignees = (id) => {
    const groupe = GROUPES.find((g) => g.id_groupe === id);
    const famille = GROUPES.filter((g) => g.id_filiere === groupe.id_filiere);
    const parId = new Map(famille.map((g) => [g.id_groupe, g]));
    const parents = new Set(famille.map((g) => g.id_groupe_parent).filter(Boolean));
    const feuilles = descendants(groupe, famille).filter((g) => !parents.has(g.id_groupe));
    return (feuilles.length ? feuilles : [groupe]).map((f) => ({ feuille: f.id_groupe, lignee: [f, ...ancetres(f, parId)].map((g) => g.id_groupe) }));
};
const enseignementServeur = (id, titulaire) => {
    if (!id) return null;
    const e = ENSEIGNEMENTS[id];
    return {
        id_enseignement: id,
        groupes: e.groupes.map((g) => ({ id_groupe: g, effectif: 15 })),
        composante: e.composante ?? null,
        services: [{ id_user: e.titulaire ?? titulaire, role: "titulaire" }, ...e.co_enseignants.map((u) => ({ id_user: u, role: "co_enseignant" }))],
    };
};

/** Séance à valider pour un scénario. */
export const seanceRegles = (s) => ({ ...base, date_seance: s.date ?? DATE, ...s.candidat });

/** Cache de `validerAffectation` pour un scénario : chaque lecture est déjà là. */
export const cacheRegles = (s) => {
    const seance = seanceRegles(s);
    const date = seance.date_seance;
    const manque = (type) => (s.manquants ?? []).includes(type);
    const enseignement = enseignementServeur(seance.id_enseignement, seance.id_user_enseignant);
    const ids = [...new Set([seance.id_user_enseignant, ...(ENSEIGNEMENTS[seance.id_enseignement]?.co_enseignants ?? [])])];
    const groupes = [...new Set([seance.id_groupe, ...(ENSEIGNEMENTS[seance.id_enseignement]?.groupes ?? [])])];
    const salleVue = (id) => ({ ...SALLES[id], ...(id === seance.id_salle ? s.salle : {}) });
    const creneau = { ...CRENEAU, ...s.creneau };
    const cache = new Map([
        ["creneau|1", manque("creneau") ? null : creneau],
        [`effectif|1|${date}`, creneau],
        [
            `groupe|${seance.id_groupe}`,
            manque("groupe")
                ? null
                : { id_groupe: seance.id_groupe, effectif: s.effectif ?? 15, id_filiere: 1, niveau: "L2", annee: null, filiere: { regime: "initiale" } },
        ],
        [`salle|${seance.id_salle}`, manque("salle") ? null : seance.id_salle ? salleVue(seance.id_salle) : null],
        ["cours|4", manque("cours") ? null : { id_cours: 4, id_filiere: 1, nom_cours: "Module fictif" }],
        [
            `enseignants|${[...ids].sort().join(",")}`,
            ids.map((id) => ({
                id_user: id,
                prenom: NOMS[id][0],
                nom: NOMS[id][1],
                enseignant: { max_heures_semaine: s.plafonds?.[id] ?? null },
            })),
        ],
        [`plages|${date}`, s.plages ?? []],
        [`margeSalle|${date}`, s.marge ?? { active: false }],
        ["parametre|max_heures_jour_groupe", s.parametres?.max_heures_jour_groupe ?? 8],
        ["parametre|max_heures_jour_enseignant", s.parametres?.max_heures_jour_enseignant ?? 8],
        [`evenements|${date}`, s.evenements ?? []],
        [`horsCours|${date}`, []],
    ]);
    if (seance.id_enseignement) cache.set(`enseignement|${seance.id_enseignement}`, manque("enseignement") ? null : enseignement);
    if (s.plages?.length) cache.set(`plagesNoms|${s.plages.map((k) => k.id_contrainte).join(",")}`, new Map());
    for (const k of s.plages ?? []) cache.set(`plagesNoms|${k.id_contrainte}`, new Map());
    for (const id of groupes) {
        cache.set(`lies|${id}`, lies(id));
        cache.set(`lignees|${id}`, lignees(id));
    }
    for (const id of ids) {
        cache.set(`fiche|${id}`, s.fiches?.[id] ?? { statut: "permanent" });
        cache.set(`declarations|${id}`, s.declarations?.[id] ?? []);
        cache.set(
            `semaine|${id}|${DATE}`,
            (s.semaine?.[id] ?? []).map((a) => ({ ...a, date_seance: DATE, creneau: { heure_debut: a.heure_debut, heure_fin: a.heure_fin } })),
        );
    }
    for (const [paire, minutes] of Object.entries(s.trajets ?? {})) cache.set(`trajet|${paire}`, minutes);
    cache.set(
        `duJour|${date}`,
        (s.autres ?? []).map((a) => ({
            ...a,
            statut: "planifie",
            date_seance: date,
            id_creneau: 2,
            creneau: { heure_debut: a.heure_debut, heure_fin: a.heure_fin },
            salle: SALLES[a.id_salle],
            cours: { nom_cours: `Module ${a.id_affectation}` },
            enseignement: enseignementServeur(a.id_enseignement, a.id_user_enseignant),
        })),
    );
    return cache;
};
