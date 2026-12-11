// ADM-01, lot c3d, annexe R312 à R322 (sessions de jeu) : le droit `jeux.jouer` ouvre le routeur à
// l'enseignant, à l'intervenant et à l'étudiant ; qui anime et qui rejoint se décide dans les
// services. Un compte sans le droit reçoit 403 DROIT_REQUIS, une session d'un autre animateur ou
// non rejointe reçoit 404, comme un identifiant qui n'existe pas.
import { resetDatabase, closeDatabase, createUser, createPlanningFixture, loginAs } from "../helpers/testApp.js";
import { resetRateLimiters } from "../../../middleware/rateLimiterMiddleware.js";
import { AnneeUniversitaire, CoursComposante, Enseignement, EnseignementEnseignant, ParticipationJeu, Periode, PropositionJeu, SessionJeu } from "../../../models/index.js";
import { remplacerRoles } from "../../../services/habilitations/attribution.js";
import { defisLinux } from "../../../../shared/terminal/jeu.js";

let admin;
let scolarite;
let enseignant;
let intervenant;
let eleve;
let fixture;
let clients;
let compteur = 0;

/** Code de session unique dans le fichier (six caractères, comme le service). */
const code = () => `P9${String(++compteur).padStart(4, "0")}`;

/** Une session bâtie directement en base, pour une seule ligne d'annexe. */
const tirerSession = (proprietaire, { mode = "collectif", codeJeu = "terminal-linux", idDefi } = {}) =>
    SessionJeu.create({
        code_jeu: codeJeu,
        mode,
        id_user: proprietaire.id_user,
        id_cours: fixture.cours.id_cours,
        code: code(),
        id_defi: mode === "collectif" ? idDefi ?? defisLinux("en")[0].id : null,
        commandes: mode === "collectif" ? [] : null,
    });

/** URL d'une nouvelle session de cet animateur. */
const sessionUrl = async (proprietaire) => `/api/sessions-jeu/${(await tirerSession(proprietaire)).id_session_jeu}`;

/** Un cas par ligne de l'annexe ; `preparer` bâtit la session de l'acteur et rend l'URL. */
const LIGNES = [
    { r: "R312", methode: "post", preparer: async () => ({ url: "/api/sessions-jeu", corps: { code_jeu: "terminal-linux", id_cours: fixture.cours.id_cours, mode: "individuel" } }), attendu: { enseignant: [201], intervenant: [201], eleve: [403] } },
    { r: "R313", methode: "get", preparer: async () => ({ url: "/api/sessions-jeu" }), attendu: { enseignant: [200], intervenant: [200], eleve: [403] } },
    { r: "R314", methode: "post", preparer: async () => { const s = await tirerSession(enseignant, { mode: "individuel" }); return { url: "/api/sessions-jeu/rejoindre", corps: { code: s.code } }; }, attendu: { enseignant: [403], intervenant: [403], eleve: [200] } },
    { r: "R315", methode: "get", preparer: async (acteur) => ({ url: await sessionUrl(acteur) }), attendu: { enseignant: [200], intervenant: [200], eleve: [403] } },
    { r: "R316", methode: "post", preparer: async (acteur) => ({ url: `${await sessionUrl(acteur)}/terminer` }), attendu: { enseignant: [200], intervenant: [200], eleve: [403] } },
    { r: "R317", methode: "put", preparer: async (acteur) => ({ url: `${await sessionUrl(acteur)}/defi`, corps: { id_defi: defisLinux("en")[2].id } }), attendu: { enseignant: [200], intervenant: [200], eleve: [403] } },
    { r: "R318", methode: "post", preparer: async (acteur) => ({ url: `${await sessionUrl(acteur)}/commandes`, corps: { texte: "pwd" } }), attendu: { enseignant: [200], intervenant: [200], eleve: [403] } },
    { r: "R319", methode: "post", preparer: async (acteur) => { const s = await tirerSession(acteur, { codeJeu: "robot-route", idDefi: "robot-01" }); return { url: `/api/sessions-jeu/${s.id_session_jeu}/programme`, corps: { programme: "EEESSS" } }; }, attendu: { enseignant: [200], intervenant: [200], eleve: [403] } },
    { r: "R320", methode: "delete", preparer: async (acteur) => { const s = await tirerSession(acteur); const p = await PropositionJeu.create({ id_session_jeu: s.id_session_jeu, id_user: eleve.id_user, id_defi: s.id_defi, texte: "pwd" }); return { url: `/api/sessions-jeu/${s.id_session_jeu}/propositions/${p.id_proposition}` }; }, attendu: { enseignant: [200], intervenant: [200], eleve: [403] } },
    { r: "R321", methode: "get", preparer: async (acteur) => { const s = await tirerSession(acteur === eleve ? enseignant : acteur); if (acteur === eleve) await ParticipationJeu.create({ id_session_jeu: s.id_session_jeu, id_user: eleve.id_user }); return { url: `/api/sessions-jeu/${s.id_session_jeu}/tableau` }; }, attendu: { enseignant: [403], intervenant: [403], eleve: [200] } },
    { r: "R322", methode: "post", preparer: async (acteur) => { const s = await tirerSession(acteur === eleve ? enseignant : acteur); if (acteur === eleve) await ParticipationJeu.create({ id_session_jeu: s.id_session_jeu, id_user: eleve.id_user }); return { url: `/api/sessions-jeu/${s.id_session_jeu}/propositions`, corps: { texte: "ls" } }; }, attendu: { enseignant: [403], intervenant: [403], eleve: [201] } },
];

/** Statut attendu, le corps dans le message. */
const attendreStatut = (res, attendus, libelle) => {
    if (!attendus.includes(res.status)) throw new Error(`${libelle} : ${res.status} ${JSON.stringify(res.body)} (attendu ${attendus.join(" ou ")})`);
};

/** Requête d'une ligne d'annexe, préparée pour cet acteur. */
const requete = async (client, ligne, acteur) => {
    const { url, corps = {} } = await ligne.preparer(acteur);
    return ligne.methode === "get" ? client.get(url) : client.send(ligne.methode, url, corps);
};

beforeAll(async () => {
    await resetDatabase();
    admin = await createUser("admin");
    scolarite = await createUser("enseignant");
    enseignant = await createUser("enseignant");
    intervenant = await createUser("enseignant");
    eleve = await createUser("etudiant");
    fixture = await createPlanningFixture({ admin, enseignant, etudiant: eleve });

    const annee = await AnneeUniversitaire.create({ libelle: "2026-2027", date_debut: "2026-09-01", date_fin: "2027-07-31", active: true });
    const periode = await Periode.create({ id_annee: annee.id_annee, code: "S1", date_debut: "2026-09-14", date_fin: "2027-01-22", nb_semaines: 15 });
    const composante = await CoursComposante.create({ id_cours: fixture.cours.id_cours, type: "TP", volume_heures: 21, niveau_groupe: "promotion" });
    const enseignement = await Enseignement.create({ id_composante: composante.id_composante, id_periode: periode.id_periode, heures_prevues: 21 });
    await enseignement.setGroupes([fixture.groupe.id_groupe]);
    await EnseignementEnseignant.bulkCreate([
        { id_enseignement: enseignement.id_enseignement, id_user: enseignant.id_user, role: "principal", statut_service: "accepte" },
        { id_enseignement: enseignement.id_enseignement, id_user: intervenant.id_user, role: "principal", statut_service: "accepte" },
    ]);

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

describe("Annexe R312 à R322 : le droit jeux.jouer", () => {
    test.each(LIGNES)("$r — $methode : l'animateur et l'élève, chacun à sa place", async (ligne) => {
        for (const role of ["enseignant", "intervenant", "eleve"]) {
            attendreStatut(await requete(clients[role], ligne, clients[role].user), ligne.attendu[role], `${ligne.r} (${role})`);
        }
    });

    test.each(LIGNES)("$r — un compte sans le droit : 403 DROIT_REQUIS", async (ligne) => {
        for (const role of ["admin", "scolarite"]) {
            const res = await requete(clients[role], ligne, clients[role].user);
            expect([role, res.status, res.body.code]).toEqual([role, 403, "DROIT_REQUIS"]);
        }
    });

    test("R312 à R315 : l'intervenant anime ses sessions comme l'enseignant ; celle d'un autre n'existe pas", async () => {
        const lancee = await clients.intervenant.send("post", "/api/sessions-jeu", { code_jeu: "terminal-linux", id_cours: fixture.cours.id_cours, mode: "individuel" });
        expect(lancee.status).toBe(201);
        expect(lancee.body).toMatchObject({ statut: "ouverte", module: { id_cours: fixture.cours.id_cours } });
        expect((await clients.intervenant.get(`/api/sessions-jeu/${lancee.body.id_session_jeu}`)).status).toBe(200);
        const autre = await clients.enseignant.get(`/api/sessions-jeu/${lancee.body.id_session_jeu}`);
        expect(autre.status).toBe(404);
        expect(autre.body).toEqual((await clients.enseignant.get("/api/sessions-jeu/999999")).body);
    });

    test("R321 : l'élève qui n'a pas rejoint ne voit rien, comme une session inexistante", async () => {
        const s = await tirerSession(enseignant);
        const res = await clients.eleve.get(`/api/sessions-jeu/${s.id_session_jeu}/tableau`);
        expect(res.status).toBe(404);
        expect(res.body).toEqual((await clients.eleve.get("/api/sessions-jeu/999999/tableau")).body);
    });
});
