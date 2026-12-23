import { resetDatabase, closeDatabase, createUser, loginAs, anonymous } from "./helpers/testApp.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { Notification } from "../../models/index.js";

/**
 * Liste des notifications d'un utilisateur : historique borné aux plus récentes (chaque
 * changement de séance en crée une), non lues toutes renvoyées (le badge les compte).
 */

let etudiant;
let session;

beforeAll(async () => {
    await resetDatabase();
    etudiant = await createUser("etudiant");
    // 230 notifications, une par minute ; les 40 plus anciennes ne sont pas lues
    const debut = Date.UTC(2026, 9, 1, 8, 0, 0);
    await Notification.bulkCreate(
        Array.from({ length: 230 }, (_, i) => ({
            id_user: etudiant.id_user,
            titre: `Notification ${i}`,
            message: "Séance déplacée",
            lue: i >= 40,
            date_envoi: new Date(debut + i * 60_000),
        }))
    );
});
beforeEach(async () => {
    resetRateLimiters();
    session ??= await loginAs(etudiant);
});
afterAll(closeDatabase);

describe("GET /api/notifications/user/:id", () => {
    test("200 plus récentes seulement, de la plus récente à la plus ancienne", async () => {
        const res = await session.get(`/api/notifications/user/${etudiant.id_user}`);
        expect(res.status).toBe(200);
        expect(res.body).toHaveLength(200);
        expect(res.body[0].titre).toBe("Notification 229");
        expect(res.body.at(-1).titre).toBe("Notification 30");
    });

    test("les non lues sont toutes renvoyées, même hors des 200 plus récentes", async () => {
        const res = await session.get(`/api/notifications/user/${etudiant.id_user}/non-lues`);
        expect(res.status).toBe(200);
        expect(res.body).toHaveLength(40);
        expect(res.body.every((n) => n.lue === false)).toBe(true);
    });
});

describe("Devoirs fermés : leurs notifications sont masquées (lot D-2)", () => {
    test("masquées des deux listes tant que les devoirs sont fermés, de retour s'ils rouvrent", async () => {
        const autre = await createUser("etudiant");
        await Notification.bulkCreate([
            { id_user: autre.id_user, titre: "Nouveau devoir", message: "Quiz Spark", lue: false },
            { id_user: autre.id_user, titre: "Devoir corrigé", message: "Votre note", lue: false },
            { id_user: autre.id_user, titre: "Quiz en cours", message: "Rejoignez la partie", lue: false },
        ]);
        const client = await loginAs(autre);
        const titres = async (chemin) => (await client.get(chemin)).body.map((n) => n.titre).sort();
        const toutes = `/api/notifications/user/${autre.id_user}`;
        const nonLues = `${toutes}/non-lues`;

        process.env.DEVOIRS_ACTIFS = "false";
        const fichierAvant = process.env.DEVOIRS_FICHIER_ACTIFS;
        try {
            delete process.env.DEVOIRS_FICHIER_ACTIFS;
            expect(await titres(toutes)).toEqual(["Quiz en cours"]);
            expect(await titres(nonLues)).toEqual(["Quiz en cours"]);
            // Le fichier ouvert rend ces titres lisibles, même si le quiz reste fermé.
            process.env.DEVOIRS_FICHIER_ACTIFS = "true";
            expect(await titres(nonLues)).toEqual(["Devoir corrigé", "Nouveau devoir", "Quiz en cours"]);
        } finally {
            process.env.DEVOIRS_ACTIFS = "true";
            if (fichierAvant === undefined) delete process.env.DEVOIRS_FICHIER_ACTIFS;
            else process.env.DEVOIRS_FICHIER_ACTIFS = fichierAvant;
        }
        // Rien n'a été supprimé
        expect(await titres(nonLues)).toEqual(["Devoir corrigé", "Nouveau devoir", "Quiz en cours"]);
    });
});

describe("PATCH /api/notifications/lire", () => {
    const creer = (idUser, titre) => Notification.create({ id_user: idUser, titre, message: "Séance déplacée" });

    test("sans session, le contrôle CSRF précède le refus d'authentification", async () => {
        const route = "/api/notifications/lire";
        const corps = { ids: [1] };
        const sansJeton = await anonymous().patch(route).send(corps);
        expect(sansJeton.status).toBe(403);
        expect(sansJeton.body.code).toBe("CSRF_INVALID");

        const jeton = await anonymous().get("/api/auth/csrf-token");
        expect(jeton.status).toBe(200);
        const sansSession = await anonymous().patch(route)
            .set("Cookie", jeton.headers["set-cookie"].map((cookie) => cookie.split(";")[0]).join("; "))
            .set("X-CSRF-Token", jeton.body.csrfToken)
            .send(corps);
        expect(sansSession.status).toBe(401);
        expect(sansSession.body.code).toBe("TOKEN_MISSING");
    });

    test("marque les siennes et répond le nombre ; l'autre compte reste non lu et n'est pas cité", async () => {
        const voisin = await createUser("etudiant");
        const mienne = await creer(etudiant.id_user, "La mienne");
        const dejaLue = await creer(etudiant.id_user, "Déjà lue");
        await dejaLue.update({ lue: true });
        const sienne = await creer(voisin.id_user, "La sienne");

        const res = await session.send("patch", "/api/notifications/lire", {
            ids: [mienne.id_notification, dejaLue.id_notification, sienne.id_notification],
        });

        expect(res.status).toBe(200);
        expect(res.body).toEqual({ marquees: 1 });
        expect(JSON.stringify(res.body)).not.toContain(String(sienne.id_notification));
        expect((await mienne.reload()).lue).toBe(true);
        expect((await dejaLue.reload()).lue).toBe(true);
        expect((await sienne.reload()).lue).toBe(false);
    });

    test("un administrateur ne marque pas celles d'un étudiant", async () => {
        const admin = await createUser("admin");
        const client = await loginAs(admin);
        const cible = await creer(etudiant.id_user, "Pas pour l'admin");
        const res = await client.send("patch", "/api/notifications/lire", { ids: [cible.id_notification] });
        expect(res.status).toBe(200);
        expect(res.body).toEqual({ marquees: 0 });
        expect(JSON.stringify(res.body)).not.toContain(String(cible.id_notification));
        expect((await cible.reload()).lue).toBe(false);
    });

    test("liste vide, valeur non entière ou plus de 100 identifiants : 400, rien n'est modifié", async () => {
        const cible = await creer(etudiant.id_user, "Reste non lue");
        const essais = [
            { ids: [] },
            { ids: ["2"] },
            { ids: [1.5] },
            { ids: [{ $gt: 0 }] },
            { ids: Array.from({ length: 101 }, () => 9_000_000) },
            {},
        ];
        for (const corps of essais) {
            const res = await session.send("patch", "/api/notifications/lire", corps);
            expect(res.status).toBe(400);
            expect(JSON.stringify(res.body)).not.toContain(String(cible.id_notification));
        }
        expect((await cible.reload()).lue).toBe(false);
    });
});
