// Rôle : vérifier les trois lectures EDT-03 et les conflits avec deux vraies bases de test.
import { Sequelize } from "sequelize";
import request from "supertest";
import app from "../../app.js";
import sequelize from "../../config/db.js";
import { dansEtablissement, etablissementParDefaut } from "../../contexte/etablissement.js";
import { enregistrerEtablissement, oublierEtablissements } from "../../middleware/etablissementMiddleware.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { migrateurPour } from "../../migrations/migrator.js";
import { Conflit, GenerationSession, PorteeRole, RoleCompte } from "../../models/index.js";
import { creerEtablissement } from "./helpers/fabriqueEtablissement.js";
import { closeDatabase, createUser, PASSWORD, resetDatabase } from "./helpers/testApp.js";

const BASE_B = "hestim_test_edt03_b";
const ID = 83;
const SESSION = "/api/generation-automatique/sessions";
const CONFLITS = "/api/conflits";
const HOTE_A = "edt03-a.planner.test";
const HOTE_B = "edt03-b.planner.test";
let serveur;
let connexionB;
let direction;
let planificateur;
let sansDroit;
let adminRepris;
let adminSysteme;

const creerCompte = async (role) => {
    const user = await createUser("enseignant");
    if (role) await RoleCompte.create({ id_user: user.id_user, role, attribue_par: user.id_user });
    if (role === "resp_planification") await PorteeRole.create({ id_user: user.id_user, role, type: "ecole" });
    return user;
};

const connecter = async (hote, user) => {
    const agent = request.agent(serveur);
    const login = await agent.post("/api/auth/login").set("Host", hote).send({ email: user.email, password: PASSWORD });
    expect(login.status).toBe(200);
    return (chemin) => agent.get(chemin).set("Host", hote);
};

const peupler = async ({ hote, role, context, prefixe, type, taille }) => {
    enregistrerEtablissement(hote, context);
    const user = await dansEtablissement(context, async () => {
        const compte = await creerCompte(role);
        await GenerationSession.create({
            id_generation_session: ID, id_user_admin: compte.id_user, label: prefixe, status: "completed",
            date_debut: "2030-03-01", date_fin: "2030-05-31",
            config: { explications: { lignes: Array.from({ length: taille }, (_, i) => ({ code: "aucune_salle", id: `${prefixe}-${i}` })) } },
        });
        await Conflit.create({ id_conflit: ID, type_conflit: type, resolu: false, description: prefixe });
        return compte;
    });
    return connecter(hote, user);
};

beforeAll(async () => {
    await resetDatabase();
    await sequelize.query(`DROP DATABASE IF EXISTS \`${BASE_B}\``);
    await sequelize.query(`CREATE DATABASE \`${BASE_B}\``);
    const { username, password } = sequelize.config;
    connexionB = new Sequelize(BASE_B, username, password, { ...sequelize.options, logging: false });
    await migrateurPour(connexionB).up();
    serveur = app.listen(0);
    const a = etablissementParDefaut();
    const b = creerEtablissement("edt03_b", connexionB);
    direction = await peupler({ hote: HOTE_A, role: "direction", context: a, prefixe: "Alpha", type: "salle", taille: 3 });
    planificateur = await peupler({ hote: HOTE_B, role: "resp_planification", context: b, prefixe: "Beta", type: "groupe", taille: 1 });
    sansDroit = await connecter(HOTE_A, await dansEtablissement(a, () => creerCompte(null)));
    adminRepris = await connecter(HOTE_A, await dansEtablissement(a, () => createUser("admin")));
    const technique = await dansEtablissement(a, async () => {
        const compte = await createUser("personnel");
        await RoleCompte.create({ id_user: compte.id_user, role: "admin_systeme", attribue_par: compte.id_user });
        return compte;
    });
    adminSysteme = await connecter(HOTE_A, technique);
}, 90000);

afterAll(async () => {
    oublierEtablissements();
    if (serveur) await new Promise((fin) => serveur.close(fin));
    if (connexionB) {
        await connexionB.close();
        await sequelize.query(`DROP DATABASE \`${BASE_B}\``);
    }
    await closeDatabase();
});

beforeEach(resetRateLimiters);

test("deux écoles ont la même clé primaire, chacune lit son propre détail et ses compteurs", async () => {
    const chemin = `${SESSION}/${ID}/explications?limit=2`;
    const [listeA, sessionB, pageA, suiteA, pageB, conflitA, conflitB, listeB] = await Promise.all([
        direction(SESSION), planificateur(`${SESSION}/${ID}`),
        direction(chemin), direction(`${chemin}&page=2`), planificateur(chemin),
        direction(`${CONFLITS}/${ID}`), planificateur(`${CONFLITS}/${ID}`), planificateur(CONFLITS),
    ]);
    expect([listeA, sessionB, pageA, suiteA, pageB, conflitA, conflitB, listeB].map((r) => r.status)).toEqual(Array(8).fill(200));
    expect(listeA.body[0]).toMatchObject({ label: "Alpha", nb_explications: 3, config: {} });
    expect(sessionB.body).toMatchObject({ label: "Beta", nb_explications: 1, config: {} });
    expect([...pageA.body.data, ...suiteA.body.data].map((l) => l.id)).toEqual(["Alpha-0", "Alpha-1", "Alpha-2"]);
    expect(pageB.body.data.map((l) => l.id)).toEqual(["Beta-0"]);
    expect(conflitA.body.explication).toMatchObject({ code: "conflit_salle", partielle: true });
    expect(conflitB.body.explication).toMatchObject({ code: "conflit_groupe", partielle: true });
    expect(listeB.body.compteurs).toEqual({ salle: 0, enseignant: 0, groupe: 1 });
});

test("un compte sans droit ne peut ouvrir aucune des quatre lectures", async () => {
    const chemins = [SESSION, `${SESSION}/${ID}`, `${SESSION}/${ID}/explications`, `${CONFLITS}/${ID}`];
    expect((await Promise.all(chemins.map(sansDroit))).map((r) => r.status)).toEqual([403, 403, 403, 403]);
});

test.each([SESSION, `${SESSION}/${ID}`, `${SESSION}/${ID}/explications`])(
    "R188/R189 sur %s, le compte admin repris lit et le compte admin système seul reçoit 403", async (chemin) => {
        expect((await adminRepris(chemin)).status).toBe(200);
        expect((await adminSysteme(chemin)).status).toBe(403);
    },
);
