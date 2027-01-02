// Rôle : assemblage des problèmes du studio (EDT-09 P2) : toutes les sources réunies, rangées, et les entités à nommer.
import { tousLesProblemes } from "../../services/planification/problemes/index.js";
import { entitesDesProblemes } from "../../services/planification/problemes/libelles.js";
import { ORDRE_SECTIONS, rangerEnSections } from "../../services/planification/problemes/sections.js";
import { AUJOURDHUI, DATES, indexFictif, seance } from "./jeuFictif.js";

const service = (id_user, role = "principal", statut_service = "accepte") => ({ id_user, role, statut_service });
const enseignement = (id, champs = {}) => ({
    id_enseignement: id, id_periode: 1, heures_prevues: 3, id_cours: 100, groupes: [11], principal: 1000, services: [service(1000)], ...champs,
});

/** Une semaine où chaque source donne au moins un problème. */
const lu = () => ({
    periodes: [{ id_periode: 1, date_debut: "2034-09-04", date_fin: "2035-01-31", nb_semaines: 16 }],
    dates: DATES,
    aujourdhui: AUJOURDHUI,
    enseignements: [
        enseignement(500),
        enseignement(501, { groupes: [12], principal: null, services: [service(1002, "principal", "propose")] }),
        enseignement(502, { groupes: [20], heures_prevues: 1.5, id_cours: 200, principal: 1001, services: [service(1001)] }),
    ],
    seances: [
        { id_affectation: 1, id_enseignement: 500, id_groupe: 11, statut: "planifie", heures: 1.5, date_seance: DATES[0] },
        { id_affectation: 3, id_enseignement: 502, id_groupe: 20, statut: "planifie", heures: 1.5, date_seance: DATES[0] },
    ],
    aReprogrammer: [{ id_affectation: 9, id_enseignement: 500, id_groupe: 11, statut: "a_reprogrammer", date_seance: "2034-12-01" }],
    vacataires: [1002],
    declarants: new Set(),
    demandes: [{ id_demande: 4, statut_demande: "en_attente", id_affectation: 1, id_user_enseignant: 1000, id_groupe: 11, date_seance: DATES[0] }],
});

// Deux séances dans la même salle au même créneau : un conflit
const index = () => indexFictif({ seances: [seance(1), seance(3, { id_groupe: 20, id_enseignement: 502, id_cours: 200, id_user_enseignant: 1001 })] });
const lire = (groupeVisible = () => true) => {
    const connues = new Map([[1, { id_groupe: 11, date_seance: DATES[0] }], [3, { id_groupe: 20, date_seance: DATES[0] }], [9, { id_groupe: 11 }]]);
    return { seanceDe: (id) => connues.get(id), groupeVisible };
};

test("chaque source nourrit sa section, dans l'ordre fixe", () => {
    const { sections, total, bloquants } = rangerEnSections(tousLesProblemes(index(), lu()), lire());
    const cles = sections.map((s) => s.cle);
    expect(cles).toEqual(expect.arrayContaining([
        "seances_en_conflit", "seances_sans_place", "enseignements_sans_enseignant", "disponibilites_manquantes", "demandes_report",
    ]));
    expect(cles).toEqual(ORDRE_SECTIONS.filter((c) => cles.includes(c)));
    expect(total).toBe(sections.reduce((t, s) => t + s.problemes.length, 0));
    expect(bloquants).toBeGreaterThan(0);
});

test("un conflit entre deux filières ne fait qu'un problème", () => {
    const { sections } = rangerEnSections(tousLesProblemes(index(), lu()), lire());
    const conflits = sections.find((s) => s.cle === "seances_en_conflit").problemes;
    expect(conflits).toHaveLength(1);
    expect(conflits[0]).toMatchObject({ code: "conflit_salle", ressource: { type: "salle", id: 1 }, seances: [1, 3] });
});

test("filière 1 seule : la séance de la filière 2 est comptée, pas nommée ; ses problèmes propres disparaissent", () => {
    const { sections } = rangerEnSections(tousLesProblemes(index(), lu()), lire((id) => id !== 20));
    const conflit = sections.find((s) => s.cle === "seances_en_conflit").problemes[0];
    expect(conflit).toMatchObject({ seances: [1], hors_portee: 1 });
    const tous = sections.flatMap((s) => s.problemes);
    expect(tous.some((p) => p.ressource?.type === "enseignement" && p.ressource.id === 502)).toBe(false);
    expect(entitesDesProblemes(sections).seances).not.toContain(3);
    expect(entitesDesProblemes(sections).groupes).not.toContain(20);
});

test("le résultat ne porte ni motif ni coordonnée", () => {
    const texte = JSON.stringify(rangerEnSections(tousLesProblemes(index(), lu()), lire()));
    for (const interdit of ["motif", "email", "telephone", "adresse"]) expect(texte).not.toContain(interdit);
});

test("deux calculs du même jeu donnent les mêmes identifiants", () => {
    const ids = () => rangerEnSections(tousLesProblemes(index(), lu()), lire()).sections.flatMap((s) => s.problemes.map((p) => p.id));
    expect(ids()).toEqual(ids());
});

test("les entités à nommer viennent des ressources, des groupes, des sous-groupes et des séances", () => {
    const { sections } = rangerEnSections(tousLesProblemes(index(), lu()), lire());
    const a = entitesDesProblemes(sections);
    expect(a.salles).toEqual([1]);
    expect(a.enseignants).toEqual(expect.arrayContaining([1000, 1002]));
    expect(a.enseignements).toEqual(expect.arrayContaining([500, 501]));
    expect(a.seances).toEqual(expect.arrayContaining([1, 3, 9]));
    expect(a.groupes).toEqual(expect.arrayContaining([11, 12, 20]));
});
