import { jest } from "@jest/globals";
import { resetDatabase, closeDatabase, createUser, anonymous } from "./helpers/testApp.js";
import { JournalSecurite, PasswordResetToken, Users } from "../../models/index.js";
import { courrielInvitation, creerLienInvitation } from "../../services/comptes.js";
import { viderComptes } from "./helpers/viderComptes.js";
import { creerPremierAdmin, DUREE_LIEN_MS, RefusPremierAdmin, SORTIE } from "../../services/premierAdmin.js";

/**
 * Premier administrateur d'une base neuve (EXP-06), le service : création sans mot de passe
 * connu, lien de 24 h, refus dès qu'un administrateur existe, une seule création quand deux
 * commandes partent ensemble, refus en production sans adresse publique ou sans double
 * authentification obligatoire, et rien du lien dans les journaux.
 */

const PERSONNE = { email: "direction@exemple.org", prenom: "Alix", nom: "Durand" };
const jetonDu = (lien) => new URL(lien).searchParams.get("token");
const nbAdmins = () => Users.count({ where: { role: "admin" } });

const refus = async (promesse, code = SORTIE.REFUS) => {
    const erreur = await promesse.then(() => null, (e) => e);
    expect(erreur).toBeInstanceOf(RefusPremierAdmin);
    expect(erreur.code).toBe(code);
    return erreur;
};

// Une seule base neuve par fichier (les migrations sont longues) ; chaque cas repart sans aucun compte
const MIGRATIONS_MS = 300_000;
beforeAll(() => resetDatabase({ neuve: true }), MIGRATIONS_MS);
afterAll(closeDatabase);

describe("Création sur une base neuve", () => {
    let resultat;
    let ecrit;
    beforeAll(async () => {
        await viderComptes();
        ecrit = [];
        const capter = (...args) => ecrit.push(args.map(String).join(" "));
        const espions = ["log", "info", "warn", "error"].map((n) => jest.spyOn(console, n).mockImplementation(capter));
        try {
            resultat = await creerPremierAdmin(PERSONNE);
        } finally {
            espions.forEach((e) => e.mockRestore());
        }
    });

    test("un administrateur actif, sans mot de passe connu, qui devra choisir le sien", async () => {
        expect(await Users.count()).toBe(1);
        const admin = await Users.findByPk(resultat.user.id_user);
        expect(admin).toMatchObject({ role: "admin", actif: true, must_change_password: true, mfa_active: false, identifiant: PERSONNE.email });
        for (const password of ["", "Planner-2026!", "direction@exemple.org"]) {
            expect((await anonymous().post("/api/auth/login").send({ identifiant: PERSONNE.email, password })).status).not.toBe(200);
        }
    });

    test("un seul jeton, gardé par son empreinte, qui expire dans 24 h", async () => {
        const jetons = await PasswordResetToken.findAll({ where: { id_user: resultat.user.id_user } });
        expect(jetons).toHaveLength(1);
        expect(jetons[0].used).toBe(false);
        expect(jetons[0].token).not.toBe(jetonDu(resultat.lien));
        expect(Math.abs(jetons[0].expires_at - (Date.now() + DUREE_LIEN_MS))).toBeLessThan(60_000);
        expect(resultat.expire_le).toEqual(jetons[0].expires_at);
        expect(resultat.lien).toMatch(/\/reinitialiser-mot-de-passe\?token=[0-9a-f]{64}&id=\d+&invitation=1$/);
    });

    test("journal : compte_cree par la commande ; le jeton n'est écrit nulle part", async () => {
        const lignes = await JournalSecurite.findAll({ raw: true });
        // Les essais de connexion du premier test laissent des connexion_echec : seule la création vient de la commande
        const creations = lignes.filter((l) => l.evenement !== "connexion_echec");
        expect(creations).toHaveLength(1);
        expect(creations[0]).toMatchObject({ evenement: "compte_cree", id_user: resultat.user.id_user, ip: null, user_agent: "commande premier-admin" });
        const details = typeof creations[0].details === "string" ? JSON.parse(creations[0].details) : creations[0].details;
        expect(details).toEqual({ role: "admin", origine: "commande", premier_admin: true });
        const jeton = jetonDu(resultat.lien);
        expect(JSON.stringify(lignes)).not.toContain(jeton);
        expect(ecrit.join("\n")).not.toContain(jeton);
    });

    test("relancée : refus « un administrateur existe déjà », rien d'écrit", async () => {
        const avant = await JournalSecurite.count();
        await refus(creerPremierAdmin({ ...PERSONNE, email: "autre@exemple.org" }), SORTIE.ADMIN_EXISTE);
        expect(await Users.count()).toBe(1);
        expect(await PasswordResetToken.count()).toBe(1);
        expect(await JournalSecurite.count()).toBe(avant);
    });

    test("refus aussi quand le seul administrateur est désactivé", async () => {
        await Users.update({ actif: false }, { where: { id_user: resultat.user.id_user } });
        await refus(creerPremierAdmin({ ...PERSONNE, email: "autre@exemple.org" }), SORTIE.ADMIN_EXISTE);
        expect(await Users.count()).toBe(1);
    });
});

describe("Refus avant toute écriture", () => {
    beforeEach(viderComptes);

    test.each([
        ["sans adresse", { ...PERSONNE, email: "" }],
        ["adresse mal formée", { ...PERSONNE, email: "direction" }],
        ["sans prénom", { ...PERSONNE, prenom: " " }],
        ["sans nom", { ...PERSONNE, nom: "" }],
        ["identifiant avec une espace", { ...PERSONNE, identifiant: "a durand" }],
    ])("%s", async (_, donnees) => {
        await refus(creerPremierAdmin(donnees));
        expect(await Users.count()).toBe(0);
        expect(await JournalSecurite.count()).toBe(0);
    });

    test("identifiant qui est l'adresse d'un autre compte : refus", async () => {
        const autre = await createUser("enseignant", { email: "prof@exemple.org" });
        await refus(creerPremierAdmin({ ...PERSONNE, identifiant: autre.email }));
        expect(await nbAdmins()).toBe(0);
    });

    test("production sans FRONTEND_URL : refus", async () => {
        const erreur = await refus(creerPremierAdmin(PERSONNE, { env: { NODE_ENV: "production", FRONTEND_URL: " " } }));
        expect(erreur.message).toContain("FRONTEND_URL");
        expect(await Users.count()).toBe(0);
    });

    test("production avec MFA_ADMINS_OBLIGATOIRE=false : refus", async () => {
        const env = { NODE_ENV: "production", FRONTEND_URL: "https://planner.exemple.org", MFA_ADMINS_OBLIGATOIRE: "false" };
        const erreur = await refus(creerPremierAdmin(PERSONNE, { env }));
        expect(erreur.message).toContain("MFA_ADMINS_OBLIGATOIRE");
        expect(await Users.count()).toBe(0);
    });

    test("production réglée : création permise", async () => {
        const env = { NODE_ENV: "production", FRONTEND_URL: "https://planner.exemple.org" };
        expect((await creerPremierAdmin(PERSONNE, { env })).user.role).toBe("admin");
    });
});

describe("Course et bases déjà remplies", () => {
    beforeEach(viderComptes);

    test("deux commandes ensemble : un seul administrateur, l'autre refusée", async () => {
        const resultats = await Promise.allSettled([
            creerPremierAdmin(PERSONNE),
            creerPremierAdmin({ email: "second@exemple.org", prenom: "Sam", nom: "Martin" }),
        ]);
        expect(resultats.filter((r) => r.status === "fulfilled")).toHaveLength(1);
        const [rejet] = resultats.filter((r) => r.status === "rejected");
        expect(rejet.reason).toBeInstanceOf(RefusPremierAdmin);
        expect(rejet.reason.code).toBe(SORTIE.ADMIN_EXISTE);
        expect(await nbAdmins()).toBe(1);
        expect(await PasswordResetToken.count()).toBe(1);
    });

    test("des comptes mais aucun administrateur : création permise", async () => {
        await createUser("enseignant");
        expect((await creerPremierAdmin(PERSONNE)).user.role).toBe("admin");
        expect(await nbAdmins()).toBe(1);
    });
});

describe("Envoi par courriel (--envoyer)", () => {
    beforeEach(viderComptes);

    test("SMTP non réglé : rien n'est envoyé ni écrit dans le journal du processus", async () => {
        // Hors des tests, sendEmail sans SMTP écrit le corps du courriel (donc le lien) dans la console
        const ancien = process.env.NODE_ENV;
        const ecrit = [];
        const espion = jest.spyOn(console, "log").mockImplementation((...a) => ecrit.push(a.map((x) => JSON.stringify(x)).join(" ")));
        process.env.NODE_ENV = "development";
        let resultat;
        try {
            resultat = await creerPremierAdmin(PERSONNE, { envoyer: true, env: { NODE_ENV: "development", SMTP_USER: "", EMAIL_USER: "" } });
        } finally {
            process.env.NODE_ENV = ancien;
            espion.mockRestore();
        }
        expect(resultat).toMatchObject({ envoyee: null, smtp_pret: false });
        expect(ecrit.join("\n")).not.toContain(jetonDu(resultat.lien));
    });

    test("le courriel annonce la durée du lien : 24 heures ici, 7 jours pour l'invitation ordinaire", () => {
        const compte = { email: PERSONNE.email, prenom: PERSONNE.prenom, nom: PERSONNE.nom };
        const lien = "https://planner.exemple.org/reinitialiser-mot-de-passe?token=x&id=1&invitation=1";
        expect(courrielInvitation(compte, lien, "24 heures").text).toContain("(valable 24 heures)");
        expect(courrielInvitation(compte, lien, "24 heures").html).toContain("valable 24 heures.");
        expect(courrielInvitation(compte, lien).text).toContain("(valable 7 jours)");
    });

    test("SMTP réglé : l'invitation part", async () => {
        const env = { NODE_ENV: "test", SMTP_USER: "planner", SMTP_HOST: "smtp.exemple.org", SMTP_PASSWORD: "x" };
        expect(await creerPremierAdmin(PERSONNE, { envoyer: true, env })).toMatchObject({ envoyee: true, smtp_pret: true });
    });
});

test("l'invitation ordinaire garde ses 7 jours", async () => {
    await viderComptes();
    const compte = await createUser("enseignant");
    await creerLienInvitation(compte);
    const jeton = await PasswordResetToken.findOne({ where: { id_user: compte.id_user } });
    expect(Math.abs(jeton.expires_at - (Date.now() + 7 * 24 * 3600 * 1000))).toBeLessThan(60_000);
});
