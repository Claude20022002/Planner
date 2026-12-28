// Rôle : COU-16, lot 1, sur la vraie base : thème d'un devoir, nature et objectif d'une section, auteur et date de publication dans la liste de l'étudiant, migration 0135.
import { resetDatabase, closeDatabase, createUser, createPlanningFixture, loginAs } from "./helpers/testApp.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { AnneeUniversitaire, CoursComposante, Devoir, Enseignement, EnseignementEnseignant, FicheEnseignant, Periode, SectionCours } from "../../models/index.js";
import sequelize from "../../config/db.js";
import { down, up } from "../../migrations/0135-themes-devoirs-seances.js";

const ANCIEN = process.env.DEVOIRS_FICHIER_ACTIFS;
const queryInterface = sequelize.getQueryInterface();
const demain = () => new Date(Date.now() + 24 * 3600 * 1000).toISOString();

let enseignant;
let amina;
let fixture;
let section;

const appel = async (compte, methode, chemin, corps) => (await loginAs(compte)).send(methode, chemin, corps);
const lire = async (compte, chemin) => (await (await loginAs(compte)).get(chemin)).body;
const classe = (groupe = fixture.groupe) => `/api/classes/${fixture.cours.id_cours}/${groupe.id_groupe}`;
const creer = (plus = {}) =>
    appel(enseignant, "post", "/api/devoirs", { type: "fichier", titre: "Dossier 2099", id_cours: fixture.cours.id_cours, id_groupe: fixture.groupe.id_groupe, date_limite: demain(), ...plus });
const devoirVuPar = async (compte, id) => (await lire(compte, "/api/devoirs/fichiers")).data.find((d) => d.id === id);

beforeAll(async () => {
    process.env.DEVOIRS_FICHIER_ACTIFS = "true";
    await resetDatabase({ reconstruire: true });
    const admin = await createUser("admin");
    enseignant = await createUser("enseignant", { prenom: "Salma", nom: "Idrissi" });
    amina = await createUser("etudiant");
    fixture = await createPlanningFixture({ admin, enseignant, etudiant: amina });
    const annee = await AnneeUniversitaire.create({ libelle: "2026-2027", date_debut: "2026-09-01", date_fin: "2027-07-31", active: true });
    const periode = await Periode.create({ id_annee: annee.id_annee, code: "S1", date_debut: "2026-09-14", date_fin: "2027-01-22", nb_semaines: 15 });
    const composante = await CoursComposante.create({ id_cours: fixture.cours.id_cours, type: "TD", volume_heures: 21, niveau_groupe: "promotion" });
    const enseignement = await Enseignement.create({ id_composante: composante.id_composante, id_periode: periode.id_periode, heures_prevues: 21 });
    await enseignement.setGroupes([fixture.groupe.id_groupe]);
    await EnseignementEnseignant.create({ id_enseignement: enseignement.id_enseignement, id_user: enseignant.id_user, role: "principal", statut_service: "accepte" });
});

afterAll(async () => {
    if (ANCIEN === undefined) delete process.env.DEVOIRS_FICHIER_ACTIFS;
    else process.env.DEVOIRS_FICHIER_ACTIFS = ANCIEN;
    await closeDatabase();
});

beforeEach(async () => {
    resetRateLimiters();
    await Devoir.destroy({ where: {} });
    await SectionCours.destroy({ where: {} });
    section = (await appel(enseignant, "post", `${classe()}/sections`, { titre: "Requêtes", nature: "TP", objectif: "  Écrire une jointure.  " })).body;
});

describe("nature et objectif d'une section", () => {
    test("écrits, relus, retirés ; une section avec objectif et sans support se montre à l'étudiant", async () => {
        expect(section).toMatchObject({ titre: "Requêtes", nature: "TP", objectif: "Écrire une jointure." });
        const vue = await lire(amina, `${classe()}/supports`);
        expect(vue.sections).toMatchObject([{ titre: "Requêtes", nature: "TP", objectif: "Écrire une jointure.", supports: [] }]);
        const retire = await appel(enseignant, "put", `/api/sections-cours/${section.id_section}`, { nature: "", objectif: null });
        expect(retire.body).toMatchObject({ titre: "Requêtes", nature: null, objectif: null });
        expect((await lire(amina, `${classe()}/supports`)).sections).toEqual([]);
    });

    test("une section fermée reste cachée malgré son objectif", async () => {
        await appel(enseignant, "put", `/api/sections-cours/${section.id_section}`, { visible: false });
        expect((await lire(amina, `${classe()}/supports`)).sections).toEqual([]);
    });

    test("refus : nature inconnue, objectif trop long, balise", async () => {
        for (const corps of [{ nature: "Atelier" }, { objectif: "a".repeat(301) }, { objectif: "<b>gras</b>" }, { objectif: 12 }]) {
            expect((await appel(enseignant, "put", `/api/sections-cours/${section.id_section}`, corps)).status).toBe(400);
        }
        expect((await appel(enseignant, "put", `/api/sections-cours/${section.id_section}`, { objectif: "a".repeat(300) })).status).toBe(200);
    });
});

describe("thème d'un devoir", () => {
    test("choisi à la création ; l'étudiant lit le thème, l'auteur et la date de publication", async () => {
        const cree = await creer({ id_section: section.id_section });
        expect(cree.status).toBe(201);
        const theme = { id_section: section.id_section, titre: "Requêtes", nature: "TP" };
        expect(cree.body.devoir.theme).toEqual(theme);
        const vu = await devoirVuPar(amina, cree.body.devoir.id);
        expect(vu.theme).toEqual(theme);
        expect(vu.auteur).toEqual({ id_user: enseignant.id_user, nom: "Idrissi", prenom: "Salma" });
        expect(Math.abs(new Date(vu.donne_le) - Date.now())).toBeLessThan(60000);
        expect((await devoirVuPar(enseignant, cree.body.devoir.id)).theme).toEqual(theme);
    });

    test("l'auteur d'un devoir et celui d'un support portent le titre choisi", async () => {
        const { id } = (await creer({ id_section: section.id_section })).body.devoir;
        const lien = await appel(enseignant, "post", `/api/sections-cours/${section.id_section}/liens`, { titre: "Cours en ligne", url: "https://exemple.org/cours" });
        expect(lien.status).toBe(201);
        const auteur = { id_user: enseignant.id_user, nom: "Idrissi", prenom: "Salma" };
        const auteurs = async () => [(await devoirVuPar(amina, id)).auteur, (await lire(amina, `${classe()}/supports`)).sections[0].supports[0].auteur];
        try {
            expect((await appel(enseignant, "put", "/api/moi/fiche-enseignant", { titre: "Dr" })).status).toBe(200);
            expect(await auteurs()).toEqual([{ ...auteur, titre: "Dr" }, { ...auteur, titre: "Dr" }]);
        } finally {
            await FicheEnseignant.destroy({ where: { id_user: enseignant.id_user } });
        }
        expect(await auteurs()).toEqual([auteur, auteur]);
    });

    test("facultatif : sans thème, le devoir est créé et rendu avec un thème nul", async () => {
        for (const id_section of [undefined, null, ""]) {
            const cree = await creer({ id_section });
            expect(cree.status).toBe(201);
            expect((await devoirVuPar(amina, cree.body.devoir.id)).theme).toBeNull();
        }
    });

    test("un thème fermé n'est ni nommé ni identifié à l'étudiant, le devoir reste visible", async () => {
        const { id } = (await creer({ id_section: section.id_section })).body.devoir;
        await appel(enseignant, "put", `/api/sections-cours/${section.id_section}`, { titre: "Sujet secret", visible: false });
        const vu = await devoirVuPar(amina, id);
        expect(vu.theme).toBeNull();
        expect(JSON.stringify(vu)).not.toMatch(/Sujet secret|id_section/);
        expect(JSON.stringify(await lire(amina, `/api/devoirs/${id}/fichier`))).not.toMatch(/Sujet secret|id_section/);
        expect((await devoirVuPar(enseignant, id)).theme.titre).toBe("Sujet secret");
    });

    test("refus : thème d'une autre classe, thème inconnu, devoir sans classe ; rien n'est créé", async () => {
        const ailleurs = await SectionCours.create({ id_cours: fixture.cours.id_cours, id_groupe: fixture.autreGroupe.id_groupe, titre: "Ailleurs", ordre: 0 });
        expect([400, 403, 404]).toContain((await creer({ id_section: ailleurs.id_section })).status);
        expect((await creer({ id_section: 999999 })).status).toBe(404);
        expect((await creer({ id_section: section.id_section, id_groupe: null })).status).toBe(400);
        expect(await Devoir.count()).toBe(0);
    });

    test("supprimer le thème garde le devoir, sans thème", async () => {
        const { id } = (await creer({ id_section: section.id_section })).body.devoir;
        expect((await appel(enseignant, "delete", `/api/sections-cours/${section.id_section}`)).status).toBe(204);
        expect((await Devoir.findByPk(id)).id_section).toBeNull();
        expect((await devoirVuPar(amina, id)).theme).toBeNull();
    });
});

test("0135 : rejouable ; le retour arrière est refusé tant qu'une valeur existe, puis possible sans perdre un devoir", async () => {
    const { id } = (await creer({ id_section: section.id_section })).body.devoir;
    await up({ queryInterface });
    await expect(down({ queryInterface })).rejects.toThrow("0135");
    await SectionCours.update({ nature: null, objectif: null }, { where: {} });
    await expect(down({ queryInterface })).rejects.toThrow("Devoirs.id_section");
    await Devoir.update({ id_section: null }, { where: {} });
    await FicheEnseignant.update({ titre: null }, { where: {} });
    await down({ queryInterface });
    expect(await queryInterface.describeTable("Devoirs")).not.toHaveProperty("id_section");
    expect(await queryInterface.describeTable("SectionsCours")).not.toHaveProperty("objectif");
    await up({ queryInterface });
    expect((await Devoir.findByPk(id)).id_section).toBeNull();
});
