// Vérifie les parcours serveur, les droits et l'effacement des demandes MOB-23 7a.
import { randomUUID } from "node:crypto";
import { jest } from "@jest/globals";
import { anonymous, closeDatabase, createUser, loginAs, resetDatabase } from "./helpers/testApp.js";
import { aLHeureDeLEcole } from "./helpers/heureLocale.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import {
    DemandeDocument, DocumentDelivre, EtapeDemandeDocument, FichierDemandeDocument,
    JournalSecurite, Notification, RoleCompte, Users,
} from "../../models/index.js";
import { anonymiser } from "../../services/desactivation/anonymisation.js";
import { jourCivilEcole } from "../../services/documents/demandesEnseignants.js";
import { assurerModeleTravail } from "../../services/documents/modeleTravail.js";
import { modifierIdentite } from "../../services/etablissement/identite.js";

jest.setTimeout(120000);
const BASE = "/api/demandes-documents";
const REGISTRE = "/api/documents";
const PDF = Buffer.from("%PDF-1.7\nDocument fictif\n%%EOF");
const PERIODE = { periode_debut: "2023-09-01", periode_fin: "2024-08-31" };
const GENERER = { mode: "genere", periode_confirmee: true, langue: "en" };
const MOTIF = "La pièce justificative manque.";
let titulaire, autre, direction, scolarite, activation;

const demandeTravail = (champs = {}) => ({
    code_catalogue: "attestation_travail", ...PERIODE, reference_creation: randomUUID(), ...champs,
});
const demandeLibre = (texte = "Document fictif") => ({ code_catalogue: "demande_libre", texte, reference_creation: randomUUID() });
const deposer = (client, corps) => client.send("post", BASE, corps);
const geste = (client, id, nom, corps) => client.send("post", `${BASE}/${id}/${nom}`, corps);
const pdf = (client, id, contenu = PDF) => client.agent.post(`${BASE}/${id}/delivrer?nom=exemple.pdf`)
    .set("X-CSRF-Token", client.csrf).set("Content-Type", "application/pdf").send(contenu);

async function compteAvecRole(role) {
    const compte = await createUser("admin");
    await RoleCompte.destroy({ where: { id_user: compte.id_user } });
    await RoleCompte.create({ id_user: compte.id_user, role, attribue_par: compte.id_user });
    await compte.update({ role: "personnel" });
    return loginAs(compte);
}

async function prendre(client, corps) {
    const { body } = await deposer(client, corps).expect(201);
    await geste(direction, body.id, "prendre").expect(200);
    return body.id;
}

beforeAll(async () => {
    await resetDatabase();
    titulaire = await loginAs(await createUser("enseignant"));
    autre = await loginAs(await createUser("enseignant"));
    direction = await compteAvecRole("direction");
    scolarite = await compteAvecRole("scolarite");
});
beforeEach(async () => {
    activation = jest.replaceProperty(process, "env", { ...process.env, DEMANDES_DOCUMENTS_ENSEIGNANTS_ACTIVES: "true" });
    resetRateLimiters();
    await DemandeDocument.destroy({ where: {} });
    await DocumentDelivre.destroy({ where: {} });
});
afterEach(() => activation?.restore());
afterAll(closeDatabase);

test("catalogue, fermeture par défaut et relance d'un dépôt passé", async () => {
    delete process.env.DEMANDES_DOCUMENTS_ENSEIGNANTS_ACTIVES;
    const catalogue = `${BASE}/catalogue/enseignant`;
    const { body } = await titulaire.get(catalogue).expect(200).expect("Cache-Control", "private, no-store");
    expect(body).toEqual({
        creation_active: false, data: [
            { code: "attestation_travail", delai_jours: null }, { code: "demande_libre", delai_jours: null },
        ],
    });
    await direction.get(catalogue).expect(200);
    await scolarite.get(catalogue).expect(403);
    const corps = demandeLibre();
    expect((await deposer(titulaire, corps).expect(403)).body.code).toBe("FONCTION_INACTIVE");
    process.env.DEMANDES_DOCUMENTS_ENSEIGNANTS_ACTIVES = "true";
    const creee = await deposer(titulaire, corps).expect(201);
    delete process.env.DEMANDES_DOCUMENTS_ENSEIGNANTS_ACTIVES;
    expect((await deposer(titulaire, corps).expect(200)).body).toMatchObject({ id: creee.body.id, texte: corps.texte });
    await titulaire.get(`${BASE}/${creee.body.id}`).expect(200);
    await geste(direction, creee.body.id, "prendre").expect(200);
});

test("période inclusive de 366 jours, dates civiles de l'école et champs stricts", async () => {
    const demain = jourCivilEcole(aLHeureDeLEcole("2031-06-02", "00:00"));
    const veille = jourCivilEcole(new Date(aLHeureDeLEcole("2031-06-02", "00:00").getTime() - 1));
    expect([veille, demain]).toEqual(["2031-06-01", "2031-06-02"]);
    for (const corps of [
        demandeTravail({ periode_fin: "2024-09-01" }), demandeTravail({ periode_fin: "2024-02-30" }),
        demandeTravail({ periode_debut: "2024-09-01" }), demandeTravail({ periode_debut: jourCivilEcole(), periode_fin: jourCivilEcole() }),
        demandeTravail({ id_user: autre.user.id_user }), demandeLibre(" "), demandeLibre("x".repeat(301)),
        { ...demandeLibre(), reference_creation: "12345678-1234-1234-8234-123456789abc" },
        { ...demandeLibre(), fichier: "pièce" },
    ]) await deposer(titulaire, corps).expect(400);
    const { body } = await deposer(titulaire, demandeTravail()).expect(201);
    expect(body).toMatchObject({ ...PERIODE, profil_demandeur: "enseignant", texte: null, statut_document: null });
    await deposer(titulaire, demandeLibre("x".repeat(300))).expect(201);
});

test("le compte sérialise l'idempotence, les doublons normalisés et le plafond de cinq", async () => {
    const corps = demandeLibre("  Cafe\u0301   fictif ");
    const depots = await Promise.all([deposer(titulaire, corps), deposer(titulaire, corps)]);
    expect(depots.map(({ status }) => status).sort()).toEqual([200, 201]);
    expect(depots[0].body.id).toBe(depots[1].body.id);
    const reutilisee = await deposer(titulaire, { ...corps, texte: "Autre document" }).expect(409);
    expect(reutilisee.body.code).toBe("REFERENCE_CREATION_REUTILISEE");
    const double = await deposer(titulaire, demandeLibre("Café fictif")).expect(409);
    expect(double.body.code).toBe("DEMANDE_EN_DOUBLE");
    const depotsDistincts = await Promise.all(Array.from({ length: 5 }, (_, index) => deposer(titulaire, demandeLibre(`Document ${index}`))));
    expect(depotsDistincts.filter(({ status }) => status === 201)).toHaveLength(4);
    expect(depotsDistincts.find(({ status }) => status === 409)?.body.code).toBe("DEMANDES_TROP_NOMBREUSES");
    await geste(titulaire, depots[0].body.id, "retirer").expect(200);
    await deposer(titulaire, demandeLibre("Un autre document")).expect(201);
});

test("file cloisonnée, transition et remise de la demande libre par PDF puis guichet", async () => {
    const id = await prendre(titulaire, demandeLibre());
    const { body } = await direction.get(`${BASE}?profil=enseignant&etat=ouvertes`).expect(200);
    expect(body.data).toEqual([expect.objectContaining({ id, titulaire: { nom: titulaire.user.nom, prenom: titulaire.user.prenom } })]);
    await scolarite.get(`${BASE}?profil=enseignant`).expect(403);
    await scolarite.get(`${BASE}/${id}`).expect(404);
    await autre.get(`${BASE}/${id}`).expect(404);
    await geste(autre, id, "retirer").expect(404);
    for (const action of ["prendre", "bloquer", "debloquer", "refuser", "delivrer", "reprendre"]) {
        await geste(scolarite, id, action).expect(404);
    }
    await geste(direction, id, "bloquer", { motif: "frais" }).expect(400);
    await geste(direction, id, "bloquer", { motif: "piece_manquante", texte: MOTIF }).expect(200);
    await geste(direction, id, "debloquer").expect(200);
    await pdf(direction, id, Buffer.from("Faux PDF")).expect(400);
    await pdf(direction, id, Buffer.alloc(20 * 1024 * 1024 + 1)).expect(413);
    await pdf(direction, id).expect(200);
    const url = `${BASE}/${id}/fichier`;
    const complet = await titulaire.get(url).expect(200).expect("Cache-Control", "private, no-store");
    expect(complet.body).toEqual(PDF);
    await titulaire.get(url).set("Range", "bytes=0-7").set("If-Range", complet.headers.etag).expect(206)
        .expect("Content-Range", `bytes 0-7/${PDF.length}`);
    await titulaire.get(url).set("Range", "bytes=999-").expect(416);
    await autre.get(url).set("Range", "bytes=0-7").expect(404);
    await scolarite.get(url).expect(404);
    await geste(direction, id, "reprendre").expect(200);
    await titulaire.get(url).expect(404);
    const guichet = await geste(direction, id, "delivrer", { mode: "guichet" }).expect(200);
    expect(guichet.body).toMatchObject({ mode_delivrance: "guichet", pret_guichet_le: expect.any(String), id_document: null });
    expect(guichet.body.etapes.some(({ par }) => par === direction.user.id_user)).toBe(true);
    const detail = await titulaire.get(`${BASE}/${id}`).expect(200);
    expect(detail.body.etapes.every((etape) => !("par" in etape))).toBe(true);
    const alertes = await Notification.findAll({ where: { lien: `/demandes/${id}` } });
    expect(alertes).toHaveLength(6);
    expect(alertes.map(({ message }) => message).join(" ")).not.toMatch(/justificative manque|Document fictif/);
});

test("délivrance unique, contenu figé, publication bornée et correction par révocation", async () => {
    await modifierIdentite({ nom: "École fictive Alpha" });
    const id = await prendre(titulaire, demandeTravail());
    const modele = await assurerModeleTravail();
    await modele.update({ actif: false });
    expect((await geste(direction, id, "delivrer", GENERER).expect(409)).body.code).toBe("MODELE_INACTIF");
    await modele.update({ actif: true, champs_publics: ["personne.nom", "texte"] });
    await geste(direction, id, "delivrer", { ...GENERER, langue: "ar" }).expect(400);
    const autresAgents = await compteAvecRole("direction");
    const resultats = await Promise.all([geste(direction, id, "delivrer", GENERER), geste(autresAgents, id, "delivrer", GENERER)]);
    expect(resultats.map(({ status }) => status).sort()).toEqual([200, 409]);
    const prete = resultats.find(({ status }) => status === 200).body;
    expect(prete.etapes.map(({ etat }) => etat)).toEqual(["envoyee", "en_cours", "prete"]);
    expect(await DocumentDelivre.count()).toBe(1);
    const url = `${REGISTRE}/${prete.id_document}`;
    await modifierIdentite({ nom: "École fictive Bêta" });
    await Users.update({ nom: "Nom modifié" }, { where: { id_user: titulaire.user.id_user } });
    const document = (await titulaire.get(url).expect(200).expect("Cache-Control", "private, no-store")).body;
    expect(document).toMatchObject({ ...PERIODE, langue: "en", ecole: { nom: "École fictive Alpha" }, personne: { nom: titulaire.user.nom } });
    const publique = `${REGISTRE}/verification/${document.code}`;
    expect((await anonymous().get(publique).expect(200).expect("Cache-Control", "no-store").expect("X-Robots-Tag", "noindex")).body)
        .toEqual({ statut: "valide", champs: { type: "attestation_travail", "ecole.nom": "École fictive Alpha", delivre_le: document.delivre_le } });
    await autre.get(url).expect(404);
    await scolarite.get(url).expect(404);
    await titulaire.get(`${url}/archive`).expect(403);
    await scolarite.send("post", `${url}/archive`).expect(403);
    await scolarite.send("post", `${url}/revocation`, { motif: MOTIF }).expect(403);
    await direction.send("post", `${url}/revocation`, { motif: MOTIF }).expect(200);
    expect((await anonymous().get(publique).expect(200)).body).toMatchObject({ statut: "revoque", revoque_le: expect.any(String) });
    expect((await titulaire.get(`${BASE}/${id}`).expect(200)).body.statut_document).toBe("revoque");
    const journal = await JournalSecurite.findOne({ where: { evenement: "document_revoque" }, order: [["id_evenement", "DESC"]] });
    expect(journal).toMatchObject({ id_user: null, id_acteur: direction.user.id_user, details: { id_document: prete.id_document } });
    expect(JSON.stringify(journal.details)).not.toContain(MOTIF);
    const correction = await prendre(titulaire, demandeTravail());
    const deuxieme = await geste(direction, correction, "delivrer", { ...GENERER, langue: "fr" }).expect(200);
    expect(deuxieme.body.id_document).not.toBe(prete.id_document);
});

test("un changement de rôle ne reclasse ni le dossier ni son attestation", async () => {
    const compte = await createUser("enseignant");
    const session = await loginAs(compte);
    const id = await prendre(session, demandeTravail());
    const prete = await geste(direction, id, "delivrer", GENERER).expect(200);
    await compte.update({ role: "etudiant" });
    await session.get(`${BASE}/${id}`).expect(404);
    await session.get(`${REGISTRE}/${prete.body.id_document}`).expect(404);
    expect((await session.get(REGISTRE).expect(200)).body.data).toEqual([]);
    expect((await direction.get(REGISTRE).expect(200)).body.data.map((document) => document.id)).toContain(prete.body.id_document);
});

test("l'anonymisation concurrente efface les demandes, frises et PDF et détache les attestations", async () => {
    const compte = await createUser("enseignant");
    const session = await loginAs(compte);
    const travail = await prendre(session, demandeTravail());
    const remise = await prendre(session, demandeLibre());
    const { body } = await geste(direction, travail, "delivrer", GENERER).expect(200);
    const avant = await DocumentDelivre.findByPk(body.id_document);
    await pdf(direction, remise).expect(200);
    const autreTravail = await prendre(session, demandeTravail({ periode_fin: "2024-07-31" }));
    await compte.update({ actif: false });
    const [effacement, delivrance] = await Promise.all([
        anonymiser(direction.user, compte.id_user), geste(direction, autreTravail, "delivrer", GENERER),
    ]);
    expect(effacement).toEqual({ statut: "anonymise" });
    expect([200, 404]).toContain(delivrance.status);
    expect(await DemandeDocument.count({ where: { id_user: compte.id_user } })).toBe(0);
    expect(await FichierDemandeDocument.findByPk(remise)).toBeNull();
    expect(await EtapeDemandeDocument.count({ where: { id_demande: [travail, remise, autreTravail] } })).toBe(0);
    expect(await DocumentDelivre.count({ where: { id_user: compte.id_user } })).toBe(0);
    const apres = await DocumentDelivre.findByPk(body.id_document);
    expect(apres).toMatchObject({ id_user: null, contenu_fige: avant.contenu_fige, empreinte: avant.empreinte });
    await direction.get(`${BASE}/${remise}/fichier`).expect(404);
    const publique = `${REGISTRE}/verification/${avant.code_verification}`;
    expect((await anonymous().get(publique).expect(200)).body.statut).toBe("valide");
    await apres.destroy();
    expect((await anonymous().get(publique).expect(200)).body).toEqual({ statut: "invalide" });
});
