/**
 * Jeu de données de la semaine (EDT-09, étape 1, `studio/semaine.js`) : forme, horaires du Ramadan,
 * version, absence de données personnelles, et lecture par le module partagé du verdict.
 * Les modèles, le calendrier du Ramadan et les occupations sont simulés : aucune base.
 */
import { jest } from "@jest/globals";
import { Op } from "sequelize";

const lignesSeances = [];
const Affectation = { findAll: jest.fn(async () => lignesSeances) };
const Creneau = { findAll: jest.fn(async () => [CRENEAU]) };
const Groupe = { findAll: jest.fn(async () => GROUPES) };
const lignesEnseignements = [];
const Enseignement = { findAll: jest.fn(async () => lignesEnseignements) };
const Periode = { findAll: jest.fn(async () => [{ id_periode: 7 }]) };
jest.unstable_mockModule("../../models/index.js", () => ({ Affectation, Creneau, Enseignement, EnseignementEnseignant: {}, Groupe, Periode }));

let ramadan = null; // date du Ramadan simulé, ou null
const CRENEAU_RAMADAN = { id_creneau: 50, heure_debut: "09:00:00", heure_fin: "09:45:00", variante: "ramadan" };
jest.unstable_mockModule("../../services/planning/ramadan.js", () => ({
    horairesSurPlage: jest.fn(async () => (creneau, date) => (date === ramadan ? CRENEAU_RAMADAN : creneau)),
}));
const RESERVATION = {
    source: "reservation",
    id: 501,
    libelle: "Titre libre",
    heure_debut: "11:00:00",
    heure_fin: "12:00:00",
    salles: [{ id_salle: 3, id_campus: 1 }],
    personnes: [],
    groupes: [],
};
const occupationsDuJour = jest.fn(async (date) => (date === "2035-01-01" ? [RESERVATION] : []));
jest.unstable_mockModule("../../services/planning/occupations.js", () => ({ occupationsDuJour }));

const CRENEAU = { id_creneau: 1, jour_semaine: "lundi", heure_debut: "09:00:00", heure_fin: "10:00:00", regime: "initiale", rang: 1, variante: "normale" };
const GROUPES = [
    { id_groupe: 1, id_groupe_parent: null, id_filiere: 1 },
    { id_groupe: 2, id_groupe_parent: 1, id_filiere: 1 },
    { id_groupe: 8, id_groupe_parent: null, id_filiere: 2 },
];
const seance = (id, champs = {}) => ({
    id_affectation: id,
    date_seance: "2035-01-01",
    statut: "planifie",
    id_creneau: 1,
    id_salle: 3,
    id_groupe: 1,
    id_user_enseignant: 9,
    id_enseignement: null,
    id_cours: 4,
    updatedAt: new Date("2034-12-01T10:00:00Z"),
    creneau: CRENEAU,
    ...champs,
});

const { construireJeu, datesDeLaSemaine, jeuDeLaSemaine } = await import("../../services/planning/studio/semaine.js");
const { evaluerSurJeu } = await import("../../../shared/planning/verdict/index.js");

beforeEach(() => {
    ramadan = null;
    lignesSeances.splice(0, lignesSeances.length, seance(201), seance(202, { id_enseignement: 41, id_groupe: 8, id_salle: 6 }));
    // 41 a une séance cette semaine ; 43 (période 7) n'en a pas : groupes 2 et 8, co-enseignant 9
    lignesEnseignements.splice(
        0,
        lignesEnseignements.length,
        { id_enseignement: 41, groupes: [{ id_groupe: 8 }], services: [{ id_user: 5 }] },
        { id_enseignement: 43, groupes: [{ id_groupe: 2 }, { id_groupe: 8 }], services: [{ id_user: 9 }] }
    );
});

test("la semaine va du lundi au dimanche, quel que soit le jour donné", () => {
    expect(datesDeLaSemaine("2035-01-04")).toEqual(["2035-01-01", "2035-01-02", "2035-01-03", "2035-01-04", "2035-01-05", "2035-01-06", "2035-01-07"]);
    expect(datesDeLaSemaine("2035-01-07")[0]).toBe("2035-01-01");
});

test("le jeu a la forme que lit le module partagé, heures en HH:MM", async () => {
    const jeu = await jeuDeLaSemaine("2035-01-03");
    expect(jeu.semaine).toEqual({ lundi: "2035-01-01", dimanche: "2035-01-07" });
    expect(jeu.creneaux).toEqual([{ id_creneau: 1, jour_semaine: "lundi", heure_debut: "09:00", heure_fin: "10:00", regime: "initiale" }]);
    expect(jeu.seances[0]).toEqual({
        id_affectation: 201,
        date_seance: "2035-01-01",
        statut: "planifie",
        id_creneau: 1,
        heure_debut: "09:00",
        heure_fin: "10:00",
        id_salle: 3,
        id_groupe: 1,
        id_user_enseignant: 9,
        id_enseignement: null,
        id_cours: 4,
        maj: "2034-12-01T10:00:00.000Z",
    });
    expect(jeu.enseignements).toEqual([
        { id_enseignement: 41, groupes: [8], co_enseignants: [5] },
        { id_enseignement: 43, groupes: [2, 8], co_enseignants: [9] },
    ]);
    expect(jeu.occupations).toEqual([
        { source: "reservation", id: 501, date: "2035-01-01", heure_debut: "11:00", heure_fin: "12:00", salles: [3], personnes: [], groupes: [] },
    ]);
    expect(jeu.horaires).toEqual({});
    expect(occupationsDuJour).toHaveBeenCalledWith("2035-01-01", expect.objectContaining({ sources: ["reservation", "examen"] }));
});

test("ne lit que les séances actives de la semaine, sans colonne de texte libre", async () => {
    await jeuDeLaSemaine("2035-01-01");
    const { where, attributes } = Affectation.findAll.mock.calls.at(-1)[0];
    expect(where.statut).toEqual(["planifie", "confirme", "reporte", "realise"]);
    expect(attributes).not.toContain("lien_visio");
});

test("aucun nom, aucune coordonnée, aucun libellé dans le jeu", async () => {
    const texte = JSON.stringify(await jeuDeLaSemaine("2035-01-01"));
    expect(texte).not.toMatch(/nom|prenom|email|telephone|libelle|titre|lien_visio|Titre libre/i);
});

test("un jour de Ramadan, les séances et les horaires du jour prennent la variante", async () => {
    ramadan = "2035-01-01";
    const jeu = await jeuDeLaSemaine("2035-01-01");
    expect(jeu.horaires).toEqual({ "1|2035-01-01": { heure_debut: "09:00", heure_fin: "09:45" } });
    expect(jeu.seances.map((s) => s.heure_fin)).toEqual(["09:45", "09:45"]);
});

test("la version ne change pas pour les mêmes données, et change dès qu'une séance change", async () => {
    const v1 = (await jeuDeLaSemaine("2035-01-01")).version;
    expect((await jeuDeLaSemaine("2035-01-01")).version).toBe(v1);
    lignesSeances[0] = seance(201, { updatedAt: new Date("2034-12-02T10:00:00Z") });
    expect((await jeuDeLaSemaine("2035-01-01")).version).not.toBe(v1);
});

test("le module partagé lit ce jeu : la promotion, le co-enseignant et la salle sont vus pris", async () => {
    const jeu = await jeuDeLaSemaine("2035-01-01");
    const pose = { date_seance: "2035-01-01", id_creneau: 1, id_salle: 3, id_groupe: 2, id_user_enseignant: 5, id_enseignement: null };
    const { verdict, violations } = evaluerSurJeu(jeu, pose);
    expect(verdict).toBe("impossible");
    expect(violations.map((v) => [v.code, v.id_affectation])).toEqual([
        ["conflit_salle", 201],
        ["conflit_groupe", 201],
        ["conflit_enseignant", 202],
    ]);
    expect(evaluerSurJeu(jeu, { ...pose, id_creneau: 1, date_seance: "2035-01-08" }).violations).toEqual([]);
});

test("les enseignements lus sont ceux des séances de la semaine et ceux des périodes qui la chevauchent", async () => {
    await jeuDeLaSemaine("2035-01-03");
    const periode = Periode.findAll.mock.calls.at(-1)[0].where;
    expect(periode.date_debut[Op.lte]).toBe("2035-01-07");
    expect(periode.date_fin[Op.gte]).toBe("2035-01-01");
    expect(Enseignement.findAll.mock.calls.at(-1)[0].where[Op.or]).toEqual([{ id_enseignement: [41] }, { id_periode: [7] }]);
});

test("une pose d'un enseignement sans séance cette semaine garde ses co-enseignants et ses groupes", async () => {
    const jeu = await jeuDeLaSemaine("2035-01-01");
    // Groupe 7 seul, enseignant 11 : rien ne gêne ; avec l'enseignement 43, le co-enseignant 9 et le groupe 8 sont pris
    const pose = { date_seance: "2035-01-01", id_creneau: 1, id_salle: 9, id_groupe: 7, id_user_enseignant: 11, id_enseignement: null };
    expect(evaluerSurJeu(jeu, pose).violations).toEqual([]);
    const avec = evaluerSurJeu(jeu, { ...pose, id_enseignement: 43 }).violations.map((v) => [v.code, v.id_affectation]);
    expect(avec).toEqual(expect.arrayContaining([["conflit_enseignant", 201], ["conflit_groupe", 202]]));
});

test("la version change quand un co-enseignant ou un groupe d'un enseignement change, sans toucher la séance", async () => {
    const v1 = (await jeuDeLaSemaine("2035-01-01")).version;
    lignesEnseignements[0] = { ...lignesEnseignements[0], services: [{ id_user: 5 }, { id_user: 11 }] };
    const v2 = (await jeuDeLaSemaine("2035-01-01")).version;
    expect(v2).not.toBe(v1);
    lignesEnseignements[0] = { ...lignesEnseignements[0], groupes: [{ id_groupe: 8 }, { id_groupe: 2 }] };
    expect((await jeuDeLaSemaine("2035-01-01")).version).not.toBe(v2);
});

test("construireJeu sans Ramadan ni occupation garde les horaires du créneau", () => {
    const dates = datesDeLaSemaine("2035-01-01");
    const jeu = construireJeu({ dates, seances: [seance(1)], creneaux: [CRENEAU], groupes: [], enseignements: [], occupations: [] });
    expect(jeu.seances[0]).toMatchObject({ heure_debut: "09:00", heure_fin: "10:00" });
    expect(jeu.horaires).toEqual({});
});
