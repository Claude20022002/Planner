// STA-05 lot A : droits, dépôts, papier, fil et préconditions de Mon stage.
import { creerPptx, PDF as TYPE_PDF } from "../helpers/supports.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { JournalSecurite, ResponsableFiliere } from "../../models/index.js";
import {
    closeDatabase, createPlanningFixture, createUser, loginAs, resetDatabase,
} from "./helpers/testApp.js";

const PDF = Buffer.from("%PDF-1.4\nRapport fictif de stage\n");
const jour = (decalage) => new Date(Date.now() + decalage * 864e5).toISOString().slice(0, 10);

let admin, referent, responsable, enseignant, etudiant, etudiant2, pptx;

const conventionValide = (surcharge = {}) => ({
    entreprise: "Atelier Fictif", ville: "Rabat", poste: "Développeur",
    missions: "Maintenance d'une plateforme de planning, du back-office à l'API et à ses tests.",
    date_debut: jour(-5), date_fin: jour(20),
    tuteur: { nom: "Nadia Alaoui", fonction: "Responsable technique" },
    ...surcharge,
});

const creerSignee = async (surcharge = {}) => {
    const creee = (await (await loginAs(etudiant)).send("post", "/api/conventions-stage", conventionValide(surcharge))).body;
    await (await loginAs(etudiant)).send("post", `/api/conventions-stage/${creee.id}/depot`);
    return (await (await loginAs(admin)).send("post", `/api/conventions-stage/${creee.id}/signature`)).body;
};

const poserReferent = async (id, user = referent) =>
    (await loginAs(admin)).send("post", `/api/conventions-stage/${id}/referent`, { referent_id_user: user.id_user });

const depot = async (session, id, type, condition, contenu, mime, nom) =>
    session.agent.put(`/api/conventions-stage/${id}/remises/${type}/fichier`).set(condition).set("X-CSRF-Token", session.csrf)
        .set("X-Nom-Fichier", encodeURIComponent(nom)).set("Content-Type", mime).send(contenu);

beforeAll(async () => {
    await resetDatabase();
    admin = await createUser("admin");
    referent = await createUser("enseignant");
    responsable = await createUser("enseignant");
    enseignant = await createUser("enseignant");
    etudiant = await createUser("etudiant");
    etudiant2 = await createUser("etudiant");
    const fixture = await createPlanningFixture({ admin, enseignant: referent, etudiant });
    await ResponsableFiliere.create({ id_user: responsable.id_user, id_filiere: fixture.filiere.id_filiere });
    pptx = await creerPptx([["Présentation fictive"]]);
});
afterAll(closeDatabase);
beforeEach(resetRateLimiters);

test("avant signature, Mon stage montre la déclaration sans ouvrir les remises", async () => {
    const brouillon = (await (await loginAs(etudiant)).send("post", "/api/conventions-stage", conventionValide())).body;
    const vu = await (await loginAs(etudiant)).get(`/api/conventions-stage/${brouillon.id}/mon-stage`);
    expect(vu.status).toBe(200);
    expect(vu.body).toMatchObject({ statut: "brouillon", suivi_ouvert: false, remises: [] });
    expect((await (await loginAs(etudiant)).get(`/api/conventions-stage/${brouillon.id}/messages`)).status).toBe(409);
});

test("après signature, l’étudiant dépose le rapport PDF et la présentation PPTX, puis relit le reçu", async () => {
    const convention = await creerSignee();
    await poserReferent(convention.id);
    const session = await loginAs(etudiant);
    const fiche = await session.get(`/api/conventions-stage/${convention.id}/mon-stage`);
    expect(fiche.body.capacites.deposer).toBe(true);
    expect(fiche.body.remises.map((r) => r.etat)).toEqual(["a_rendre", "a_rendre"]);
    expect(fiche.headers["cache-control"]).toMatch(/private/);

    const rapport = await depot(session, convention.id, "rapport", { "If-None-Match": "*" }, PDF, TYPE_PDF, "Rapport.pdf");
    expect(rapport.status).toBe(200);
    expect(rapport.body).toMatchObject({ type: "rapport", canal: "numerique", etat: "rendu", version: 1 });
    expect(rapport.headers.etag).toBe("\"1\"");

    const presentation = await depot(session, convention.id, "presentation", { "If-None-Match": "*" }, pptx, "application/vnd.openxmlformats-officedocument.presentationml.presentation", "Soutenance.pptx");
    expect(presentation.status).toBe(200);

    const relu = await session.get(`/api/conventions-stage/${convention.id}/mon-stage`);
    expect(relu.body.remises[0].fichier.nom).toBe("Rapport.pdf");
    const fichier = await session.get(`/api/conventions-stage/${convention.id}/remises/rapport/fichier`);
    expect(fichier.status).toBe(200);
    expect(fichier.headers["x-content-type-options"]).toBe("nosniff");

    const traces = await JournalSecurite.findAll({ where: { evenement: "stage_remise_deposee" }, raw: true });
    expect(traces.length).toBeGreaterThan(0);
    expect(JSON.stringify(traces)).not.toMatch(/Rapport\.pdf/);
});

test("un PDF est refusé pour la présentation, un PPTX pour le rapport, et un ancien ETag rend 412", async () => {
    const convention = await creerSignee();
    const session = await loginAs(etudiant);
    expect((await depot(session, convention.id, "rapport", { "If-None-Match": "*" }, PDF, TYPE_PDF, "Rapport.pdf")).status).toBe(200);
    expect((await depot(session, convention.id, "presentation", { "If-None-Match": "*" }, PDF, TYPE_PDF, "Faux.pdf")).status).toBe(400);
    expect((await depot(session, convention.id, "rapport", { "If-Match": "\"1\"" }, PDF, TYPE_PDF, "Rapport2.pdf")).status).toBe(200);
    expect((await depot(session, convention.id, "rapport", { "If-Match": "\"1\"" }, PDF, TYPE_PDF, "Rapport3.pdf")).status).toBe(412);
    expect((await depot(session, convention.id, "rapport", {}, PDF, TYPE_PDF, "Rapport4.pdf")).status).toBe(428);
});

test("hors portée : autre étudiant, responsable de filière, enseignant et tuteur reçoivent 404", async () => {
    const convention = await creerSignee();
    await poserReferent(convention.id);
    for (const compte of [etudiant2, responsable, enseignant]) {
        expect((await (await loginAs(compte)).get(`/api/conventions-stage/${convention.id}/mon-stage`)).status).toBe(404);
        expect((await (await loginAs(compte)).get(`/api/conventions-stage/${convention.id}/remises/rapport/fichier`)).status).toBe(404);
    }
    expect((await (await loginAs(admin)).get(`/api/conventions-stage/${convention.id}/remises/rapport/fichier`)).status).toBe(404);
    expect((await (await loginAs(admin)).get(`/api/conventions-stage/${convention.id}/mon-stage`)).status).toBe(200);
});

test("le référent fixe l’échéance, atteste le papier, et le fil reste entre étudiant et référent", async () => {
    const convention = await creerSignee();
    await poserReferent(convention.id);
    const echeance = await (await loginAs(referent)).send("patch", `/api/conventions-stage/${convention.id}/remises/rapport/echeance`, {
        echeance_le: jour(10),
    });
    expect(echeance.status).toBe(200);
    expect(echeance.body.remises.find((r) => r.type === "rapport").echeance_le).toBe(jour(10));

    const papier = await (await loginAs(referent)).send("put", `/api/conventions-stage/${convention.id}/remises/presentation/papier`, {
        remis_le: jour(0),
    });
    expect(papier.status).toBe(200);
    expect(papier.body).toMatchObject({ canal: "papier", etat: "rendu" });
    const encore = await (await loginAs(referent)).send("put", `/api/conventions-stage/${convention.id}/remises/presentation/papier`, {
        remis_le: jour(0),
    });
    expect(encore.status).toBe(200);

    const message = await (await loginAs(etudiant)).send("post", `/api/conventions-stage/${convention.id}/messages`, {
        texte: "Voici le point de mi-parcours.", cle_client: "msg-etudiant-1",
    });
    expect(message.status).toBe(201);
    const rejeu = await (await loginAs(etudiant)).send("post", `/api/conventions-stage/${convention.id}/messages`, {
        texte: "Voici le point de mi-parcours.", cle_client: "msg-etudiant-1",
    });
    expect(rejeu.body.id).toBe(message.body.id);
    const fil = await (await loginAs(referent)).get(`/api/conventions-stage/${convention.id}/messages`);
    expect(fil.body.messages).toHaveLength(1);
    expect((await (await loginAs(admin)).get(`/api/conventions-stage/${convention.id}/messages`)).status).toBe(403);
});

test("un référent réaffecté perd l’accès dès la requête suivante", async () => {
    const convention = await creerSignee();
    await poserReferent(convention.id);
    expect((await (await loginAs(referent)).get(`/api/conventions-stage/${convention.id}/mon-stage`)).status).toBe(200);
    await poserReferent(convention.id, enseignant);
    expect((await (await loginAs(referent)).get(`/api/conventions-stage/${convention.id}/mon-stage`)).status).toBe(404);
    expect((await (await loginAs(enseignant)).get(`/api/conventions-stage/${convention.id}/mon-stage`)).status).toBe(200);
});
