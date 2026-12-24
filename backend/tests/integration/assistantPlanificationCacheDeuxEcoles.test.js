/**
 * IAG-02 étape 3 (avenant, § 7, EP-12) : le cache du jeu sur deux écoles servies par le même processus,
 * chacune dans sa base, avec les mêmes identifiants. Chaque école lit sa semaine, jamais l'entrée de
 * l'autre ; une écriture dans une école ne fait rien relire à l'autre. Données fictives seulement.
 */
import { jest } from "@jest/globals";
import { Sequelize } from "sequelize";
import connexionA from "../../config/db.js";
import { dansEtablissement, etablissementParDefaut } from "../../contexte/etablissement.js";
import { migrateurPour } from "../../migrations/migrator.js";
import { Campus, Groupe } from "../../models/index.js";
import { creerCache } from "../../services/assistantPlanification/cache.js";
import { jeuCompletDeLaSemaine } from "../../services/planning/studio/jeuComplet.js";
import { creerEtablissement } from "./helpers/fabriqueEtablissement.js";
import { remplirLaSemaine } from "./helpers/semaineAssistant.js";
import { closeDatabase, resetDatabase } from "./helpers/testApp.js";

jest.setTimeout(240000);
const BASE_B = "planner_cache_ia_b_test";
let connexionB, ecoleA, ecoleB, semaineA, semaineB, cache;

const attendre = (ms) => new Promise((fin) => setTimeout(fin, ms));
const effectifDuGroupe = (jeu, id) => jeu.groupes.find((g) => g.id_groupe === id).effectif;

beforeAll(async () => {
    await resetDatabase({ neuve: true });
    await connexionA.query("DROP DATABASE IF EXISTS " + BASE_B);
    await connexionA.query("CREATE DATABASE " + BASE_B);
    const { username, password } = connexionA.config;
    connexionB = new Sequelize(BASE_B, username, password, { ...connexionA.options, logging: false });
    await migrateurPour(connexionB).up();
    ecoleA = etablissementParDefaut();
    ecoleB = creerEtablissement("cache-b", connexionB);
    for (const ecole of [ecoleA, ecoleB]) {
        await dansEtablissement(ecole, () => Campus.bulkCreate([{ code: "N", nom: "Campus Nord" }, { code: "S", nom: "Campus Sud" }]));
    }
    semaineA = await dansEtablissement(ecoleA, remplirLaSemaine);
    semaineB = await dansEtablissement(ecoleB, remplirLaSemaine);
    // Même identifiant de groupe, effectif différent : la marque de chaque école dans son jeu
    await dansEtablissement(ecoleA, () => Groupe.update({ effectif: 11 }, { where: { id_groupe: semaineA.fixture.groupe.id_groupe } }));
    await dansEtablissement(ecoleB, () => Groupe.update({ effectif: 22 }, { where: { id_groupe: semaineB.fixture.groupe.id_groupe } }));
    cache = creerCache();
});

afterAll(async () => {
    cache?.arreter();
    if (connexionB) {
        await connexionB.close();
        await connexionA.query("DROP DATABASE " + BASE_B);
    }
    await closeDatabase();
});

test("deux écoles, mêmes identifiants : chacune lit sa semaine par le cache, jamais celle de l'autre", async () => {
    const id = semaineA.fixture.groupe.id_groupe;
    expect(semaineB.fixture.groupe.id_groupe).toBe(id);
    expect(semaineB.lundi).toBe(semaineA.lundi);
    for (const [ecole, effectif] of [[ecoleA, 11], [ecoleB, 22]]) {
        const { jeu, compteur } = await dansEtablissement(ecole, () => cache.lire(semaineA.lundi));
        expect(compteur.sourcesRelues).toContain("seances");
        expect(effectifDuGroupe(jeu, id)).toBe(effectif);
        expect(jeu).toEqual(await dansEtablissement(ecole, () => jeuCompletDeLaSemaine(semaineA.lundi)));
    }
    expect([cache.taille(ecoleA), cache.taille(ecoleB)]).toEqual([1, 1]);
});

test("une écriture dans une école ne fait rien relire à l'autre", async () => {
    await attendre(2100);
    for (const ecole of [ecoleA, ecoleB]) await dansEtablissement(ecole, () => cache.lire(semaineA.lundi));
    await dansEtablissement(ecoleB, () => Groupe.update({ effectif: 23 }, { where: { id_groupe: semaineB.fixture.groupe.id_groupe } }));
    const a = await dansEtablissement(ecoleA, () => cache.lire(semaineA.lundi));
    const b = await dansEtablissement(ecoleB, () => cache.lire(semaineA.lundi));
    expect(a.compteur).toMatchObject({ lignesLues: 0, sourcesRelues: [] });
    expect(b.compteur.sourcesRelues).toEqual(["groupes"]);
    expect(effectifDuGroupe(a.jeu, semaineA.fixture.groupe.id_groupe)).toBe(11);
    expect(effectifDuGroupe(b.jeu, semaineB.fixture.groupe.id_groupe)).toBe(23);
});
