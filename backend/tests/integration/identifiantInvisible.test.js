import { resetDatabase, closeDatabase, createUser, loginAs, anonymous, PASSWORD } from "./helpers/testApp.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { JournalSecurite, PasswordResetToken, Users } from "../../models/index.js";
import { viderComptes } from "./helpers/viderComptes.js";
import { creerPremierAdmin, renouvelerLien } from "../../services/premierAdmin.js";

/**
 * Un identifiant ou une adresse collés avec un caractère que l'écran ne montre pas : le bon compte
 * s'ouvre, le lien part, et aucun nouveau compte ne garde ce caractère. Les règles seules sont dans
 * tests/utils/cleConnexion.test.js et compteParCle.test.js.
 */

const COLLE = "\uFFFC";
const connexion = (identifiant, password = PASSWORD) => anonymous().post("/api/auth/login").send({ identifiant, password });
const oubli = (identifiant) => anonymous().post("/api/auth/forgot-password").send({ identifiant });
const nbLiens = (compte) => PasswordResetToken.count({ where: { id_user: compte.id_user } });

beforeAll(() => resetDatabase());
afterAll(closeDatabase);
beforeEach(resetRateLimiters);

describe("Connexion", () => {
    test("par identifiant ou par adresse, et par le champ des applications installées", async () => {
        const compte = await createUser("etudiant", { identifiant: "colle.eleve", email: "colle.eleve@ecole.exemple.org" });
        for (const saisie of [`colle.eleve${COLLE}`, `\u200Bcolle.eleve@ecole.exemple.org${COLLE}`]) {
            const reponse = await connexion(saisie);
            expect(reponse.status).toBe(200);
            expect(reponse.body.user.id_user).toBe(compte.id_user);
        }
        expect((await anonymous().post("/api/auth/login").send({ email: `colle.eleve${COLLE}`, password: PASSWORD })).status).toBe(200);
    });

    test("deux comptes qui ne diffèrent que par le caractère : chacun ouvre le sien", async () => {
        const sans = await createUser("etudiant", { identifiant: "colle.double", email: null });
        const avec = await createUser("etudiant", { identifiant: `colle.double${COLLE}`, email: null });
        expect((await connexion("colle.double")).body.user.id_user).toBe(sans.id_user);
        expect((await connexion(`colle.double${COLLE}`)).body.user.id_user).toBe(avec.id_user);
    });

    test("le mot de passe est comparé tel quel", async () => {
        await createUser("etudiant", { identifiant: "colle.secret", email: null });
        expect((await connexion("colle.secret", `${PASSWORD}${COLLE}`)).status).toBe(401);
    });

    test("trop long, ou inconnu : la même réponse ; le journal ne garde qu'un texte nettoyé et borné", async () => {
        const inconnu = await connexion(`colle.personne${COLLE}`);
        const long = await connexion("x".repeat(256));
        const brut = await connexion(`colle.eleve${"\u200B".repeat(1000)}`);
        for (const reponse of [inconnu, long, brut]) expect([reponse.status, reponse.body]).toEqual([401, inconnu.body]);
        const traces = await JournalSecurite.findAll({ where: { evenement: "connexion_echec" }, order: [["id_evenement", "DESC"]], limit: 3 });
        expect(traces.map((t) => t.identifiant)).toEqual(["colle.eleve", "x".repeat(255), "colle.personne"]);
    });

    test.each([["nombre", 7], ["tableau", ["colle.eleve"]], ["objet", { a: 1 }], ["seulement invisible", COLLE]])("%s à la place du texte : 400", async (_cas, valeur) => {
        expect((await connexion(valeur)).status).toBe(400);
        expect((await oubli(valeur)).status).toBe(400);
    });

    test("un champ en trop est sans effet sur le compte", async () => {
        const compte = await createUser("etudiant", { identifiant: "colle.champs", email: null });
        await anonymous().post("/api/auth/login").send({ identifiant: "colle.champs", password: PASSWORD, role: "admin", actif: false });
        await compte.reload();
        expect(compte).toMatchObject({ role: "etudiant", actif: true });
    });
});

describe("Limite d'essais par compte", () => {
    const suite = async (saisies) => {
        const reponses = [];
        for (const saisie of saisies) reponses.push(await connexion(saisie, "Mauvais@123"));
        return reponses.map((r) => r.status);
    };
    const DIX = Array(10).fill(401);

    test("deux essais ratés, sur les deux clés d'un compte ou sur deux inconnus : la même réponse", async () => {
        await createUser("etudiant", { identifiant: "deux.cles", email: "deux.cles@ecole.exemple.org" });
        const paire = async (saisies) => {
            await resetRateLimiters();
            const vues = [];
            for (const saisie of saisies) {
                const { status, body, headers } = await connexion(saisie, "Mauvais@123");
                // L'heure de remise à zéro change à chaque passage ; le reste, dont le décompte par adresse IP, se compare
                vues.push({ status, body, noms: Object.keys(headers).sort(), limite: headers["x-ratelimit-limit"], reste: headers["x-ratelimit-remaining"] });
            }
            return vues;
        };
        const connu = await paire(["deux.cles", "deux.cles@ecole.exemple.org"]);
        expect(await paire(["deux.absent", "autre.absent@ecole.exemple.org"])).toEqual(connu);
        // Le décompte annoncé est celui de l'adresse IP (30), jamais celui du compte (10)
        expect(connu.map((v) => [v.limite, v.reste])).toEqual([["30", "29"], ["30", "28"]]);
    });

    test("elle suit le compte, quelle que soit l'écriture ; un inconnu a la même limite", async () => {
        await createUser("etudiant", { identifiant: "élodie.limite", email: "elodie.limite@ecole.exemple.org" });
        const ecritures = ["élodie.limite", "elodie.limite", "ELODIE.LIMITE", `élodie.limite${COLLE}`, "elodie.limite@ecole.exemple.org"];
        expect(await suite([...ecritures, ...ecritures])).toEqual(DIX);
        expect((await connexion("èlodie.limite")).status).toBe(429);

        const absentes = ["zoé.limite", "zoe.limite", "ZOE.LIMITE", `zoé.limite${COLLE}`, "zoè.limite"];
        expect(await suite([...absentes, ...absentes])).toEqual(DIX);
        expect((await connexion("Zoé.limite")).status).toBe(429);
    });
});

describe("Mot de passe oublié", () => {
    test("le lien part au bon compte ; un inconnu et un texte trop long ont la même réponse", async () => {
        const compte = await createUser("etudiant", { identifiant: "colle.oubli", email: "colle.oubli@ecole.exemple.org" });
        const reponse = await oubli(`colle.oubli${COLLE}`);
        expect(reponse.status).toBe(200);
        expect(await nbLiens(compte)).toBe(1);
        const avant = await PasswordResetToken.count();
        for (const saisie of [`colle.absent${COLLE}`, "x".repeat(2000)]) {
            const autre = await oubli(saisie);
            expect([autre.status, autre.body]).toEqual([200, reponse.body]);
        }
        expect(await PasswordResetToken.count()).toBe(avant);
    });
});

describe("Écriture d'un compte", () => {
    let admin;
    beforeAll(async () => {
        await resetRateLimiters();
        admin = await loginAs(await createUser("admin"));
    });
    const lire = (identifiant) => Users.findOne({ where: { identifiant } });

    test("création : clés nettoyées, champ inconnu ignoré, doublon refusé", async () => {
        const corps = { nom: "Fictif", prenom: "Camille", role: "etudiant", identifiant: `colle.cree${COLLE}`, email: `colle.cree@ecole.exemple.org${COLLE}`, mfa_active: true };
        const reponse = await admin.send("post", "/api/users", corps);
        expect(reponse.status).toBe(201);
        expect(await lire("colle.cree")).toMatchObject({ identifiant: "colle.cree", email: "colle.cree@ecole.exemple.org", mfa_active: false });
        expect((await admin.send("post", "/api/users", { ...corps, email: "colle.cree2@ecole.exemple.org" })).status).toBe(409);
    });

    test("les trois imports enregistrent des clés nettoyées", async () => {
        const commun = { nom: "Fictif", prenom: "Camille" };
        const comptes = await admin.send("post", "/api/users/import", { users: [{ ...commun, role: "etudiant", identifiant: `colle.imp1${COLLE}`, email: "colle.imp1@ecole.exemple.org", numero_etudiant: "E-COL-1", niveau: "3A" }] });
        const etudiants = await admin.send("post", "/api/etudiants/import", { etudiants: [
            { ...commun, identifiant: `colle.imp2${COLLE}`, email: `colle.imp2@ecole.exemple.org${COLLE}`, numero_etudiant: "E-COL-2", niveau: "3A" },
            { ...commun, identifiant: "colle.imp3", email: "sans-forme", numero_etudiant: "E-COL-3", niveau: "3A" },
        ] });
        const enseignants = await admin.send("post", "/api/enseignants/import", { enseignants: [{ ...commun, email: `colle.imp4@ecole.exemple.org${COLLE}`, specialite: "Sciences", departement: "Sciences" }] });
        expect([comptes, etudiants, enseignants].map((r) => [r.body.successCount, r.body.errorCount])).toEqual([[1, 0], [1, 1], [1, 0]]);
        for (const identifiant of ["colle.imp1", "colle.imp2", "colle.imp4@ecole.exemple.org"]) {
            expect((await lire(identifiant)).identifiant).toBe(identifiant);
        }
        expect((await lire("colle.imp2")).email).toBe("colle.imp2@ecole.exemple.org");
        expect(await lire("colle.imp3")).toBeNull();
    });

    test("changement : nettoyé, doublon refusé, et un ancien compte se corrige sans se gêner lui-même", async () => {
        const compte = await createUser("etudiant", { identifiant: "colle.\u200Bancien", email: "colle.ancien@ecole.exemple.org" });
        const changer = (corps) => admin.send("put", `/api/users/${compte.id_user}`, corps);
        expect((await changer({ identifiant: "colle.ancien" })).status).toBe(200);
        await compte.reload();
        expect(compte.identifiant).toBe("colle.ancien");
        expect((await changer({ email: `colle.nouveau@ecole.exemple.org${COLLE}` })).status).toBe(200);
        await compte.reload();
        expect(compte.email).toBe("colle.nouveau@ecole.exemple.org");
        expect((await changer({ identifiant: `colle.eleve${COLLE}` })).status).toBe(409);
        expect((await changer({ identifiant: ["colle.autre"] })).status).toBe(400);
    });
});

// En dernier : la commande veut une base sans compte
describe("Premier administrateur", () => {
    test("clés nettoyées, et retrouvé par un identifiant collé", async () => {
        await viderComptes();
        const { user } = await creerPremierAdmin({ prenom: "Alix", nom: "Durand", email: `direction@exemple.org${COLLE}`, identifiant: `direction${COLLE}` });
        expect(user).toMatchObject({ identifiant: "direction", email: "direction@exemple.org" });
        expect((await renouvelerLien(`direction${COLLE}`)).user.id_user).toBe(user.id_user);
    });
});
