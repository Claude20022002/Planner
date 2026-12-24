/**
 * Jeu complet de la semaine bâti à partir du cache prérempli d'un scénario de règles (D1) : les
 * deux évaluateurs, `validerAffectation` (serveur) et `evaluerPose` (navigateur), partent ainsi
 * des mêmes données par construction. Sert au test de parité d'E2. Données fictives.
 */
import { GROUPES } from "./scenarios-conflits.js";
import { cacheRegles, seanceRegles } from "./scenarios-regles.js";

/** Le mardi qui suit une date (les séances de la charge de la semaine y vont, hors du jour posé). */
const lendemain = (date) => new Date(new Date(`${date}T12:00:00Z`).getTime() + 86400000).toISOString().slice(0, 10);

const enseignementDuJeu = (e) => ({
    id_enseignement: e.id_enseignement,
    groupes: e.groupes.map((g) => g.id_groupe),
    co_enseignants: e.services.filter((s) => s.role === "co_enseignant").map((s) => s.id_user),
    equipe: e.services.map((s) => s.id_user),
    composante: e.composante ?? null,
});

/** @returns {{ jeu: object, pose: object }} */
export const jeuDepuisCache = (s) => {
    const pose = seanceRegles(s);
    const date = pose.date_seance;
    const cache = cacheRegles(s);
    const lire = (prefixe) => [...cache].filter(([cle]) => cle.startsWith(prefixe)).map(([cle, valeur]) => [cle.split("|").slice(1), valeur]);
    const groupe = cache.get(`groupe|${pose.id_groupe}`);
    const duJour = cache.get(`duJour|${date}`);
    const enseignement = pose.id_enseignement ? cache.get(`enseignement|${pose.id_enseignement}`) : null;
    // La salle de la pose en dernier : elle porte les changements du scénario (hors service, capacité…)
    const salles = new Map([...duJour.map((a) => a.salle), ...(pose.id_salle ? [cache.get(`salle|${pose.id_salle}`)] : [])].map((x) => [x.id_salle, x]));
    const enseignants = lire("fiche|").map(([[id], fiche]) => ({ id_user: Number(id), statut: fiche.statut, plafond: s.plafonds?.[id] ?? null }));
    const ligne = (a, champs) => ({
        id_affectation: a.id_affectation, statut: "planifie", id_creneau: 2, heure_debut: a.heure_debut, heure_fin: a.heure_fin,
        id_salle: a.id_salle ?? null, id_groupe: a.id_groupe ?? 99, id_user_enseignant: a.id_user_enseignant,
        id_enseignement: a.id_enseignement ?? null, ...champs,
    });
    const jeu = {
        aujourdhui: new Date().toISOString().slice(0, 10),
        creneaux: [cache.get("creneau|1"), { id_creneau: 2, jour_semaine: "lundi", heure_debut: "00:00", heure_fin: "00:00", regime: "initiale" }],
        // Le cache donne deux effectifs au groupe posé (le sien, et 15 dans son enseignement) : une base n'en a qu'un ;
        // le serveur prend celui de l'enseignement quand la séance en a un, le jeu aussi
        groupes: GROUPES.map((g) => (g.id_groupe === pose.id_groupe
            ? { ...g, effectif: enseignement ? 15 : groupe.effectif, niveau: groupe.niveau, annee: groupe.annee, regime: groupe.filiere.regime }
            : { ...g, effectif: 15, niveau: "L2", annee: null, regime: "initiale" })),
        enseignements: [...(enseignement ? [enseignement] : []), ...duJour.map((a) => a.enseignement).filter(Boolean)].map(enseignementDuJeu),
        cours: [cache.get(`cours|${pose.id_cours}`)],
        salles: [...salles.values()],
        seances: [
            ...duJour.map((a) => ligne(a, { date_seance: date })),
            // Charge de la semaine : le lendemain, pour ne compter ni dans le jour posé ni dans ses conflits
            ...lire("semaine|").flatMap(([[id], liste]) =>
                liste.map((a) => ligne(a, { date_seance: lendemain(date), id_user_enseignant: Number(id), id_groupe: 99, id_salle: null })),
            ),
        ],
        occupations: [],
        enseignants,
        declarations: lire("declarations|").flatMap(([[id], liste]) => liste.map((d) => ({ ...d, id_user: Number(id) }))),
        plages: { [date]: cache.get(`plages|${date}`) },
        evenements: cache.get(`evenements|${date}`).map((e) => ({ ...e, date_debut: date, date_fin: date })),
        marges: { [date]: cache.get(`margeSalle|${date}`) },
        maxHeures: { groupe: cache.get("parametre|max_heures_jour_groupe"), enseignant: cache.get("parametre|max_heures_jour_enseignant") },
        trajets: {
            paires: Object.fromEntries(lire("trajet|").map(([[a, b], minutes]) => [[Number(a), Number(b)].sort((x, y) => x - y).join("|"), minutes])),
        },
    };
    return { jeu, pose };
};
