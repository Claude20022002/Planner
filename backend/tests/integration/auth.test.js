import {
    resetDatabase,
    closeDatabase,
    createUser,
    loginAs,
    anonymous,
    containsPasswordHash,
    PASSWORD,
} from "./helpers/testApp.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { AnneeUniversitaire, Appartenir, Filiere, Groupe, PasswordResetToken, AuthSession, Users } from "../../models/index.js";
import crypto from "crypto";

beforeAll(resetDatabase);
afterAll(closeDatabase);
beforeEach(resetRateLimiters);

describe("Inscription publique", () => {
    test("POST /api/auth/register ne crée aucun compte", async () => {
        const response = await anonymous()
            .post("/api/auth/register")
            .send({ nom: "X", prenom: "Y", email: "pirate@x.test", password: PASSWORD, role: "admin" });

        // 403 (CSRF) ou 404 (route absente) : dans tous les cas aucun compte n'est créé
        expect([403, 404]).toContain(response.status);
        expect(await Users.count({ where: { email: "pirate@x.test" } })).toBe(0);
    });
});

describe("Connexion", () => {
    test("réussit, pose les cookies et ne renvoie jamais le hash", async () => {
        const admin = await createUser("admin");
        const response = await anonymous().post("/api/auth/login").send({ email: admin.email, password: PASSWORD });

        expect(response.status).toBe(200);
        expect(response.body.user.email).toBe(admin.email);
        expect(containsPasswordHash(response.body)).toBe(false);
        const cookies = response.headers["set-cookie"].join(";");
        expect(cookies).toMatch(/access_token=.*HttpOnly/);
        expect(cookies).toMatch(/SameSite=Strict/i);
    });

    test("même réponse 401 pour un email inconnu et un mauvais mot de passe", async () => {
        const user = await createUser("etudiant");
        const unknown = await anonymous().post("/api/auth/login").send({ email: "inconnu@x.test", password: PASSWORD });
        const wrong = await anonymous().post("/api/auth/login").send({ email: user.email, password: "Mauvais@123" });

        expect(unknown.status).toBe(401);
        expect(wrong.status).toBe(401);
        expect(unknown.body).toEqual(wrong.body);
    });

    test("un compte désactivé n'est révélé qu'avec le bon mot de passe", async () => {
        const user = await createUser("etudiant", { actif: false });
        const wrong = await anonymous().post("/api/auth/login").send({ email: user.email, password: "Mauvais@123" });
        const right = await anonymous().post("/api/auth/login").send({ email: user.email, password: PASSWORD });

        expect(wrong.status).toBe(401);
        expect(right.status).toBe(403);
    });

    test("rejette un email non textuel (pas de clause IN injectée)", async () => {
        const user = await createUser("etudiant");
        const response = await anonymous()
            .post("/api/auth/login")
            .send({ email: [user.email, "autre@x.test"], password: PASSWORD });
        expect(response.status).toBe(400);
    });

    test("bloque un compte après 10 échecs, même depuis des adresses différentes (429)", async () => {
        const user = await createUser("etudiant");
        const statuses = [];
        for (let i = 0; i < 11; i += 1) {
            const response = await anonymous()
                .post("/api/auth/login")
                .set("X-Forwarded-For", `198.51.100.${i + 1}`)
                .send({ email: ` ${user.email.toUpperCase()} `, password: `Essai@${i}` });
            statuses.push(response.status);
        }
        expect(statuses.slice(0, 10).every((status) => status === 401)).toBe(true);
        expect(statuses[10]).toBe(429);
        // Le bon mot de passe ne passe pas non plus tant que le compte est bloqué
        const right = await anonymous().post("/api/auth/login").set("X-Forwarded-For", "198.51.100.99").send({ email: user.email, password: PASSWORD });
        expect(right.status).toBe(429);
    });

    test("bloque une adresse après 30 échecs sur des comptes différents (429)", async () => {
        const statuses = [];
        for (let i = 0; i < 31; i += 1) {
            const response = await anonymous()
                .post("/api/auth/login")
                .set("X-Forwarded-For", "203.0.113.7")
                .send({ email: `brute${i}@x.test`, password: `Essai@${i}` });
            statuses.push(response.status);
        }
        expect(statuses.slice(0, 30).every((status) => status === 401)).toBe(true);
        expect(statuses[30]).toBe(429);
    });

    test("les connexions réussies d'une même adresse (campus) ne sont pas comptées", async () => {
        const user = await createUser("etudiant");
        for (let i = 0; i < 35; i += 1) {
            const response = await anonymous().post("/api/auth/login").set("X-Forwarded-For", "203.0.113.8").send({ email: user.email, password: PASSWORD });
            expect(response.status).toBe(200);
        }
    });
});

describe("Filière du profil (GET /api/auth/me)", () => {
    let anneeCourante;
    let td, tp, concurrent, ancien, sansAnnee;

    beforeAll(async () => {
        // Années révolues de la fixture pour tester aussi le cas où aucune année ne couvre aujourd'hui.
        anneeCourante = await AnneeUniversitaire.create({ libelle: "2001-2002", date_debut: "2001-09-01", date_fin: "2002-08-31", active: true });
        const passee = await AnneeUniversitaire.create({ libelle: "2000-2001", date_debut: "2000-09-01", date_fin: "2001-08-31" });
        const info = await Filiere.create({ code_filiere: "INFO", nom_filiere: "Informatique" });
        const maths = await Filiere.create({ code_filiere: "MATH", nom_filiere: "Mathématiques" });
        const groupe = (nom, annee, filiere, options = {}) => Groupe.create({
            nom_groupe: nom,
            niveau: "3A",
            annee_scolaire: annee,
            id_filiere: filiere.id_filiere,
            ...options,
        });
        td = await groupe("INFO TD", anneeCourante.libelle, info);
        tp = await groupe("INFO TP", anneeCourante.libelle, info, { type_groupe: "tp", id_groupe_parent: td.id_groupe });
        concurrent = await groupe("MATH TD", anneeCourante.libelle, maths);
        ancien = await groupe("MATH ancien", passee.libelle, maths);
        sansAnnee = await groupe("MATH sans année", "promo spéciale", maths);
    });

    const inscrire = (etudiant, ...groupes) => Appartenir.bulkCreate(groupes.map(({ id_groupe }) => ({
        id_user_etudiant: etudiant.id_user,
        id_groupe,
    })));

    const profil = async (client, chemin = "/api/auth/me") => {
        const reponse = await client.get(chemin);
        expect(reponse.status).toBe(200);
        return reponse.body.user;
    };

    test("préfère l'année courante à l'année passée et inconnue, puis se replie sur l'année inconnue", async () => {
        const etudiant = await createUser("etudiant");
        await inscrire(etudiant, td, ancien, sansAnnee);
        const connexion = await anonymous().post("/api/auth/login").send({ email: etudiant.email, password: PASSWORD });
        expect(connexion.status).toBe(200);
        expect(connexion.body.user).not.toHaveProperty("filiere");

        const client = await loginAs(etudiant);
        expect((await profil(client)).filiere).toEqual({ code: "INFO", nom: "Informatique" });

        await Appartenir.destroy({ where: { id_user_etudiant: etudiant.id_user, id_groupe: td.id_groupe } });
        expect((await profil(client)).filiere).toEqual({ code: "MATH", nom: "Mathématiques" });
    });

    test("déduplique les groupes de TD et TP de la même filière", async () => {
        const etudiant = await createUser("etudiant");
        await inscrire(etudiant, td, tp);

        expect((await profil(await loginAs(etudiant))).filiere).toEqual({ code: "INFO", nom: "Informatique" });
    });

    test("renvoie null quand deux filières sont admissibles", async () => {
        const etudiant = await createUser("etudiant");
        await inscrire(etudiant, td, concurrent);

        expect((await profil(await loginAs(etudiant))).filiere).toBeNull();
    });

    test("ignore l'inscription passée seule tant qu'une année courante est définie", async () => {
        const etudiant = await createUser("etudiant");
        await inscrire(etudiant, ancien);
        const client = await loginAs(etudiant);

        expect((await profil(client)).filiere).toBeNull();
        await anneeCourante.update({ active: false });
        try {
            expect((await profil(client)).filiere).toEqual({ code: "MATH", nom: "Mathématiques" });
        } finally {
            await anneeCourante.update({ active: true });
        }
    });

    test("renvoie null sans groupe, même avec l'identifiant d'un autre étudiant dans la requête", async () => {
        const etudiant = await createUser("etudiant");
        const autre = await createUser("etudiant");
        await inscrire(autre, td);

        const utilisateur = await profil(await loginAs(etudiant), `/api/auth/me?id_user=${autre.id_user}`);
        expect(utilisateur.id_user).toBe(etudiant.id_user);
        expect(utilisateur.filiere).toBeNull();
    });

    test("omet le champ pour un enseignant", async () => {
        const enseignant = await createUser("enseignant");

        expect(await profil(await loginAs(enseignant))).not.toHaveProperty("filiere");
    });
});

describe("Protection CSRF", () => {
    test("une requête modifiante sans en-tête X-CSRF-Token est refusée", async () => {
        const etudiant = await createUser("etudiant");
        const client = await loginAs(etudiant);

        const withoutHeader = await client.agent.post("/api/auth/logout-all").send({});
        expect(withoutHeader.status).toBe(403);
        expect(withoutHeader.body.code).toBe("CSRF_INVALID");

        const withHeader = await client.send("post", "/api/auth/logout-all");
        expect(withHeader.status).toBe(200);
    });

    test("une origine non autorisée est refusée", async () => {
        const etudiant = await createUser("etudiant");
        const client = await loginAs(etudiant);
        const response = await client.agent
            .post("/api/auth/logout-all")
            .set("Origin", "https://site-malveillant.example")
            .set("X-CSRF-Token", client.csrf)
            .send({});
        expect(response.status).toBe(403);
    });
});

describe("Sessions", () => {
    test("après déconnexion, l'ancien jeton d'accès est refusé", async () => {
        const etudiant = await createUser("etudiant");
        const client = await loginAs(etudiant);
        expect((await client.get("/api/auth/me")).status).toBe(200);

        // Le cookie d'accès (encore valide 15 min) est rejoué tel quel après la déconnexion
        await client.send("post", "/api/auth/logout");

        const replay = await anonymous().get("/api/auth/me").set("Cookie", client.accessCookie);
        expect(replay.status).toBe(401);
    });

    test("réinitialiser le mot de passe révoque toutes les sessions", async () => {
        const etudiant = await createUser("etudiant");
        const client = await loginAs(etudiant);

        const token = crypto.randomBytes(32).toString("hex");
        await PasswordResetToken.create({
            id_user: etudiant.id_user,
            token: crypto.createHash("sha256").update(token).digest("hex"),
            expires_at: new Date(Date.now() + 60 * 60 * 1000),
            used: false,
        });

        const reset = await anonymous()
            .post("/api/auth/reset-password")
            .send({ token, id_user: etudiant.id_user, password: "Nouveau@2026" });
        expect(reset.status).toBe(200);

        const actives = await AuthSession.count({ where: { id_user: etudiant.id_user, revoked_at: null } });
        expect(actives).toBe(0);
        expect((await client.get("/api/auth/me")).status).toBe(401);
    });

    test("un lien de réinitialisation ne sert qu'une fois, même en requêtes simultanées", async () => {
        const etudiant = await createUser("etudiant");
        const token = crypto.randomBytes(32).toString("hex");
        await PasswordResetToken.create({
            id_user: etudiant.id_user,
            token: crypto.createHash("sha256").update(token).digest("hex"),
            expires_at: new Date(Date.now() + 60 * 60 * 1000),
            used: false,
        });

        const essais = await Promise.all(
            ["Premier@choix2026", "Second@choix2026", "Troisieme@choix2026"].map((password) =>
                anonymous().post("/api/auth/reset-password").send({ token, id_user: etudiant.id_user, password })
            )
        );
        expect(essais.map((r) => r.status).sort()).toEqual([200, 400, 400]);
    });

    test("mot de passe oublié : même réponse pour un compte inconnu ou désactivé", async () => {
        const inactif = await createUser("etudiant", { actif: false });
        const unknown = await anonymous().post("/api/auth/forgot-password").send({ email: "personne@x.test" });
        const disabled = await anonymous().post("/api/auth/forgot-password").send({ email: inactif.email });

        expect(unknown.status).toBe(200);
        expect(disabled.status).toBe(200);
        expect(unknown.body).toEqual(disabled.body);
    });
});
