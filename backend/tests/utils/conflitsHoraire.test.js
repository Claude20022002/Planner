import { conflitsCrees, conflitsDuJour } from "../../services/planning/conflitsHoraire.js";

/**
 * EDT-02 : balayage des occupations d'un jour (conflitsHoraire.js), sur des occupations
 * écrites à la main. Une règle par test ; intervalles bord à bord sans conflit.
 */

const occ = (id, heure_debut, heure_fin, { personnes = [], groupes = [], salles = [], source = "seance" } = {}) => ({
    source,
    id,
    libelle: `S${id}`,
    heure_debut,
    heure_fin,
    personnes,
    groupes,
    salles,
});
const salle = (id_salle, id_campus = 1) => ({ id_salle, id_campus });
const regles = (conflits) => conflits.map((c) => c.regle).sort();

describe("conflitsDuJour", () => {
    test("même enseignant en même temps : un conflit par enseignant commun", () => {
        const conflits = conflitsDuJour([occ(1, "09:00", "10:30", { personnes: [7, 8] }), occ(2, "10:00", "11:00", { personnes: [8, 7] })]);
        expect(conflits.map((c) => c.id_user).sort()).toEqual([7, 8]);
        expect(regles(conflits)).toEqual(["enseignant", "enseignant"]);
    });

    test("même groupe en même temps", () => {
        expect(regles(conflitsDuJour([occ(1, "09:00", "10:30", { groupes: [3] }), occ(2, "10:00", "11:00", { groupes: [3] })]))).toEqual(["groupe"]);
    });

    test("un sous-groupe et son groupe parent en même temps (groupes liés)", () => {
        const lies = new Map([
            [3, [3, 30]],
            [30, [30, 3]],
        ]);
        const occupations = [occ(1, "09:00", "10:30", { groupes: [3] }), occ(2, "10:00", "11:00", { groupes: [30] })];
        expect(regles(conflitsDuJour(occupations, { lies }))).toEqual(["groupe"]);
        expect(conflitsDuJour(occupations)).toEqual([]);
    });

    test("même salle en même temps, réservation comprise", () => {
        const conflits = conflitsDuJour([occ(1, "09:00", "10:30", { salles: [salle(5)] }), occ(2, "10:00", "11:00", { salles: [salle(5)], source: "reservation" })]);
        expect(conflits).toEqual([expect.objectContaining({ regle: "salle", id_salle: 5 })]);
    });

    test("bord à bord : aucun conflit", () => {
        const commun = { personnes: [7], groupes: [3], salles: [salle(5)] };
        expect(conflitsDuJour([occ(1, "09:00", "10:30", commun), occ(2, "10:30", "12:00", commun)])).toEqual([]);
    });

    test("trajet trop court entre deux campus, pour un enseignant commun", () => {
        const trajet = () => 30;
        const occupations = [occ(1, "09:00", "10:30", { personnes: [7], salles: [salle(5, 1)] }), occ(2, "10:45", "12:00", { personnes: [7], salles: [salle(6, 2)] })];
        expect(conflitsDuJour(occupations, { trajet })).toEqual([expect.objectContaining({ regle: "trajet", ecart: 15, necessaire: 30 })]);
        expect(conflitsDuJour(occupations, { trajet: () => 15 })).toEqual([]);
    });

    test("trajet : rien entre deux campus sans personne ni groupe en commun, ni pour une réservation", () => {
        const trajet = () => 30;
        expect(conflitsDuJour([occ(1, "09:00", "10:30", { personnes: [7], salles: [salle(5, 1)] }), occ(2, "10:45", "12:00", { personnes: [8], salles: [salle(6, 2)] })], { trajet })).toEqual([]);
        expect(
            conflitsDuJour([occ(1, "09:00", "10:30", { personnes: [7], salles: [salle(5, 1)] }), occ(2, "10:45", "12:00", { personnes: [7], salles: [salle(6, 2)], source: "reservation" })], { trajet })
        ).toEqual([]);
    });
});

describe("conflitsCrees", () => {
    test("ne garde que les conflits absents de l'état d'avant, quel que soit l'ordre des occupations", () => {
        const a = occ(1, "09:00", "10:30", { personnes: [7], salles: [salle(5)] });
        const b = occ(2, "10:00", "11:00", { personnes: [7], salles: [salle(9)] });
        const avant = conflitsDuJour([a, b]);
        const bApres = { ...b, salles: [salle(5)] };
        const crees = conflitsCrees(avant, conflitsDuJour([bApres, a]));
        expect(crees).toEqual([expect.objectContaining({ regle: "salle", id_salle: 5 })]);
    });
});
