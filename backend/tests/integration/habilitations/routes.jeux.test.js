// ADM-01, lot c3d, annexe R209 à R219 (jeux) : un seul droit nommé, `jeux.jouer`, ouvert à
// l'enseignant, à l'intervenant et à l'étudiant. Un compte sans ce droit reçoit 403 DROIT_REQUIS ;
// l'objet reste contrôlé dans services/jeux : l'élève ne propose pas de jeu et ne lit pas le suivi
// d'un module, et un animateur hors de ses classes reçoit 404, comme pour un module inexistant.
import { resetDatabase, closeDatabase, createUser, createPlanningFixture, loginAs } from "../helpers/testApp.js";
import { resetRateLimiters } from "../../../middleware/rateLimiterMiddleware.js";
import { AnneeUniversitaire, Cours, CoursComposante, Enseignement, EnseignementEnseignant, JeuModule, Periode } from "../../../models/index.js";
import { remplacerRoles } from "../../../services/habilitations/attribution.js";
import { defisLinux } from "../../../../shared/terminal/jeu.js";

let admin;
let scolarite;
let enseignant;
let intervenant;
let autreEnseignant;
let eleve;
let fixture;
let autreModule;
let clients;

/** Commandes qui résolvent un défi (sa solution, une commande par ligne). */
const solution = (id) => defisLinux("en").find((d) => d.id === id).solution.split("\n");

/**
 * Un cas par ligne de l'annexe, joué par chaque rôle admis. Les statuts 200/201 dépendent de ce
 * qu'un premier passage a déjà créé (proposition, réussite) : les deux sont admis.
 */
const LIGNES = [
    { r: "R209", methode: "get", chemin: () => "/api/jeux", attendu: { enseignant: [200], intervenant: [200], eleve: [200] } },
    { r: "R210", methode: "get", chemin: () => "/api/jeux/historique", attendu: { enseignant: [200], intervenant: [200], eleve: [403] } },
    { r: "R211", methode: "put", chemin: () => "/api/jeux/profil", corps: () => ({ avatar: "male-d" }), attendu: { enseignant: [200], intervenant: [200], eleve: [200] } },
    { r: "R212", methode: "get", chemin: () => "/api/jeux/terminal-linux/progression", attendu: { enseignant: [200], intervenant: [200], eleve: [200] } },
    { r: "R213", methode: "post", chemin: () => "/api/jeux/terminal-linux/defis/orientation-01/reussite", corps: () => ({ indices: 0, commandes: solution("orientation-01") }), attendu: { enseignant: [200, 201], intervenant: [200, 201], eleve: [200, 201] } },
    { r: "R214", methode: "post", chemin: () => "/api/jeux/robot-route/defis/robot-01/essais", corps: () => ({ reponse: { programme: "EEESSS" } }), attendu: { enseignant: [200, 201], intervenant: [200, 201], eleve: [200, 201] } },
    { r: "R215", methode: "post", chemin: () => "/api/jeux/robot-route/defis/robot-02/solution", corps: () => ({}), attendu: { enseignant: [200], intervenant: [200], eleve: [200] } },
    { r: "R216", methode: "get", chemin: () => "/api/jeux/terminal-linux/modules", attendu: { enseignant: [200], intervenant: [200], eleve: [200] } },
    { r: "R217", methode: "post", chemin: () => "/api/jeux/terminal-linux/modules", corps: () => ({ id_cours: autreModule.id_cours }), attendu: { enseignant: [200, 201], intervenant: [200, 201], eleve: [403] } },
    { r: "R218", methode: "delete", chemin: () => `/api/jeux/terminal-linux/modules/${autreModule.id_cours}`, attendu: { enseignant: [200], intervenant: [200], eleve: [403] } },
    { r: "R219", methode: "get", chemin: () => `/api/jeux/terminal-linux/modules/${fixture.cours.id_cours}/suivi`, attendu: { enseignant: [200], intervenant: [200], eleve: [403] } },
];

/** Statut attendu, le corps dans le message : deux refus se ressemblent (403 de rôle, 403 d'objet). */
const attendreStatut = (res, attendus, libelle) => {
    if (!attendus.includes(res.status)) throw new Error(`${libelle} : ${res.status} ${JSON.stringify(res.body)} (attendu ${attendus.join(" ou ")})`);
};

/** Requête d'une ligne d'annexe ; les écritures passent par client.send (jeton CSRF). */
const requete = (client, ligne) => (ligne.methode === "get"
    ? client.get(ligne.chemin())
    : client.send(ligne.methode, ligne.chemin(), ligne.corps ? ligne.corps() : {}));

beforeAll(async () => {
    await resetDatabase();
    admin = await createUser("admin");
    scolarite = await createUser("enseignant");
    enseignant = await createUser("enseignant");
    intervenant = await createUser("enseignant");
    autreEnseignant = await createUser("enseignant");
    eleve = await createUser("etudiant");
    fixture = await createPlanningFixture({ admin, enseignant, etudiant: eleve });

    // Le module de l'enseignant : composante, enseignement, groupe, et les deux animateurs
    const annee = await AnneeUniversitaire.create({ libelle: "2026-2027", date_debut: "2026-09-01", date_fin: "2027-07-31", active: true });
    const periode = await Periode.create({ id_annee: annee.id_annee, code: "S1", date_debut: "2026-09-14", date_fin: "2027-01-22", nb_semaines: 15 });
    const composante = await CoursComposante.create({ id_cours: fixture.cours.id_cours, type: "TP", volume_heures: 21, niveau_groupe: "promotion" });
    const enseignement = await Enseignement.create({ id_composante: composante.id_composante, id_periode: periode.id_periode, heures_prevues: 21 });
    await enseignement.setGroupes([fixture.groupe.id_groupe]);
    await EnseignementEnseignant.bulkCreate([
        { id_enseignement: enseignement.id_enseignement, id_user: enseignant.id_user, role: "principal", statut_service: "accepte" },
        { id_enseignement: enseignement.id_enseignement, id_user: intervenant.id_user, role: "principal", statut_service: "accepte" },
    ]);

    // Un second module, pour y proposer un jeu (R217) sans que ce soit déjà fait
    autreModule = await Cours.create({ code_cours: "RES-P9", nom_cours: "Réseaux", niveau: "3A", volume_horaire: 20, type_cours: "CM", semestre: "S1", id_filiere: fixture.filiere.id_filiere });
    const autreComposante = await CoursComposante.create({ id_cours: autreModule.id_cours, type: "CM", volume_heures: 20, niveau_groupe: "promotion" });
    const autreEnseignement = await Enseignement.create({ id_composante: autreComposante.id_composante, id_periode: periode.id_periode, heures_prevues: 20 });
    await autreEnseignement.setGroupes([fixture.groupe.id_groupe]);
    await EnseignementEnseignant.bulkCreate([
        { id_enseignement: autreEnseignement.id_enseignement, id_user: enseignant.id_user, role: "principal", statut_service: "accepte" },
        { id_enseignement: autreEnseignement.id_enseignement, id_user: intervenant.id_user, role: "principal", statut_service: "accepte" },
    ]);

    // Les deux jeux du module suivi par l'élève : c'est ce qui les lui ouvre (R212 à R215)
    await JeuModule.bulkCreate([
        { code_jeu: "terminal-linux", id_cours: fixture.cours.id_cours, id_user_auteur: enseignant.id_user },
        { code_jeu: "robot-route", id_cours: fixture.cours.id_cours, id_user_auteur: enseignant.id_user },
    ]);

    // Un rôle du personnel sans le droit, à côté de l'administrateur (huit rôles, aucun `jeux.jouer`)
    await remplacerRoles(admin, scolarite.id_user, { roles: ["scolarite"] });
    await remplacerRoles(admin, intervenant.id_user, { roles: ["intervenant"] });

    clients = {
        admin: await loginAs(admin),
        scolarite: await loginAs(scolarite),
        enseignant: await loginAs(enseignant),
        intervenant: await loginAs(intervenant),
        eleve: await loginAs(eleve),
    };
});
afterAll(closeDatabase);
beforeEach(resetRateLimiters);

describe("Annexe R209 à R219 : le droit jeux.jouer", () => {
    test.each(LIGNES)("$r — $methode : l'enseignant, l'intervenant et l'élève passent", async (ligne) => {
        for (const role of ["enseignant", "intervenant", "eleve"]) {
            attendreStatut(await requete(clients[role], ligne), ligne.attendu[role], `${ligne.r} (${role})`);
        }
    });

    test.each(LIGNES)("$r — un compte sans le droit : 403 DROIT_REQUIS", async (ligne) => {
        for (const role of ["admin", "scolarite"]) {
            const res = await requete(clients[role], ligne);
            expect([role, res.status, res.body.code]).toEqual([role, 403, "DROIT_REQUIS"]);
        }
    });

    test("R210 et R217 à R219 : l'élève passe le droit, pas la règle d'objet (403 du service)", async () => {
        for (const res of [
            await clients.eleve.get("/api/jeux/historique"),
            await clients.eleve.send("post", "/api/jeux/terminal-linux/modules", { id_cours: fixture.cours.id_cours }),
            await clients.eleve.send("delete", `/api/jeux/terminal-linux/modules/${fixture.cours.id_cours}`),
            await clients.eleve.get(`/api/jeux/terminal-linux/modules/${fixture.cours.id_cours}/suivi`),
        ]) {
            expect(res.status).toBe(403);
            expect(res.body.code).not.toBe("DROIT_REQUIS");
        }
    });

    test("R216 : l'élève et l'intervenant ne lisent que leurs modules", async () => {
        const etranger = await Cours.create({ code_cours: "ETR-P9", nom_cours: "Étranger", niveau: "3A", volume_horaire: 10, type_cours: "CM", semestre: "S1", id_filiere: fixture.filiere.id_filiere });
        await JeuModule.create({ code_jeu: "terminal-linux", id_cours: etranger.id_cours, id_user_auteur: enseignant.id_user });
        for (const client of [clients.eleve, clients.intervenant]) {
            const res = await client.get("/api/jeux/terminal-linux/modules");
            expect(res.status).toBe(200);
            const ids = res.body.data.map((m) => m.id_cours);
            expect(ids).toContain(fixture.cours.id_cours);
            expect(ids).not.toContain(etranger.id_cours);
        }
        // La liste historique de l'enseignant couvre tous les modules où le jeu est proposé.
        expect((await clients.enseignant.get("/api/jeux/terminal-linux/modules")).body.data.map((m) => m.id_cours)).toContain(etranger.id_cours);
    });

    test("R217 à R219 : hors de ses classes, 404 comme un module inexistant", async () => {
        const client = await loginAs(autreEnseignant);
        const appels = [
            { methode: "post", url: "/api/jeux/terminal-linux/modules", corps: (id) => ({ id_cours: id }) },
            { methode: "delete", url: (id) => `/api/jeux/terminal-linux/modules/${id}` },
            { methode: "get", url: (id) => `/api/jeux/terminal-linux/modules/${id}/suivi` },
        ];
        for (const appel of appels) {
            const url = (id) => (typeof appel.url === "string" ? appel.url : appel.url(id));
            const envoyer = (id) => (appel.methode === "get" ? client.get(url(id)) : client.send(appel.methode, url(id), appel.corps ? appel.corps(id) : {}));
            const horsClasses = await envoyer(fixture.cours.id_cours);
            const inexistant = await envoyer(999999);
            expect([appel.methode, horsClasses.status]).toEqual([appel.methode, 404]);
            expect(horsClasses.body).toEqual(inexistant.body);
        }
    });

    test("R219 : cumuler l'administration système et l'enseignement ne donne pas le suivi d'un autre module", async () => {
        const compte = await createUser("enseignant");
        await remplacerRoles(admin, compte.id_user, { roles: ["admin_systeme", "enseignant"] });
        const client = await loginAs(compte);
        const res = await client.get(`/api/jeux/terminal-linux/modules/${fixture.cours.id_cours}/suivi`);
        expect(res.status).toBe(404);
        expect(res.body).toEqual((await client.get("/api/jeux/terminal-linux/modules/999999/suivi")).body);
    });
});
