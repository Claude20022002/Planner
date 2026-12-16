// Catalogue, guichet et fichier privé DOC-03 via les routes de l'application.
import { createHash } from "node:crypto";
import { jest } from "@jest/globals";
import { DocumentDelivre, FichierDemandeDocument, Notification } from "../../models/index.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { closeDatabase, createUser, loginAs, resetDatabase } from "./helpers/testApp.js";

jest.setTimeout(120000);
const BASE = "/api/demandes-documents";
const PDF = Buffer.from("%PDF-1.7\nDocument fictif\n%%EOF");
let admin, etudiant, autre, enseignant;

beforeAll(async () => {
    await resetDatabase();
    admin = await loginAs(await createUser("admin"));
    etudiant = await loginAs(await createUser("etudiant"));
    autre = await loginAs(await createUser("etudiant"));
    enseignant = await loginAs(await createUser("enseignant"));
});
beforeEach(resetRateLimiters);
afterAll(closeDatabase);

const demander = (corps) => etudiant.send("post", BASE, corps);
const geste = (id, nom, corps) => admin.send("post", `${BASE}/${id}/${nom}`, corps);
const pdf = (client, id, contenu = PDF) => client.agent.post(`${BASE}/${id}/delivrer?nom=essai.pdf`)
    .set("X-CSRF-Token", client.csrf).set("Content-Type", "application/pdf").send(contenu);

test("ancrage unique, Autre avec libellé borné, identité issue de la session et plafond commun", async () => {
    const { body } = await demander({ code_catalogue: "convention_stage", id_user: autre.user.id_user }).expect(201);
    expect(body).toMatchObject({ code_catalogue: "convention_stage", modele: null, mode_delivrance: null });
    await autre.get(`${BASE}/${body.id}`).expect(404);
    expect((await etudiant.get(`${BASE}?id_user=${autre.user.id_user}`).expect(200)).body.data.map(({ id }) => id)).toEqual([body.id]);
    await demander({ code_catalogue: "convention_stage" }).expect(409);
    await demander({ code_catalogue: "convention_stage", libelle: "Autre" }).expect(400);
    await demander({ code_catalogue: "inconnu" }).expect(400);
    for (const libelle of [" ", "x".repeat(201), 12]) await demander({ libelle }).expect(400);
    await demander({ libelle: "  Pièce A " }).expect(201);
    await demander({ libelle: "Pièce A" }).expect(409);
    for (const libelle of ["Pièce B", "Pièce C", "x".repeat(200)]) await demander({ libelle }).expect(201);
    const limite = await demander({ libelle: "Pièce E" }).expect(409);
    expect(limite.body.code).toBe("DEMANDES_TROP_NOMBREUSES");
    for (const { id } of (await etudiant.get(BASE)).body.data) await etudiant.send("post", `${BASE}/${id}/retirer`).expect(200);
});

test("PDF seul, 20 Mio, métadonnées, plage et accès privé, puis reprise", async () => {
    const { body: { id } } = await demander({ code_catalogue: "attestation_inscription" }).expect(201);
    await geste(id, "prendre").expect(200);
    await pdf(enseignant, id, Buffer.from("Faux PDF")).expect(403);
    await pdf(admin, id, Buffer.from("Faux PDF")).expect(400);
    await pdf(admin, id, Buffer.alloc(20 * 1024 * 1024 + 1)).expect(413);
    expect(await FichierDemandeDocument.findByPk(id)).toBeNull();
    const { body } = await pdf(admin, id).expect(200);
    expect(body).toMatchObject({
        etat: "prete", mode_delivrance: "fichier", id_document: null, pret_guichet_le: null,
        fichier: { nom: "essai.pdf", type_mime: "application/pdf", taille: PDF.length },
    });
    expect(Object.keys(body.fichier).sort()).toEqual(["nom", "taille", "type_mime"]);
    expect(await DocumentDelivre.count()).toBe(0);
    const url = `${BASE}/${id}/fichier`;
    const { body: detail } = await etudiant.get(`${BASE}/${id}`).expect(200);
    expect(detail.fichier).toEqual(body.fichier);
    expect(detail.message_delivrance).toBe("Document déposé par l'école. Il n'a pas de code de vérification.");
    const refus = await autre.get(url).expect(404);
    expect((await autre.get(`${BASE}/999999/fichier`).expect(404)).body).toEqual(refus.body);
    await enseignant.get(url).expect(404);
    const etag = '"' + createHash("sha256").update(PDF).digest("hex") + '"';
    await admin.get(url).expect(200).expect("ETag", etag);
    const plage = await etudiant.get(url).set("Range", "bytes=0-7").set("If-Range", etag).expect(206)
        .expect("Content-Type", "application/pdf").expect("Cache-Control", "private, no-store")
        .expect("Content-Range", `bytes 0-7/${PDF.length}`).expect("X-Content-Type-Options", "nosniff").expect("ETag", etag);
    expect(plage.body).toEqual(PDF.subarray(0, 8));
    expect((await geste(id, "reprendre").expect(200)).body).toMatchObject({ etat: "en_cours", fichier: null, mode_delivrance: null });
    expect(await FichierDemandeDocument.findByPk(id)).toBeNull();
    await etudiant.get(url).expect(404);
    const alerte = await Notification.findOne({ where: { id_user: etudiant.user.id_user, lien: `/demandes/${id}`, titre: "Demande reprise" } });
    expect(alerte.message).toBe("Le fichier déposé a été retiré. La demande reprend.");
});

test("guichet daté sans registre scellé, reprise et délivrance d'un Autre", async () => {
    const { body: { id } } = await admin.send("post", BASE, {
        id_user: autre.user.id_user, libelle: "Dossier fictif",
    }).expect(201);
    await geste(id, "prendre").expect(200);
    const { body } = await geste(id, "delivrer", { mode: "guichet" }).expect(200);
    expect(body).toMatchObject({
        etat: "prete", mode_delivrance: "guichet", id_document: null, fichier: null,
        pret_guichet_le: expect.any(String), message_delivrance: "Prêt à retirer au guichet. Il n'a pas de code de vérification.",
    });
    await autre.get(`${BASE}/${id}/fichier`).expect(404);
    const reprise = await geste(id, "reprendre").expect(200);
    expect(reprise.body).toMatchObject({ etat: "en_cours", pret_guichet_le: null, mode_delivrance: null });
    expect(reprise.body.etapes.map(({ etat }) => etat)).toEqual(["envoyee", "en_cours", "prete", "en_cours"]);
});
