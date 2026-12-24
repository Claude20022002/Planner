// Rôle : vérifier la gestion du catalogue et la lecture des signatures par le site et le mobile.
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { anonymous, closeDatabase, createUser, loginAs, PASSWORD, resetDatabase } from "./helpers/testApp.js";

const CATALOGUE = "/api/etablissement/signatures";
const ANNONCES = "/api/annonces";
const BROUILLON = { titre: "Permanence", corps: "Le service vous accueille demain.", portee: "etablissement" };
const SIGNATURE = {
    service: "Accueil",
    texte: "Service d'accueil\nÉcole fictive",
    telephone: "+000 123 456",
    email: "accueil@ecole.example",
};

let admin, enseignant, etudiant, compteEtudiant;

beforeAll(async () => {
    await resetDatabase();
    admin = await loginAs(await createUser("admin", { telephone: "+000 000 001" }));
    enseignant = await loginAs(await createUser("enseignant"));
    compteEtudiant = await createUser("etudiant");
    etudiant = await loginAs(compteEtudiant);
});
beforeEach(resetRateLimiters);
afterAll(closeDatabase);

test("l'annonce sans choix de signature reste lisible", async () => {
    const { body } = await admin.send("post", ANNONCES, BROUILLON).expect(201);
    const { body: annonce } = await etudiant.get(`${ANNONCES}/${body.id}`).expect(200);
    expect(annonce).toMatchObject({ corps: BROUILLON.corps, signature: null });
});

test("le catalogue propose les signatures actives et la copie survit à la modification et à la désactivation", async () => {
    const { body: signature } = await admin.send("post", CATALOGUE, SIGNATURE).expect(201);
    const id = signature.id_signature;
    expect((await admin.get(CATALOGUE).expect(200)).body.data).toEqual(
        expect.arrayContaining([expect.objectContaining({ ...SIGNATURE, id_signature: id, active: true })]),
    );
    const cibles = () => admin.get(`${ANNONCES}/cibles`).expect(200);
    expect((await cibles()).body.signatures).toContainEqual({ id_signature: id, service: SIGNATURE.service });
    const { body: publication } = await admin.send("post", ANNONCES, { ...BROUILLON, id_signature: id }).expect(201);
    await admin.send("put", `${CATALOGUE}/${id}`, { ...SIGNATURE, texte: "Nouveau texte", active: false }).expect(200);
    expect((await cibles()).body.signatures).not.toContainEqual({ id_signature: id, service: SIGNATURE.service });
    expect((await admin.send("post", ANNONCES, { ...BROUILLON, id_signature: id }).expect(404)).body.code).toBe("SIGNATURE_INDISPONIBLE");

    const { body: session } = await anonymous().post("/api/auth/login").set("X-Client", "mobile")
        .send({ email: compteEtudiant.email, password: PASSWORD }).expect(200);
    const detail = `${ANNONCES}/${publication.id}`;
    const reponses = await Promise.all([
        etudiant.get(detail).expect(200),
        anonymous().get(detail).set("Authorization", `Bearer ${session.access_token}`).expect(200),
        etudiant.get(ANNONCES).expect(200),
    ]);
    const [site, mobile, liste] = reponses.map(({ body }) => body);
    for (const annonce of [site, mobile, liste.annonces.find(({ id }) => id === publication.id)]) {
        expect(annonce.signature).toBe([SIGNATURE.texte, SIGNATURE.telephone, SIGNATURE.email].join("\n"));
        expect(annonce).not.toHaveProperty("id_signature");
        expect(annonce.auteur).not.toHaveProperty("telephone");
        expect(JSON.stringify(annonce)).not.toContain("+000 000 001");
    }
});

test("les lecteurs hors administration ne peuvent pas gérer les signatures", async () => {
    await anonymous().get(CATALOGUE).expect(401);
    await etudiant.get(`${ANNONCES}/cibles`).expect(403);
    for (const client of [enseignant, etudiant]) {
        await client.get(CATALOGUE).expect(403);
        await client.send("post", CATALOGUE, SIGNATURE).expect(403);
        await client.send("put", `${CATALOGUE}/1`, { ...SIGNATURE, active: false }).expect(403);
    }
});

test("les champs invalides et le doublon de service sont refusés", async () => {
    const invalide = await admin.send("post", CATALOGUE, { ...SIGNATURE, email: "adresse invalide" }).expect(400);
    expect(invalide.body.code).toBe("SIGNATURE_SAISIE_INVALIDE");
    const signature = { service: "Service des études", texte: "Service des études" };
    await admin.send("post", CATALOGUE, signature).expect(201);
    const doublon = await admin.send("post", CATALOGUE, signature).expect(409);
    expect(doublon.body.code).toBe("SIGNATURE_SERVICE_EXISTANT");
    const choix = await admin.send("post", ANNONCES, { ...BROUILLON, id_signature: true }).expect(400);
    expect(choix.body.code).toBe("SIGNATURE_ID_INVALIDE");
});
