import request from "supertest";
import app from "../../app.js";
import { resetDatabase, closeDatabase, createUser, anonymous, loginAs } from "./helpers/testApp.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { AuthSession, JournalSecurite, PasswordResetToken, Users } from "../../models/index.js";
import { codeDuPas, depuisBase32, pasDe } from "../../utils/totp.js";
import { viderComptes } from "./helpers/viderComptes.js";
import { creerPremierAdmin, renouvelerLien, reprendre, RefusPremierAdmin } from "../../services/premierAdmin.js";

/**
 * Premier administrateur (EXP-06), côté serveur de bout en bout : le lien choisit le mot de passe
 * une seule fois et pas après 24 h ; la connexion impose la double authentification ; nouveau lien
 * et reprise du compte sous leurs conditions. Les écrans sont joués par premierAdmin.spec.cjs.
 */

const PERSONNE = { email: "direction@exemple.org", prenom: "Alix", nom: "Durand" };
const CHOISI = "Une phrase de passe assez longue";
const AUTRE = "Une autre phrase de passe encore";
const parametres = (lien) => {
    const url = new URL(lien);
    return { token: url.searchParams.get("token"), id_user: url.searchParams.get("id") };
};
const choisir = (lien, password = CHOISI) => anonymous().post("/api/auth/reset-password").send({ ...parametres(lien), password });
const connexion = (password) => anonymous().post("/api/auth/login").send({ identifiant: PERSONNE.email, password });
// Les essais de mot de passe faux, voulus par les tests, laissent des connexion_echec : on suit le reste
const evenements = async () => (await JournalSecurite.findAll({ order: [["id_evenement", "ASC"]] })).map((l) => l.evenement).filter((e) => e !== "connexion_echec");
const codeApp = (secret, decalage = 0) => codeDuPas(depuisBase32(secret), pasDe() + decalage);

const refus = async (promesse) => expect(await promesse.then(() => null, (e) => e)).toBeInstanceOf(RefusPremierAdmin);

// Une seule base neuve par fichier (les migrations sont longues) ; chaque cas repart sans aucun compte
beforeAll(async () => {
    await resetDatabase({ neuve: true });
    process.env.MFA_ADMINS_OBLIGATOIRE = "true";
}, 300_000);
afterAll(async () => {
    process.env.MFA_ADMINS_OBLIGATOIRE = "false";
    await closeDatabase();
});
beforeEach(resetRateLimiters);

describe("Du lien au tableau", () => {
    let premier;
    beforeAll(async () => {
        await viderComptes();
        premier = await creerPremierAdmin(PERSONNE);
    });

    test("le lien choisit le mot de passe, une seule fois", async () => {
        expect((await choisir(premier.lien)).status).toBe(200);
        const rejeu = await choisir(premier.lien, AUTRE);
        expect(rejeu.status).toBe(400);
        expect((await connexion(AUTRE)).status).toBe(401);
        expect((await Users.findByPk(premier.user.id_user)).must_change_password).toBe(false);
    });

    test("connecté, il ne peut rien faire avant la double authentification, puis tout", async () => {
        const client = await loginAs(premier.user, CHOISI);
        const bloque = await client.get("/api/users");
        expect(bloque.status).toBe(403);
        expect(bloque.body.code).toBe("MFA_SETUP_REQUIRED");
        const { secret } = (await client.send("post", "/api/auth/mfa/inscription")).body;
        const fin = await client.send("post", "/api/auth/mfa/confirmation", { code: codeApp(secret) });
        expect(fin.status).toBe(200);
        expect(fin.body.codes_secours).toHaveLength(10);
        expect((await client.get("/api/users")).status).toBe(200);
    });

    test("journal, dans l'ordre : création, mot de passe, connexion, double authentification", async () => {
        expect(await evenements()).toEqual(["compte_cree", "mot_de_passe_reinitialise", "connexion_reussie", "mfa_activee"]);
    });

    test("après la mise en route, --nouveau-lien refuse", async () => {
        await refus(renouvelerLien(PERSONNE.email));
    });
});

describe("Lien expiré", () => {
    test("au-delà de 24 h, le lien ne choisit plus rien", async () => {
        await viderComptes();
        const { lien, user } = await creerPremierAdmin(PERSONNE);
        await PasswordResetToken.update({ expires_at: new Date(Date.now() - 1000) }, { where: { id_user: user.id_user } });
        const reponse = await choisir(lien);
        expect(reponse.status).toBe(400);
        expect(reponse.body.message).toBe("Token expiré");
        expect((await connexion(CHOISI)).status).toBe(401);
    });
});

describe("Nouveau lien", () => {
    test("l'ancien ne vaut plus, le nouveau marche ; journalisé", async () => {
        await viderComptes();
        const { lien: ancien, user } = await creerPremierAdmin(PERSONNE);
        const { lien: nouveau } = await renouvelerLien(user.identifiant);
        expect(nouveau).not.toBe(ancien);
        expect((await choisir(ancien)).status).toBe(400);
        expect((await choisir(nouveau)).status).toBe(200);
        expect(await evenements()).toEqual(["compte_cree", "invitation_renouvelee", "mot_de_passe_reinitialise"]);
    });

    test("refus pour un compte qui n'est pas administrateur, ou inconnu", async () => {
        await viderComptes();
        const prof = await createUser("enseignant", { must_change_password: true });
        await refus(renouvelerLien(prof.email));
        await refus(renouvelerLien("personne@exemple.org"));
    });
});

describe("Reprise d'un compte dont le lien a été pris", () => {
    let premier;
    let secret;
    beforeEach(async () => {
        await viderComptes();
        premier = await creerPremierAdmin(PERSONNE);
        // Quelqu'un d'autre a ouvert le lien, choisi le mot de passe et activé la double authentification
        await choisir(premier.lien);
        const intrus = await loginAs(premier.user, CHOISI);
        secret = (await intrus.send("post", "/api/auth/mfa/inscription")).body.secret;
        await intrus.send("post", "/api/auth/mfa/confirmation", { code: codeApp(secret) });
    });

    test("sessions fermées, double authentification retirée, ancien mot de passe refusé, nouveau lien", async () => {
        const { lien } = await reprendre(PERSONNE.email);
        expect(await AuthSession.count({ where: { id_user: premier.user.id_user, revoked_at: null } })).toBe(0);
        const compte = await Users.findByPk(premier.user.id_user);
        expect(compte).toMatchObject({ mfa_active: false, must_change_password: true });
        expect((await request(app).post("/api/auth/login").send({ identifiant: PERSONNE.email, password: CHOISI })).status).toBe(401);
        expect((await choisir(lien, AUTRE)).status).toBe(200);
        const reconnecte = await connexion(AUTRE);
        expect(reconnecte.status).toBe(200);
        expect(reconnecte.body.user.mfa_a_configurer).toBe(true);
        expect(await evenements()).toContain("premier_admin_repris");
    });

    test("refus si un autre administrateur existe", async () => {
        await createUser("admin");
        await refus(reprendre(PERSONNE.email));
        expect((await Users.findByPk(premier.user.id_user)).mfa_active).toBe(true);
    });

    test("refus au-delà de 7 jours après la création", async () => {
        const dans8Jours = new Date(Date.now() + 8 * 24 * 3600 * 1000);
        await refus(reprendre(PERSONNE.email, { maintenant: dans8Jours }));
        expect((await Users.findByPk(premier.user.id_user)).mfa_active).toBe(true);
    });
});

test("reprise refusée pour un administrateur qui n'a pas été créé par la commande", async () => {
    await viderComptes();
    const admin = await createUser("admin");
    await refus(reprendre(admin.email));
});
