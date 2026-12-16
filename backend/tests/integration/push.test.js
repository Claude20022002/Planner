import { resetDatabase, closeDatabase, createUser, loginAs, anonymous, PASSWORD } from "./helpers/testApp.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import sequelize from "../../config/db.js";
import { Notification, PushToken, Users } from "../../models/index.js";
import { attendreFilePush, definirClientPush, TEXTE_GENERIQUE } from "../../services/push.js";
import { nomProduit } from "../../services/etablissement/identite.js";
import { creerNotificationsMultiples } from "../../utils/notificationHelper.js";

/**
 * Phase D3 : notifications push de l'application mobile. Le service Expo est remplacé par un
 * faux client qui enregistre ce qu'il reçoit. QUA-10 : par défaut, Expo ne reçoit qu'un texte
 * générique et le lien ; le texte complet seulement avec PUSH_CONTENU=complet.
 */

const MORT = "ExponentPushToken[appareil-desinstalle]";
let appels;
let etudiant;
let autre;
let admin;

const jeton = (nom) => `ExponentPushToken[${nom}]`;
const envoyes = () => appels.flat();

beforeAll(async () => {
    await resetDatabase();
    etudiant = await createUser("etudiant");
    autre = await createUser("etudiant");
    admin = await createUser("admin");
});
beforeEach(() => {
    resetRateLimiters();
    appels = [];
    definirClientPush({
        chunkPushNotifications: (messages) => [messages],
        sendPushNotificationsAsync: async (lot) => {
            appels.push(lot);
            return lot.map((m) => (m.to === MORT ? { status: "error", details: { error: "DeviceNotRegistered" } } : { status: "ok", id: "ticket" }));
        },
    });
});
afterAll(async () => {
    definirClientPush(null);
    await closeDatabase();
});

describe("Inscription des appareils", () => {
    test("l'application s'inscrit en Bearer (sans CSRF) ; jeton et plateforme validés", async () => {
        const { access_token } = (await anonymous().post("/api/auth/login").set("X-Client", "mobile").send({ email: etudiant.email, password: PASSWORD })).body;
        const envoyer = (corps) => anonymous().post("/api/push-tokens").set("Authorization", `Bearer ${access_token}`).send(corps);

        expect((await envoyer({ token: jeton("tel-etudiant"), plateforme: "android" })).status).toBe(201);
        expect((await envoyer({ token: "n-importe-quoi" })).status).toBe(400);
        expect((await envoyer({ token: jeton("x"), plateforme: "windows" })).status).toBe(400);
        expect((await envoyer({ token: { $ne: null } })).status).toBe(400);
        // Sans aucun identifiant : arrêté par le CSRF ; avec un Bearer invalide : 401
        expect((await anonymous().post("/api/push-tokens").send({ token: jeton("anonyme") })).status).toBe(403);
        expect((await anonymous().post("/api/push-tokens").set("Authorization", "Bearer faux").send({ token: jeton("anonyme") })).status).toBe(401);
        expect(await PushToken.count({ where: { id_user: etudiant.id_user } })).toBe(1);
    });

    test("un téléphone qui change de compte suit le nouveau compte ; on ne supprime que ses propres jetons", async () => {
        const client = await loginAs(autre);
        expect((await client.send("post", "/api/push-tokens", { token: jeton("tel-etudiant") })).status).toBe(201);
        expect((await PushToken.findOne({ where: { token: jeton("tel-etudiant") } })).id_user).toBe(autre.id_user);

        const premier = await loginAs(etudiant);
        await premier.send("delete", `/api/push-tokens/${encodeURIComponent(jeton("tel-etudiant"))}`);
        expect(await PushToken.count({ where: { token: jeton("tel-etudiant") } })).toBe(1);
        expect((await client.send("delete", `/api/push-tokens/${encodeURIComponent(jeton("tel-etudiant"))}`)).status).toBe(204);
        expect(await PushToken.count({ where: { token: jeton("tel-etudiant") } })).toBe(0);
    });
});

describe("Envoi", () => {
    beforeAll(async () => {
        await PushToken.destroy({ where: {} });
        await PushToken.bulkCreate([
            { id_user: etudiant.id_user, token: jeton("etudiant-1") },
            { id_user: etudiant.id_user, token: MORT },
            { id_user: autre.id_user, token: jeton("autre-1") },
            { id_user: admin.id_user, token: jeton("admin-1") },
        ]);
    });

    test("chaque notification part sur les appareils du destinataire, groupée en un appel ; jeton mort supprimé", async () => {
        await creerNotificationsMultiples({ id_users: [etudiant.id_user, autre.id_user], titre: "Séance reportée", message: "Machine Learning passe au mardi", lien: "/emploi-du-temps/etudiant" });
        await attendreFilePush();

        expect(appels).toHaveLength(1);
        expect(envoyes().map((m) => m.to).sort()).toEqual([MORT, jeton("autre-1"), jeton("etudiant-1")].sort());
        expect(await PushToken.count({ where: { token: MORT } })).toBe(0);
    });

    test("par défaut, Expo ne reçoit que le texte générique et le lien", async () => {
        await creerNotificationsMultiples({ id_users: [autre.id_user], titre: "Séance reportée", message: "Machine Learning passe au mardi", lien: "/emploi-du-temps/etudiant" });
        await attendreFilePush();
        expect(envoyes()).toHaveLength(1);
        expect(envoyes()[0]).toMatchObject({ title: await nomProduit(), body: TEXTE_GENERIQUE, data: { lien: "/emploi-du-temps/etudiant" } });
        expect(JSON.stringify(envoyes())).not.toMatch(/Machine Learning|reportée/);
    });

    test("une absence (nom et motif) : ni le nom ni le motif ne partent chez Expo", async () => {
        await creerNotificationsMultiples({
            id_users: [autre.id_user],
            titre: "Absence d'enseignant",
            message: "Prénom Essai sera absent du 2026-11-20 au 2026-11-21 (motif-essai) : 2 séances à traiter.",
            lien: "/gestion/imprevus",
        });
        await attendreFilePush();
        expect(envoyes()).toHaveLength(1);
        const recu = JSON.stringify(envoyes());
        expect(recu).not.toContain("Prénom Essai");
        expect(recu).not.toContain("motif-essai");
        expect(recu).not.toContain("Absence");
        expect(envoyes()[0].data).toEqual({ lien: "/gestion/imprevus" });
    });

    test("PUSH_CONTENU=complet : Expo reçoit le titre et le texte", async () => {
        process.env.PUSH_CONTENU = "complet";
        try {
            await creerNotificationsMultiples({ id_users: [autre.id_user], titre: "Séance reportée", message: "Machine Learning passe au mardi", lien: "/emploi-du-temps/etudiant" });
            await attendreFilePush();
        } finally {
            delete process.env.PUSH_CONTENU;
        }
        expect(envoyes()[0]).toMatchObject({ title: "Séance reportée", body: "Machine Learning passe au mardi", data: { lien: "/emploi-du-temps/etudiant" } });
    });

    test("rien ne part pour une notification d'une transaction annulée", async () => {
        await sequelize
            .transaction(async (transaction) => {
                await Notification.create({ id_user: autre.id_user, titre: "Annulée", message: "x", type_notification: "info", lue: false }, { transaction });
                throw new Error("annulation");
            })
            .catch(() => {});
        await attendreFilePush();
        expect(envoyes()).toHaveLength(0);

        await sequelize.transaction((transaction) => Notification.create({ id_user: autre.id_user, titre: "Validée", message: "y", type_notification: "info", lue: false }, { transaction }));
        await attendreFilePush();
        expect(envoyes().map((m) => m.to)).toEqual([jeton("autre-1")]);
    });

    test("un compte désactivé ne reçoit plus rien", async () => {
        await Users.update({ actif: false }, { where: { id_user: admin.id_user } });
        await creerNotificationsMultiples({ id_users: [admin.id_user], titre: "Info", message: "z" });
        await attendreFilePush();
        expect(envoyes()).toHaveLength(0);
        await Users.update({ actif: true }, { where: { id_user: admin.id_user } });
    });

    test("chaque compte reçoit son badge, et une non lue déjà là est comptée avec la nouvelle", async () => {
        const a = await createUser("etudiant");
        const b = await createUser("etudiant");
        await PushToken.bulkCreate([
            { id_user: a.id_user, token: jeton("badge-a") },
            { id_user: b.id_user, token: jeton("badge-b") },
        ]);
        await Notification.create({ id_user: a.id_user, titre: "Déjà là", message: "ancienne", lien: "/absences" });
        await attendreFilePush();
        appels.length = 0;

        await creerNotificationsMultiples({
            id_users: [a.id_user, b.id_user],
            titre: "Séance reportée",
            message: "Machine Learning passe au mardi",
            lien: "/emploi-du-temps/etudiant",
        });
        await attendreFilePush();

        const parJeton = Object.fromEntries(envoyes().map((m) => [m.to, m]));
        expect(appels).toHaveLength(1);
        expect(parJeton[jeton("badge-a")].badge).toBe(2);
        expect(parJeton[jeton("badge-b")].badge).toBe(1);
        expect(parJeton[jeton("badge-a")]).toMatchObject({
            title: await nomProduit(),
            body: TEXTE_GENERIQUE,
            data: { lien: "/emploi-du-temps/etudiant" },
        });
        expect(JSON.stringify(parJeton[jeton("badge-a")])).not.toMatch(/Machine Learning|reportée/);
    });

    test("deux notifications parties ensemble portent le total d'après les deux écritures", async () => {
        const compte = await createUser("etudiant");
        await PushToken.bulkCreate([
            { id_user: compte.id_user, token: jeton("ensemble-1") },
            { id_user: compte.id_user, token: jeton("ensemble-2") },
        ]);
        await sequelize.transaction(async (transaction) => {
            await Notification.create({ id_user: compte.id_user, titre: "Première", message: "a", lien: "/a" }, { transaction });
            await Notification.create({ id_user: compte.id_user, titre: "Seconde", message: "b", lien: "/b" }, { transaction });
        });
        await attendreFilePush();
        const siens = envoyes().filter((m) => m.to === jeton("ensemble-1") || m.to === jeton("ensemble-2"));
        expect(siens).toHaveLength(4);
        expect(siens.every((m) => m.badge === 2)).toBe(true);
    });

    test("les devoirs fermés ne comptent pas dans le badge, et comptent dès qu'ils rouvrent", async () => {
        const compte = await createUser("etudiant");
        await PushToken.create({ id_user: compte.id_user, token: jeton("devoirs") });
        const devoirsAvant = process.env.DEVOIRS_ACTIFS;
        const fichierAvant = process.env.DEVOIRS_FICHIER_ACTIFS;
        try {
            process.env.DEVOIRS_ACTIFS = "false";
            delete process.env.DEVOIRS_FICHIER_ACTIFS;
            await Notification.bulkCreate([
                { id_user: compte.id_user, titre: "Nouveau devoir", message: "Quiz" },
                { id_user: compte.id_user, titre: "Devoir corrigé", message: "Note" },
                { id_user: compte.id_user, titre: "Séance maintenue", message: "ok" },
            ]);
            await Notification.create({ id_user: compte.id_user, titre: "Rappel", message: "x", lien: "/absences" });
            await attendreFilePush();
            const ferme = envoyes().find((m) => m.to === jeton("devoirs"));
            expect(ferme.badge).toBe(2);
            expect(ferme).toMatchObject({ body: TEXTE_GENERIQUE, data: { lien: "/absences" } });

            appels.length = 0;
            process.env.DEVOIRS_ACTIFS = "true";
            await Notification.create({ id_user: compte.id_user, titre: "Suite", message: "y", lien: "/absences" });
            await attendreFilePush();
            expect(envoyes().find((m) => m.to === jeton("devoirs")).badge).toBe(5);
        } finally {
            if (devoirsAvant === undefined) delete process.env.DEVOIRS_ACTIFS;
            else process.env.DEVOIRS_ACTIFS = devoirsAvant;
            if (fichierAvant === undefined) delete process.env.DEVOIRS_FICHIER_ACTIFS;
            else process.env.DEVOIRS_FICHIER_ACTIFS = fichierAvant;
        }
    });

    test("Expo injoignable : la notification est créée quand même", async () => {
        definirClientPush({
            chunkPushNotifications: (m) => [m],
            sendPushNotificationsAsync: async () => {
                throw new Error("ECONNREFUSED");
            },
        });
        const [notification] = await creerNotificationsMultiples({ id_users: [autre.id_user], titre: "Panne", message: "w" });
        await attendreFilePush();
        expect(await Notification.findByPk(notification.id_notification)).not.toBeNull();
    });
});
