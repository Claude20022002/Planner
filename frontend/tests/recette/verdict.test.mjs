/**
 * Tests du moteur et du rapport de la recette QUA-13 (plan, § 8), sans navigateur ni serveur :
 * `node --test tests/recette/verdict.test.mjs` depuis frontend/. Une réussite, un refus métier
 * attendu, une erreur de console et de réseau, une étape attendue et une dépendance bloquée ;
 * code 0 quand seules des attentes subsistent, code non nul sur régression et sur panne d'infrastructure, y compris après
 * interruption ; échappement HTML, liens relatifs, nettoyage des secrets ; calendrier d'essai.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { nettoyerRoute, nettoyerTexte, SESSION_ABSENTE } from "./collecte.mjs";
import { calendrierEssai } from "./donnees.mjs";
import { erreurInfrastructure, jouerEtapes, STATUTS, verdict } from "./moteur.mjs";
import { comparerPrecedent } from "./rapport/commun.mjs";
import { ecrireRapport } from "./rapport/ecrire.mjs";

const etape = (id, autres = {}) => ({ id, phase: "Essai", action: `Action ${id}`, attendu: `Attendu ${id}`, prerequis: [], sansEcran: true, ...autres });

/** Collecte factice : rend, pour chaque étape, les événements prévus. */
const collecte = (parEtape) => {
  let courante = null;
  return { debut: () => {}, fin: () => parEtape[courante] ?? [], pour: (id) => (courante = id) };
};

const jouer = async (etapes, implementations, evenements = {}, options = {}) => {
  const c = collecte(evenements);
  const impls = Object.fromEntries(Object.entries(implementations).map(([id, f]) => [id, (ctx) => (c.pour(id), f(ctx))]));
  return jouerEtapes({ etapes, implementations: impls, contexte: { page: null, collecte: c }, dossierCaptures: os.tmpdir(), ...options });
};

test("réussite, refus attendu, erreur réseau, étape attendue et dépendance bloquée", async () => {
  const etapes = [
    etape("E1"),
    etape("E2", { erreursPermises: [{ methode: "POST", route: "/api/auth/reset-password", code: 400 }] }),
    etape("E3"),
    etape("E4", { prerequis: ["E3"] }),
    etape("E5", { attendue: { fonction: "ADM-04", bloque: ["E6"] } }),
  ];
  const refus = { type: "http", methode: "POST", route: "/api/auth/reset-password", code: 400, duree: 12 };
  const panne = { type: "http", methode: "GET", route: "/api/campus", code: 500, duree: 30 };
  const console = { type: "console", texte: "Failed to load resource: the server responded with a status of 500" };
  const r = await jouer(etapes, { E1: () => "fait", E2: () => "refus vu", E3: () => "écran affiché", E4: () => "jamais" }, { E2: [refus], E3: [panne, console] });
  assert.deepEqual(r.map((x) => x.statut), [STATUTS.reussie, STATUTS.reussie, STATUTS.echec, STATUTS.bloquee, STATUTS.attendue]);
  assert.equal(r[1].evenements[0].permis, true);
  assert.match(r[2].observe, /2 erreur\(s\) inattendue\(s\).*HTTP 500 · GET \/api\/campus/);
  assert.equal(r[2].motif, "régression");
  assert.equal(r[3].motif, "dépendance : E3");
  assert.equal(r[4].fonction, "ADM-04");
  assert.deepEqual(verdict(r), { couleur: "rouge", code: 1, raisons: ["E3 en échec : régression"] });
});

test("seules des réussites et des attentes : vert, code 0", async () => {
  const r = await jouer([etape("E1"), etape("E2", { attendue: { fonction: "PLA-05" } })], { E1: () => "fait" });
  assert.deepEqual(verdict(r), { couleur: "vert", code: 0, raisons: [] });
});

test("panne d'infrastructure, interruption et démarrage manqué : code 2", async () => {
  const panne = await jouer([etape("E1"), etape("E2", { prerequis: ["E1"] })], { E1: () => Promise.reject(erreurInfrastructure("Le solveur ne répond pas")) });
  assert.equal(panne[0].motif, "infrastructure");
  assert.equal(verdict(panne).code, 2);
  const interrompue = await jouer([etape("E1"), etape("E2")], { E1: () => "fait", E2: () => "jamais" }, {}, { arret: (e) => (e.id === "E2" ? "interruption" : null) });
  assert.equal(interrompue[1].statut, STATUTS.bloquee);
  assert.equal(verdict(interrompue).code, 2);
  assert.equal(verdict([], { demarrage: { phase: "serveur et migrations", message: "arrêt" } }).code, 2);
});

test("une étape trop longue échoue à son délai", async () => {
  const r = await jouer([etape("E1", { delai: 50 })], { E1: () => new Promise(() => {}) });
  assert.equal(r[0].statut, STATUTS.echec);
  assert.match(r[0].observe, /dépasse son délai/);
});

test("les sondes de session d'un visiteur sont permises, pas les autres 401", async () => {
  const sonde = { type: "http", methode: "GET", route: "/api/auth/me", code: 401, duree: 3 };
  const journalApi = { type: "console", texte: "API Error: {endpoint: /auth/refresh, method: POST, status: 401, message: Refresh token manquant}" };
  const autre = { type: "http", methode: "GET", route: "/api/users", code: 401, duree: 3 };
  const r = await jouer([etape("E1", { erreursPermises: SESSION_ABSENTE })], { E1: () => "fait" }, { E1: [sonde, journalApi, autre] });
  assert.equal(r[0].statut, STATUTS.echec);
  assert.match(r[0].observe, /1 erreur\(s\) inattendue\(s\) .*\/api\/users/);
});

test("nettoyage : routes sans paramètres ni identifiants, textes sans jetons", () => {
  assert.equal(nettoyerRoute("http://localhost:5176/reinitialiser-mot-de-passe?token=abcdef0123456789abcdef0123&id=4"), "/reinitialiser-mot-de-passe");
  assert.equal(nettoyerRoute("http://localhost:5176/api/emplois-du-temps/groupe/12/mensuel?mois=2027-01"), "/api/emplois-du-temps/groupe/:id/mensuel");
  const texte = nettoyerTexte("Lien http://localhost:5176/x?token=abcdef0123456789abcdef0123&id=4 clé JBSWY3DPEHPK3PXPJBSWY3DP");
  assert.doesNotMatch(texte, /abcdef0123456789|JBSWY3DPEHPK3PXP/);
});

test("rapport : HTML échappé, liens relatifs, Markdown, comparaison avec l'essai précédent", async () => {
  const racine = fs.mkdtempSync(path.join(os.tmpdir(), "recette-"));
  const avant = path.join(racine, "20270101-000000-aaaaaaa");
  const dossier = path.join(racine, "20270101-010000-bbbbbbb");
  fs.mkdirSync(path.join(dossier, "captures"), { recursive: true });
  const capture = path.join(dossier, "captures", "E1.png");
  fs.writeFileSync(capture, "png");
  const etapes = [{ ...etape("E1"), statut: STATUTS.reussie, motif: null, observe: '<script>alert("x")</script>', duree: 10, capture, origineCapture: null, evenements: [] }];
  const rapport = (code) => ({
    meta: { sha: "bbbbbbb", perimetre: "lot a", profil: "Administration web", profilId: "administration", debut: "", base: "x_test", solveur: "image", fuseau: "UTC", semaine: "2026-12-05", durees: { scenario: 1000 }, nbCaptures: 1, poidsCaptures: 3, dureeMs: 1000 },
    demarrage: null,
    etapes,
    preparations: [],
    verdict: { couleur: code ? "rouge" : "vert", code, raisons: [] },
    precedent: null,
  });
  ecrireRapport(avant, rapport(0));
  const precedent = comparerPrecedent(racine, dossier, etapes);
  assert.equal(precedent.dossier, "20270101-000000-aaaaaaa");
  assert.equal(precedent.memesStatuts, true);
  const index = ecrireRapport(dossier, { ...rapport(0), precedent });
  const profil = fs.readFileSync(path.join(dossier, "administration.html"), "utf8");
  assert.doesNotMatch(profil, /<script>/);
  assert.match(profil, /&lt;script&gt;/);
  assert.match(profil, /src="captures\/E1\.png"/);
  assert.doesNotMatch(profil + fs.readFileSync(index, "utf8"), /https?:\/\//);
  assert.match(fs.readFileSync(path.join(dossier, "administration.md"), "utf8"), /\[capture\]\(captures\/E1\.png\)/);
  assert.match(fs.readFileSync(path.join(dossier, "index.md"), "utf8"), /Mêmes statuts, étape par étape/);
  assert.equal(JSON.parse(fs.readFileSync(path.join(dossier, "resultats.json"), "utf8")).etapes[0].capture, "captures/E1.png");
});

test("calendrier d'essai : premier lundi du mois suivant, férié le lundi suivant, été renvoyé à septembre", () => {
  const decembre = calendrierEssai("2026-12-05");
  assert.deepEqual([decembre.annee.libelle, decembre.semestre, decembre.periode.debut, decembre.ferie.date, decembre.mois], ["2026-2027", "S1", "2027-01-04", "2027-01-11", "2027-01"]);
  assert.equal(new Date(`${decembre.periode.fin}T12:00:00Z`).getUTCDay(), 6);
  const juin = calendrierEssai("2027-06-20");
  assert.deepEqual([juin.annee.libelle, juin.semestre, juin.periode.debut], ["2027-2028", "S1", "2027-09-06"]);
  assert.equal(calendrierEssai("2027-02-10").semestre, "S2");
  assert.throws(() => calendrierEssai("demain"), /illisible/);
});
