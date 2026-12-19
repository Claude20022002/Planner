// DOC-03 : droits de la file, bulletin VSC-08 et délivrance atomique.
import { jest } from "@jest/globals";
import sequelize from "../../config/db.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import {
    ContexteEvaluation, DocumentDelivre, EtapeDemandeDocument, HistoriqueEvaluation, InscriptionEvaluation,
    MaquetteEvaluation, ModeleDocument, PublicationEvaluation, ReleveEvaluation, ResultatEvaluation,
} from "../../models/index.js";
import { assurerModelesDeDepart } from "../../services/documents/modelesDeDepart.js";
import { definirEnvoiArchiveS3 } from "../../services/documents/stockageArchive.js";
import { DROITS } from "../../services/habilitations/matrice.js";
import { compteEvaluation, referentielEvaluation } from "./helpers/evaluations.js";
import { anonymous, closeDatabase, createUser, loginAs, resetDatabase } from "./helpers/testApp.js";

jest.setTimeout(120000);
const BASE = "/api/demandes-documents";
const RELEVES = "/api/documents/releves-academiques";
const archiver = jest.fn(async () => ({}));
let ancienAdmin, scolarite, enseignant, etudiant, autreEtudiant;

beforeAll(async () => {
    await resetDatabase();
    await assurerModelesDeDepart();
    ancienAdmin = await loginAs(await createUser("admin"));
    const compte = await compteEvaluation("scolarite");
    await compte.update({ role: "personnel" }, { hooks: false });
    scolarite = await loginAs(compte);
    enseignant = await loginAs(await createUser("enseignant"));
    etudiant = await loginAs(await createUser("etudiant"));
    autreEtudiant = await loginAs(await createUser("etudiant"));
    jest.replaceProperty(process, "env", {
        ...process.env, S3_ENDPOINT: "http://minio.test:9000", S3_CLE_ACCES: "essai", S3_CLE_SECRETE: "essai",
    });
    definirEnvoiArchiveS3(archiver);
});
beforeEach(() => {
    resetRateLimiters();
    archiver.mockClear();
});
afterAll(async () => {
    definirEnvoiArchiveS3(null);
    jest.restoreAllMocks();
    await closeDatabase();
});

const geste = (client, id, nom, donnees) => client.send("post", `${BASE}/${id}/${nom}`, donnees);

async function prendre(client, choix, agent = scolarite) {
    const { body } = await client.send("post", BASE, choix).expect(201);
    await geste(agent, body.id, "prendre").expect(200);
    return body.id;
}

async function publier(suffixe, etudiants) {
    const { contexte: coordonnees } = await referentielEvaluation(suffixe);
    const contexte = await ContexteEvaluation.create(coordonnees);
    const { id_contexte } = contexte;
    const { id_maquette } = await MaquetteEvaluation.create({ id_contexte, version: 1, echelle: 20, regles: {} });
    const maintenant = new Date();
    const { id_publication } = await PublicationEvaluation.create({
        id_contexte, id_maquette, revision: 1, delibere_par: ancienAdmin.user.id_user, delibere_le: maintenant,
        publie_par: ancienAdmin.user.id_user, publie_le: maintenant,
    });
    for (const [index, { id_user: id_etudiant }] of etudiants.entries()) {
        const { id_inscription } = await InscriptionEvaluation.create({ id_contexte, id_etudiant, groupes: [] });
        await ResultatEvaluation.create({
            id_contexte, id_publication, id_inscription, id_etudiant, moyenne_semestre: 12 + index,
            lignes_modules: [{ libelle: "Module fictif", moyenne: 12 + index, credits_acquis: "3" }],
            credits_acquis: "3", decision: "valide",
        });
    }
    await contexte.update({ etat: "publie", id_publication_active: id_publication });
    return { id_contexte, id_publication };
}

test("la scolarité et l'ancien admin délivrent un ancien modèle, avec le même sceau", async () => {
    const { id_modele } = await ModeleDocument.create({
        code_type: "attestation", titre: "Attestation fictive", demandable: true,
        corps_modele: "Cette attestation est établie pour {{prenom}} {{nom}}.",
    });
    const id = await prendre(etudiant, { id_modele });
    await geste(enseignant, id, "delivrer").expect(403);
    await scolarite.send("post", "/api/documents", { id_modele, id_user: etudiant.user.id_user }).expect(403);
    const { body } = await geste(scolarite, id, "delivrer").expect(200);
    expect(body).toMatchObject({ etat: "prete", mode_delivrance: "genere", id_document: expect.any(Number) });
    const { body: document } = await etudiant.get(`/api/documents/${body.id_document}`).expect(200);
    await geste(scolarite, id, "reprendre").expect(409);
    const { body: verification } = await anonymous().get(`/api/documents/verification/${document.code}`).expect(200);
    expect(verification.statut).toBe("valide");

    const idGuichet = await prendre(autreEtudiant, { id_modele }, ancienAdmin);
    expect((await geste(ancienAdmin, idGuichet, "delivrer").expect(200)).body.mode_delivrance).toBe("genere");
    await ancienAdmin.send("post", "/api/documents", { id_modele, id_user: autreEtudiant.user.id_user }).expect(201);
    const { body: demande } = await etudiant.send("post", BASE, { id_modele }).expect(201);
    await geste(etudiant, demande.id, "retirer").expect(200);
    await geste(scolarite, demande.id, "delivrer").expect(409);
});

test("le bulletin reprend l'étudiant de la demande et exige le droit VSC-08", async () => {
    const id = await prendre(etudiant, { code_catalogue: "bulletin" });
    const { body: indisponible } = await geste(scolarite, id, "delivrer").expect(409);
    expect(indisponible.code).toBe("BULLETIN_INDISPONIBLE");
    expect(indisponible).not.toHaveProperty("semestres");
    expect((await etudiant.get(`${BASE}/${id}`).expect(200)).body.etat).toBe("en_cours");
    await geste(scolarite, id, "delivrer", { mode: "guichet" }).expect(400);
    const autreSemestre = await publier("-AUTRE-DOC", [autreEtudiant.user]);
    await geste(scolarite, id, "delivrer", { id_contexte: autreSemestre.id_contexte }).expect(404);
    const semestre = await publier("-DOC", [etudiant.user]);
    const droit = jest.replaceProperty(DROITS["notes.releve.delivrer"], "roles", []);
    try {
        await geste(scolarite, id, "delivrer").expect(403);
    } finally {
        droit.restore();
    }
    const second = await publier("-DOC-BIS", [etudiant.user]);
    const troisieme = await publier("-DOC-TER", [etudiant.user]);
    const inactif = await publier("-DOC-INACTIF", [etudiant.user]);
    await ContexteEvaluation.update({ id_publication_active: null }, { where: { id_contexte: inactif.id_contexte } });
    const { body: ambigu } = await geste(scolarite, id, "delivrer").expect(409);
    expect(ambigu).toEqual({
        message: "Choisissez le semestre du bulletin.",
        code: "BULLETIN_CONTEXTE_REQUIS",
        semestres: [semestre, second, troisieme].map(({ id_contexte }) => ({
            id_contexte, libelle: "S3 · 2030-2031 · Filière fictive",
        })),
    });
    const { body } = await geste(scolarite, id, "delivrer", {
        id_contexte: semestre.id_contexte, id_etudiant: autreEtudiant.user.id_user,
    }).expect(200);
    const { body: document } = await etudiant.get(`/api/documents/${body.id_document}`).expect(200);
    expect(document.releve_academique).toMatchObject({ ...semestre, moyenne_semestre: "12.00" });
    await autreEtudiant.get(`/api/documents/${body.id_document}`).expect(404);

    const { body: direct } = await scolarite.send("post", RELEVES, {
        ...semestre, id_etudiant: etudiant.user.id_user,
    }).expect(201);
    expect(direct.id).toBe(body.id_document);
    await geste(scolarite, id, "reprendre").expect(409);
});

test("une frise interrompue annule le bulletin, son lien, sa trace et son archivage", async () => {
    const client = await loginAs(await createUser("etudiant"));
    const semestre = await publier("-ANNULATION", [client.user]);
    const id = await prendre(client, { code_catalogue: "bulletin" });
    const nombreReleves = await ReleveEvaluation.count();
    const frise = jest.spyOn(sequelize.models.EtapeDemandeDocument, "create");
    try {
        frise.mockRejectedValueOnce(new Error("Frise interrompue (test)"));
        await geste(scolarite, id, "delivrer").expect(500);
    } finally {
        frise.mockRestore();
    }
    expect(await ReleveEvaluation.count()).toBe(nombreReleves);
    expect(await DocumentDelivre.count({ where: { id_user: client.user.id_user } })).toBe(0);
    expect(await HistoriqueEvaluation.count({ where: { id_contexte: semestre.id_contexte, action: "releve_delivre" } })).toBe(0);
    expect(archiver).not.toHaveBeenCalled();
    const { body } = await client.get(`${BASE}/${id}`).expect(200);
    expect(body).toMatchObject({ etat: "en_cours", id_document: null, mode_delivrance: null });
    expect(body.etapes).toHaveLength(2);

    await geste(scolarite, id, "delivrer").expect(200);
    expect(archiver).toHaveBeenCalledTimes(1);
    expect(await EtapeDemandeDocument.count({ where: { id_demande: id, etat: "prete" } })).toBe(1);
});

test("les délivrances du même semestre aboutissent au-delà de la capacité du pool", async () => {
    const clients = [];
    const demandes = [];
    const taillePool = sequelize.connectionManager.pool.maxSize;
    for (let index = 0; index <= taillePool; index += 1) {
        const client = await loginAs(await createUser("etudiant"));
        clients.push(client);
        demandes.push(await prendre(client, { code_catalogue: "bulletin" }));
    }
    await publier("-POOL", clients.map(({ user }) => user));
    const reponses = await Promise.all(demandes.map((id) => geste(scolarite, id, "delivrer").expect(200)));
    expect(new Set(reponses.map(({ body }) => body.id_document)).size).toBe(clients.length);
    for (const [index, { body }] of reponses.entries()) {
        expect(body).toMatchObject({ etat: "prete", mode_delivrance: "genere" });
        expect((await DocumentDelivre.findByPk(body.id_document)).id_user).toBe(clients[index].user.id_user);
    }
});
