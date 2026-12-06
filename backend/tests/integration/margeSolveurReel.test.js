/**
 * Essai de bout en bout de la marge (MOT-14, étape 4) : problème construit, vrai solveur Timefold, déploiement.
 * Lancé à la main seulement (SOLVER_REEL=1 et SOLVER_URL vers un solveur démarré) : la CI n'a pas de solveur ici.
 */
import { jest } from "@jest/globals";
import { bornesSalle, evaluerCapaciteSalle, lireMargeSalle } from "../../services/planning/capaciteSalle.js";

let active = false;
jest.unstable_mockModule("../../services/planning/capaciteSalle.js", () => ({
    bornesSalle,
    evaluerCapaciteSalle,
    lireMargeSalle: (options) => lireMargeSalle({ ...options, active }),
}));

const { resetDatabase, closeDatabase, createUser, createPlanningFixture } = await import("./helpers/testApp.js");
const { Affectation, AnneeUniversitaire, CoursComposante, Creneau, Enseignant, Enseignement, EnseignementEnseignant, Periode, Salle } = await import("../../models/index.js");
const { construireProbleme, pourLeSolveur } = await import("../../services/generation/timefold/probleme.js");
const { attendreSolution, lancerCalcul } = await import("../../services/generation/timefold/solveurClient.js");
const { deployerSemaineType } = await import("../../services/generation/timefold/deploiement.js");
const { aCorriger } = await import("../../services/generation/timefold/rapport.js");

const decrire = process.env.SOLVER_REEL === "1" ? describe : describe.skip;
let admin;
let ref;
let periode;

decrire("marge de capacité avec le vrai solveur", () => {
    beforeAll(async () => {
        await resetDatabase();
        admin = await createUser("admin");
        const prof = await createUser("enseignant");
        await Enseignant.update({ statut: "permanent" }, { where: { id_user: prof.id_user } });
        ref = await createPlanningFixture();
        const { salle, creneau, cours, groupe } = ref;
        // Une seule salle assez grande (40 places, une de marge) ; les autres sont trop petites ou fermées
        await salle.update({ marge_places: 1 });
        await creneau.update({ rang: 1 });
        await Creneau.create({ jour_semaine: "lundi", heure_debut: "11:00", heure_fin: "12:00", duree_minutes: 60, rang: 2 });
        const memeType = { type_salle: salle.type_salle, id_campus: salle.id_campus };
        await Salle.create({ ...memeType, nom_salle: "Salle en travaux", capacite: 60, disponible: false });
        for (let i = 1; i <= 3; i += 1) await Salle.create({ ...memeType, nom_salle: `Salle trop petite ${i}`, capacite: 20 + i });
        const annee = await AnneeUniversitaire.create({ libelle: "2034-2035", date_debut: "2034-09-01", date_fin: "2035-07-31", active: true });
        periode = await Periode.create({ id_annee: annee.id_annee, code: "S1", date_debut: "2035-01-01", date_fin: "2035-01-06", nb_semaines: 1 });
        const composante = await CoursComposante.create({ id_cours: cours.id_cours, type: "CM", volume_heures: 3, niveau_groupe: "promotion", creneaux_par_seance: 2 });
        const enseignement = await Enseignement.create({ id_composante: composante.id_composante, id_periode: periode.id_periode, heures_prevues: 2.7 });
        await enseignement.setGroupes([groupe.id_groupe]);
        await EnseignementEnseignant.create({ id_enseignement: enseignement.id_enseignement, id_user: prof.id_user, role: "principal", statut_service: "accepte" });
        await groupe.update({ effectif: 41 });
    });
    afterAll(closeDatabase);
    afterEach(() => { active = false; });

    test.each([
        { marge: true, creees: 2, depassements: 1 },
        { marge: false, creees: 0, depassements: 0 },
    ])("41 étudiants, salle de 40 avec une place de marge, marge active : $marge", async ({ marge, creees, depassements }) => {
        active = marge;
        const { probleme, index } = await construireProbleme({ id_periode: periode.id_periode, dureeSecondes: 5 });
        const envoyee = pourLeSolveur(probleme).salles.find((s) => s.id === ref.salle.id_salle);
        expect(envoyee.tolerance).toEqual(marge ? { relative_pct: null, places: 1 } : null);
        const { id } = await lancerCalcul(pourLeSolveur(probleme));
        const etat = await attendreSolution(id, { dureeSecondes: 5, intervalleMs: 500 });
        if (marge) expect(etat.lecons.map((l) => l.salleId)).toEqual([ref.salle.id_salle]);

        const resultat = await deployerSemaineType({ periode, index, user: admin, libelle: "Marge, vrai solveur", placements: etat.lecons });
        const parVersion = { id_snapshot: resultat.snapshot.id_snapshot };
        try {
            expect(resultat.creees).toBe(creees);
            expect(aCorriger(resultat).filter((p) => p.type === "marge_capacite")).toHaveLength(depassements);
        } finally {
            await Affectation.destroy({ where: parVersion });
        }
    }, 60_000);
});
