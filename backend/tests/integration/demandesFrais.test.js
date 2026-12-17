// DOC-03 : migration 0121, réglages d'école et confirmation des frais dans la frise.
import { jest } from "@jest/globals";
import { Sequelize } from "sequelize";
import request from "supertest";
import app from "../../app.js";
import sequelize from "../../config/db.js";
import { dansEtablissement } from "../../contexte/etablissement.js";
import { installerEcolePilote } from "../../demo/ecolePilote.js";
import { enregistrerEtablissement, oublierEtablissements } from "../../middleware/etablissementMiddleware.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { down, up } from "../../migrations/0121-demandes-catalogue-delivrance.js";
import { migrateurPour } from "../../migrations/migrator.js";
import {
    DemandeDocument, DocumentDelivre, FichierDemandeDocument, ModeleDocument, Notification, ReglageCatalogueDemandeDocument,
} from "../../models/index.js";
import { CODES_CATALOGUE, TEXTE_FRAIS } from "../../../shared/catalogueDemandes.js";
import { compteEvaluation } from "./helpers/evaluations.js";
import { creerEtablissement } from "./helpers/fabriqueEtablissement.js";
import { closeDatabase, createUser, loginAs, PASSWORD, resetDatabase } from "./helpers/testApp.js";

jest.setTimeout(180000);
const BASE = "/api/demandes-documents";
const REGLAGES = BASE + "/catalogue/reglages";
const BASE_B = "planner_doc_frais_b_test";
const HOTE_B = "doc-frais-b.planner.test";
const PDF = Buffer.from("%PDF-1.7\nEssai fictif\n%%EOF");
const contexteMigration = { queryInterface: sequelize.getQueryInterface() };
let admin, scolarite, etudiant, modele;

beforeAll(async () => {
    await resetDatabase({ neuve: true });
    admin = await loginAs(await createUser("admin"));
    const compte = await compteEvaluation("scolarite");
    await compte.update({ role: "personnel" }, { hooks: false });
    scolarite = await loginAs(compte);
    etudiant = await loginAs(await createUser("etudiant"));
    modele = await ModeleDocument.create({
        code_type: "attestation", titre: "Attestation fictive", demandable: true,
        corps_modele: "Cette attestation est établie pour {{prenom}} {{nom}}.",
    });
});
beforeEach(resetRateLimiters);
afterAll(closeDatabase);

const regler = (code, valeur = true, client = admin) => client.send("put", `${REGLAGES}/${code}`, { exige_reglement_frais: valeur });
const geste = (id, nom, corps) => scolarite.send("post", `${BASE}/${id}/${nom}`, corps);
const consulter = () => admin.get(REGLAGES).expect(200);
const actifs = ({ body }) => body.data.filter((ligne) => ligne.exige_reglement_frais).map((ligne) => ligne.code_catalogue);
const deposer = (id, confirmation = "") => scolarite.agent.post(`${BASE}/${id}/delivrer?nom=preuve.pdf${confirmation}`)
    .set("X-CSRF-Token", scolarite.csrf).set("Content-Type", "application/pdf").send(PDF);

async function prendre(choix) {
    const { body } = await etudiant.send("post", BASE, choix).expect(201);
    await geste(body.id, "prendre").expect(200);
    return body.id;
}

test("0121 laisse les réglages vides et conserve les demandes antérieures", async () => {
    const defaut = CODES_CATALOGUE.map((code_catalogue) => ({ code_catalogue, exige_reglement_frais: false }));
    expect((await consulter()).body.data).toEqual(defaut);
    expect(await ReglageCatalogueDemandeDocument.count()).toBe(0);
    await down(contexteMigration);
    const maintenant = new Date();
    await contexteMigration.queryInterface.bulkInsert("DemandesDocuments", [{
        id_modele: modele.id_modele, id_user: etudiant.user.id_user, etat: "envoyee",
        createdAt: maintenant, updatedAt: maintenant,
    }]);
    await up(contexteMigration);
    expect((await consulter()).body.data).toEqual(defaut);
    expect(await ReglageCatalogueDemandeDocument.count()).toBe(0);
    await up(contexteMigration);
    expect(await ReglageCatalogueDemandeDocument.count()).toBe(0);
    const { body: { data: [demande] } } = await etudiant.get(BASE).expect(200);
    expect(demande).toMatchObject({
        modele: { id: modele.id_modele }, code_catalogue: null, mode_delivrance: null, pret_guichet_le: null, fichier: null,
    });

    await regler("bulletin").expect(200);
    await up(contexteMigration);
    expect(actifs(await consulter())).toEqual(["bulletin"]);
    expect(await ReglageCatalogueDemandeDocument.count()).toBe(1);
    await expect(down(contexteMigration)).rejects.toThrow(/retour arrière refusé.*ReglagesCatalogueDemandesDocuments/);
    await regler("bulletin", false).expect(200);
    expect((await consulter()).body.data).toEqual(defaut);
    expect(await ReglageCatalogueDemandeDocument.count()).toBe(1);

    // Teste la protection de la frise sur une demande historique qui ne bloque pas elle-même la descente.
    const { queryInterface } = contexteMigration;
    await queryInterface.bulkInsert("EtapesDemandesDocuments", [{
        id_demande: demande.id, etat: "bloquee", motif_code: "frais", le: maintenant,
    }]);
    await expect(down(contexteMigration)).rejects.toThrow(/retour arrière refusé.*EtapesDemandesDocuments/);
    await queryInterface.bulkDelete("EtapesDemandesDocuments", { id_demande: demande.id });
    await queryInterface.bulkInsert("EtapesDemandesDocuments", [{
        id_demande: demande.id, etat: "prete", frais_confirmes_par: scolarite.user.id_user,
        frais_confirmes_le: maintenant, le: maintenant,
    }]);
    await expect(down(contexteMigration)).rejects.toThrow(/retour arrière refusé.*EtapesDemandesDocuments/);
    await DemandeDocument.destroy({ where: { id_demande: demande.id } });
});

test("réglage réservé à l'administration et propre à l'école, avec trois codes actifs en démo", async () => {
    await scolarite.get(REGLAGES).expect(403);
    await regler("bulletin", true, scolarite).expect(403);
    await regler("code_inconnu").expect(400);
    await regler("bulletin", "true").expect(400);

    await sequelize.query(`CREATE DATABASE \`${BASE_B}\``);
    let connexionB;
    try {
        const { username, password } = sequelize.config;
        connexionB = new Sequelize(BASE_B, username, password, { ...sequelize.options, logging: false });
        await migrateurPour(connexionB).up();
        const ecoleB = creerEtablissement("doc-frais-b", connexionB);
        enregistrerEtablissement(HOTE_B, ecoleB);
        const compteB = await dansEtablissement(ecoleB, () => createUser("admin"));
        const { body: { access_token } } = await request(app).post("/api/auth/login").set("Host", HOTE_B).set("X-Client", "mobile")
            .send({ email: compteB.email, password: PASSWORD }).expect(200);
        const lireB = () => request(app).get(REGLAGES).set("Host", HOTE_B).set("Authorization", `Bearer ${access_token}`).expect(200);
        expect(actifs(await lireB())).toEqual([]);
        await regler("convention_stage").expect(200);
        expect(actifs(await lireB())).toEqual([]);

        await dansEtablissement(ecoleB, installerEcolePilote);
        expect(actifs(await lireB())).toEqual(["homologation", "bulletin", "attestation_reussite"]);
        expect(await dansEtablissement(ecoleB, () => ReglageCatalogueDemandeDocument.count())).toBe(3);
        expect(actifs(await consulter())).toEqual(["convention_stage"]);
    } finally {
        oublierEtablissements();
        await connexionB?.close();
        await sequelize.query(`DROP DATABASE \`${BASE_B}\``);
        await regler("convention_stage", false).expect(200);
    }
});

test.each([
    ["attestation_inscription", (id) => deposer(id), (id) => deposer(id, "&frais_regles=true")],
    ["homologation", (id) => geste(id, "delivrer", { mode: "guichet", frais_regles: false }),
        (id) => geste(id, "delivrer", { mode: "guichet", frais_regles: true, frais_confirmes_par: 99999, frais_confirmes_le: "2099-12-31" })],
])("%s : blocage, confirmation de session et nouvelle confirmation après reprise", async (code, sansAccord, avecAccord) => {
    const id = await prendre({ code_catalogue: code });
    await regler(code).expect(200);
    const { body: entree } = await scolarite.get(`${BASE}/${id}`).expect(200);
    expect(entree.exige_reglement_frais).toBe(true);
    const { body } = await sansAccord(id).expect(200);
    expect(body).toMatchObject({
        etat: "bloquee", motif_code: "frais", motif_texte: TEXTE_FRAIS,
        id_document: null, fichier: null, pret_guichet_le: null, mode_delivrance: null,
    });
    expect(body.etapes.at(-1)).toMatchObject({ etat: "bloquee", motif_code: "frais", frais_confirmes_par: null });
    expect(await FichierDemandeDocument.findByPk(id)).toBeNull();
    const alerte = await Notification.findOne({
        where: { id_user: etudiant.user.id_user, lien: `/demandes/${id}`, titre: "Demande bloquée" },
    });
    expect(alerte.message).toBe(`« ${body.titre} » : ${TEXTE_FRAIS}`);

    await geste(id, "debloquer").expect(200);
    const { body: delivree } = await avecAccord(id).expect(200);
    const confirmation = delivree.etapes.at(-1);
    expect(delivree.etat).toBe("prete");
    expect(confirmation).toMatchObject({ etat: "prete", frais_confirmes_par: scolarite.user.id_user, frais_confirmes_le: confirmation.le });
    expect(confirmation.frais_confirmes_le).toEqual(expect.any(String));
    const { body: vueEtudiante } = await etudiant.get(`${BASE}/${id}`).expect(200);
    expect(vueEtudiante.etapes.find(({ etat }) => etat === "bloquee").motif_texte).toBe(TEXTE_FRAIS);
    expect(vueEtudiante.etapes.at(-1)).not.toHaveProperty("frais_confirmes_par");
    expect(vueEtudiante.etapes.at(-1)).not.toHaveProperty("frais_confirmes_le");

    const { body: reprise } = await geste(id, "reprendre").expect(200);
    expect(reprise.etapes.at(-2)).toEqual(confirmation);
    expect((await sansAccord(id).expect(200)).body.etat).toBe("bloquee");
    await etudiant.send("post", `${BASE}/${id}/retirer`).expect(200);
});

test("le bulletin soumis se bloque avant d'émettre un relevé et le motif manuel reste possible", async () => {
    const code = "bulletin";
    await regler(code).expect(200);
    const id = await prendre({ code_catalogue: code });
    const nombre = await DocumentDelivre.count();
    expect((await geste(id, "delivrer").expect(200)).body).toMatchObject({ etat: "bloquee", motif_code: "frais", id_document: null });
    expect(await DocumentDelivre.count()).toBe(nombre);
    await geste(id, "debloquer").expect(200);
    const { body } = await geste(id, "bloquer", { motif: "frais", texte: "Texte ignoré par le serveur" }).expect(200);
    expect(body.motif_texte).toBe(TEXTE_FRAIS);
    await etudiant.send("post", `${BASE}/${id}/retirer`).expect(200);
});

test("un échec de la frise annule le PDF et sa confirmation", async () => {
    await regler("attestation_reussite").expect(200);
    const id = await prendre({ code_catalogue: "attestation_reussite" });
    const ecriture = jest.spyOn(sequelize.models.EtapeDemandeDocument, "create");
    try {
        ecriture.mockRejectedValueOnce(new Error("Frise interrompue (test)"));
        await deposer(id, "&frais_regles=true").expect(500);
    } finally {
        ecriture.mockRestore();
    }
    expect(await FichierDemandeDocument.findByPk(id)).toBeNull();
    const { body } = await scolarite.get(`${BASE}/${id}`).expect(200);
    expect(body).toMatchObject({ etat: "en_cours", fichier: null, mode_delivrance: null });
    expect(body.etapes.map(({ frais_confirmes_par }) => frais_confirmes_par)).toEqual([null, null]);
});

test.each([
    { code_catalogue: "attestation_scolarite" }, { libelle: "Dossier fictif" },
])("une demande non soumise se délivre sans confirmation (%j)", async (choix) => {
    const id = await prendre(choix);
    const { body } = await geste(id, "delivrer", { mode: "guichet" }).expect(200);
    expect(body.etapes.at(-1)).toMatchObject({ etat: "prete", frais_confirmes_par: null, frais_confirmes_le: null });
});
