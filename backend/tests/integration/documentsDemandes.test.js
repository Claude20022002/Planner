import { randomUUID } from "node:crypto";
import { jest } from "@jest/globals";
import { closeDatabase, createUser, loginAs, resetDatabase } from "./helpers/testApp.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { DemandeDocument, DocumentDelivre, EtapeDemandeDocument, ModeleDocument, Notification } from "../../models/index.js";
import { assurerModelesDeDepart } from "../../services/documents/modelesDeDepart.js";

/**
 * Demandes de documents et leur suivi (plan DOC-03, § 8, « serveur, intégration ») : l'étudiant
 * crée, liste et lit les siennes (404 sur celle d'un autre) ; un modèle non demandable donne 400 ;
 * l'administration prend, bloque, débloque et délivre (document créé et lié, 5 étapes, 4 alertes) ;
 * délivrer une demande retirée donne 409 ; le guichet crée une demande pour un étudiant.
 */

jest.setTimeout(120000);

const comptes = {};
const modeles = {};
const BASE = "/api/demandes-documents";

const CORPS = "Le présent document est établi pour {{prenom}} {{nom}}, année {{annee}}.";

beforeAll(async () => {
    await resetDatabase();
    comptes.admin = await createUser("admin");
    comptes.etudiant = await createUser("etudiant");
    comptes.autre = await createUser("etudiant");
    comptes.enseignant = await createUser("enseignant");
    await assurerModelesDeDepart();
    // Le certificat devient demandable, avec un délai indicatif ; l'attestation de départ reste non demandable
    modeles.certificat = await ModeleDocument.findOne({ where: { code_type: "certificat_scolarite" } });
    await modeles.certificat.update({ demandable: true, delai_jours: 3 });
    modeles.attestation = await ModeleDocument.findOne({ where: { code_type: "attestation" } });
    modeles.inactif = await ModeleDocument.create({ code_type: "attestation", titre: "Attestation retirée", corps_modele: CORPS, demandable: true, actif: false });
    // Cinq de plus, pour atteindre la limite de 5 demandes ouvertes
    modeles.autres = [];
    for (let n = 1; n <= 5; n += 1) {
        modeles.autres.push(await ModeleDocument.create({ code_type: "releve", titre: `Relevé numéro ${n}`, corps_modele: CORPS, demandable: true }));
    }
});

afterAll(closeDatabase);

beforeEach(async () => {
    await EtapeDemandeDocument.destroy({ where: {} });
    await DemandeDocument.destroy({ where: {} });
    await DocumentDelivre.destroy({ where: {} });
    await Notification.destroy({ where: {} });
    resetRateLimiters();
});

const demander = (client, corps = {}) => client.send("post", BASE, { id_modele: modeles.certificat.id_modele, ...corps });
const geste = (client, id, nom, corps = {}) => client.send("post", `${BASE}/${id}/${nom}`, corps);
const alertesDe = (compte) => Notification.findAll({ where: { id_user: compte.id_user }, order: [["id_notification", "ASC"]] });

describe("l'étudiant demande et suit", () => {
    test("il voit les modèles demandables et actifs, avec leur délai indicatif", async () => {
        const etudiant = await loginAs(comptes.etudiant);
        const reponse = await etudiant.get(`${BASE}/modeles`);
        expect(reponse.status).toBe(200);
        const ids = reponse.body.data.map((modele) => modele.id);
        expect(ids).toContain(modeles.certificat.id_modele);
        expect(ids).not.toContain(modeles.attestation.id_modele);
        expect(ids).not.toContain(modeles.inactif.id_modele);
        expect(reponse.body.data.find((modele) => modele.id === modeles.certificat.id_modele)).toMatchObject({ delai_jours: 3, titre: "Certificat de scolarité" });
    });

    test("il crée, liste et lit les siennes ; celle d'un autre donne 404, qu'elle existe ou non", async () => {
        const etudiant = await loginAs(comptes.etudiant);
        // Un id_user envoyé par l'étudiant est ignoré : la demande est toujours la sienne
        const creee = await demander(etudiant, { usage: "  stage   en entreprise ", id_user: comptes.autre.id_user });
        expect(creee.status).toBe(201);
        expect(creee.body).toMatchObject({ etat: "envoyee", usage: "stage en entreprise", guichet: false, modele: { id: modeles.certificat.id_modele } });
        expect(creee.body.etapes).toHaveLength(1);
        expect(await DemandeDocument.count({ where: { id_user: comptes.etudiant.id_user } })).toBe(1);
        // Il vient de la faire : aucune alerte
        expect(await alertesDe(comptes.etudiant)).toHaveLength(0);

        const liste = await etudiant.get(BASE);
        expect(liste.body.data.map((demande) => demande.id)).toEqual([creee.body.id]);
        expect((await etudiant.get(`${BASE}/${creee.body.id}`)).status).toBe(200);

        const autre = await loginAs(comptes.autre);
        const chezLAutre = await autre.get(`${BASE}/${creee.body.id}`);
        const inexistante = await autre.get(`${BASE}/999999`);
        expect(chezLAutre.status).toBe(404);
        expect(inexistante.status).toBe(404);
        expect(chezLAutre.body.message).toBe(inexistante.body.message);
        expect((await autre.get(BASE)).body.data).toEqual([]);
        // Ni lire, ni retirer celle d'un autre
        expect((await geste(autre, creee.body.id, "retirer")).status).toBe(404);
    });

    test("un modèle non demandable, désactivé ou inconnu donne 400", async () => {
        const etudiant = await loginAs(comptes.etudiant);
        for (const id of [modeles.attestation.id_modele, modeles.inactif.id_modele, 999999, "x"]) {
            const reponse = await demander(etudiant, { id_modele: id });
            expect(reponse.status).toBe(400);
            expect(reponse.body.code).toBe("MODELE_NON_DEMANDABLE");
        }
        expect((await demander(etudiant, { usage: "u".repeat(301) })).status).toBe(400);
    });

    test("une seule demande ouverte par modèle, 5 au plus ; un retrait libère la place", async () => {
        const etudiant = await loginAs(comptes.etudiant);
        const premiere = await demander(etudiant);
        const double = await demander(etudiant);
        expect(double.status).toBe(409);
        expect(double.body.code).toBe("DEMANDE_EN_DOUBLE");

        for (const modele of modeles.autres.slice(0, 4)) expect((await demander(etudiant, { id_modele: modele.id_modele })).status).toBe(201);
        const sixieme = await demander(etudiant, { id_modele: modeles.autres[4].id_modele });
        expect(sixieme.status).toBe(409);
        expect(sixieme.body.code).toBe("DEMANDES_TROP_NOMBREUSES");

        expect((await geste(etudiant, premiere.body.id, "retirer")).body.etat).toBe("retiree");
        expect((await demander(etudiant, { id_modele: modeles.autres[4].id_modele })).status).toBe(201);
    });

    test("un enseignant ne voit que ses demandes et ne dépose rien dans la file étudiante", async () => {
        const etudiant = await loginAs(comptes.etudiant);
        const creee = await demander(etudiant);
        expect(creee.status).toBe(201);
        const enseignant = await loginAs(comptes.enseignant);
        const activation = jest.replaceProperty(process, "env", { ...process.env, DEMANDES_DOCUMENTS_ENSEIGNANTS_ACTIVES: "true" });
        try {
            const propre = await enseignant.send("post", BASE, {
                code_catalogue: "demande_libre", texte: "Document fictif", reference_creation: randomUUID(),
            }).expect(201);
            const liste = await enseignant.get(BASE).expect(200);
            expect(liste.body.data.map(({ id }) => id)).toEqual([propre.body.id]);
            expect(liste.body.data.map(({ id }) => id)).not.toContain(creee.body.id);
        } finally {
            activation.restore();
        }
        expect((await demander(enseignant)).status).toBe(403);
        await enseignant.get(`${BASE}?profil=etudiant`).expect(403);
        expect((await enseignant.get(`${BASE}/${creee.body.id}`)).status).toBe(404);
        await enseignant.send("post", BASE, { code_catalogue: "demande_libre", texte: "" }).expect(400);
    });
});

describe("la scolarité traite", () => {
    test("prendre, bloquer, débloquer, délivrer : document créé et lié, 5 étapes, 4 alertes", async () => {
        const etudiant = await loginAs(comptes.etudiant);
        const admin = await loginAs(comptes.admin);
        const { id } = (await demander(etudiant, { usage: "banque" })).body;

        expect((await geste(admin, id, "prendre")).body.etat).toBe("en_cours");
        const bloquee = await geste(admin, id, "bloquer", { motif: "situation_financiere", texte: "Passez à la scolarité régulariser votre dossier." });
        expect(bloquee.status).toBe(200);
        expect(bloquee.body).toMatchObject({ etat: "bloquee", motif_code: "situation_financiere", motif_libelle: "Situation financière" });
        expect((await geste(admin, id, "debloquer")).body.etat).toBe("en_cours");
        const prete = await geste(admin, id, "delivrer", { filiere: "Gestion" });
        expect(prete.status).toBe(200);
        expect(prete.body.etat).toBe("prete");

        const document = await DocumentDelivre.findByPk(prete.body.id_document);
        expect(document).not.toBeNull();
        expect(document).toMatchObject({ id_user: comptes.etudiant.id_user, id_modele: modeles.certificat.id_modele, delivre_par: comptes.admin.id_user });

        const suivi = await etudiant.get(`${BASE}/${id}`);
        expect(suivi.body.etapes.map((etape) => etape.etat)).toEqual(["envoyee", "en_cours", "bloquee", "en_cours", "prete"]);
        expect(suivi.body.etapes[2]).toMatchObject({ motif_code: "situation_financiere", motif_texte: "Passez à la scolarité régulariser votre dossier." });
        // L'étudiant ne voit pas qui a fait chaque geste ; l'administration, si
        expect(suivi.body.etapes.some((etape) => "par" in etape)).toBe(false);
        expect((await admin.get(`${BASE}/${id}`)).body.etapes[1].par).toBe(comptes.admin.id_user);

        const alertes = await alertesDe(comptes.etudiant);
        expect(alertes.map((alerte) => alerte.titre)).toEqual(["Demande prise en charge", "Demande bloquée", "Demande débloquée", "Votre document est prêt"]);
        expect(alertes.every((alerte) => alerte.lien === `/demandes/${id}`)).toBe(true);
        // Le texte de la scolarité, jamais un montant (Q7)
        expect(alertes[1].message).toContain("Passez à la scolarité régulariser votre dossier.");

        // Le document se relit par l'API de DOC-01
        expect((await etudiant.get(`/api/documents/${prete.body.id_document}`)).status).toBe(200);
    });

    test("délivrer une demande retirée donne 409, et rien n'est délivré", async () => {
        const etudiant = await loginAs(comptes.etudiant);
        const admin = await loginAs(comptes.admin);
        const { id } = (await demander(etudiant)).body;
        expect((await geste(etudiant, id, "retirer")).status).toBe(200);
        const reponse = await geste(admin, id, "delivrer");
        expect(reponse.status).toBe(409);
        expect(reponse.body.code).toBe("ETAT_INCOMPATIBLE");
        expect(reponse.body.message).toBe("Cette demande est retirée : elle ne peut pas être délivrée");
        expect(await DocumentDelivre.count()).toBe(0);
    });

    test("chaque geste dans son état : prise en charge, plus de retrait ; prendre n'est pas débloquer", async () => {
        const etudiant = await loginAs(comptes.etudiant);
        const admin = await loginAs(comptes.admin);
        const { id } = (await demander(etudiant)).body;
        // Délivrer exige une demande prise en charge
        expect((await geste(admin, id, "delivrer")).status).toBe(409);
        expect((await geste(admin, id, "debloquer")).status).toBe(409);
        await geste(admin, id, "prendre");
        expect((await geste(etudiant, id, "retirer")).status).toBe(409);
        await geste(admin, id, "bloquer", { motif: "piece_manquante", texte: "Déposez une copie de votre carte." });
        expect((await geste(admin, id, "prendre")).status).toBe(409);
        // Bloquée : l'étudiant peut de nouveau retirer
        expect((await geste(etudiant, id, "retirer")).body.etat).toBe("retiree");
    });

    test("bloquer et refuser exigent un motif de la liste et un texte", async () => {
        const etudiant = await loginAs(comptes.etudiant);
        const admin = await loginAs(comptes.admin);
        const { id } = (await demander(etudiant)).body;
        for (const corps of [{}, { motif: "montant_du", texte: "Un texte assez long." }, { motif: "autre", texte: "  " }, { motif: "autre", texte: "x".repeat(501) }]) {
            const reponse = await geste(admin, id, "bloquer", corps);
            expect(reponse.status).toBe(400);
            expect(reponse.body.code).toBe("MOTIF_INVALIDE");
        }
        const refusee = await geste(admin, id, "refuser", { motif: "situation_administrative", texte: "Inscription non finalisée cette année." });
        expect(refusee.body).toMatchObject({ etat: "refusee", motif_libelle: "Situation administrative" });
        const [alerte] = await alertesDe(comptes.etudiant);
        expect(alerte).toMatchObject({ titre: "Demande refusée", type_notification: "error" });
    });

    test("les gestes sont réservés à l'administration", async () => {
        const etudiant = await loginAs(comptes.etudiant);
        const { id } = (await demander(etudiant)).body;
        for (const nom of ["prendre", "bloquer", "debloquer", "refuser", "delivrer"]) {
            expect((await geste(etudiant, id, nom, { motif: "autre", texte: "Un texte assez long." })).status).toBe(403);
        }
        const admin = await loginAs(comptes.admin);
        expect((await geste(admin, id, "retirer")).status).toBe(403);
    });

    test("deux guichets délivrent la même demande en même temps : un seul document", async () => {
        const etudiant = await loginAs(comptes.etudiant);
        const admin = await loginAs(comptes.admin);
        const second = await loginAs(comptes.admin);
        const { id } = (await demander(etudiant)).body;
        await geste(admin, id, "prendre");
        const reponses = await Promise.all([geste(admin, id, "delivrer"), geste(second, id, "delivrer")]);
        expect(reponses.map((reponse) => reponse.status).sort()).toEqual([200, 409]);
        expect(await DocumentDelivre.count()).toBe(1);
    });

    // Régression (relecture du 9 déc.) : la délivrance prenait une seconde connexion sous le verrou de
    // la demande. Plus de délivrances simultanées que le pool n'a de connexions (5) l'épuisaient
    test("huit délivrances simultanées de huit demandes : toutes passent, chacune avec son document", async () => {
        const admin = await loginAs(comptes.admin);
        const ids = [];
        const parEtudiant = [
            [comptes.etudiant, [modeles.certificat, ...modeles.autres.slice(0, 4)]],
            [comptes.autre, modeles.autres.slice(0, 3)],
        ];
        for (const [compte, demandables] of parEtudiant) {
            const client = await loginAs(compte);
            for (const modele of demandables) ids.push((await demander(client, { id_modele: modele.id_modele })).body.id);
        }
        for (const id of ids) await geste(admin, id, "prendre");

        const reponses = await Promise.all(ids.map((id) => geste(admin, id, "delivrer")));
        expect(reponses.map((reponse) => reponse.status)).toEqual(ids.map(() => 200));
        const documents = new Set(reponses.map((reponse) => reponse.body.id_document));
        expect(documents.size).toBe(8);
        expect(await DocumentDelivre.count()).toBe(8);
    });

    test("la file de l'administration, des plus anciennes aux plus récentes, filtrée par état", async () => {
        const admin = await loginAs(comptes.admin);
        const premiere = (await demander(await loginAs(comptes.etudiant))).body;
        const seconde = (await demander(await loginAs(comptes.autre))).body;
        await geste(admin, seconde.id, "prendre");
        const file = await admin.get(BASE);
        expect(file.body.data.map((demande) => demande.id)).toEqual([premiere.id, seconde.id]);
        expect(file.body.data[0].etudiant).toMatchObject({ nom: comptes.etudiant.nom });
        expect((await admin.get(`${BASE}?etat=envoyee`)).body.data.map((demande) => demande.id)).toEqual([premiere.id]);
        expect((await admin.get(`${BASE}?etat=ouvertes`)).body.data).toHaveLength(2);
        expect((await admin.get(`${BASE}?etat=perdue`)).status).toBe(400);
    });
});

describe("le guichet (contexte A)", () => {
    test("l'administration crée une demande pour un étudiant ; il la voit, et en est prévenu", async () => {
        const admin = await loginAs(comptes.admin);
        const creee = await demander(admin, { id_user: comptes.etudiant.id_user, usage: "visa" });
        expect(creee.status).toBe(201);
        expect(creee.body).toMatchObject({ etat: "envoyee", guichet: true, id_user: comptes.etudiant.id_user });

        const etudiant = await loginAs(comptes.etudiant);
        expect((await etudiant.get(BASE)).body.data.map((demande) => demande.id)).toEqual([creee.body.id]);
        const alertes = await alertesDe(comptes.etudiant);
        expect(alertes.map((alerte) => alerte.titre)).toEqual(["Demande enregistrée au guichet"]);
        expect(alertes[0].lien).toBe(`/demandes/${creee.body.id}`);
        // Les mêmes limites qu'en ligne
        expect((await demander(etudiant)).body.code).toBe("DEMANDE_EN_DOUBLE");
    });

    test("au guichet, l'étudiant est requis, et ce doit être un étudiant", async () => {
        const admin = await loginAs(comptes.admin);
        expect((await demander(admin)).status).toBe(400);
        expect((await demander(admin, { id_user: comptes.enseignant.id_user })).status).toBe(400);
        expect((await demander(admin, { id_user: 999999 })).status).toBe(404);
    });
});
