// Activation de la bibliothèque et montée de la migration correspondante.
import { jest } from "@jest/globals";
import { anonymous, closeDatabase, createUser, loginAs, resetDatabase } from "./helpers/testApp.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { ConfigurationEtablissement, Cours, DocumentBibliotheque, Filiere } from "../../models/index.js";
import { oublierIdentite } from "../../services/etablissement/identite.js";
import { appliquerDecision } from "../../services/bibliotheque/moderation.js";
import { documentParUid } from "../../services/bibliotheque/visibilite.js";
import { configurerS3DeTest } from "../helpers/fauxS3.js";
import { migrator } from "../../migrations/migrator.js";
import sequelize from "../../config/db.js";

/**
 * La Bibliothèque s'ouvre école par école (décision du chef du 29 nov., migration 0092) : colonne
 * `bibliotheque_active` de `ConfigurationEtablissement`, défaut faux, comme `classquiz_actif`.
 * Fermée, toutes les routes de `/api/bibliotheque` répondent 503 et n'écrivent rien ; aucune route
 * ne l'ouvre (geste d'exploitation, DEPLOIEMENT.md).
 *
 * Le second volet éprouve la course entre deux modérateurs : la décision n'est écrite que si le
 * dépôt attend encore, sinon 409 et la première décision reste.
 */

const MESSAGE = "La bibliothèque n'est pas ouverte pour cet établissement";
const UID = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";

jest.setTimeout(180000);

let retirerConfiguration;
let moderateur;
let moderateur2;
let cours;

const ouvrir = async (actif) => {
    await ConfigurationEtablissement.update({ bibliotheque_active: actif }, { where: { id: 1 } });
    oublierIdentite();
};

const ROUTES = [
    ["get", "/api/bibliotheque/documents"],
    ["get", "/api/bibliotheque/mes-depots"],
    ["get", "/api/bibliotheque/moderation"],
    ["get", `/api/bibliotheque/documents/${UID}`],
    ["get", `/api/bibliotheque/documents/${UID}/telechargement`],
    ["post", "/api/bibliotheque/documents"],
    ["delete", `/api/bibliotheque/documents/${UID}`],
    ["post", `/api/bibliotheque/documents/${UID}/moderation`],
    ["put", `/api/bibliotheque/documents/${UID}/note`],
];

beforeAll(async () => {
    retirerConfiguration = configurerS3DeTest();
    await resetDatabase({ reconstruire: true });
    const filiere = await Filiere.create({ code_filiere: "EXT-A", nom_filiere: "Filière A" });
    cours = await Cours.create({ code_cours: "EXT-101", nom_cours: "Algorithmique", niveau: "1A", volume_horaire: 20, type_cours: "CM", semestre: "S1", id_filiere: filiere.id_filiere });
    moderateur = await loginAs(await createUser("admin"));
    moderateur2 = await loginAs(await createUser("enseignant"));
});

afterAll(async () => {
    await ouvrir(true);
    retirerConfiguration();
    await closeDatabase();
});

beforeEach(() => resetRateLimiters());

describe("Bibliothèque fermée pour l'école", () => {
    beforeAll(() => ouvrir(false));

    test("toutes les routes répondent 503, avec le message de fermeture", async () => {
        for (const [methode, chemin] of ROUTES) {
            const reponse = await moderateur.send(methode, chemin, { decision: "publier", note: 3 });
            expect([methode, chemin, reponse.status]).toEqual([methode, chemin, 503]);
            expect(reponse.body.message).toBe(MESSAGE);
        }
        expect(await DocumentBibliotheque.count()).toBe(0);
    });

    test("le refus ne remplace pas l'authentification : sans compte, la réponse est 401", async () => {
        expect((await anonymous().get("/api/bibliotheque/documents")).status).toBe(401);
    });
});

describe("La migration 0092", () => {
    // Rejoue 0092 sur la base de test : la colonne revient à faux, même pour une base qui a des comptes
    const rejouer = async () => {
        await migrator.down({ to: "0092-bibliotheque-active.js" });
        await migrator.up();
        oublierIdentite();
        return (await ConfigurationEtablissement.findByPk(1)).bibliotheque_active;
    };

    test("fermée pour une installation neuve comme pour une base qui a déjà des comptes", async () => {
        expect(await rejouer()).toBe(false);
        const [comptes] = await sequelize.query("SELECT COUNT(*) AS n FROM Users");
        expect(Number(comptes[0].n)).toBeGreaterThan(0);
        expect(await rejouer()).toBe(false);
    });
});

describe("Course entre deux modérateurs", () => {
    beforeAll(() => ouvrir(true));

    test("le second modérateur reçoit 409 et la première décision reste", async () => {
        const etudiant = await createUser("etudiant");
        const document = await DocumentBibliotheque.create({
            uid: UID,
            id_cours: cours.id_cours,
            titre: "Support",
            type: "cours",
            statut: "en_attente",
            portee: "ecole",
            id_user_auteur: etudiant.id_user,
            cle_fichier: `planner/ecoles/defaut/bibliotheque/${UID}`,
            nom_fichier: "support.pdf",
            type_mime: "application/pdf",
            taille: 28,
            empreinte_sha256: "a".repeat(64),
        });
        // Deux modérateurs ont la même file sous les yeux : chacun a lu « en attente »
        const vuParLePremier = await documentParUid(UID);
        const vuParLeSecond = await documentParUid(UID);

        expect((await appliquerDecision(vuParLePremier, { statut: "publie", user: moderateur.user })).statut).toBe("publie");
        await expect(appliquerDecision(vuParLeSecond, { statut: "refuse", user: moderateur2.user, motif: "Hors sujet" })).rejects.toMatchObject({
            status: 409,
            code: "DEJA_MODERE",
        });

        await document.reload();
        expect(document.statut).toBe("publie");
        expect(document.id_user_moderateur).toBe(moderateur.user.id_user);
        expect(document.motif_refus).toBeNull();
    });
});
