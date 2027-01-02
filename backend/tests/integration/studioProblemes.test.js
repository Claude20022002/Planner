// EDT-09 P2, plan § 8 : GET /api/studio-planification/problemes sur la base de test. Forme du résultat, 400,
// 403 hors rôle, portée de filière (une séance d'une autre filière comptée, jamais nommée), aucune ligne écrite,
// aucun motif, parité des heures avec suiviModules, durée. Données fictives seulement.
import {
    AnneeUniversitaire, Affectation, CoursComposante, DemandeReport, Enseignant, Enseignement, EnseignementEnseignant,
    HistoriqueAffectation, Notification, Periode,
} from "../../models/index.js";
import { remplacerRoles } from "../../services/habilitations/attribution.js";
import { suiviModules } from "../../services/planning/suivi.js";
import { decale } from "./helpers/semaineAssistant.js";
import { closeDatabase, containsPasswordHash, createPlanningFixture, createUser, loginAs, resetDatabase } from "./helpers/testApp.js";

const ROUTE = "/api/studio-planification/problemes";
const MOTIF = "Motif fictif à ne jamais montrer";
let admin, a, b, semaine, enseignement, periode;

beforeAll(async () => {
    await resetDatabase();
    admin = await createUser("admin");
    const enseignant = await createUser("enseignant");
    const vacataire = await createUser("enseignant");
    await Enseignant.update({ statut: "vacataire" }, { where: { id_user: vacataire.id_user } });
    a = await createPlanningFixture({ admin, enseignant });
    b = await createPlanningFixture({ admin, enseignant: await createUser("enseignant") });
    semaine = String(a.affectation.date_seance).slice(0, 10);

    const annee = await AnneeUniversitaire.create({ libelle: "Année fictive", date_debut: decale(semaine, -90), date_fin: decale(semaine, 200), active: true });
    periode = await Periode.create({ id_annee: annee.id_annee, code: "S1", date_debut: decale(semaine, -30), date_fin: decale(semaine, 60), nb_semaines: 13 });
    const composante = await CoursComposante.create({ id_cours: a.cours.id_cours, type: "TD", volume_heures: 21, niveau_groupe: "promotion" });
    enseignement = await Enseignement.create({ id_composante: composante.id_composante, id_periode: periode.id_periode, heures_prevues: 21 });
    await enseignement.setGroupes([a.groupe.id_groupe]);
    await EnseignementEnseignant.bulkCreate([
        { id_enseignement: enseignement.id_enseignement, id_user: enseignant.id_user, role: "principal", statut_service: "accepte" },
        { id_enseignement: enseignement.id_enseignement, id_user: vacataire.id_user, role: "co_enseignant", statut_service: "accepte" },
    ]);
    await a.affectation.update({ id_enseignement: enseignement.id_enseignement });
    // La séance de l'autre filière dans la même salle, au même créneau : un conflit entre deux filières
    await b.affectation.update({ id_salle: a.salle.id_salle, id_creneau: a.creneau.id_creneau, date_seance: semaine });
    await DemandeReport.create({
        motif: MOTIF, nouvelle_date: decale(semaine, 7), statut_demande: "en_attente",
        id_user_enseignant: enseignant.id_user, id_affectation: a.affectation.id_affectation,
    });
});

afterAll(closeDatabase);

const connecter = async (roles, portees = []) => {
    const compte = await createUser("enseignant");
    await remplacerRoles(admin, compte.id_user, { roles, portees });
    return loginAs(compte);
};
const ecole = () => connecter(["resp_planification"], [{ role: "resp_planification", type: "ecole" }]);
const section = (corps, cle) => corps.sections.find((s) => s.cle === cle);

test.each([[{}], [{ semaine: "2035-02-30" }], [{ semaine: "2035-13-45" }], [{ semaine: "lundi" }]])("400 VUE_INVALIDE pour %p", async (query) => {
    const res = await (await ecole()).get(ROUTE).query(query);
    expect(res.status).toBe(400);
    expect(res.body.code).toBe("VUE_INVALIDE");
});

test.each(["intervenant", "vie_scolaire"])("%s reçoit 403", async (role) => {
    expect((await (await connecter([role])).get(ROUTE).query({ semaine })).status).toBe(403);
});

test("portée école : sections, comptes, libellés ; ni motif ni mot de passe", async () => {
    const { status, body } = await (await ecole()).get(ROUTE).query({ semaine });
    expect(status).toBe(200);
    expect(body).toMatchObject({ semaine: expect.any(String), calcule_le: expect.any(String), total: expect.any(Number) });
    expect(body.periodes.map((p) => p.id_periode)).toContain(periode.id_periode);
    const conflit = section(body, "seances_en_conflit").problemes[0];
    expect(conflit).toMatchObject({ code: "conflit_salle", ressource: { type: "salle", id: a.salle.id_salle }, hors_portee: 0 });
    expect(conflit.seances.sort()).toEqual([a.affectation.id_affectation, b.affectation.id_affectation].sort());
    expect(conflit.corrections[0]).toMatchObject({ action: "ouvrir_tableau", cible: { date: semaine, regrouper: "salle" } });
    for (const cle of ["seances_sans_place", "disponibilites_manquantes", "demandes_report"]) expect(section(body, cle)).toBeDefined();
    expect(body.bloquants).toBeGreaterThanOrEqual(2);
    expect(body.libelles.salles[a.salle.id_salle].nom).toBe(a.salle.nom_salle);
    expect(JSON.stringify(body)).not.toContain(MOTIF);
    expect(containsPasswordHash(body)).toBe(false);
});

test("portée de filière : la séance de l'autre filière est comptée, jamais nommée", async () => {
    const client = await connecter(["resp_planification"], [{ role: "resp_planification", type: "filiere", id_filiere: a.filiere.id_filiere }]);
    const { status, body } = await client.get(ROUTE).query({ semaine });
    expect(status).toBe(200);
    const conflit = section(body, "seances_en_conflit").problemes[0];
    expect(conflit).toMatchObject({ seances: [a.affectation.id_affectation], hors_portee: 1 });
    expect(body.libelles.groupes[b.groupe.id_groupe]).toBeUndefined();
    expect(body.libelles.seances[b.affectation.id_affectation]).toBeUndefined();
    expect(JSON.stringify(body)).not.toContain(b.groupe.nom_groupe);

    const autre = await connecter(["resp_planification"], [{ role: "resp_planification", type: "filiere", id_filiere: b.filiere.id_filiere }]);
    const vue = (await autre.get(ROUTE).query({ semaine })).body;
    expect(JSON.stringify(vue)).not.toContain(a.groupe.nom_groupe);
    expect(section(vue, "demandes_report")).toBeUndefined();
});

test("rien n'est écrit, aucune notification", async () => {
    const compter = () => Promise.all([Affectation, DemandeReport, HistoriqueAffectation, Notification].map((m) => m.count()));
    const client = await ecole();
    const avant = await compter();
    await client.get(ROUTE).query({ semaine }).expect(200);
    expect(await compter()).toEqual(avant);
});

test("heures sans place : les mêmes que le « non planifié » de suiviModules", async () => {
    const { body } = await (await ecole()).get(ROUTE).query({ semaine });
    const [suivi] = await suiviModules({ id_periode: periode.id_periode, user: admin });
    const probleme = section(body, "seances_sans_place").problemes.find((p) => p.ressource.id === enseignement.id_enseignement);
    expect(suivi.non_planifie).toBeGreaterThan(0);
    expect(probleme.heures).toBe(suivi.non_planifie);
});

test("durée : moins d'une seconde par calcul sur la semaine de test", async () => {
    const client = await ecole();
    const durees = [];
    for (let i = 0; i < 5; i += 1) {
        const debut = performance.now();
        await client.get(ROUTE).query({ semaine }).expect(200);
        durees.push(performance.now() - debut);
    }
    expect(Math.max(...durees)).toBeLessThan(1000);
});
