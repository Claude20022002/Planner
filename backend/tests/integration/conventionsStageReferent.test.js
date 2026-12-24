// Rôle : vérifier la lecture du référent dans les réponses de convention (MOB-21 B3).
import { closeDatabase, createPlanningFixture, createUser, loginAs, resetDatabase } from "./helpers/testApp.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { ResponsableFiliere } from "../../models/index.js";

let admin;
let responsable;
let etudiant;
let autreEtudiant;
let referent;

beforeAll(async () => {
    await resetDatabase();
    admin = await createUser("admin");
    responsable = await createUser("enseignant");
    etudiant = await createUser("etudiant");
    autreEtudiant = await createUser("etudiant");
    referent = await createUser("enseignant");
    const { filiere } = await createPlanningFixture({ admin, enseignant: referent, etudiant });
    await ResponsableFiliere.create({ id_user: responsable.id_user, id_filiere: filiere.id_filiere });
});
afterAll(closeDatabase);
beforeEach(resetRateLimiters);

const chemin = "/api/conventions-stage";
const creerConvention = async (session) => {
    const creation = await session.send("post", chemin, {
        entreprise: "Atelier fictif", ville: "Rabat", poste: "Développeuse",
        missions: "Documenter une application fictive de suivi des stages.",
        date_debut: "2026-01-05", date_fin: "2026-02-06",
        tuteur: { nom: "Nadia Martin" },
    });
    expect(creation.status).toBe(201);
    return creation.body;
};

const lire = async (session, id) => {
    const detail = await session.get(`${chemin}/${id}`);
    expect(detail.status).toBe(200);
    return detail.body;
};

const dansLaListe = async (session, id) => {
    const liste = await session.get(chemin);
    expect(liste.status).toBe(200);
    return liste.body.data.find((convention) => convention.id === id);
};

const signerEtAssigner = async (session, compte) => {
    const { id } = await creerConvention(session);
    const administration = await loginAs(admin);
    expect((await session.send("post", `${chemin}/${id}/depot`)).status).toBe(200);
    expect((await administration.send("post", `${chemin}/${id}/signature`)).status).toBe(200);
    expect((await administration.send("post", `${chemin}/${id}/referent`, { referent_id_user: compte.id_user })).status).toBe(200);
    return id;
};

test("sans référent, la convention reste visible et renvoie null", async () => {
    const session = await loginAs(etudiant);
    const convention = await creerConvention(session);

    expect(convention.referent).toBeNull();
    expect((await lire(session, convention.id)).referent).toBeNull();
    expect((await dansLaListe(session, convention.id)).referent).toBeNull();
});

test("l'étudiant et les gestionnaires de la convention reçoivent seulement le nom et l'e-mail", async () => {
    const session = await loginAs(etudiant);
    const id = await signerEtAssigner(session, referent);
    const attendu = { nom: `${referent.prenom} ${referent.nom}`, email: referent.email };

    for (const lecteur of [session, await loginAs(admin), await loginAs(responsable)]) {
        expect((await lire(lecteur, id)).referent).toEqual(attendu);
        expect((await dansLaListe(lecteur, id)).referent).toEqual(attendu);
    }
});

test.each([
    ["désactivé", { actif: false }],
    ["anonymisé", { anonymise_le: new Date() }],
])("un compte référent %s renvoie null", async (_etat, modification) => {
    const compte = await createUser("enseignant");
    const session = await loginAs(etudiant);
    const id = await signerEtAssigner(session, compte);
    await compte.update(modification);

    expect((await lire(session, id)).referent).toBeNull();
    expect((await dansLaListe(session, id)).referent).toBeNull();
});

test("un étudiant ne lit que le référent de sa convention", async () => {
    const session = await loginAs(etudiant);
    const autreSession = await loginAs(autreEtudiant);
    const autreReferent = await createUser("enseignant");
    const id = await signerEtAssigner(session, referent);
    const autreId = await signerEtAssigner(autreSession, autreReferent);

    expect((await lire(session, id)).referent.email).toBe(referent.email);
    expect((await session.get(`${chemin}/${autreId}`)).status).toBe(404);
    expect(await dansLaListe(session, autreId)).toBeUndefined();
});

test("la vue du référent hors filière conserve ses champs", async () => {
    const id = await signerEtAssigner(await loginAs(etudiant), referent);
    const session = await loginAs(referent);
    const champs = ["date_debut", "date_fin", "entreprise", "etudiant", "filiere", "id", "role_vue", "statut"];

    for (const vue of [await lire(session, id), await dansLaListe(session, id)]) {
        expect(vue.role_vue).toBe("referent");
        expect(Object.keys(vue).sort()).toEqual(champs);
    }
});
