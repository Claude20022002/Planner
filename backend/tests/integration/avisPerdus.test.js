/** COU-20, avenant 1 : l'avis « Des étudiants sont perdus » : seuil, attente, destinataires, texte envoyé à Expo, effacement après le cours. */
import { jest } from "@jest/globals";
import { Affectation, Appartenir, Creneau, EnseignementEnseignant, Notification, PushToken, SignalSeance } from "../../models/index.js";
import { prevenirProfs, purgerAvisPerdus } from "../../services/cours/avisPerdus.js";
import { retirerPerdu, signalerPerdu } from "../../services/cours/signaux.js";
import { attendreFilePush, definirClientPush, envoyerPush, TEXTE_PERDUS } from "../../services/push.js";
import { aLHeureDeLEcole } from "./helpers/heureLocale.js";
import { fabriquerClasseQuestions } from "./helpers/questionsClasse.js";
import sequelize from "../../config/db.js";
import { closeDatabase, createUser, loginAs, resetDatabase } from "./helpers/testApp.js";

jest.setTimeout(180000);
const JOUR = "2027-03-15";
const a = (heure) => aLHeureDeLEcole(JOUR, heure);
let d, seance, eleves, appels, cours;

const signaler = (qui, quand = "10:00") => signalerPerdu(qui, d.cours.id_cours, d.td.id_groupe, a(quand));
const avis = () => Notification.findAll({ where: { titre: "Des étudiants sont perdus" }, order: [["id_notification", "ASC"]], raw: true });

/** L'envoi et la lecture prennent l'heure du serveur : seule l'horloge change, les délais restent vrais. */
const auMoment = async (heure, travail) => {
    jest.useFakeTimers({ now: a(heure), doNotFake: ["hrtime", "nextTick", "performance", "queueMicrotask", "setImmediate", "clearImmediate", "setInterval", "clearInterval", "setTimeout", "clearTimeout"] });
    try { await travail(); } finally { jest.useRealTimers(); }
};
const a10h = (travail) => auMoment("10:00", travail);

beforeAll(async () => {
    await resetDatabase({ neuve: true });
    d = await fabriquerClasseQuestions("Alpha");
    d.creneau = await Creneau.create({ jour_semaine: "lundi", heure_debut: "09:00:00", heure_fin: "10:45:00", duree_minutes: 105 });
    eleves = [d.pair, d.eleve];
    for (const nom of ["Un", "Deux", "Trois"]) {
        const e = await createUser("etudiant", { nom });
        await Appartenir.create({ id_user_etudiant: e.id_user, id_groupe: d.td.id_groupe });
        eleves.push(e);
    }
    await PushToken.create({ id_user: d.prof.id_user, token: "ExponentPushToken[prof]", plateforme: "ios" });
    cours = d.cours.nom_cours;
});
beforeEach(async () => {
    // Ce que le test précédent a mis en file part avant de compter
    await attendreFilePush();
    appels = [];
    definirClientPush({ chunkPushNotifications: (m) => [m], sendPushNotificationsAsync: async (lot) => { appels.push(...lot); return lot.map(() => ({ status: "ok", id: "t" })); } });
    await Notification.destroy({ where: {} });
    await Affectation.destroy({ where: {} });
    seance = await Affectation.create({
        statut: "planifie", date_seance: JOUR, id_cours: d.cours.id_cours, id_groupe: d.td.id_groupe, id_creneau: d.creneau.id_creneau,
        id_user_admin: d.admin.id_user, id_user_enseignant: d.prof.id_user,
    });
});
afterAll(async () => {
    definirClientPush(null);
    await closeDatabase();
});

test("rien à deux signaux, un avis au troisième, rien au quatrième", async () => {
    for (const e of eleves.slice(0, 2)) await signaler(e);
    expect(await avis()).toEqual([]);
    await signaler(eleves[2]);
    const [un, ...reste] = await avis();
    expect(reste).toEqual([]);
    expect(un).toMatchObject({ id_user: d.prof.id_user, message: `Certains ne suivent plus dans ${cours}.`, lien: `/mes-classes/${d.cours.id_cours}/${d.td.id_groupe}?perdu=${seance.id_affectation}` });
    await signaler(eleves[3]);
    expect(await avis()).toHaveLength(1);
});

test("retirer et remettre ne relance rien avant dix minutes ; après, un second avis si trois restent perdus", async () => {
    for (const e of eleves.slice(0, 3)) await signaler(e);
    await retirerPerdu(eleves[0], d.cours.id_cours, d.td.id_groupe, a("10:04"));
    for (const e of eleves.slice(0, 3)) await signaler(e, "10:09");
    expect(await avis()).toHaveLength(1);
    // À 10 h 15, les signaux de 10 h 09 sont éteints : un seul étudiant ne suffit pas
    await signaler(eleves[0], "10:15");
    expect(await avis()).toHaveLength(1);
    for (const e of eleves.slice(1, 3)) await signaler(e, "10:16");
    expect(await avis()).toHaveLength(2);
});

test("trois appuis au même instant : un seul avis", async () => {
    await Promise.all(eleves.slice(0, 4).map((e) => signaler(e)));
    expect(await avis()).toHaveLength(1);
});

test("une classe de trois étudiants n'envoie rien", async () => {
    const trop = eleves.slice(3);
    await Appartenir.destroy({ where: { id_user_etudiant: trop.map((e) => e.id_user) } });
    try {
        for (const e of eleves.slice(0, 3)) await signaler(e);
        expect(await SignalSeance.count()).toBe(3);
        expect(await avis()).toEqual([]);
    } finally {
        for (const e of trop) await Appartenir.create({ id_user_etudiant: e.id_user, id_groupe: d.td.id_groupe });
    }
});

test("le co-enseignant de la séance est prévenu, un autre prof du module non", async () => {
    await seance.update({ id_enseignement: d.enseignement.id_enseignement });
    for (const e of eleves.slice(0, 3)) await signaler(e);
    expect((await avis()).map((n) => n.id_user)).toEqual([d.prof.id_user]);
    await EnseignementEnseignant.update({ role: "co_enseignant" }, { where: { id_user: d.binome.id_user } });
    await signaler(eleves[3]);
    expect((await avis()).map((n) => n.id_user)).toEqual([d.prof.id_user, d.binome.id_user]);
});

test("effacer l'avis ne relance pas l'envoi avant dix minutes", async () => {
    for (const e of eleves.slice(0, 3)) await signaler(e);
    await Notification.destroy({ where: {} });
    await signaler(eleves[3], "10:05");
    expect(await avis()).toEqual([]);
    for (const e of eleves.slice(0, 3)) await signaler(e, "10:11");
    expect(await avis()).toHaveLength(1);
});

test.each([
    ["un signal se retire", () => SignalSeance.destroy({ where: {}, limit: 1 })],
    ["la séance s'annule", (transaction) => seance.update({ statut: "annule" }, { transaction })],
    ["la séance change de prof", (transaction) => seance.update({ id_user_enseignant: d.binome.id_user }, { transaction })],
])("pendant l'attente du verrou, %s : l'ancienne lecture ne décide pas", async (cas, changer) => {
    for (const e of eleves.slice(0, 2)) await signaler(e);
    await SignalSeance.create({ id_affectation: seance.id_affectation, jeton: "troisieme", expire_le: a("10:05") });
    const assez = async (s, _quand, transaction) => (await SignalSeance.count({ where: { id_affectation: s.id_affectation }, transaction })) >= 3;
    const tenu = await sequelize.transaction();
    await Affectation.findByPk(seance.id_affectation, { lock: tenu.LOCK.UPDATE, transaction: tenu });
    const attente = prevenirProfs(seance, d.cours, assez, a("10:00"));
    await new Promise((fin) => setTimeout(fin, 300));
    await changer(tenu);
    await tenu.commit();
    await attente;
    expect((await avis()).map((x) => x.id_user)).toEqual(cas.includes("prof") ? [d.binome.id_user] : []);
});

test("Expo reçoit la phrase seule, sans son : ni cours, ni nombre, ni nom", async () => {
    for (const e of eleves.slice(0, 3)) await signaler(e);
    await a10h(() => attendreFilePush());
    expect(appels).toHaveLength(1);
    // Il reste 45 minutes de cours : ensuite, un téléphone éteint ne reçoit plus rien
    expect(appels[0]).toMatchObject({ body: TEXTE_PERDUS, sound: null, channelId: "cours", ttl: 45 * 60 });
    expect(`${appels[0].title} ${appels[0].body}`).not.toMatch(/\d/);
    expect(JSON.stringify(appels[0])).not.toContain(cours);
    for (const e of eleves) expect(JSON.stringify(appels[0])).not.toContain(e.nom);
});

test("la file prend du retard : rien ne part après le cours, ni vers un prof retiré de la séance", async () => {
    for (const e of eleves.slice(0, 3)) await signaler(e);
    await auMoment("10:45", () => attendreFilePush());
    expect(appels).toEqual([]);
    const [{ lien }] = await avis();
    await seance.update({ id_user_enseignant: d.binome.id_user });
    await a10h(() => envoyerPush([d.prof.id_user], { titre: "x", message: "x", lien }));
    expect(appels).toEqual([]);
});

test("un avis périmé ne se lit plus et ne compte plus, même avant la purge", async () => {
    for (const e of eleves.slice(0, 3)) await signaler(e);
    const lire = async (suite = "") => (await (await loginAs(d.prof)).get(`/api/notifications/user/${d.prof.id_user}${suite}`)).body;
    await a10h(async () => expect(await lire()).toHaveLength(1));
    await auMoment("10:45", async () => {
        expect(await lire("/non-lues")).toEqual([]);
        expect(await lire()).toEqual([]);
    });
});

test("un avis impossible ne fait pas échouer le signal", async () => {
    const journal = jest.spyOn(console, "error").mockImplementation(() => {});
    const panne = jest.spyOn(Notification, "bulkCreate").mockRejectedValue(new Error("panne"));
    try {
        for (const e of eleves.slice(0, 3)) expect((await signaler(e)).signale_s).toBe(300);
        expect(journal).toHaveBeenCalledTimes(1);
    } finally {
        panne.mockRestore();
        journal.mockRestore();
    }
});

test("l'avis s'efface après le cours, les autres notifications restent", async () => {
    for (const e of eleves.slice(0, 3)) await signaler(e);
    await Notification.create({ id_user: d.prof.id_user, titre: "Annonce", message: "x", lien: `/mes-classes/${d.cours.id_cours}/${d.td.id_groupe}` });
    expect(await purgerAvisPerdus(a("10:44"))).toBe(0);
    expect(await purgerAvisPerdus(a("10:45"))).toBe(1);
    expect((await Notification.findAll({ raw: true })).map((n) => n.titre)).toEqual(["Annonce"]);
});
