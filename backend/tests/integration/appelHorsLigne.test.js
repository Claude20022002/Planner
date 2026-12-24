/** Contrat HTTP, atomicité et visa de la transaction MOB-08 sur MySQL. */
import { randomBytes, randomUUID } from "node:crypto";
import { jest } from "@jest/globals";
import { Sequelize } from "sequelize";
import sequelize from "../../config/db.js";
import { dansEtablissement } from "../../contexte/etablissement.js";
import { Affectation, Appartenir, AppelSeance, AuthSession, Campus, ChoixAppel, PreparationAppel, Presence, RecuAppel } from "../../models/index.js";
import { migrateurPour } from "../../migrations/migrator.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { ouvrirAppel } from "../../services/presences/appel.js";
import { plusJours } from "../../services/presences/apresCoup.js";
import { deverrouillerHorsLigne, preparerHorsLigne, purgerAppelsHorsLigne, synchroniserHorsLigne } from "../../services/presences/horsLigne.js";
import { jourDe } from "../../services/presences/repereHorsLigne.js";
import { etatsDesSeances } from "../../services/planning/visaSeances.js";
import { seancesAVerifier } from "../../services/planning/suivi.js";
import { CAMPUS_DE_TEST, closeDatabase, createPlanningFixture, createUser, loginAs, resetDatabase } from "./helpers/testApp.js";
import { creerEtablissement } from "./helpers/fabriqueEtablissement.js";

jest.setTimeout(180_000);

let admin;
let professeur;
let autre;
let etudiants;
let fixture;
let client;
let session;
const appareil = randomUUID();
const chemin = (id, suffixe = "") => `/api/presences/seances/${id}${suffixe}`;
const horsLigne = (id, action) => chemin(id, `/hors-ligne/${action}`);
const envoyer = (id, corps, connexion = client) => connexion.send("post", horsLigne(id, "envoyer"), corps);

const creerSeance = async (jour = jourDe(Date.now())) => {
    const seance = await Affectation.create({
        date_seance: jour,
        statut: "confirme",
        id_cours: fixture.cours.id_cours,
        id_groupe: fixture.groupe.id_groupe,
        id_user_enseignant: professeur.id_user,
        id_user_admin: admin.id_user,
        id_salle: fixture.salle.id_salle,
        id_creneau: fixture.creneau.id_creneau,
    });
    return seance.id_affectation;
};

const preparer = async (id) => {
    const reponse = await client.send("post", horsLigne(id, "preparer"), { appareil });
    expect(reponse.status).toBe(200);
    expect(reponse.headers["cache-control"]).toBe("no-store");
    return reponse.body;
};

const lotDe = (preparation) => {
    const fin = { declare: preparation.repere_le, ecoule: 0 };
    const statuts = ["present", "retard", "absent"];
    return {
        appareil, repere: preparation.repere, lot: randomUUID(), fin,
        choix: etudiants.map((e, i) => ({ id: e.id_user, statut: statuts[i], ...fin })),
    };
};

const contexte = (id, maintenant) => ({ id, maintenant, appareil, user: professeur, sessionId: session.session_id, hote: "ecole.test" });
const aucunAppel = async (id) => {
    expect(await AppelSeance.findByPk(id)).toBeNull();
    expect(await Presence.count({ where: { id_affectation: id } })).toBe(0);
};

const anciennesCles = process.env.APPEL_HORS_LIGNE_CLES;
beforeAll(async () => {
    process.env.APPEL_HORS_LIGNE_CLES = `essai:${randomBytes(32).toString("hex")}`;
    await resetDatabase({ reconstruire: true });
    admin = await createUser("admin");
    professeur = await createUser("enseignant");
    autre = await createUser("enseignant");
    etudiants = [];
    for (const nom of ["Alpha", "Beta", "Gamma"]) etudiants.push(await createUser("etudiant", { nom }));
    fixture = await createPlanningFixture({ admin, enseignant: professeur, etudiant: etudiants[0] });
    await Appartenir.bulkCreate(etudiants.slice(1).map((e) => ({ id_groupe: fixture.groupe.id_groupe, id_user_etudiant: e.id_user })));
    client = await loginAs(professeur);
    session = await AuthSession.findOne({ where: { id_user: professeur.id_user } });
});
beforeEach(resetRateLimiters);
afterAll(async () => {
    if (anciennesCles === undefined) delete process.env.APPEL_HORS_LIGNE_CLES;
    else process.env.APPEL_HORS_LIGNE_CLES = anciennesCles;
    await closeDatabase();
});

test("seuls les enseignants de la séance préparent, la clé et l'instantané ne sont pas cachés par HTTP", async () => {
    const id = await creerSeance();
    for (const compte of [admin, autre, etudiants[0]]) {
        const refuse = await (await loginAs(compte)).send("post", horsLigne(id, "preparer"), { appareil });
        expect(refuse.status).toBe(403);
        expect(refuse.body).toMatchObject({ code: "DROIT_RETIRE" });
        expect(refuse.body).not.toHaveProperty("cle");
    }
    const preparation = await preparer(id);
    expect(preparation.attendus.map((e) => e.nom)).toEqual(["Alpha", "Beta", "Gamma"]);
    expect(await AppelSeance.findByPk(id)).toBeNull();
    const compteDifferent = await client.send("post", horsLigne(id, "deverrouiller"), { appareil, repere: preparation.repere, compte: String(autre.id_user) });
    expect(compteDifferent.status).toBe(401);
    expect(compteDifferent.body).not.toHaveProperty("cle");
    await Affectation.update({ id_user_enseignant: autre.id_user }, { where: { id_affectation: id } });
    for (const action of ["deverrouiller", "envoyer"]) {
        const refuse = await client.send("post", horsLigne(id, action), lotDe(preparation));
        expect(refuse.status).toBe(403);
        expect(refuse.body).toMatchObject({ code: "DROIT_RETIRE" });
    }
    await aucunAppel(id);
});

test("l'appel complet conserve ses trois choix et la réponse survit à deux envois simultanés", async () => {
    const id = await creerSeance();
    const lot = lotDe(await preparer(id));
    const [premier, second] = await Promise.all([envoyer(id, lot), envoyer(id, { ...lot, choix: [...lot.choix].reverse() })]);
    expect(premier.status).toBe(200);
    expect(second.status).toBe(200);
    expect(premier.body).toEqual(second.body);
    expect(premier.body.provenance).toBe("hors_ligne");
    expect(await RecuAppel.count({ where: { lot: lot.lot } })).toBe(1);
    const choix = await ChoixAppel.findAll({ where: { lot: lot.lot }, order: [["id_user", "ASC"]] });
    expect(choix.map((c) => c.statut)).toEqual(["present", "retard", "absent"]);
    expect(choix.every((c) => c.declare_le.getTime() === lot.fin.declare)).toBe(true);
    expect(await Presence.count({ where: { id_affectation: id } })).toBe(2);
    const officiel = await AppelSeance.findByPk(id);
    expect(officiel.hors_ligne_recu_le.toISOString()).toBe(premier.body.recu_le);
    expect((await Affectation.findByPk(id)).revision_appel).toBe(1);
    const modifie = { ...lot, choix: lot.choix.map((c) => ({ ...c, statut: "absent" })) };
    expect((await envoyer(id, modifie)).body.code).toBe("LOT_REUTILISE");
});

test("un choix en ligne puis annulé rend le lot entier conflictuel malgré la liste identique", async () => {
    const id = await creerSeance();
    const lot = lotDe(await preparer(id));
    const url = chemin(id, `/etudiants/${etudiants[0].id_user}`);
    for (const statut of ["retard", "absent"]) expect((await client.send("put", url, { statut })).status).toBe(200);
    const refus = await envoyer(id, lot);
    expect(refus.status).toBe(409);
    expect(refus.body.code).toBe("APPEL_MODIFIE");
    expect((await envoyer(id, lot)).body).toEqual(refus.body);
    await aucunAppel(id);
    expect(await ChoixAppel.count({ where: { lot: lot.lot } })).toBe(0);
});

test("un changement de groupe invalide l'instantané avant toute application", async () => {
    const id = await creerSeance();
    const lot = lotDe(await preparer(id));
    await etudiants[2].update({ actif: false });
    try {
        expect((await envoyer(id, lot)).body.code).toBe("APPEL_MODIFIE");
        await aucunAppel(id);
    } finally {
        await etudiants[2].update({ actif: true });
    }
});

test("un lot incomplet ou une heure décalée est refusé sans état partiel", async () => {
    const id = await creerSeance();
    const preparation = await preparer(id);
    const incomplet = lotDe(preparation);
    incomplet.choix.pop();
    expect((await envoyer(id, incomplet)).body.code).toBe("LOT_INCOMPLET");
    const faux = lotDe(preparation);
    faux.fin.declare += 600_001;
    expect((await envoyer(id, faux)).body.code).toBe("HEURE_INCOHERENTE");
    await aucunAppel(id);
});

test("une erreur d'écriture des traces annule la clôture, les statuts et le reçu, puis le même lot peut être rejoué", async () => {
    const id = await creerSeance();
    const lot = lotDe(await preparer(id));
    await sequelize.query("CREATE TRIGGER mobil08_echec_trace BEFORE INSERT ON ChoixAppelHorsLigne FOR EACH ROW SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'trace indisponible pendant le test'");
    try {
        expect((await envoyer(id, lot)).status).toBe(500);
        await aucunAppel(id);
        expect(await RecuAppel.findByPk(lot.lot)).toBeNull();
        expect((await Affectation.findByPk(id)).revision_appel).toBe(0);
    } finally {
        await sequelize.query("DROP TRIGGER mobil08_echec_trace");
    }
    expect((await envoyer(id, lot)).status).toBe(200);
});

test("un appel ouvert puis reçu le lendemain conserve son visa après la purge des reçus et choix", async () => {
    const jour = plusJours(jourDe(Date.now()), -1);
    const hier = new Date(`${jour}T12:00:00Z`);
    const id = await creerSeance(jour);
    await ouvrirAppel(professeur, id, hier);
    const ouvert = await AppelSeance.findByPk(id);
    const p = await preparerHorsLigne(contexte(id, hier));
    const lot = lotDe(p);
    const recu = await synchroniserHorsLigne(contexte(id, new Date()), lot);
    expect(recu).toMatchObject({ etat: 200, provenance: "hors_ligne_apres_coup", termine_declare_le: hier.toISOString() });
    expect((await AppelSeance.findByPk(id)).ouvert_le).toEqual(ouvert.ouvert_le);
    const avant = await seancesAVerifier({ mois: jour.slice(0, 7) });
    expect(avant.seances.find((s) => s.id_affectation === id)).toMatchObject({ etat: "appel_hors_ligne_apres_coup" });
    const anniversaire = new Date(recu.recu_le);
    anniversaire.setUTCFullYear(anniversaire.getUTCFullYear() + 1);
    await purgerAppelsHorsLigne(new Date(anniversaire.getTime() - 1));
    expect(await RecuAppel.findByPk(lot.lot)).not.toBeNull();
    await purgerAppelsHorsLigne(anniversaire);
    expect(await RecuAppel.findByPk(lot.lot)).toBeNull();
    expect(await ChoixAppel.count({ where: { lot: lot.lot } })).toBe(0);
    expect((await etatsDesSeances([id])).get(id)).toMatchObject({ etat: "appel_hors_ligne_apres_coup", compte: true });
});

test("une clé reste récupérable après rotation ordinaire, puis disparaît à échéance", async () => {
    const id = await creerSeance();
    const p = await preparer(id);
    const precedente = process.env.APPEL_HORS_LIGNE_CLES;
    process.env.APPEL_HORS_LIGNE_CLES = `rotation:${randomBytes(32).toString("hex")},${precedente}`;
    try {
        const cle = await client.send("post", horsLigne(id, "deverrouiller"), { appareil, repere: p.repere });
        expect(cle.body.cle).toBe(p.cle);
        const autreAppareil = await client.send("post", horsLigne(id, "deverrouiller"), { appareil: randomUUID(), repere: p.repere });
        expect(autreAppareil.status).toBe(403);
        await session.update({ expires_at: new Date(p.expire_le + 60_000) });
        const expire = { ...contexte(id, new Date(p.expire_le)), hote: clientHote(cle) };
        await expect(deverrouillerHorsLigne(expire, p.repere)).rejects.toMatchObject({ code: "REPERE_INDISPONIBLE" });
        await purgerAppelsHorsLigne(new Date(p.expire_le));
        expect(await PreparationAppel.findOne({ where: { id_affectation: id } })).toBeNull();
    } finally {
        process.env.APPEL_HORS_LIGNE_CLES = precedente;
    }
});

const clientHote = (reponse) => new URL(reponse.request.url).hostname;

test("deux bases avec les mêmes identifiants gardent séparés leurs préparations et leurs appels", async () => {
    const nom = `mob08_${randomBytes(5).toString("hex")}_test`;
    await sequelize.query(`CREATE DATABASE \`${nom}\``);
    const { username, password } = sequelize.config;
    const connexion = new Sequelize(nom, username, password, { ...sequelize.options, logging: false });
    try {
        await migrateurPour(connexion).up();
        const ecole = creerEtablissement("autre", connexion);
        const maintenant = new Date();
        const date_seance = jourDe(maintenant);
        const seanceAlpha = fixture.affectation;
        await seanceAlpha.update({ date_seance, statut: "confirme" });
        const alpha = contexte(seanceAlpha.id_affectation, maintenant);
        const pAlpha = await preparerHorsLigne(alpha);
        await dansEtablissement(ecole, async () => {
            await Campus.bulkCreate(CAMPUS_DE_TEST);
            const adminBeta = await createUser("admin");
            const profBeta = await createUser("enseignant");
            await createUser("enseignant");
            const etudiantBeta = await createUser("etudiant", { nom: "Élève de l’autre base" });
            const { affectation } = await createPlanningFixture({ admin: adminBeta, enseignant: profBeta, etudiant: etudiantBeta });
            await affectation.update({ date_seance, statut: "confirme" });
            expect(profBeta.id_user).toBe(professeur.id_user);
            expect(affectation.id_affectation).toBe(alpha.id);
            expect(etudiantBeta.id_user).toBe(etudiants[0].id_user);
            const sessionBeta = await AuthSession.create({
                id_user: profBeta.id_user, session_id: randomUUID(), family_id: randomUUID(),
                refresh_token_hash: randomBytes(32).toString("hex"), expires_at: new Date(Date.now() + 3600_000),
            });
            const beta = { ...alpha, user: profBeta, sessionId: sessionBeta.session_id };
            await expect(deverrouillerHorsLigne(beta, pAlpha.repere)).rejects.toMatchObject({ status: 403 });
            await expect(synchroniserHorsLigne(beta, lotDe(pAlpha))).rejects.toMatchObject({ status: 403 });
            const pBeta = await preparerHorsLigne(beta);
            expect(pBeta.cle).not.toBe(pAlpha.cle);
            expect(pBeta.attendus.map((e) => e.nom)).toEqual([etudiantBeta.nom]);
            await aucunAppel(beta.id);
        });
        await aucunAppel(alpha.id);
    } finally {
        await connexion.close();
        await sequelize.query(`DROP DATABASE \`${nom}\``);
    }
});

test("la migration 0089 est additive sur un appel et des présences antérieurs", async () => {
    const id = await creerSeance();
    expect((await client.send("post", chemin(id, "/ouvrir"))).status).toBe(200);
    expect((await client.send("put", chemin(id, `/etudiants/${etudiants[0].id_user}`), { statut: "retard" })).status).toBe(200);
    expect((await client.send("post", chemin(id, "/fermer"))).status).toBe(200);
    const historique = await AppelSeance.findByPk(id);
    const migration = migrateurPour(sequelize);
    const possibilite = { migrations: ["0089-appel-hors-ligne.js"] };
    await migration.down(possibilite);
    await migration.up(possibilite);
    expect(await migration.up()).toEqual([]);
    expect((await AppelSeance.findByPk(id)).get()).toMatchObject({ ferme_le: historique.ferme_le, secret: historique.secret, provenance: null });
    expect((await Affectation.findByPk(id)).revision_appel).toBe(0);
    expect((await Presence.findOne({ where: { id_affectation: id } })).statut).toBe("retard");
});
