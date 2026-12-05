/** Contrôles SQL et HTTP de l'étape 3, avec un placement Timefold simulé. */
import { jest } from "@jest/globals";
import { bornesSalle, evaluerCapaciteSalle, lireMargeSalle } from "../../services/planning/capaciteSalle.js";

let active = false;
jest.unstable_mockModule("../../services/planning/capaciteSalle.js", () => ({
    bornesSalle,
    evaluerCapaciteSalle,
    lireMargeSalle: (options) => lireMargeSalle({ ...options, active }),
}));

const { resetDatabase, closeDatabase, createUser, createPlanningFixture, loginAs } = await import("./helpers/testApp.js");
const { resetRateLimiters } = await import("../../middleware/rateLimiterMiddleware.js");
const { Affectation, AnneeUniversitaire, CoursComposante, Creneau, Enseignant, Enseignement, EnseignementEnseignant, Periode, Salle } = await import("../../models/index.js");
const { validerAffectation } = await import("../../services/planning/affectationRules.js");
const { construireProbleme, pourLeSolveur } = await import("../../services/generation/timefold/probleme.js");
const { deployerSemaineType } = await import("../../services/generation/timefold/deploiement.js");
const { aCorriger } = await import("../../services/generation/timefold/rapport.js");

const lundi = "2035-01-01";
const lundiSuivant = "2035-01-08";
const plage = (date) => ({ date_debut: date, date_fin: date });
let admin;
let client;
let ref;
let periode;
let enseignement;
let seance;
let source;
let petiteSalle;
let suivant;

beforeAll(async () => {
    await resetDatabase();
    admin = await createUser("admin");
    const prof = await createUser("enseignant");
    await Enseignant.update({ statut: "permanent" }, { where: { id_user: prof.id_user } });
    client = await loginAs(admin);
    ref = await createPlanningFixture();
    const { salle, creneau, cours, groupe } = ref;
    await salle.update({ marge_places: 1 });
    await creneau.update({ rang: 1 });
    suivant = await Creneau.create({ jour_semaine: "lundi", heure_debut: "11:00", heure_fin: "12:00", duree_minutes: 60, rang: 2 });
    const memeType = { type_salle: salle.type_salle, id_campus: salle.id_campus };
    source = await Salle.create({ ...memeType, nom_salle: "Salle en travaux", capacite: 60, disponible: false });
    for (let i = 1; i <= 3; i += 1) {
        petiteSalle = await Salle.create({ ...memeType, nom_salle: `Salle trop petite ${i}`, capacite: 20 + i });
    }
    const annee = await AnneeUniversitaire.create({ libelle: "2034-2035", date_debut: "2034-09-01", date_fin: "2035-07-31", active: true });
    periode = await Periode.create({ id_annee: annee.id_annee, code: "S1", date_debut: lundi, date_fin: "2035-01-06", nb_semaines: 1 });
    const composante = await CoursComposante.create({ id_cours: cours.id_cours, type: "CM", volume_heures: 3, niveau_groupe: "promotion", creneaux_par_seance: 2 });
    enseignement = await Enseignement.create({ id_composante: composante.id_composante, id_periode: periode.id_periode, heures_prevues: 2.7 });
    await enseignement.setGroupes([groupe.id_groupe]);
    await EnseignementEnseignant.create({ id_enseignement: enseignement.id_enseignement, id_user: prof.id_user, role: "principal", statut_service: "accepte" });
    seance = { id_creneau: creneau.id_creneau, id_salle: salle.id_salle, id_groupe: groupe.id_groupe, id_user_enseignant: prof.id_user, id_cours: cours.id_cours, date_seance: lundi };
    await Affectation.create({ ...seance, statut: "planifie", id_salle: source.id_salle, date_seance: lundiSuivant, id_user_admin: admin.id_user });
});
afterAll(closeDatabase);
beforeEach(resetRateLimiters);
afterEach(() => { active = false; jest.restoreAllMocks(); });

test.each([
    { active: false, effectif: 40, admis: true, depassement: false },
    { active: false, effectif: 41, admis: false, depassement: false },
    { active: true, effectif: 40, admis: true, depassement: false },
    { active: true, effectif: 41, admis: true, depassement: true },
])("marge active=$active et effectif=$effectif", async (cas) => {
    active = cas.active;
    const { salle, groupe, creneau } = ref;
    await groupe.update({ effectif: cas.effectif });
    const { violations } = await validerAffectation(seance);
    const capacite = violations.filter(({ code }) => ["capacite", "marge_capacite"].includes(code));
    if (cas.depassement) {
        expect(capacite).toEqual([expect.objectContaining({ code: "marge_capacite", bloquant: false, exces: 1, exces_pct: 2 })]);
    } else {
        expect(capacite).toEqual(cas.admis ? [] : [{ code: "capacite", bloquant: true, message: `41 étudiants pour 40 places en ${salle.nom_salle}` }]);
    }

    const assistant = await client.send("post", "/api/imprevus/assistant/seances", { ...seance, id_salle: null, ...plage(lundi) });
    expect(assistant.status).toBe(200);
    expect(assistant.body.propositions.some((p) => p.id_salle === salle.id_salle)).toBe(cas.admis);

    const lectureSalle = jest.spyOn(Salle, "findByPk");
    const replis = await client.send("post", `/api/imprevus/salles/${source.id_salle}/reloger`, plage(lundiSuivant));
    expect(replis.status).toBe(200);
    expect(replis.body.seances.map((r) => r.salle_proposee?.id_salle ?? null)).toEqual([cas.admis ? salle.id_salle : null]);
    expect(lectureSalle.mock.calls.some(([id]) => Number(id) === petiteSalle.id_salle)).toBe(false);
    lectureSalle.mockRestore();

    const suggestions = await client.send("post", "/api/emplois-du-temps/generer", { ...seance, ...plage(lundi) });
    expect(suggestions.status).toBe(200);
    expect(suggestions.body.suggestions.some((s) => s.salle.id_salle === salle.id_salle)).toBe(cas.admis);

    const reservation = await client.send("post", "/api/imprevus/assistant/reservations", { id_salle: salle.id_salle, participants: [{ id_groupe: groupe.id_groupe }], ...plage(lundi) });
    expect(reservation.status).toBe(200);
    expect(reservation.body.propositions.some((p) => p.id_salle === salle.id_salle)).toBe(cas.effectif === 40);

    const { probleme, index } = await construireProbleme({ id_periode: periode.id_periode });
    const salleNode = probleme.salles.find((s) => s.id === salle.id_salle);
    expect(salleNode.limite).toBe(cas.active ? 41 : 40);
    expect(salleNode.limite >= cas.effectif).toBe(cas.admis);
    expect(pourLeSolveur(probleme).salles.find((s) => s.id === salle.id_salle)).toEqual({
        id: salle.id_salle, nom: salle.nom_salle, capacite: 40, type: salle.type_salle, equipements: [], campusId: salle.id_campus,
        tolerance: cas.active ? { relative_pct: null, places: 1 } : null, hard_cap: null,
    });

    const resultat = await deployerSemaineType({
        periode, index, user: admin, libelle: "Marge simulée",
        placements: [{ id: `e${enseignement.id_enseignement}-1`, creneauId: creneau.id_creneau, salleId: salle.id_salle }],
    });
    const parVersion = { id_snapshot: resultat.snapshot.id_snapshot };
    try {
        expect(resultat.creees).toBe(cas.admis ? 2 : 0);
        expect(resultat.enseignements[0].complet).toBe(cas.admis);
        const creees = await Affectation.findAll({ where: parVersion, order: [["id_creneau", "ASC"]] });
        expect(creees.map((s) => s.id_creneau)).toEqual(cas.admis ? [creneau.id_creneau, suivant.id_creneau] : []);
        expect(aCorriger(resultat).filter((p) => p.type === "marge_capacite")).toHaveLength(cas.depassement ? 1 : 0);
    } finally {
        await Affectation.destroy({ where: parVersion });
    }
});

test("création, modification et import enregistrent les deux champs ; une colonne absente ne les efface pas", async () => {
    const saisie = { nom_salle: "Salle via API", type_salle: "Salle de cours", id_campus: ref.salle.id_campus, capacite: 30, marge_places: 7, capacite_max: 31 };
    const creation = await client.send("post", "/api/salles", saisie);
    expect(creation.status).toBe(201);
    const id = creation.body.salle.id_salle;
    expect(await Salle.findByPk(id)).toMatchObject({ marge_places: 7, capacite_max: 31 });
    const modification = await client.send("put", `/api/salles/${id}`, { ...saisie, marge_places: 0, capacite_max: 29 });
    expect(modification.status).toBe(200);
    expect(await Salle.findByPk(id)).toMatchObject({ marge_places: 0, capacite_max: 29 });
    const sansColonnes = { ...saisie };
    delete sansColonnes.marge_places;
    delete sansColonnes.capacite_max;
    const resultat = await client.send("post", "/api/salles/import", { salles: [{ ...sansColonnes, campus: "N" }] });
    expect(resultat.status).toBe(200);
    expect(await Salle.findByPk(id)).toMatchObject({ marge_places: 0, capacite_max: 29 });
    const illegal = await client.send("post", "/api/salles/import", { salles: [{ ...saisie, campus: "N", capacite_max: 0 }] });
    expect(illegal.status).toBe(400);
    expect(await Salle.findByPk(id)).toMatchObject({ capacite_max: 29 });
});
