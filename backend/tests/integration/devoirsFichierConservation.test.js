import { resetDatabase, closeDatabase, createUser, createPlanningFixture, loginAs } from "./helpers/testApp.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { AnneeUniversitaire, Appartenir, CoursComposante, Devoir, DevoirRendu, Enseignement, EnseignementEnseignant, FichierDevoir, Periode, Users } from "../../models/index.js";
import { configurerS3DeTest, installerFauxS3 } from "../helpers/fauxS3.js";
import { purgerFichiersDevoirs } from "../../services/devoirs/purgerFichiers.js";

/**
 * COU-02, lot c : purge des fichiers (Q18) et copies à l'anonymisation (Q19), sur le faux S3.
 * Le devoir et les notes restent à la purge. L'énoncé reste à l'anonymisation.
 */

const PDF = Buffer.from("%PDF-1.7\n%dossier-2099\n");
const demain = () => new Date(Date.now() + 24 * 3600 * 1000).toISOString();
const ilYA = (ans) => new Date(Date.now() - ans * 366 * 24 * 3600 * 1000);

let admin;
let enseignant;
let eleveA;
let eleveB;
let fixture;
let faux;
let retirerConfiguration;
let drapeauAvant;
let idDevoir;
let idJeune;

const deposer = (client, url, nom) => client.agent.put(`${url}?nom=${encodeURIComponent(nom)}`).set("X-CSRF-Token", client.csrf).set("Content-Type", "application/pdf").send(PDF);
const desactiver = (id, corps) => admin.send("post", `/api/users/${id}/desactivation`, { motif: "depart", ...corps });
const anonymiser = (id) => admin.send("post", `/api/users/${id}/anonymisation`);

beforeAll(async () => {
    drapeauAvant = process.env.DEVOIRS_FICHIER_ACTIFS;
    process.env.DEVOIRS_FICHIER_ACTIFS = "true";
    retirerConfiguration = configurerS3DeTest();
    await resetDatabase();
    const compteAdmin = await createUser("admin");
    admin = await loginAs(compteAdmin);
    enseignant = await createUser("enseignant");
    eleveA = await createUser("etudiant", { prenom: "Amina", nom: "Benali" });
    eleveB = await createUser("etudiant", { prenom: "Yanis", nom: "Alaoui" });
    fixture = await createPlanningFixture({ admin: compteAdmin, enseignant, etudiant: eleveA });
    await Appartenir.create({ id_user_etudiant: eleveB.id_user, id_groupe: fixture.groupe.id_groupe });
    const annee = await AnneeUniversitaire.create({ libelle: "2026-2027", date_debut: "2026-09-01", date_fin: "2027-07-31", active: true });
    const periode = await Periode.create({ id_annee: annee.id_annee, code: "S1", date_debut: "2026-09-14", date_fin: "2027-01-22", nb_semaines: 15 });
    const composante = await CoursComposante.create({ id_cours: fixture.cours.id_cours, type: "TD", volume_heures: 21, niveau_groupe: "promotion" });
    const enseignement = await Enseignement.create({ id_composante: composante.id_composante, id_periode: periode.id_periode, heures_prevues: 21 });
    await enseignement.setGroupes([fixture.groupe.id_groupe]);
    await EnseignementEnseignant.create({ id_enseignement: enseignement.id_enseignement, id_user: enseignant.id_user, role: "principal", statut_service: "accepte" });
});

afterAll(async () => {
    if (drapeauAvant === undefined) delete process.env.DEVOIRS_FICHIER_ACTIFS;
    else process.env.DEVOIRS_FICHIER_ACTIFS = drapeauAvant;
    faux?.retirer();
    retirerConfiguration?.();
    await closeDatabase();
});

beforeEach(() => {
    resetRateLimiters();
    faux = installerFauxS3();
});

const corps = (titre) => ({ type: "fichier", titre, consignes: "Rendre un PDF.", id_cours: fixture.cours.id_cours, id_groupe: fixture.groupe.id_groupe, date_limite: demain() });

describe("Q19 et Q18", () => {
    test("deux comptes : l'un est effacé, l'autre et l'énoncé restent", async () => {
        const prof = await loginAs(enseignant);
        const cree = await prof.send("post", "/api/devoirs", corps("Dossier 2099"));
        expect(cree.status).toBe(201);
        idDevoir = cree.body.devoir.id;
        expect((await deposer(prof, `/api/devoirs/${idDevoir}/enonce`, "enonce.pdf")).status).toBe(200);
        const a = await loginAs(eleveA);
        const b = await loginAs(eleveB);
        expect((await deposer(a, `/api/devoirs/${idDevoir}/copie`, "copie-amina.pdf")).status).toBe(200);
        expect((await deposer(b, `/api/devoirs/${idDevoir}/copie`, "copie-yanis.pdf")).status).toBe(200);
        expect((await prof.send("put", `/api/devoirs/${idDevoir}/copies/${eleveA.id_user}/note`, { note: 14 })).status).toBe(200);
        expect((await prof.send("put", `/api/devoirs/${idDevoir}/copies/${eleveB.id_user}/note`, { note: 11 })).status).toBe(200);
        const ligneA = await FichierDevoir.findOne({ where: { id_devoir: idDevoir, id_user: eleveA.id_user } });
        const ligneB = await FichierDevoir.findOne({ where: { id_devoir: idDevoir, id_user: eleveB.id_user } });
        expect([...faux.objets.keys()]).toEqual(expect.arrayContaining([`planner/${ligneA.cle_objet}`, `planner/${ligneB.cle_objet}`]));
        const quiz = await Devoir.create({ titre: "Quiz", type: "quiz", id_cours: fixture.cours.id_cours, id_user_enseignant: enseignant.id_user, date_limite: demain() });
        await DevoirRendu.create({ id_devoir: quiz.id_devoir, id_user: eleveA.id_user, reponses: [], note: 8, rendu_le: new Date() });

        expect((await desactiver(eleveA.id_user)).status).toBe(200);
        expect((await anonymiser(eleveA.id_user)).status).toBe(200);

        expect(await FichierDevoir.count({ where: { id_devoir: idDevoir, id_user: eleveA.id_user } })).toBe(0);
        expect(await DevoirRendu.count({ where: { id_devoir: idDevoir, id_user: eleveA.id_user } })).toBe(0);
        expect(await DevoirRendu.count({ where: { id_devoir: quiz.id_devoir, id_user: eleveA.id_user } })).toBe(1);
        expect(await FichierDevoir.count({ where: { id_devoir: idDevoir, id_user: eleveB.id_user } })).toBe(1);
        expect(await DevoirRendu.count({ where: { id_devoir: idDevoir, id_user: eleveB.id_user } })).toBe(1);
        expect(await FichierDevoir.count({ where: { id_devoir: idDevoir, id_user: null } })).toBe(1);
        expect(await Devoir.findByPk(idDevoir)).not.toBeNull();
        expect([...faux.objets.keys()]).not.toContain(`planner/${ligneA.cle_objet}`);
        expect([...faux.objets.keys()]).toContain(`planner/${ligneB.cle_objet}`);
    });

    test("une panne MinIO empêche l'anonymisation et laisse la copie, puis le nouvel essai la retire", async () => {
        const eleveC = await createUser("etudiant", { prenom: "Lina", nom: "Marchand" });
        await Appartenir.create({ id_user_etudiant: eleveC.id_user, id_groupe: fixture.groupe.id_groupe });
        expect((await deposer(await loginAs(eleveC), `/api/devoirs/${idDevoir}/copie`, "copie-lina.pdf")).status).toBe(200);
        expect((await desactiver(eleveC.id_user)).status).toBe(200);
        faux.panne(true);
        const echec = await anonymiser(eleveC.id_user);
        expect(echec.status).toBe(503);
        expect(echec.body.code).toBe("COPIES_NON_RETIREES");
        expect((await Users.findByPk(eleveC.id_user)).anonymise_le).toBeNull();
        expect(await FichierDevoir.count({ where: { id_devoir: idDevoir, id_user: eleveC.id_user } })).toBe(1);
        faux.panne(false);
        expect((await anonymiser(eleveC.id_user)).status).toBe(200);
        expect(await FichierDevoir.count({ where: { id_devoir: idDevoir, id_user: eleveC.id_user } })).toBe(0);
        expect(await FichierDevoir.count({ where: { id_devoir: idDevoir, id_user: eleveB.id_user } })).toBe(1);
    });

    test("l'énoncé reste quand l'enseignant est anonymisé", async () => {
        const prof = await loginAs(enseignant);
        const jeune = await prof.send("post", "/api/devoirs", corps("Dossier récent"));
        expect(jeune.status).toBe(201);
        idJeune = jeune.body.devoir.id;
        expect((await deposer(prof, `/api/devoirs/${idJeune}/enonce`, "recent.pdf")).status).toBe(200);
        expect((await desactiver(enseignant.id_user, { seances: "annuler" })).status).toBe(200);
        expect((await anonymiser(enseignant.id_user)).status).toBe(200);
        expect(await FichierDevoir.count({ where: { id_devoir: idDevoir, id_user: null } })).toBe(1);
        expect(await FichierDevoir.count({ where: { id_devoir: idJeune, id_user: null } })).toBe(1);
        expect(await Devoir.findByPk(idDevoir)).not.toBeNull();
    });

    test("Q18 : la purge retire les fichiers anciens, garde la note, et réessaie après une panne", async () => {
        await Devoir.update({ date_limite: ilYA(3) }, { where: { id_devoir: idDevoir } });
        const avant = await FichierDevoir.count({ where: { id_devoir: idDevoir } });
        expect(avant).toBeGreaterThan(0);
        faux.panne(true);
        expect(await purgerFichiersDevoirs()).toBe(0);
        expect(await FichierDevoir.count({ where: { id_devoir: idDevoir } })).toBe(avant);
        faux.panne(false);
        expect(await purgerFichiersDevoirs()).toBe(avant);
        expect(await FichierDevoir.count({ where: { id_devoir: idDevoir } })).toBe(0);
        expect(await FichierDevoir.count({ where: { id_devoir: idJeune } })).toBe(1);
        expect(await Devoir.findByPk(idDevoir)).not.toBeNull();
        const noteB = await DevoirRendu.findOne({ where: { id_devoir: idDevoir, id_user: eleveB.id_user } });
        expect(Number(noteB.note)).toBe(11);
    });
});
