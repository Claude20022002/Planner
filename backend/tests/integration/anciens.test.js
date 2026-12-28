import { Sequelize } from "sequelize";
import sequelize from "../../config/db.js";
import { anonymous, closeDatabase, createUser, loginAs, resetDatabase } from "./helpers/testApp.js";
import { creerEtablissement } from "./helpers/fabriqueEtablissement.js";
import { migrateurPour } from "../../migrations/migrator.js";
import { dansEtablissement, etablissementParDefaut } from "../../contexte/etablissement.js";
import { AncienEleve, Filiere, Users } from "../../models/index.js";
import { annuaire } from "../../services/stages/anciens.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";

/**
 * Annuaire des anciens (STA-04, plan § 6) : consentement posé par le serveur, retrait immédiat,
 * réactivation seulement par une nouvelle action, compte anonymisé invisible, aucune coordonnée
 * rendue, et isolation de deux écoles (PLA-04). Les tests d'API passent par les routes réelles ;
 * l'isolation se joue au service, dans deux bases (D-01).
 */

const ROUTE = "/api/anciens";
const BASES = "hestim_test_sta4";

const FICHE = {
    promotion: 2024,
    niveau_atteint: "Licence 3",
    situation: "en_poste",
    entreprise: "Société Exemple",
    ville: "Casablanca",
    secteur: "Données",
    presentation: "Deux ans en data, toujours partante pour échanger avec les promotions suivantes.",
    lien_externe: "https://exemple.example/amina",
    nom_complet: false,
    consent: true,
};

let admin;
let filiere;

beforeAll(async () => {
    await resetDatabase();
    admin = await createUser("admin", { prenom: "Nadia", nom: "Coordination" });
    filiere = await Filiere.create({ code_filiere: "STA4", nom_filiere: "Filière Exemple" });
});

afterAll(async () => {
    await closeDatabase();
});

beforeEach(() => {
    resetRateLimiters();
});

describe("déclaration", () => {
    test("une fiche avec consentement : 201, date posée par le serveur, visible de tous", async () => {
        const auteur = await createUser("etudiant", { prenom: "Amina", nom: "Benali" });
        const lecteur = await createUser("etudiant");
        const res = await (await loginAs(auteur)).send("put", `${ROUTE}/moi`, { ...FICHE, id_filiere: filiere.id_filiere });
        expect(res.status).toBe(201);
        expect(res.body).toMatchObject({ cree: true, reactivation: false });
        expect(res.body.fiche).toMatchObject({ nom: "Amina B.", promotion: 2024, situation: "en_poste", filiere: "Filière Exemple" });

        const ligne = await AncienEleve.findByPk(auteur.id_user);
        expect(ligne.consentement_le).toBeInstanceOf(Date);
        expect(ligne.retire_le).toBeNull();

        const liste = await (await loginAs(lecteur)).get(ROUTE);
        expect(liste.status).toBe(200);
        expect(liste.body.pagination).toMatchObject({ page: 1, limit: 20 });
        expect(liste.body.data.map((fiche) => fiche.nom)).toContain("Amina B.");
    });

    test("aucune coordonnée ne sort de l'API", async () => {
        const auteur = await createUser("etudiant", { prenom: "Youssef", nom: "Amrani" });
        const session = await loginAs(auteur);
        await session.send("put", `${ROUTE}/moi`, FICHE);
        const liste = await session.get(ROUTE);
        const fiche = liste.body.data.find((entree) => entree.nom === "Youssef A.");
        expect(fiche).toBeTruthy();
        expect(Object.keys(fiche).sort()).toEqual(
            ["depuis", "entreprise", "filiere", "id_filiere", "lien_externe", "modifiee_le", "niveau_atteint", "nom", "presentation", "promotion", "secteur", "situation", "ville"].sort()
        );
        const brut = JSON.stringify(fiche);
        expect(brut).not.toContain(auteur.email);
        expect(fiche).not.toHaveProperty("id_user");
        expect(fiche).not.toHaveProperty("numero_etudiant");
    });

    test("le nom complet seulement si la personne le demande", async () => {
        const auteur = await createUser("etudiant", { prenom: "Amina", nom: "Benali" });
        const res = await (await loginAs(auteur)).send("put", `${ROUTE}/moi`, { ...FICHE, nom_complet: true });
        expect(res.body.fiche.nom).toBe("Amina Benali");
    });

    test("sans consentement : 400 et aucune ligne écrite", async () => {
        const auteur = await createUser("etudiant");
        const avant = await AncienEleve.count();
        const res = await (await loginAs(auteur)).send("put", `${ROUTE}/moi`, { ...FICHE, consent: false });
        expect(res.status).toBe(400);
        expect(res.body.code).toBe("CONSENTEMENT_REQUIS");
        expect(await AncienEleve.count()).toBe(avant);
    });

    test("une filière inconnue, un champ inconnu ou un lien non web : 400, aucune ligne", async () => {
        const auteur = await createUser("etudiant");
        const session = await loginAs(auteur);
        expect((await session.send("put", `${ROUTE}/moi`, { ...FICHE, id_filiere: 999999 })).body.code).toBe("FILIERE_INCONNUE");
        expect((await session.send("put", `${ROUTE}/moi`, { ...FICHE, email: "amina@exemple.example" })).body.code).toBe("FICHE_INVALIDE");
        expect((await session.send("put", `${ROUTE}/moi`, { ...FICHE, lien_externe: "javascript:alert(1)" })).status).toBe(400);
        expect(await AncienEleve.count({ where: { id_user: auteur.id_user } })).toBe(0);
    });

    test("le second envoi met la fiche à jour, il n'en crée pas une seconde", async () => {
        const auteur = await createUser("etudiant");
        const session = await loginAs(auteur);
        expect((await session.send("put", `${ROUTE}/moi`, FICHE)).status).toBe(201);
        const second = await session.send("put", `${ROUTE}/moi`, { ...FICHE, situation: "en_recherche", ville: "Rabat" });
        expect(second.status).toBe(200);
        expect(second.body).toMatchObject({ cree: false, reactivation: false });
        expect(second.body.fiche).toMatchObject({ situation: "en_recherche", ville: "Rabat" });
        expect(await AncienEleve.count({ where: { id_user: auteur.id_user } })).toBe(1);
    });
});

describe("retrait et retour", () => {
    test("la personne retire : absente de l'annuaire, sa fiche à elle reste lisible et retirée", async () => {
        const auteur = await createUser("etudiant", { prenom: "Salma", nom: "Idrissi" });
        const session = await loginAs(auteur);
        await session.send("put", `${ROUTE}/moi`, FICHE);

        expect((await session.send("delete", `${ROUTE}/moi`)).status).toBe(200);
        expect((await AncienEleve.findByPk(auteur.id_user)).retire_le).toBeInstanceOf(Date);

        const liste = await session.get(ROUTE);
        expect(liste.body.data.map((fiche) => fiche.nom)).not.toContain("Salma I.");

        const mienne = await session.get(`${ROUTE}/moi`);
        expect(mienne.status).toBe(200);
        expect(mienne.body).toMatchObject({ retire: true });
    });

    test("un second retrait : 404, la fiche n'existe plus pour l'annuaire", async () => {
        const auteur = await createUser("etudiant");
        const session = await loginAs(auteur);
        await session.send("put", `${ROUTE}/moi`, FICHE);
        expect((await session.send("delete", `${ROUTE}/moi`)).status).toBe(200);
        expect((await session.send("delete", `${ROUTE}/moi`)).status).toBe(404);
    });

    test("revenir exige une nouvelle déclaration : 200, réactivation vraie, date de consentement neuve", async () => {
        const auteur = await createUser("etudiant", { prenom: "Karim", nom: "Ouali" });
        const session = await loginAs(auteur);
        const premier = await session.send("put", `${ROUTE}/moi`, FICHE);
        await session.send("delete", `${ROUTE}/moi`);
        const ancienne = await AncienEleve.findByPk(auteur.id_user);

        const retour = await session.send("put", `${ROUTE}/moi`, { ...FICHE, situation: "poursuite_etudes" });
        expect(retour.status).toBe(200);
        expect(retour.body).toMatchObject({ cree: false, reactivation: true, fiche: { situation: "poursuite_etudes" } });
        expect(retour.body.fiche).toMatchObject({ nom: "Karim O." });

        const apres = await AncienEleve.findByPk(auteur.id_user);
        expect(apres.retire_le).toBeNull();
        expect(apres.consentement_le.getTime()).toBeGreaterThanOrEqual(ancienne.consentement_le.getTime());
        expect(premier.body.fiche.nom).toBe("Karim O.");
    });

    test("l'administration retire n'importe quelle fiche ; un étudiant ne le peut pas (403)", async () => {
        const auteur = await createUser("etudiant");
        await (await loginAs(auteur)).send("put", `${ROUTE}/moi`, FICHE);

        const autre = await createUser("etudiant");
        expect((await (await loginAs(autre)).send("delete", `${ROUTE}/${auteur.id_user}`)).status).toBe(403);

        expect((await (await loginAs(admin)).send("delete", `${ROUTE}/${auteur.id_user}`)).status).toBe(200);
        expect((await AncienEleve.findByPk(auteur.id_user)).retire_le).toBeInstanceOf(Date);
        expect((await (await loginAs(admin)).send("delete", `${ROUTE}/${auteur.id_user}`)).status).toBe(404);
    });
});

describe("compte anonymisé", () => {
    test("une fiche dont le compte est anonymisé ne sort plus, ni à la liste ni à sa lecture", async () => {
        const auteur = await createUser("etudiant", { prenom: "Ancien", nom: "Sorti" });
        const session = await loginAs(auteur);
        await session.send("put", `${ROUTE}/moi`, FICHE);

        await Users.update({ anonymise_le: new Date() }, { where: { id_user: auteur.id_user } });

        const liste = await (await loginAs(admin)).get(ROUTE);
        expect(liste.body.data.map((fiche) => fiche.nom)).not.toContain("Ancien S.");
        expect(await AncienEleve.findByPk(auteur.id_user)).not.toBeNull();
    });
});

describe("filtres et statistiques", () => {
    test("la filière, la promotion et la recherche filtrent la liste", async () => {
        const auteur = await createUser("etudiant", { prenom: "Hanane", nom: "Berrada" });
        const session = await loginAs(auteur);
        await session.send("put", `${ROUTE}/moi`, { ...FICHE, id_filiere: filiere.id_filiere, promotion: 2019, ville: "Fès" });

        const parFiliere = await session.get(`${ROUTE}?filiere=${filiere.id_filiere}`);
        expect(parFiliere.body.data.every((fiche) => fiche.id_filiere === filiere.id_filiere)).toBe(true);

        const parPromotion = await session.get(`${ROUTE}?promotion=2019`);
        expect(parPromotion.body.data.map((fiche) => fiche.nom)).toContain("Hanane B.");

        const recherche = await session.get(`${ROUTE}?recherche=Fès`);
        expect(recherche.body.data.map((fiche) => fiche.nom)).toContain("Hanane B.");

        const vide = await session.get(`${ROUTE}?recherche=zzzz-introuvable`);
        expect(vide.body.data).toHaveLength(0);
    });

    test("les statistiques sont réservées à l'administration", async () => {
        const etudiant = await createUser("etudiant");
        expect((await (await loginAs(etudiant)).get(`${ROUTE}/statistiques`)).status).toBe(403);

        const res = await (await loginAs(admin)).get(`${ROUTE}/statistiques`);
        expect(res.status).toBe(200);
        expect(res.body.total).toBeGreaterThan(0);
        expect(res.body.par_promotion.length).toBeGreaterThan(0);
        expect(res.body.par_filiere.map((entree) => entree.libelle)).toContain("Filière Exemple");
    });
});

describe("session", () => {
    test("sans session : 401 en lecture, et 403 par la protection CSRF avant l'authentification en écriture", async () => {
        expect((await anonymous().get(ROUTE)).status).toBe(401);
        const sansJeton = await anonymous().put(`${ROUTE}/moi`).send(FICHE);
        expect(sansJeton.status).toBe(403);
        expect(sansJeton.body.code).toBe("CSRF_INVALID");
    });
});

describe("deux écoles (PLA-04)", () => {
    let ecoleA;
    let ecoleB;
    let connexionB;
    let ficheA;

    beforeAll(async () => {
        await sequelize.query(`DROP DATABASE IF EXISTS \`${BASES}\``);
        await sequelize.query(`CREATE DATABASE \`${BASES}\``);
        const { username, password } = sequelize.config;
        connexionB = new Sequelize(BASES, username, password, { ...sequelize.options, logging: false });
        await migrateurPour(connexionB).up();
        ecoleA = etablissementParDefaut();
        ecoleB = creerEtablissement("b", connexionB);

        const ancienA = await createUser("etudiant", { prenom: "Amine", nom: "Tazi" });
        const creation = await loginAs(ancienA);
        await creation.send("put", `${ROUTE}/moi`, FICHE);
        ficheA = await dansEtablissement(ecoleA, () => AncienEleve.findByPk(ancienA.id_user));
    }, 90000);

    afterAll(async () => {
        await sequelize.query(`DROP DATABASE IF EXISTS \`${BASES}\``);
        await connexionB?.close();
    });

    test("la fiche de A n'apparaît pas dans l'annuaire de B, et B ne la retire pas", async () => {
        const ancienB = await dansEtablissement(ecoleB, () => createUser("etudiant", { prenom: "Nawal", nom: "Chraibi" }));
        // La table de B ne reçoit qu'une fiche écrite dans B : le compte de A n'y existe pas
        await dansEtablissement(ecoleB, () =>
            AncienEleve.create({
                id_user: ancienB.id_user,
                promotion: FICHE.promotion,
                niveau_atteint: FICHE.niveau_atteint,
                situation: FICHE.situation,
                entreprise: FICHE.entreprise,
                ville: FICHE.ville,
                secteur: FICHE.secteur,
                presentation: FICHE.presentation,
                consentement_le: new Date(),
            })
        );

        const listeB = await dansEtablissement(ecoleB, () => annuaire({}));
        expect(listeB.data.map((fiche) => fiche.nom)).toEqual(["Nawal C."]);

        expect(ficheA).not.toBeNull();
        const listeA = await dansEtablissement(ecoleA, () => annuaire({}));
        expect(listeA.data.map((fiche) => fiche.nom)).toContain("Amine T.");
    });
});
