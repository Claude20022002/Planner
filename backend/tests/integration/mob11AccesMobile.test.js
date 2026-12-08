/**
 * MOB-11 : premier accès et mot de passe oublié depuis l'application seule. L'application
 * (X-Client: mobile, jetons Bearer, aucun cookie) utilise les mêmes routes que le site :
 * changement du mot de passe provisoire, demande de lien, réinitialisation avec le lien collé.
 */
import crypto from "crypto";
import { resetDatabase, closeDatabase, createUser, anonymous, PASSWORD } from "./helpers/testApp.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { AuthSession, PasswordResetToken } from "../../models/index.js";

const NOUVEAU = "Horizon@Lune2026";

const loginMobile = (identifiant, password = PASSWORD) =>
    anonymous().post("/api/auth/login").set("X-Client", "mobile").send({ identifiant, password });
const avecJeton = (req, jeton) => req.set("X-Client", "mobile").set("Authorization", `Bearer ${jeton}`);

beforeAll(() => resetDatabase());
afterAll(closeDatabase);
beforeEach(resetRateLimiters);

describe("Premier accès depuis l'application", () => {
    test("mot de passe provisoire : session gardée, tout bloqué sauf le changement, puis libre", async () => {
        const etudiant = await createUser("etudiant", { must_change_password: true });
        const connexion = await loginMobile(etudiant.email);
        expect(connexion.status).toBe(200);
        expect(connexion.body.user).toMatchObject({ role: "etudiant", must_change_password: true });
        const jeton = connexion.body.access_token;

        const bloque = await avecJeton(anonymous().get("/api/annonces"), jeton);
        expect(bloque.status).toBe(403);
        expect(bloque.body.code).toBe("PASSWORD_CHANGE_REQUIRED");

        // Jeton Bearer sans cookie : pas de jeton CSRF à fournir
        const change = await avecJeton(anonymous().post("/api/auth/change-password"), jeton).send({ current_password: PASSWORD, password: NOUVEAU });
        expect(change.status).toBe(200);

        const moi = await avecJeton(anonymous().get("/api/auth/me"), jeton);
        expect(moi.body.user.must_change_password).toBe(false);
        expect((await avecJeton(anonymous().get("/api/annonces"), jeton)).status).not.toBe(403);
        expect((await loginMobile(etudiant.email, NOUVEAU)).status).toBe(200);
    });

    test("mot de passe actuel faux : refusé, le mot de passe provisoire reste exigé", async () => {
        const etudiant = await createUser("etudiant", { must_change_password: true });
        const { access_token: jeton } = (await loginMobile(etudiant.email)).body;
        const change = await avecJeton(anonymous().post("/api/auth/change-password"), jeton).send({ current_password: "Faux@2026x", password: NOUVEAU });
        expect(change.status).toBe(400);
        expect((await avecJeton(anonymous().get("/api/auth/me"), jeton)).body.user.must_change_password).toBe(true);
    });
});

describe("Mot de passe oublié depuis l'application", () => {
    test("même réponse avec ou sans adresse ; un lien n'est créé que pour un compte qui en a une", async () => {
        const avecAdresse = await createUser("etudiant");
        const sansAdresse = await createUser("etudiant", { email: null, identifiant: `n.haddad${Date.now()}` });
        const demande = (identifiant) => anonymous().post("/api/auth/forgot-password").set("X-Client", "mobile").send({ identifiant });

        const a = await demande(avecAdresse.email);
        const b = await demande(sansAdresse.identifiant);
        const c = await demande("personne-inconnue");
        expect([a.status, b.status, c.status]).toEqual([200, 200, 200]);
        expect(b.body).toEqual(a.body);
        expect(c.body).toEqual(a.body);
        expect(await PasswordResetToken.count({ where: { id_user: avecAdresse.id_user } })).toBe(1);
        expect(await PasswordResetToken.count({ where: { id_user: sansAdresse.id_user } })).toBe(0);
    });

    test("réinitialisation avec le jeton lu dans le lien collé : toutes les sessions du compte fermées", async () => {
        const etudiant = await createUser("etudiant");
        const { access_token: jeton } = (await loginMobile(etudiant.email)).body;
        const token = crypto.randomBytes(32).toString("hex");
        await PasswordResetToken.create({
            id_user: etudiant.id_user,
            token: crypto.createHash("sha256").update(token).digest("hex"),
            expires_at: new Date(Date.now() + 60 * 60 * 1000),
            used: false,
        });

        const reset = await anonymous().post("/api/auth/reset-password").set("X-Client", "mobile").send({ token, id_user: String(etudiant.id_user), password: NOUVEAU });
        expect(reset.status).toBe(200);
        expect(await AuthSession.count({ where: { id_user: etudiant.id_user, revoked_at: null } })).toBe(0);
        expect((await avecJeton(anonymous().get("/api/auth/me"), jeton)).status).toBe(401);

        // Lien rejoué : refusé
        const rejeu = await anonymous().post("/api/auth/reset-password").set("X-Client", "mobile").send({ token, id_user: String(etudiant.id_user), password: "Autre@Soleil2026" });
        expect(rejeu.status).toBe(400);
        expect((await loginMobile(etudiant.email, NOUVEAU)).status).toBe(200);
    });
});
