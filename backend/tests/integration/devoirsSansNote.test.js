// Rôle : valider une copie de devoir sans note (COU-18), sur la vraie base : une par une, en groupe, droits, entrées refusées, et dépôt croisé avec une validation.
import { resetDatabase, closeDatabase, createUser, createPlanningFixture, loginAs } from "./helpers/testApp.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { AnneeUniversitaire, Appartenir, CoursComposante, Devoir, DevoirRendu, Enseignement, FichierDevoir, Notification, Periode } from "../../models/index.js";
import { configurerS3DeTest, installerFauxS3 } from "../helpers/fauxS3.js";

const PDF = Buffer.from("%PDF-1.7\n%dossier-2099\n");
const JOUR = 86_400_000;
const ANCIEN = process.env.DEVOIRS_FICHIER_ACTIFS;

let fixture;
let enseignant;
let amina;
let yanis;
let lina;
let etranger;
let prof;
let autreProf;
let admin;
let eleve;
let faux;
let retirerConfiguration;

const nouveau = async (plus = {}) =>
    (await Devoir.create({
        type: "fichier", titre: "TP 3", id_cours: fixture.cours.id_cours, id_groupe: fixture.groupe.id_groupe,
        id_user_enseignant: enseignant.id_user, date_limite: new Date(Date.now() + JOUR), ...plus,
    })).id_devoir;
const deposer = (client, id) =>
    client.agent.put(`/api/devoirs/${id}/copie?nom=copie.pdf`).set("X-CSRF-Token", client.csrf).set("Content-Type", "application/pdf").send(PDF);
const noter = (client, id, compte, corps) => client.send("put", `/api/devoirs/${id}/copies/${compte.id_user}/note`, corps);
const valider = (client, id, corps) => client.send("post", `/api/devoirs/${id}/copies/valider`, corps);
const ligne = (id, compte) => DevoirRendu.findOne({ where: { id_devoir: id, id_user: compte.id_user } });
const cleDe = async (id, compte) => (await FichierDevoir.findOne({ where: { id_devoir: id, id_user: compte.id_user } })).cle_objet;
const messages = async (id, compte) =>
    (await Notification.findAll({ where: { titre: "Devoir corrigé", id_user: compte.id_user, lien: `/jeux/devoirs-fichier/${id}` }, order: [["id_notification", "ASC"]] })).map((n) => n.message);
const dansLaListe = async (client, id) => (await client.get("/api/devoirs/fichiers")).body.data.find((d) => d.id === id);

beforeAll(async () => {
    process.env.DEVOIRS_FICHIER_ACTIFS = "true";
    retirerConfiguration = configurerS3DeTest();
    await resetDatabase();
    const compteAdmin = await createUser("admin");
    enseignant = await createUser("enseignant");
    const autreEnseignant = await createUser("enseignant");
    amina = await createUser("etudiant", { prenom: "Amina", nom: "Benali" });
    yanis = await createUser("etudiant", { prenom: "Yanis", nom: "Alaoui" });
    lina = await createUser("etudiant", { prenom: "Lina", nom: "Marchand" });
    etranger = await createUser("etudiant");
    fixture = await createPlanningFixture({ admin: compteAdmin, enseignant, etudiant: amina });
    await Appartenir.bulkCreate([
        ...[yanis, lina].map((e) => ({ id_user_etudiant: e.id_user, id_groupe: fixture.groupe.id_groupe })),
        { id_user_etudiant: etranger.id_user, id_groupe: fixture.autreGroupe.id_groupe },
    ]);
    // La liste de l'étudiant part des enseignements de son groupe
    const annee = await AnneeUniversitaire.create({ libelle: "2026-2027", date_debut: "2026-09-01", date_fin: "2027-07-31", active: true });
    const periode = await Periode.create({ id_annee: annee.id_annee, code: "S1", date_debut: "2026-09-14", date_fin: "2027-01-22", nb_semaines: 15 });
    const composante = await CoursComposante.create({ id_cours: fixture.cours.id_cours, type: "TD", volume_heures: 21, niveau_groupe: "promotion" });
    const enseignement = await Enseignement.create({ id_composante: composante.id_composante, id_periode: periode.id_periode, heures_prevues: 21 });
    await enseignement.setGroupes([fixture.groupe.id_groupe]);
    [prof, autreProf, admin, eleve] = await Promise.all([enseignant, autreEnseignant, compteAdmin, amina].map((compte) => loginAs(compte)));
});

afterAll(async () => {
    if (ANCIEN === undefined) delete process.env.DEVOIRS_FICHIER_ACTIFS;
    else process.env.DEVOIRS_FICHIER_ACTIFS = ANCIEN;
    faux?.retirer();
    retirerConfiguration?.();
    await closeDatabase();
});

beforeEach(() => {
    resetRateLimiters();
    faux = installerFauxS3();
});

/** Rangé sans passer par l'API : le dépôt lui-même est testé plus bas. */
const rangerCopie = async (id, compte, rendu = {}) => {
    await FichierDevoir.create({ id_devoir: id, id_user: compte.id_user, nom: "copie.pdf", type_mime: "application/pdf", taille: PDF.length, cle_objet: `ecoles/defaut/devoirs/${id}-${compte.id_user}`, empreinte: "ab".repeat(32), contenu: null });
    if (rendu) await DevoirRendu.create({ id_devoir: id, id_user: compte.id_user, reponses: null, note: null, rendu_le: new Date(), mode_rendu: "fichier", ...rendu });
};

describe("une copie", () => {
    test("validée sans note : l'étudiant lit l'état et le commentaire, une seule notification, la moyenne ne bouge pas", async () => {
        const id = await nouveau();
        await rangerCopie(id, amina);
        await rangerCopie(id, yanis, { note: 14, note_le: new Date() });
        expect((await eleve.get(`/api/devoirs/${id}/fichier`)).body.rendu).toMatchObject({ note: null, traite: false });
        expect(await dansLaListe(eleve, id)).toMatchObject({ rendu: true, note: null, traite: false });

        const reponse = await noter(prof, id, amina, { note: null, commentaire: "Bon plan" });
        expect([reponse.status, reponse.body]).toEqual([200, { id_user: amina.id_user, note: null, commentaire: "Bon plan", mode_rendu: "fichier", en_retard: false, traite: true }]);
        expect((await eleve.get(`/api/devoirs/${id}/fichier`)).body.rendu).toMatchObject({ note: null, commentaire: "Bon plan", traite: true });
        expect(await dansLaListe(eleve, id)).toMatchObject({ rendu: true, note: null, traite: true });
        expect(await dansLaListe(prof, id)).toMatchObject({ rendus: 2, moyenne: 14 });

        // Le même envoi, puis un commentaire corrigé : pas de second avis
        await noter(prof, id, amina, { note: null, commentaire: "Bon plan" });
        expect((await noter(prof, id, amina, { note: null, commentaire: "Très bon plan" })).body.commentaire).toBe("Très bon plan");
        expect(await messages(id, amina)).toEqual(["TP 3 : validé, sans note."]);
    });

    test("une note s'ajoute après la validation, puis se corrige mais ne se retire pas", async () => {
        const id = await nouveau();
        await rangerCopie(id, amina);
        await noter(prof, id, amina, { note: null });
        expect((await noter(prof, id, amina, { note: 0 })).body).toMatchObject({ note: 0, traite: true });
        const retrait = await noter(prof, id, amina, { note: null, commentaire: "Effacé" });
        expect([retrait.status, retrait.body.code]).toEqual([409, "NOTE_DEJA_PUBLIEE"]);
        const apres = await ligne(id, amina);
        expect([Number(apres.note), apres.commentaire]).toEqual([0, null]);
        expect((await noter(prof, id, amina, { note: 11 })).status).toBe(200);
        expect(await messages(id, amina)).toEqual(["TP 3 : validé, sans note.", "TP 3 : 0/20."]);
    });

    test("validée : ni remplacement ni délai ; une ancienne note sans date bloque aussi", async () => {
        const id = await nouveau();
        await rangerCopie(id, amina);
        await noter(prof, id, amina, { note: null });
        const depot = await deposer(eleve, id);
        expect([depot.status, depot.body.message]).toEqual([409, "La copie est déjà validée"]);
        expect(faux.appels).toEqual([]);
        const delai = (compte) => prof.send("put", `/api/devoirs/${id}/delais/${compte.id_user}`, { jusqu_au: new Date(Date.now() + 3 * JOUR).toISOString() });
        expect((await delai(amina)).status).toBe(409);
        await rangerCopie(id, yanis, { note: 12, note_le: null });
        expect((await delai(yanis)).status).toBe(409);
        expect((await noter(prof, id, yanis, { note: null })).body.code).toBe("NOTE_DEJA_PUBLIEE");
    });

    test("travail sur papier : validé seul, sans fichier", async () => {
        const id = await nouveau();
        expect((await noter(prof, id, lina, { note: null })).body).toMatchObject({ note: null, mode_rendu: "papier", traite: true });
        expect(await messages(id, lina)).toEqual(["TP 3 : validé, sans note."]);
    });

    test("deux enseignants en même temps : la note reste", async () => {
        const id = await nouveau();
        await rangerCopie(id, amina);
        const [sansNote, avecNote] = await Promise.all([noter(prof, id, amina, { note: null }), noter(prof, id, amina, { note: 14 })]);
        expect(avecNote.status).toBe(200);
        expect([200, 409]).toContain(sansNote.status);
        expect(Number((await ligne(id, amina)).note)).toBe(14);
    });
});

describe("les copies restantes", () => {
    test("seulement celles de la liste, avec un fichier, pas encore traitées ; le second envoi est sans effet", async () => {
        const id = await nouveau();
        await rangerCopie(id, amina);
        await rangerCopie(id, yanis, { note: 9, note_le: new Date() });
        await rangerCopie(id, etranger);
        const tous = { etudiants: [amina, yanis, lina, etranger].map((e) => e.id_user) };
        expect((await valider(prof, id, tous)).body).toEqual({ valides: 1 });
        expect((await ligne(id, amina)).note_le).not.toBeNull();
        expect(Number((await ligne(id, yanis)).note)).toBe(9);
        expect(await ligne(id, lina)).toBeNull();
        expect((await ligne(id, etranger)).note_le).toBeNull();
        expect((await valider(prof, id, tous)).body).toEqual({ valides: 0 });
        expect(await messages(id, amina)).toEqual(["TP 3 : validé, sans note."]);
        for (const compte of [yanis, lina, etranger]) expect(await messages(id, compte)).toEqual([]);
    });

    test("une copie hors de la liste reste à traiter ; un fichier sans ligne de rendu est validé", async () => {
        const id = await nouveau();
        await rangerCopie(id, amina);
        await rangerCopie(id, yanis, null);
        expect((await valider(prof, id, { etudiants: [yanis.id_user] })).body).toEqual({ valides: 1 });
        expect((await ligne(id, yanis)).toJSON()).toMatchObject({ note: null, mode_rendu: "fichier", en_retard: false });
        expect((await ligne(id, yanis)).note_le).not.toBeNull();
        expect((await ligne(id, amina)).note_le).toBeNull();
    });

    test("entrées refusées en 400, rien n'est écrit", async () => {
        const id = await nouveau();
        await rangerCopie(id, amina);
        const un = amina.id_user;
        const refusees = [
            {}, [], [un], { etudiants: null }, { etudiants: un }, { etudiants: [] }, { etudiants: [un, un] }, { etudiants: [String(un)] }, { etudiants: [0] }, { etudiants: [-1] },
            { etudiants: [1.5] }, { etudiants: [null] }, { etudiants: [{ id: un }] }, { etudiants: Array.from({ length: 501 }, (_, i) => i + 1) }, { etudiants: [un], note: 20 },
        ];
        for (const corps of refusees) expect([corps, (await valider(prof, id, corps)).status]).toEqual([corps, 400]);
        expect((await ligne(id, amina)).note_le).toBeNull();
        expect(await messages(id, amina)).toEqual([]);
    });
});

test("droits : autre enseignant, étudiant et administrateur, 404 sur les deux routes ; interrupteur éteint, 503", async () => {
    const id = await nouveau();
    await rangerCopie(id, amina);
    const liste = { etudiants: [amina.id_user] };
    for (const client of [autreProf, eleve, admin]) {
        expect((await noter(client, id, amina, { note: null })).status).toBe(404);
        expect((await valider(client, id, liste)).status).toBe(404);
    }
    expect((await noter(prof, id, etranger, { note: null })).status).toBe(404);
    expect((await valider(prof, 999999, liste)).status).toBe(404);
    process.env.DEVOIRS_FICHIER_ACTIFS = "false";
    try {
        expect((await valider(prof, id, liste)).status).toBe(503);
    } finally {
        process.env.DEVOIRS_FICHIER_ACTIFS = "true";
    }
    expect((await ligne(id, amina)).note_le).toBeNull();
});

describe("dépôt croisé avec une validation", () => {
    test("copie validée pendant l'envoi : 409, l'objet envoyé est supprimé, la copie validée reste", async () => {
        const id = await nouveau();
        expect((await deposer(eleve, id)).status).toBe(200);
        const cle = await cleDe(id, amina);
        faux.apresDepot = async () => {
            faux.apresDepot = null;
            expect((await valider(prof, id, { etudiants: [amina.id_user] })).body).toEqual({ valides: 1 });
        };
        const depot = await deposer(eleve, id);
        expect([depot.status, depot.body.message]).toEqual([409, "La copie est déjà validée"]);
        expect(await cleDe(id, amina)).toBe(cle);
        expect([...faux.objets.keys()]).toEqual([`planner/${cle}`]);
    });

    test("premier dépôt, travail validé sur papier pendant l'envoi : 409, ni fichier ni objet", async () => {
        const id = await nouveau();
        faux.apresDepot = async () => {
            faux.apresDepot = null;
            expect((await noter(prof, id, amina, { note: null })).status).toBe(200);
        };
        expect((await deposer(eleve, id)).status).toBe(409);
        expect(await FichierDevoir.count({ where: { id_devoir: id } })).toBe(0);
        expect(faux.objets.size).toBe(0);
        expect((await ligne(id, amina)).toJSON()).toMatchObject({ mode_rendu: "papier" });
    });

    test("envoi terminé avant la validation : la nouvelle copie est validée, l'ancien objet est parti, le dépôt suivant est refusé", async () => {
        const id = await nouveau();
        await deposer(eleve, id);
        const ancienne = await cleDe(id, amina);
        expect((await deposer(eleve, id)).body).toMatchObject({ remplace: true });
        const nouvelle = await cleDe(id, amina);
        expect(nouvelle).not.toBe(ancienne);
        expect((await valider(prof, id, { etudiants: [amina.id_user] })).body).toEqual({ valides: 1 });
        expect((await deposer(eleve, id)).status).toBe(409);
        expect(await cleDe(id, amina)).toBe(nouvelle);
        expect([...faux.objets.keys()]).toEqual([`planner/${nouvelle}`]);
    });
});
