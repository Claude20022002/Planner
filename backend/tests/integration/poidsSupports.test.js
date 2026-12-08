/** Recette HTTP de COU-05 sur deux bases MySQL jetables et un stockage factice. */
import { jest } from "@jest/globals";
import { Sequelize } from "sequelize";
import request from "supertest";
import app from "../../app.js";
import connexionA from "../../config/db.js";
import { contexteCourant, dansEtablissement, etablissementParDefaut } from "../../contexte/etablissement.js";
import { enregistrerEtablissement, oublierEtablissements } from "../../middleware/etablissementMiddleware.js";
import { resetRateLimiters } from "../../middleware/rateLimiterMiddleware.js";
import { migrateurPour } from "../../migrations/migrator.js";
import {
    AnneeUniversitaire, Appartenir, Cours, CoursComposante, Enseignement, EnseignementEnseignant,
    Filiere, Groupe, SectionCours, SupportCours,
} from "../../models/index.js";
import { definirClientStockageSupports } from "../../services/cours/poidsSupport.js";
import { definirClientStudyLib } from "../../services/cours/studylib.js";
import { creerEtablissement } from "./helpers/fabriqueEtablissement.js";
import { closeDatabase, createUser, PASSWORD, resetDatabase } from "./helpers/testApp.js";

jest.setTimeout(180000);
const baseB = "planner_poids_supports_b_test";
const hoteA = "poids-a.planner.test";
const hoteB = "poids-b.planner.test";
const origine = "https://fichiers.test";
const envOrigine = process.env.S3_ADRESSE_PUBLIQUE;
const idDepot = "10000000-0000-4000-8000-000000000001";
const idEpingle = "10000000-0000-4000-8000-000000000002";
const idAncien = "10000000-0000-4000-8000-000000000003";
const marque = "SIGNATURE_RECETTE_FACTICE";
const module = { code: "C01" };
let connexionB, serveur, ecoleA, ecoleB, comptesA, comptesB, prof, eleveA, eleveB, exterieur;

const creerClasse = (ecole) => dansEtablissement(ecole, async () => {
    const enseignant = await createUser("enseignant");
    const eleve = await createUser("etudiant");
    const horsClasse = await createUser("etudiant");
    const annee = await AnneeUniversitaire.create({ libelle: "2026-2027", date_debut: "2026-09-01", date_fin: "2027-08-31", active: true });
    const filiere = await Filiere.create({ code_filiere: "TEST", nom_filiere: "Filière de test" });
    const ids = { id_filiere: filiere.id_filiere, niveau: "1A" };
    const groupe = await Groupe.create({ ...ids, nom_groupe: "Promotion", annee_scolaire: annee.libelle });
    const cours = await Cours.create({ ...ids, code_cours: module.code, nom_cours: "Cours", volume_horaire: 20, type_cours: "CM", semestre: "S1" });
    await Appartenir.create({ id_user_etudiant: eleve.id_user, id_groupe: groupe.id_groupe });
    const composante = await CoursComposante.create({ id_cours: cours.id_cours, type: "CM", volume_heures: 20 });
    const enseignement = await Enseignement.create({ id_composante: composante.id_composante, heures_prevues: 20 });
    await enseignement.setGroupes([groupe.id_groupe]);
    await EnseignementEnseignant.create({ id_enseignement: enseignement.id_enseignement, id_user: enseignant.id_user, statut_service: "accepte" });
    const section = await SectionCours.create({ id_cours: cours.id_cours, id_groupe: groupe.id_groupe, titre: "Supports" });
    const ancien = await SupportCours.create({ id_section: section.id_section, type: "document", titre: "Ancien", id_document: idAncien });
    return { enseignant, eleve, horsClasse, section, ancien, base: `/api/classes/${cours.id_cours}/${groupe.id_groupe}` };
});

const connecter = async (hote, compte) => {
    const agent = request.agent(serveur);
    const res = await agent.post("/api/auth/login").set("Host", hote).send({ email: compte.email, password: PASSWORD });
    expect(res.status).toBe(200);
    const csrf = decodeURIComponent(res.headers["set-cookie"].find((c) => c.startsWith("csrf_token=")).split(";", 1)[0].slice("csrf_token=".length));
    return {
        get: (url) => agent.get(url).set("Host", hote),
        post: (url) => agent.post(url).set("Host", hote).set("X-CSRF-Token", csrf),
        ouvrir: (id) => agent.get(`/api/supports-cours/${id}/ouvrir`).set("Host", hote),
    };
};

const rep = (statut, corps) => new Response(JSON.stringify(corps), { status: statut });
const studylib = jest.fn(async (url, options) => {
    const chemin = new URL(url).pathname;
    const id = chemin.split("/").at(-1);
    if (options.method === "POST") {
        for await (const _morceau of options.body) { /* L'API factice consomme le formulaire. */ }
        return rep(201, { data: { id: idDepot, title: "Déposé", module, mime_type: "application/pdf" } });
    }
    if (chemin.endsWith("/lien")) {
        const idDocument = chemin.split("/").at(-2);
        return rep(200, { url: `${origine}/${contexteCourant().nom}/${idDocument}?signature=${marque}` });
    }
    return rep(200, { data: { id, title: "Fiche", visibility: id === idEpingle ? "school" : "class", module } });
});
const tete = (taille) => new Response(null, { status: 200, headers: { "Content-Length": String(taille) } });
const stockage = jest.fn();
const ligne = (ecole, id) => dansEtablissement(ecole, () => SupportCours.findByPk(id, { raw: true }));

beforeAll(async () => {
    await resetDatabase({ neuve: true });
    await connexionA.query(`CREATE DATABASE \`${baseB}\``);
    const { username, password } = connexionA.config;
    connexionB = new Sequelize(baseB, username, password, { ...connexionA.options, logging: false });
    await migrateurPour(connexionB).up();
    ecoleA = etablissementParDefaut();
    ecoleB = creerEtablissement("b", connexionB);
    enregistrerEtablissement(hoteA, ecoleA);
    enregistrerEtablissement(hoteB, ecoleB);
    comptesA = await creerClasse(ecoleA);
    comptesB = await creerClasse(ecoleB);
    serveur = app.listen(0);
    await resetRateLimiters();
    prof = await connecter(hoteA, comptesA.enseignant);
    eleveA = await connecter(hoteA, comptesA.eleve);
    eleveB = await connecter(hoteB, comptesB.eleve);
    exterieur = await connecter(hoteA, comptesA.horsClasse);
    process.env.S3_ADRESSE_PUBLIQUE = origine;
    definirClientStudyLib(studylib);
    definirClientStockageSupports(stockage);
});

beforeEach(() => {
    studylib.mockClear();
    stockage.mockReset();
});

afterAll(async () => {
    definirClientStudyLib();
    definirClientStockageSupports();
    if (envOrigine === undefined) delete process.env.S3_ADRESSE_PUBLIQUE;
    else process.env.S3_ADRESSE_PUBLIQUE = envOrigine;
    oublierEtablissements();
    if (serveur) await new Promise((fin) => serveur.close(fin));
    if (connexionB) {
        await connexionB.close();
        await connexionA.query(`DROP DATABASE \`${baseB}\``);
    }
    await closeDatabase();
});

test("création puis ouverture : le dépôt et l'épingle publient leur poids depuis la base", async () => {
    stockage.mockResolvedValueOnce(tete(42));
    stockage.mockResolvedValueOnce(new Response(null, { status: 403 }));
    stockage.mockResolvedValueOnce(new Response(null, { status: 200 }));
    const depot = await prof.post(`${comptesA.base}/fichiers`).field("title", "Déposé").attach("file", Buffer.from("%PDF-1.4"), "fixture.pdf");
    const epingle = await prof.post(`${comptesA.base}/bibliotheque`).send({ id_document: idEpingle, titre: "Épinglé" });
    expect(depot.status).toBe(201);
    expect(epingle.status).toBe(201);
    expect(await ligne(ecoleA, depot.body.id_support)).toMatchObject({ id_document: idDepot, taille: 42, url: null, dans_bibliotheque: 0 });
    expect(await ligne(ecoleA, epingle.body.id_support)).toMatchObject({ id_document: idEpingle, taille: null, url: null, dans_bibliotheque: 1 });
    studylib.mockClear();
    stockage.mockClear();

    const espace = await eleveA.get(`${comptesA.base}/supports`);
    expect(espace.status).toBe(200);
    expect(espace.body.sections[0].supports.map(({ taille }) => taille)).toEqual([null, 42, null]);
    expect(studylib).not.toHaveBeenCalled();
    expect(stockage).not.toHaveBeenCalled();

    stockage.mockResolvedValueOnce(tete(54));
    expect((await eleveA.ouvrir(epingle.body.id_support)).status).toBe(200);
    expect((await eleveA.ouvrir(depot.body.id_support)).status).toBe(200);
    expect(stockage).toHaveBeenCalledTimes(1);
    expect(studylib).toHaveBeenCalledTimes(2);
    const apres = await eleveA.get(`${comptesA.base}/supports`);
    expect(apres.body.sections[0].supports).toEqual(expect.arrayContaining([
        expect.objectContaining({ id_support: epingle.body.id_support, taille: 54, url: null }),
    ]));
    expect(await ligne(ecoleA, epingle.body.id_support)).toMatchObject({ taille: 54, url: null });
});

test("support fermé, section fermée ou compte hors classe : aucun appel", async () => {
    const { section, ancien } = comptesA;
    expect((await exterieur.ouvrir(ancien.id_support)).status).toBe(404);
    try {
        await dansEtablissement(ecoleA, () => ancien.update({ visible: false }));
        expect((await eleveA.ouvrir(ancien.id_support)).status).toBe(404);
        await dansEtablissement(ecoleA, () => ancien.update({ visible: true }));
        await dansEtablissement(ecoleA, () => section.update({ visible: false }));
        expect((await eleveA.ouvrir(ancien.id_support)).status).toBe(404);
    } finally {
        await dansEtablissement(ecoleA, () => ancien.update({ visible: true }));
        await dansEtablissement(ecoleA, () => section.update({ visible: true }));
    }
    expect(studylib).not.toHaveBeenCalled();
    expect(stockage).not.toHaveBeenCalled();
});

test("mêmes identifiants dans deux écoles et deux réponses inversées dans A : chaque base garde sa taille", async () => {
    const id = comptesA.ancien.id_support;
    expect(comptesB.ancien.id_support).toBe(id);
    expect(comptesB.eleve.id_user).toBe(comptesA.eleve.id_user);
    expect((await ligne(ecoleB, id)).id_document).toBe((await ligne(ecoleA, id)).id_document);

    let liberer, signalerDepart, signalerExpiration;
    const depart = new Promise((fin) => { signalerDepart = fin; });
    const expiration = new Promise((fin) => { signalerExpiration = fin; });
    let premierDansA = true;
    stockage.mockImplementation((url, { signal }) => {
        if (new URL(url).pathname.startsWith("/b/")) return Promise.resolve(tete(62));
        if (!premierDansA) return Promise.resolve(tete(41));
        premierDansA = false;
        return new Promise((fin) => {
            liberer = () => fin(tete(99));
            signal.addEventListener("abort", () => { signalerExpiration(); fin(null); }, { once: true });
            signalerDepart();
        });
    });
    const lente = eleveA.ouvrir(id).then((res) => res);
    await Promise.race([depart, lente.then(() => { throw new Error("L'ouverture n'a pas attendu le stockage"); })]);
    const misesAJour = jest.spyOn(ecoleA.modeles.SupportCours, "update");
    try {
        const rapides = Promise.all([eleveA.ouvrir(id), eleveB.ouvrir(id)]);
        const [rapideA, reponseB] = await Promise.race([rapides, expiration.then(() => { throw new Error("Le budget de la mesure lente est écoulé"); })]);
        expect([rapideA.status, reponseB.status]).toEqual([200, 200]);
        liberer();
        expect((await lente).status).toBe(200);
        expect(misesAJour.mock.calls.map(([{ taille }]) => taille)).toEqual([41, 99]);
    } finally {
        liberer();
        await lente;
        misesAJour.mockRestore();
    }
    expect(stockage).toHaveBeenCalledTimes(3);
    expect(await ligne(ecoleA, id)).toMatchObject({ taille: 41, url: null });
    expect(await ligne(ecoleB, id)).toMatchObject({ taille: 62, url: null });
});
