// Portée des devoirs : dans un même module, chacun gère les devoirs de ses classes.
import { resetDatabase, closeDatabase, createUser, createPlanningFixture, loginAs } from "./helpers/testApp.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { Affectation, AnneeUniversitaire, Appartenir, CoursComposante, DelaiDevoir, Devoir, DevoirRendu, Enseignement, EnseignementEnseignant, FichierDevoir, Groupe, Periode, ResponsableFiliere } from "../../models/index.js";
import { configurerS3DeTest, installerFauxS3 } from "../helpers/fauxS3.js";

/**
 * Un devoir se gère par son auteur, un enseignant de la classe visée (remplaçant compris) et le
 * responsable de la filière. Un collègue du même module, dans une autre classe, reçoit 404.
 */

const PDF = Buffer.from("%PDF-1.7\n%dossier-2099\n");
const DRAPEAUX = ["DEVOIRS_FICHIER_ACTIFS", "POINTS_A_VERIFIER_ACTIFS"];
const ANCIENS = DRAPEAUX.map((nom) => process.env[nom]);
const dans = (heures) => new Date(Math.floor(Date.now() / 1000) * 1000 + heures * 3600 * 1000).toISOString();
const QUESTIONS = [{ question: "print affiche ?", time: "20", type: "ABCD", answers: [{ right: true, answer: "oui" }, { right: false, answer: "non" }] }];

let auteur;
let collegue;
let remplacant;
let assistant;
let responsable;
let sansService;
let amina;
let fixture;
let td;
let faux;
let retirerConfiguration;

const servir = async (enseignement, compte) =>
    EnseignementEnseignant.create({ id_enseignement: enseignement.id_enseignement, id_user: compte.id_user, role: "principal", statut_service: "accepte" });

beforeAll(async () => {
    retirerConfiguration = configurerS3DeTest();
    await resetDatabase({ reconstruire: true });
    const admin = await createUser("admin");
    [auteur, collegue, remplacant, assistant, responsable, sansService] = await Promise.all(Array.from({ length: 6 }, () => createUser("enseignant")));
    amina = await createUser("etudiant", { prenom: "Amina", nom: "Benali" });
    fixture = await createPlanningFixture({ admin, enseignant: auteur, etudiant: amina });
    const { cours, filiere, groupe, autreGroupe } = fixture;
    td = await Groupe.create({ nom_groupe: "TD1", niveau: "3A", effectif: 12, annee_scolaire: groupe.annee_scolaire, id_filiere: filiere.id_filiere, id_groupe_parent: groupe.id_groupe, type_groupe: "td" });
    const etudiantTd = await createUser("etudiant");
    await Appartenir.create({ id_user_etudiant: etudiantTd.id_user, id_groupe: td.id_groupe });

    const annee = await AnneeUniversitaire.create({ libelle: "2026-2027", date_debut: "2026-09-01", date_fin: "2027-07-31", active: true });
    const periode = await Periode.create({ id_annee: annee.id_annee, code: "S1", date_debut: "2026-09-14", date_fin: "2027-01-22", nb_semaines: 15 });
    const composante = await CoursComposante.create({ id_cours: cours.id_cours, type: "TD", volume_heures: 21, niveau_groupe: "promotion" });
    // Le même module, une classe chacun ; l'assistant n'a que le sous-groupe de la classe de l'auteur
    for (const [compte, classe] of [[auteur, groupe], [collegue, autreGroupe], [assistant, td]]) {
        const enseignement = await Enseignement.create({ id_composante: composante.id_composante, id_periode: periode.id_periode, heures_prevues: 21 });
        await enseignement.setGroupes([classe.id_groupe]);
        await servir(enseignement, compte);
    }
    // Le remplaçant n'a pas de service : une séance de la classe, à son emploi du temps
    const { id_affectation: _id, ...seance } = fixture.affectation.get({ plain: true });
    const semaineSuivante = new Date(`${String(seance.date_seance).slice(0, 10)}T12:00:00Z`);
    semaineSuivante.setUTCDate(semaineSuivante.getUTCDate() + 7);
    await Affectation.create({ ...seance, date_seance: semaineSuivante.toISOString().slice(0, 10), id_user_enseignant: remplacant.id_user });
    await ResponsableFiliere.create({ id_user: responsable.id_user, id_filiere: filiere.id_filiere });
});

afterAll(async () => {
    DRAPEAUX.forEach((nom, i) => {
        if (ANCIENS[i] === undefined) delete process.env[nom];
        else process.env[nom] = ANCIENS[i];
    });
    faux?.retirer();
    retirerConfiguration?.();
    await closeDatabase();
});

beforeEach(() => {
    for (const nom of DRAPEAUX) process.env[nom] = "true";
    resetRateLimiters();
    faux = installerFauxS3();
});

const deposer = (client, url) => client.agent.put(`${url}?nom=dossier-2099.pdf`).set("X-CSRF-Token", client.csrf).set("Content-Type", "application/pdf").send(PDF);

/** Un devoir de l'auteur, avec la copie d'Amina. `classe` nul : donné à tout le module. */
const devoirFichier = async (classe) => {
    const { id_devoir: id } = await Devoir.create({
        type: "fichier", titre: "Dossier 2099", id_cours: fixture.cours.id_cours, id_groupe: classe?.id_groupe ?? null,
        id_user_enseignant: auteur.id_user, date_limite: dans(24), points_a_verifier: ["Pages numérotées"],
    });
    await FichierDevoir.create({ id_devoir: id, id_user: amina.id_user, nom: "copie.pdf", type_mime: "application/pdf", taille: PDF.length, cle_objet: "ecoles/defaut/devoirs/00000000-0000-4000-8000-000000000002", empreinte: "ab".repeat(32), contenu: null });
    await DevoirRendu.create({ id_devoir: id, id_user: amina.id_user, reponses: null, note: null, en_retard: false, rendu_le: new Date(), mode_rendu: "fichier" });
    return id;
};

/** Toutes les actions d'un enseignant sur un devoir fichier, de la lecture à la note : [nom, statut]. */
const actions = async (compte, id) => {
    const client = await loginAs(compte);
    const copie = `/api/devoirs/${id}/copies/${amina.id_user}`;
    return [
        ["fiche", await client.get(`/api/devoirs/${id}/fichier`)],
        ["copie", await client.get(copie)],
        ["deposer l'enonce", await deposer(client, `/api/devoirs/${id}/enonce`)],
        ["enonce", await client.get(`/api/devoirs/${id}/enonce`)],
        ["points", await client.send("put", `/api/devoirs/${id}/points-a-verifier`, { points_a_verifier: null })],
        ["nature", await client.send("put", `/api/devoirs/${id}/nature`, { nature: "autre" })],
        ["delai", await client.send("put", `/api/devoirs/${id}/delais/${amina.id_user}`, { jusqu_au: dans(48) })],
        ["echeance", await client.send("put", `/api/devoirs/${id}/echeance`, { date_limite: dans(36) })],
        ["note", await client.send("put", `${copie}/note`, { note: 12 })],
    ].map(([nom, reponse]) => [nom, reponse.status]);
};
const partout = (liste, statut) => liste.map(([nom]) => [nom, statut]);

const attendreIntact = async (id) => {
    const devoir = await Devoir.findByPk(id);
    expect(devoir.points_a_verifier).toEqual(["Pages numérotées"]);
    expect(await DelaiDevoir.count({ where: { id_devoir: id } })).toBe(0);
    expect(await FichierDevoir.count({ where: { id_devoir: id, id_user: null } })).toBe(0);
    expect((await DevoirRendu.findOne({ where: { id_devoir: id, id_user: amina.id_user } })).note).toBeNull();
};

describe("devoir fichier donné à une classe", () => {
    test.each([
        ["un collègue du même module, dans une autre classe", () => collegue],
        ["un enseignant qui n'a que le sous-groupe", () => assistant],
        ["un enseignant sans service dans le module", () => sansService],
    ])("%s : 404 partout, rien n'est changé", async (_nom, compte) => {
        const id = await devoirFichier(fixture.groupe);
        const recues = await actions(compte(), id);
        expect(recues).toEqual(partout(recues, 404));
        await attendreIntact(id);
        // Rien ne distingue ce devoir d'un devoir qui n'existe pas
        const client = await loginAs(compte());
        const refus = await client.get(`/api/devoirs/${id}/fichier`);
        const absent = await client.get("/api/devoirs/999999/fichier");
        expect(refus.body).toEqual(absent.body);
    });

    test.each([
        ["son auteur", () => auteur],
        ["le remplaçant, par une séance de la classe", () => remplacant],
        ["le responsable de la filière", () => responsable],
    ])("%s le gère", async (_nom, compte) => {
        const recues = await actions(compte(), await devoirFichier(fixture.groupe));
        expect(recues).toEqual(partout(recues, 200));
    });

    test("l'enseignant de la classe entière gère le devoir de son sous-groupe", async () => {
        const id = (await Devoir.create({ type: "fichier", titre: "TD 2099", id_cours: fixture.cours.id_cours, id_groupe: td.id_groupe, id_user_enseignant: assistant.id_user, date_limite: dans(24) })).id_devoir;
        expect((await (await loginAs(auteur)).get(`/api/devoirs/${id}/fichier`)).status).toBe(200);
        expect((await (await loginAs(collegue)).get(`/api/devoirs/${id}/fichier`)).status).toBe(404);
    });

    test("un service refusé ne donne aucun droit", async () => {
        const id = await devoirFichier(fixture.autreGroupe);
        const lire = async () => (await (await loginAs(collegue)).get(`/api/devoirs/${id}/fichier`)).status;
        expect(await lire()).toBe(200);
        await EnseignementEnseignant.update({ statut_service: "refuse" }, { where: { id_user: collegue.id_user } });
        try {
            expect(await lire()).toBe(404);
        } finally {
            await EnseignementEnseignant.update({ statut_service: "accepte" }, { where: { id_user: collegue.id_user } });
        }
    });
});

describe("devoir fichier donné à tout le module", () => {
    test("son auteur et le responsable de la filière le gèrent ; les autres enseignants du module, non", async () => {
        for (const compte of [auteur, responsable]) {
            const recues = await actions(compte, await devoirFichier(null));
            expect(recues).toEqual(partout(recues, 200));
        }
        for (const compte of [collegue, remplacant, assistant]) {
            const id = await devoirFichier(null);
            const recues = await actions(compte, id);
            expect(recues).toEqual(partout(recues, 404));
            await attendreIntact(id);
        }
    });

    test("l'étudiant du module le lit toujours", async () => {
        const id = await devoirFichier(null);
        expect((await (await loginAs(amina)).get(`/api/devoirs/${id}/fichier`)).status).toBe(200);
    });
});

describe("devoir de type quiz", () => {
    const quiz = async (classe) =>
        (await Devoir.create({ type: "quiz", titre: "Python : les bases", quiz_id: "3c98bb3c-b762-47ce-a418-e8daf3c7d3ed", questions: QUESTIONS, id_cours: fixture.cours.id_cours, id_groupe: classe?.id_groupe ?? null, id_user_enseignant: auteur.id_user, date_limite: dans(24) })).id_devoir;
    const lire = async (compte, id) => {
        const client = await loginAs(compte);
        return [(await client.get(`/api/devoirs/${id}`)).status, (await client.get(`/api/devoirs/${id}/resultats`)).status];
    };
    const supprimer = async (compte, id) => (await (await loginAs(compte)).send("delete", `/api/devoirs/${id}`)).status;

    test("le sujet corrigé et les résultats suivent la même règle", async () => {
        const [classe, module] = [await quiz(fixture.groupe), await quiz(null)];
        for (const compte of [auteur, responsable]) for (const id of [classe, module]) expect(await lire(compte, id)).toEqual([200, 200]);
        for (const compte of [collegue, assistant, sansService]) for (const id of [classe, module]) expect(await lire(compte, id)).toEqual([404, 404]);
        expect(await lire(remplacant, classe)).toEqual([200, 200]);
        expect(await lire(remplacant, module)).toEqual([404, 404]);
    });

    test("supprimer reste à l'auteur et au responsable : ni le collègue, ni le remplaçant", async () => {
        const id = await quiz(fixture.groupe);
        for (const compte of [collegue, remplacant, assistant]) expect(await supprimer(compte, id)).toBe(404);
        expect(await Devoir.count({ where: { id_devoir: id } })).toBe(1);
        expect(await supprimer(responsable, id)).toBe(200);
        expect(await supprimer(auteur, await quiz(null))).toBe(200);
    });
});
