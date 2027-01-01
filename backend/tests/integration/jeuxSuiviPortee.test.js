// Suivi d'un jeu : dans un même module, chacun voit les étudiants de ses classes.
import { resetDatabase, closeDatabase, createUser, createPlanningFixture, loginAs } from "./helpers/testApp.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { remplacerRoles } from "../../services/habilitations/attribution.js";
import { Affectation, AnneeUniversitaire, Appartenir, CoursComposante, Enseignement, EnseignementEnseignant, Groupe, Periode, ResponsableFiliere } from "../../models/index.js";

const comptes = {};
let url;

beforeAll(async () => {
    await resetDatabase();
    const admin = await createUser("admin");
    for (const nom of ["prof", "collegue", "assistant", "remplacant", "responsable", "sansClasse", "horsModule", "intervenant"]) comptes[nom] = await createUser("enseignant");
    comptes.amina = await createUser("etudiant", { prenom: "Amina" });
    comptes.ines = await createUser("etudiant", { prenom: "Ines" });
    comptes.karim = await createUser("etudiant", { prenom: "Karim" });
    const { cours, filiere, groupe, autreGroupe, affectation } = await createPlanningFixture({ admin, enseignant: comptes.prof, etudiant: comptes.amina });
    const td = await Groupe.create({ nom_groupe: "TD1", niveau: "3A", effectif: 12, annee_scolaire: groupe.annee_scolaire, id_filiere: filiere.id_filiere, id_groupe_parent: groupe.id_groupe, type_groupe: "td" });
    await Appartenir.bulkCreate([{ id_user_etudiant: comptes.ines.id_user, id_groupe: td.id_groupe }, { id_user_etudiant: comptes.karim.id_user, id_groupe: autreGroupe.id_groupe }]);

    const annee = await AnneeUniversitaire.create({ libelle: "2026-2027", date_debut: "2026-09-01", date_fin: "2027-07-31", active: true });
    const periode = await Periode.create({ id_annee: annee.id_annee, code: "S1", date_debut: "2026-09-14", date_fin: "2027-01-22", nb_semaines: 15 });
    const composante = await CoursComposante.create({ id_cours: cours.id_cours, type: "TD", volume_heures: 21, niveau_groupe: "promotion" });
    // Un même module : une classe pour le prof, une pour son collègue, un sous-groupe pour l'assistant, aucune pour le dernier
    for (const [compte, classes] of [["prof", [groupe]], ["collegue", [autreGroupe]], ["intervenant", [autreGroupe]], ["assistant", [td]], ["sansClasse", []]]) {
        const enseignement = await Enseignement.create({ id_composante: composante.id_composante, id_periode: periode.id_periode, heures_prevues: 21 });
        await enseignement.setGroupes(classes.map((c) => c.id_groupe));
        await EnseignementEnseignant.create({ id_enseignement: enseignement.id_enseignement, id_user: comptes[compte].id_user, role: "principal", statut_service: "accepte" });
    }
    // Le remplaçant n'a pas de service : une séance de la classe du prof, à son emploi du temps
    const { id_affectation: _id, ...seance } = affectation.get({ plain: true });
    const suivante = new Date(`${String(seance.date_seance).slice(0, 10)}T12:00:00Z`);
    suivante.setUTCDate(suivante.getUTCDate() + 7);
    await Affectation.create({ ...seance, date_seance: suivante.toISOString().slice(0, 10), id_user_enseignant: comptes.remplacant.id_user });
    await ResponsableFiliere.create({ id_user: comptes.responsable.id_user, id_filiere: filiere.id_filiere });
    await remplacerRoles(admin, comptes.intervenant.id_user, { roles: ["intervenant"] });
    url = `/api/jeux/terminal-linux/modules/${cours.id_cours}/suivi`;
}, 120000);
beforeEach(resetRateLimiters);
afterAll(closeDatabase);

test.each([
    ["prof", ["Amina", "Ines"]],
    ["collegue", ["Karim"]],
    ["intervenant", ["Karim"]],
    ["assistant", ["Ines"]],
    ["remplacant", ["Amina", "Ines"]],
    ["responsable", ["Amina", "Ines", "Karim"]],
    ["sansClasse", []],
])("%s voit %j", async (compte, attendus) => {
    const res = await (await loginAs(comptes[compte])).get(url);
    expect(res.status).toBe(200);
    expect(res.body.etudiants.map((e) => e.prenom).sort()).toEqual(attendus);
});

test("prof d'un autre module : le même 404 qu'un module absent ; étudiant : 403", async () => {
    const autre = await loginAs(comptes.horsModule);
    const refus = await autre.get(url);
    expect(refus.status).toBe(404);
    expect(refus.body).toEqual((await autre.get("/api/jeux/terminal-linux/modules/999999/suivi")).body);
    expect((await (await loginAs(comptes.amina)).get(url)).status).toBe(403);
});
