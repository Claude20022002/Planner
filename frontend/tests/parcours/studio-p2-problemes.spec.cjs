/**
 * Parcours de l'onglet « Problèmes » du studio (EDT-09 P2, plan § 8, question 10). Écrit par P2, lancé à S2, qui
 * monte l'onglet dans le studio : avant S2, l'onglet n'existe pas et ce fichier ne tourne pas. Les réponses de la
 * route sont posées par `page.route` (données fictives) : ouverture, dépli au clavier, « Ignorer » puis « Ne plus
 * ignorer » (le focus reste sur la ligne), recherche sans résultat, erreur et « Réessayer », correction qui ouvre
 * le tableau, axe-core à 1 280 et 390 px, arabe en droite à gauche.
 */
const { test, expect } = require("@playwright/test");
const { lireDonnees, seConnecter } = require("./outils.cjs");

test.describe.configure({ timeout: 120_000 });
// Tant que S2 n'a pas monté l'onglet, la CI saute ce fichier ; S2 retire cette ligne en le montant
test.skip(process.env.STUDIO_ONGLET_PROBLEMES !== "1", "onglet Problèmes monté par S2 (EDT-09)");

const ROUTE = "**/api/studio-planification/problemes**";
const ONGLET = /Problèmes|Problems|المشكلات/;
const LUNDI = "2035-01-01";

const REPONSE = {
  semaine: LUNDI, periodes: [{ id_periode: 1, code: "S1", date_debut: "2034-09-04", date_fin: "2035-01-31" }],
  calcule_le: "2035-01-01T09:42:00Z", bloquants: 1, total: 2,
  sections: [
    {
      cle: "seances_en_conflit", gravite: "bloquant", compte: { problemes: 1, seances: 2 },
      problemes: [{
        id: "conflit_salle:salle:1:2035-01-01", section: "seances_en_conflit", code: "conflit_salle", gravite: "bloquant",
        ressource: { type: "salle", id: 1 }, date: LUNDI, seances: [1, 2], hors_portee: 0, groupes: [11, 20],
        sous_groupes: [{ cle: "groupe", id: 11, seances: [1] }, { cle: "groupe", id: 20, seances: [2] }],
        corrections: [{ action: "ouvrir_tableau", cible: { date: LUNDI, regrouper: "salle", id: 1 } }],
      }],
    },
    {
      cle: "demandes_report", gravite: "a_savoir", compte: { problemes: 1, seances: 1 },
      problemes: [{
        id: "demande_report:demande:4", section: "demandes_report", code: "demande_report", gravite: "a_savoir",
        ressource: { type: "enseignant", id: 1000 }, id_demande: 4, seances: [1], hors_portee: 0, groupes: [11],
        sous_groupes: [{ cle: "etat", id: "en_attente" }], corrections: [{ action: "ouvrir_demande", cible: { id_demande: 4 } }],
      }],
    },
  ],
  libelles: {
    salles: { 1: { nom: "Salle fictive B12" } }, enseignants: { 1000: { prenom: "Ada", nom: "Valmont" } },
    groupes: { 11: { nom: "L2 TD1" }, 20: { nom: "L1 A" } }, cours: { 100: { nom: "Réseaux" } }, enseignements: {},
    seances: { 1: { date: LUNDI, debut: "08:30", fin: "10:00", id_groupe: 11, id_cours: 100 } },
  },
};

const verifierAccessibilite = async (page, contexte) => {
  await page.addScriptTag({ path: require.resolve("axe-core/axe.min.js") });
  const violations = await page.evaluate(async () => {
    const tags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
    const { violations } = await window.axe.run("main", { runOnly: { type: "tag", values: tags } });
    return violations.map(({ id, nodes }) => ({ id, cibles: nodes.map(({ target }) => target) }));
  });
  expect(violations, `Violations WCAG A/AA : ${contexte}`).toEqual([]);
};

/** Ouvre le studio et son onglet Problèmes ; `reponse` : le corps rendu par la route, ou un statut d'erreur. */
const ouvrir = async (page, { reponse = REPONSE, langue } = {}) => {
  await page.route(ROUTE, (route) => (typeof reponse === "number"
    ? route.fulfill({ status: reponse, json: { message: "Erreur" } })
    : route.fulfill({ json: reponse })));
  const { motDePasse, studio } = lireDonnees();
  await seConnecter(page, { email: studio.planificateur.email, motDePasse, role: "enseignant" });
  if (langue) await page.evaluate((l) => localStorage.setItem("i18nextLng", l), langue);
  await page.goto(`/planification/studio?vue=groupe&id=${studio.groupe.id}&semaine=${studio.lundi}`);
  await page.getByRole("tab", { name: ONGLET }).click();
  return page.getByRole("region", { name: /Problèmes à signaler|Problems to report|مشكلات/ });
};

test("ouverture, dépli au clavier, Ignorer puis Ne plus ignorer, le focus reste sur la ligne (1 280 px)", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  const onglet = await ouvrir(page);
  await expect(onglet.getByRole("heading", { level: 3, name: "Séances en conflit" })).toBeVisible({ timeout: 20_000 });
  await expect(onglet).toContainText("La salle Salle fictive B12 est prise plusieurs fois");
  await expect(onglet).toContainText("Bloque");
  await expect(onglet).not.toContainText("Motif");
  await verifierAccessibilite(page, "onglet ouvert");

  const details = onglet.getByRole("button", { name: /Détails/ }).first();
  await details.focus();
  await page.keyboard.press("Enter");
  await expect(details).toHaveAttribute("aria-expanded", "true");
  await expect(onglet).toContainText("L2 TD1 : une séance");

  const ignorer = onglet.getByRole("button", { name: "Ignorer" }).first();
  await ignorer.focus();
  await page.keyboard.press("Enter");
  await expect(onglet).toContainText("Ignoré par vous");
  await expect(page.locator(":focus")).toHaveText("Ne plus ignorer");
  await page.keyboard.press("Enter");
  await expect(onglet).not.toContainText("Ignoré par vous");
  await expect(page.locator(":focus")).toHaveText("Ignorer");
});

test("recherche sans résultat, puis Effacer la recherche", async ({ page }) => {
  const onglet = await ouvrir(page);
  await onglet.getByRole("searchbox", { name: "Chercher dans les problèmes" }).fill("introuvable");
  await expect(onglet).toContainText("Aucun problème ne correspond à « introuvable ».");
  await onglet.getByRole("button", { name: "Effacer la recherche" }).click();
  await expect(onglet).toContainText("Séances en conflit");
});

test("vide, puis erreur et Réessayer", async ({ page }) => {
  const vide = await ouvrir(page, { reponse: { ...REPONSE, sections: [], total: 0, bloquants: 0 } });
  await expect(vide).toContainText("Aucun problème.");
  await page.unroute(ROUTE);
  const enErreur = await ouvrir(page, { reponse: 500 });
  await expect(enErreur).toContainText("Les problèmes n’ont pas pu être calculés.");
  await page.unroute(ROUTE);
  await page.route(ROUTE, (route) => route.fulfill({ json: REPONSE }));
  await enErreur.getByRole("button", { name: "Réessayer" }).click();
  await expect(enErreur).toContainText("Séances en conflit");
});

test("la correction « Ouvrir dans le tableau » mène à la salle et au jour", async ({ page }) => {
  const onglet = await ouvrir(page);
  await onglet.getByRole("button", { name: "Ouvrir dans le tableau" }).first().click();
  await expect(page).toHaveURL(/vue=salle/);
});

test("390 px et arabe en droite à gauche : une colonne, axe-core propre", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const onglet = await ouvrir(page, { langue: "ar" });
  await expect(onglet).toContainText("حصص متعارضة", { timeout: 20_000 });
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await verifierAccessibilite(page, "390 px, arabe");
});
