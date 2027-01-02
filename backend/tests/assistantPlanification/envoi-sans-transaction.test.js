/**
 * IAG-02, étape 1, question 21 : l'appel au fournisseur d'IA se fait sans transaction ni verrou de
 * base. Un fournisseur simulé qui met 5 s à répondre n'ouvre aucune transaction ; le module d'envoi
 * n'importe ni la base ni les modèles ; une transaction passée par erreur est refusée.
 */
import { jest } from "@jest/globals";
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import sequelize from "../../config/db.js";
import { definirClientIa } from "../../services/ia/client.js";
import { envoyerAuFournisseur, preparerEnvoi } from "../../services/assistantPlanification/envoi.js";
import { ANNUAIRE, CONTEXTE } from "./annuaire-fictif.js";

const DOSSIER = fileURLToPath(new URL("../../services/assistantPlanification/", import.meta.url));
const preparation = () => preparerEnvoi({ demande: "M. Valmont est indisponible jeudi matin", annuaire: ANNUAIRE, ...CONTEXTE });

afterEach(() => {
    definirClientIa(null);
    jest.restoreAllMocks();
    jest.useRealTimers();
});

test("un fournisseur qui attend 5 s : aucune transaction ouverte pendant tout le tour", async () => {
    jest.useFakeTimers();
    const transaction = jest.spyOn(sequelize, "transaction");
    let enAttente = false;
    definirClientIa(
        () =>
            new Promise((resoudre) => {
                enAttente = true;
                const reponse = { texte: '{"intentions":[{"type":"question","texte":"Quel jeudi ?"}]}', tronque: false, jetons: { entree: 1, sortie: 1 } };
                setTimeout(() => resoudre(reponse), 5000);
            })
    );
    const tour = envoyerAuFournisseur(preparation());
    await Promise.resolve();
    expect(enAttente).toBe(true);
    expect(transaction).not.toHaveBeenCalled();
    await jest.advanceTimersByTimeAsync(5000);
    expect((await tour).intentions).toEqual([{ type: "question", texte: "Quel jeudi ?" }]);
    expect(transaction).not.toHaveBeenCalled();
});

test("une transaction passée à l'envoi est refusée, et rien ne part", async () => {
    const client = jest.fn();
    definirClientIa(client);
    await expect(envoyerAuFournisseur(preparation(), { transaction: {} })).rejects.toThrow(/jamais dans une transaction/);
    expect(client).not.toHaveBeenCalled();
});

test("une demande bloquée ne peut pas être envoyée", async () => {
    const client = jest.fn();
    definirClientIa(client);
    const bloquee = preparerEnvoi({ demande: "Yanis Belkacemi est absent", annuaire: ANNUAIRE, ...CONTEXTE });
    await expect(envoyerAuFournisseur(bloquee)).rejects.toThrow(/rien ne part/);
    expect(client).not.toHaveBeenCalled();
});

// Étape 2 : le tour et les séances choisies lisent aussi la base, avant l'appel (tour.test.js prouve
// qu'aucune lecture ni transaction n'a lieu pendant l'appel). Étape 3 : le cache, les sources du jeu
// et leur assemblage, qui importe les fonctions pures du studio. Les autres fichiers restent purs.
const LISENT_LA_BASE = ["annuaire.js", "assemblageJeu.js", "cache.js", "contexteSeances.js", "sourcesJeu.js", "sourcesReferentiel.js", "tour.js"];

test("seuls l'annuaire, les séances choisies, le cache, les sources du jeu et le tour lisent la base ; les autres fichiers de l'assistant sont purs", () => {
    const purs = readdirSync(DOSSIER).filter((f) => f.endsWith(".js") && !LISENT_LA_BASE.includes(f));
    expect(purs.sort()).toEqual(["comparer.js", "consigne.js", "envoi.js", "intentions.js", "periode.js", "propositions.js", "pseudonymiser.js", "resoudre.js"]);
    for (const fichier of purs) {
        const source = readFileSync(path.join(DOSSIER, fichier), "utf8");
        expect(source).not.toMatch(/config\/db|models\/|sequelize|\.\/(annuaire|assemblageJeu|cache|contexteSeances|sourcesJeu|sourcesReferentiel|tour)\.js|studio\/jeuComplet/i);
    }
});
