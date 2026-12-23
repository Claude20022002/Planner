import {
    closeDatabase,
    createPlanningFixture,
    createUser,
    loginAs,
    resetDatabase,
} from "./helpers/testApp.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { Appartenir, Filiere, OffreStage, ResponsableFiliere, TuteurStage } from "../../models/index.js";

/**
 * Conventions de stage (STA-02, lot 1) : l'étudiant écrit et dépose, l'administration ou le
 * responsable de filière signe ou refuse avec un motif. Une convention signée ne se modifie plus ;
 * celle d'un autre étudiant répond 404, comme une convention absente.
 */

let admin;
let responsable;
let autreResponsable;
let enseignant;
let etudiant;
let etudiant2;
let fixture;
let secondeFiliere;

const conventionValide = (surcharge = {}) => ({
    entreprise: "Hestim Digital",
    ville: "Casablanca",
    poste: "Développeur web",
    missions: "Maintenance d'une plateforme de planning scolaire, du back-office à l'API.",
    date_debut: "2026-03-02",
    date_fin: "2026-08-31",
    tuteur: { nom: "Nadia Alaoui", fonction: "Responsable technique", email: "n.alaoui@entreprise.ma", telephone: "+212 6 12 34 56 78" },
    ...surcharge,
});

const creerBrouillon = async (session = null, surcharge = {}) =>
    (await (session ?? (await loginAs(etudiant))).send("post", "/api/conventions-stage", conventionValide(surcharge))).body;

const deposer = async (id, session = null) => (await (session ?? (await loginAs(etudiant))).send("post", `/api/conventions-stage/${id}/depot`));
const signer = async (id, session) => (await session).send("post", `/api/conventions-stage/${id}/signature`);
const refuser = async (id, motif, session) => (await session).send("post", `/api/conventions-stage/${id}/refus`, { motif });

beforeAll(async () => {
    await resetDatabase();
    admin = await createUser("admin");
    responsable = await createUser("enseignant");
    autreResponsable = await createUser("enseignant");
    enseignant = await createUser("enseignant");
    etudiant = await createUser("etudiant");
    etudiant2 = await createUser("etudiant");
    fixture = await createPlanningFixture({ admin, enseignant, etudiant });
    await Appartenir.create({ id_user_etudiant: etudiant2.id_user, id_groupe: fixture.groupe.id_groupe });
    secondeFiliere = await Filiere.create({ code_filiere: "GB-STA", nom_filiere: "Génie biologique" });
    await ResponsableFiliere.create({ id_user: responsable.id_user, id_filiere: fixture.filiere.id_filiere });
    await ResponsableFiliere.create({ id_user: autreResponsable.id_user, id_filiere: secondeFiliere.id_filiere });
});
afterAll(closeDatabase);
beforeEach(resetRateLimiters);

describe("Écrire une convention", () => {
    test("l'étudiant crée un brouillon : filière figée, tuteur rendu, année du stage conservée", async () => {
        const res = await (await loginAs(etudiant)).send("post", "/api/conventions-stage", conventionValide());
        expect(res.status).toBe(201);
        expect(res.body).toMatchObject({
            statut: "brouillon",
            entreprise: "Hestim Digital",
            poste: "Développeur web",
            date_debut: "2026-03-02",
            date_fin: "2026-08-31",
            filiere: "Informatique & IA",
            tuteur: { nom: "Nadia Alaoui", fonction: "Responsable technique" },
            etudiant: `${etudiant.prenom} ${etudiant.nom}`,
            motif_refus: null,
            signee_le: null,
        });
        expect(res.body.id_user_etudiant).toBe(etudiant.id_user);
    });

    test("l'administration et l'enseignant ne créent pas de convention", async () => {
        expect((await (await loginAs(admin)).send("post", "/api/conventions-stage", conventionValide())).status).toBe(403);
        expect((await (await loginAs(enseignant)).send("post", "/api/conventions-stage", conventionValide())).status).toBe(403);
    });

    test("un contenu incomplet est refusé, avec le motif du champ", async () => {
        const courtes = await (await loginAs(etudiant)).send("post", "/api/conventions-stage", conventionValide({ missions: "Trop court." }));
        expect(courtes.status).toBe(400);
        expect(courtes.body.code).toBe("CONVENTION_INVALIDE");
        expect(courtes.body.message).toContain("missions");

        const courriel = await (await loginAs(etudiant)).send("post", "/api/conventions-stage", conventionValide({ tuteur: { nom: "Nadia", email: "pas-un-courriel" } }));
        expect(courriel.status).toBe(400);
        expect(courriel.body.message).toContain("courriel");
    });

    test("une offre rapprochée doit exister ; la convention tient sans offre", async () => {
        const offerte = await OffreStage.create({
            titre: "Stage développeur web",
            entreprise: "Hestim Digital",
            ville: "Casablanca",
            description: "Stage de six mois sur la maintenance d'une plateforme de planning scolaire.",
            id_user_auteur: admin.id_user,
            statut: "publiee",
        });
        const avec = await (await loginAs(etudiant)).send("post", "/api/conventions-stage", conventionValide({ id_offre_stage: offerte.id_offre_stage }));
        expect(avec.status).toBe(201);
        expect(avec.body.id_offre_stage).toBe(offerte.id_offre_stage);

        const absente = await (await loginAs(etudiant)).send("post", "/api/conventions-stage", conventionValide({ id_offre_stage: 999999 }));
        expect(absente.status).toBe(404);
    });
});

describe("Déposer, signer, refuser", () => {
    test("un brouillon déposé n'est plus modifiable et ne se redépose pas", async () => {
        const convention = await creerBrouillon();
        const depot = await deposer(convention.id);
        expect(depot.status).toBe(200);
        expect(depot.body.statut).toBe("deposee");
        expect(depot.body.deposee_le).not.toBeNull();

        const modification = await (await loginAs(etudiant)).send("put", `/api/conventions-stage/${convention.id}`, conventionValide({ poste: "Autre poste" }));
        expect(modification.status).toBe(409);
        expect(modification.body.code).toBe("CONVENTION_DEPOSEE");

        const second = await deposer(convention.id);
        expect(second.status).toBe(409);
        expect(second.body.code).toBe("CONVENTION_DEPOSEE");
    });

    test("le responsable de la filière signe, et une convention signée ne bouge plus", async () => {
        const convention = await creerBrouillon();
        await deposer(convention.id);

        const signature = await signer(convention.id, await loginAs(responsable));
        expect(signature.status).toBe(200);
        expect(signature.body.statut).toBe("signee");
        expect(signature.body.signee_le).not.toBeNull();

        const modification = await (await loginAs(etudiant)).send("put", `/api/conventions-stage/${convention.id}`, conventionValide());
        expect(modification.status).toBe(409);
        expect(modification.body.code).toBe("CONVENTION_SIGNEE");

        const suppression = await (await loginAs(etudiant)).send("delete", `/api/conventions-stage/${convention.id}`);
        expect(suppression.status).toBe(409);
        expect(suppression.body.code).toBe("CONVENTION_SIGNEE");

        const refus = await refuser(convention.id, "Trop tard pour refuser", await loginAs(responsable));
        expect(refus.status).toBe(409);
        expect(refus.body.code).toBe("CONVENTION_SIGNEE");
    });

    test("un responsable d'une autre filière ne signe pas : 404, comme une convention absente", async () => {
        const convention = await creerBrouillon();
        await deposer(convention.id);

        const autre = await signer(convention.id, await loginAs(autreResponsable));
        expect(autre.status).toBe(404);
        const absente = await signer(999999, await loginAs(autreResponsable));
        expect(absente.status).toBe(404);
        expect(autre.body).toEqual(absente.body);
    });

    test("un refus exige un motif ; l'étudiant corrige, redépose, et l'administration signe", async () => {
        const convention = await creerBrouillon();
        await deposer(convention.id);

        const sansMotif = await refuser(convention.id, "", await loginAs(admin));
        expect(sansMotif.status).toBe(400);
        expect(sansMotif.body.code).toBe("MOTIF_REQUIS");

        const refus = await refuser(convention.id, "Dates à revoir avec l'entreprise", await loginAs(responsable));
        expect(refus.status).toBe(200);
        expect(refus.body).toMatchObject({ statut: "refusee", motif_refus: "Dates à revoir avec l'entreprise" });
        expect(refus.body.refusee_le).not.toBeNull();

        const correction = await (await loginAs(etudiant)).send("put", `/api/conventions-stage/${convention.id}`, conventionValide({ date_debut: "2026-04-01", date_fin: "2026-09-30" }));
        expect(correction.status).toBe(200);
        expect(correction.body).toMatchObject({ statut: "brouillon", motif_refus: null, date_debut: "2026-04-01" });

        await deposer(convention.id);
        const signature = await signer(convention.id, await loginAs(admin));
        expect(signature.status).toBe(200);
        expect(signature.body.statut).toBe("signee");
    });

    test("une convention non déposée ne se signe ni ne se refuse", async () => {
        const convention = await creerBrouillon();
        const signature = await signer(convention.id, await loginAs(admin));
        expect(signature.status).toBe(409);
        expect(signature.body.code).toBe("CONVENTION_NON_DEPOSEE");

        const refus = await refuser(convention.id, "Rien à refuser", await loginAs(admin));
        expect(refus.status).toBe(409);
        expect(refus.body.code).toBe("CONVENTION_NON_DEPOSEE");
    });
});

describe("Voir, lister, supprimer", () => {
    test("l'étudiant ne voit que les siennes ; celle d'un autre répond 404", async () => {
        const mienne = await creerBrouillon();
        await creerBrouillon(await loginAs(etudiant2));

        const session = await loginAs(etudiant);
        const liste = await session.get("/api/conventions-stage");
        expect(liste.status).toBe(200);
        expect(liste.body.data.map((c) => c.id)).toContain(mienne.id);
        expect(liste.body.data.every((c) => c.id_user_etudiant === etudiant.id_user)).toBe(true);

        const autre = await session.get(`/api/conventions-stage/${999999}`);
        const detail = await session.get(`/api/conventions-stage/${mienne.id}`);
        expect(detail.status).toBe(200);
        const fuite = await session.get(`/api/conventions-stage/${(await creerBrouillon(await loginAs(etudiant2))).id}`);
        expect(fuite.status).toBe(404);
        expect(fuite.body).toEqual(autre.body);
    });

    test("le responsable liste les conventions de sa filière ; l'administration voit tout", async () => {
        const liste = await (await loginAs(responsable)).get("/api/conventions-stage");
        expect(liste.status).toBe(200);
        expect(liste.body.data.every((c) => c.filiere === "Informatique & IA")).toBe(true);
        expect(liste.body.data.length).toBeGreaterThan(0);

        const tout = await (await loginAs(admin)).get("/api/conventions-stage");
        expect(tout.body.data.length).toBeGreaterThanOrEqual(liste.body.data.length);

        // Un enseignant ni responsable ni référent voit une liste vide, plus un 403
        const vide = await (await loginAs(enseignant)).get("/api/conventions-stage");
        expect(vide.status).toBe(200);
        expect(vide.body.data).toEqual([]);
    });

    test("le filtre de statut est contrôlé", async () => {
        const res = await (await loginAs(admin)).get("/api/conventions-stage?statut=perdue");
        expect(res.status).toBe(400);
        expect(res.body.code).toBe("CONVENTION_INVALIDE");
    });

    test("un brouillon se supprime avec son tuteur ; une déposée se refuse, elle ne se supprime pas", async () => {
        const convention = await creerBrouillon();
        const tuteursAvant = await TuteurStage.count();
        const supprime = await (await loginAs(etudiant)).send("delete", `/api/conventions-stage/${convention.id}`);
        expect(supprime.status).toBe(204);
        expect((await (await loginAs(etudiant)).get(`/api/conventions-stage/${convention.id}`)).status).toBe(404);
        // Le tuteur appartient à la convention : il part avec elle, sans orphelin
        expect(await TuteurStage.count()).toBe(tuteursAvant - 1);

        const seconde = await creerBrouillon();
        await deposer(seconde.id);
        const refuse = await (await loginAs(etudiant)).send("delete", `/api/conventions-stage/${seconde.id}`);
        expect(refuse.status).toBe(409);
        expect(refuse.body.code).toBe("CONVENTION_DEPOSEE");
    });

    test("un identifiant invalide répond 404", async () => {
        expect((await (await loginAs(admin)).get("/api/conventions-stage/abc")).status).toBe(404);
    });
});

describe("Liste du référent (STA-05)", () => {
    const champsSuivi = ["date_debut", "date_fin", "entreprise", "etudiant", "filiere", "id", "role_vue", "statut"];

    const signerEtAssigner = async (idReferent) => {
        const convention = await creerBrouillon();
        await deposer(convention.id);
        expect((await signer(convention.id, await loginAs(admin))).status).toBe(200);
        const pose = await (await loginAs(admin)).send("post", `/api/conventions-stage/${convention.id}/referent`, {
            referent_id_user: idReferent,
        });
        expect(pose.status).toBe(200);
        return convention;
    };

    test("le référent hors filière voit sa convention, champs limités, et ne signe pas", async () => {
        const convention = await signerEtAssigner(enseignant.id_user);
        const session = await loginAs(enseignant);

        const liste = await session.get("/api/conventions-stage");
        expect(liste.status).toBe(200);
        const vue = liste.body.data.find((c) => c.id === convention.id);
        expect(vue).toMatchObject({
            id: convention.id,
            entreprise: "Hestim Digital",
            etudiant: `${etudiant.prenom} ${etudiant.nom}`,
            date_debut: "2026-03-02",
            date_fin: "2026-08-31",
            statut: "signee",
            filiere: "Informatique & IA",
            role_vue: "referent",
        });
        expect(Object.keys(vue).sort()).toEqual(champsSuivi);
        expect(vue.missions).toBeUndefined();
        expect(vue.tuteur).toBeUndefined();

        const detail = await session.get(`/api/conventions-stage/${convention.id}`);
        expect(detail.status).toBe(200);
        expect(Object.keys(detail.body).sort()).toEqual(champsSuivi);
        expect(detail.body.role_vue).toBe("referent");

        const signature = await signer(convention.id, session);
        expect([403, 404]).toContain(signature.status);
        const refus = await refuser(convention.id, "Le référent ne refuse pas", session);
        expect([403, 404]).toContain(refus.status);
    });

    test("un enseignant ni responsable ni référent : liste vide, détail 404", async () => {
        const convention = await signerEtAssigner(enseignant.id_user);
        const autre = await createUser("enseignant");
        const session = await loginAs(autre);

        const liste = await session.get("/api/conventions-stage");
        expect(liste.status).toBe(200);
        expect(liste.body.data).toEqual([]);

        const absente = await session.get("/api/conventions-stage/999999");
        const detail = await session.get(`/api/conventions-stage/${convention.id}`);
        expect(detail.status).toBe(404);
        expect(detail.body).toEqual(absente.body);
    });

    test("le responsable garde la présentation complète de sa filière", async () => {
        const convention = await signerEtAssigner(enseignant.id_user);
        const session = await loginAs(responsable);

        const liste = await session.get("/api/conventions-stage");
        expect(liste.status).toBe(200);
        const vue = liste.body.data.find((c) => c.id === convention.id);
        expect(vue.role_vue).toBeUndefined();
        expect(vue.missions).toBeTruthy();
        expect(vue.tuteur?.nom).toBe("Nadia Alaoui");
        expect(vue.filiere).toBe("Informatique & IA");

        const detail = await session.get(`/api/conventions-stage/${convention.id}`);
        expect(detail.status).toBe(200);
        expect(detail.body.missions).toBeTruthy();
        expect(detail.body.tuteur?.email).toBe("n.alaoui@entreprise.ma");
        expect(detail.body.role_vue).toBeUndefined();
    });

    test("un référent remplacé ne voit plus la convention", async () => {
        const convention = await signerEtAssigner(enseignant.id_user);
        const suivant = await createUser("enseignant");
        expect(
            (await (await loginAs(admin)).send("post", `/api/conventions-stage/${convention.id}/referent`, {
                referent_id_user: suivant.id_user,
            })).status
        ).toBe(200);

        const ancien = await loginAs(enseignant);
        const liste = await ancien.get("/api/conventions-stage");
        expect(liste.status).toBe(200);
        expect(liste.body.data.map((c) => c.id)).not.toContain(convention.id);
        expect((await ancien.get(`/api/conventions-stage/${convention.id}`)).status).toBe(404);

        const nouveau = await loginAs(suivant);
        const vue = (await nouveau.get(`/api/conventions-stage/${convention.id}`)).body;
        expect(vue.role_vue).toBe("referent");
        expect(vue.id).toBe(convention.id);
    });
});
