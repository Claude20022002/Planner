/**
 * Outils des parcours du studio d'E3 (studio-e3.spec.cjs, routes simulées ; studio-e3-reel.spec.cjs, vrai serveur) :
 * adresse de la page, grille, profil lent (processeur divisé par six, « Slow 3G ») et axe-core WCAG A/AA.
 */
const { expect } = require("@playwright/test");

const adresse = ({ id, semaine }) => `/planification/studio?vue=groupe${id ? `&id=${id}` : ""}&semaine=${semaine}`;

const verifierAccessibilite = async (page, contexte, zone = "main") => {
  await page.addScriptTag({ path: require.resolve("axe-core/axe.min.js") });
  const violations = await page.evaluate(async (zone) => {
    const tags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
    const { violations } = await window.axe.run(zone, { runOnly: { type: "tag", values: tags } });
    return violations.map(({ id, nodes }) => ({ id, cibles: nodes.map(({ target }) => target) }));
  }, zone);
  expect(violations, `Violations WCAG A/AA : ${contexte}`).toEqual([]);
};

const ralentir = async (page) => {
  const session = await page.context().newCDPSession(page);
  await session.send("Emulation.setCPUThrottlingRate", { rate: 6 });
  await session.send("Network.emulateNetworkConditions", {
    offline: false, latency: 2000, downloadThroughput: 50_000, uploadThroughput: 50_000,
  });
};

const grille = (page) => page.getByRole("grid");

/** Données et repères communs aux parcours des gestes E4a. */
const ouvrirStudio = async (page, role = "planificateur") => {
  const { lireDonnees, seConnecter } = require("./outils.cjs");
  const { motDePasse, studio } = lireDonnees();
  await seConnecter(page, { email: studio[role].email, motDePasse, role: "enseignant" });
  await page.goto(adresse({ id: studio.groupe.id, semaine: studio.lundi }));
  await expect(grille(page)).toBeVisible({ timeout: 60_000 });
  return studio;
};

const seanceStudio = (page, id) => grille(page).locator(`[data-seance="${id}"]`);
const caseStudio = (page, date, heure) => grille(page).locator(`[data-case^="${date}|${heure}-"]`);

module.exports = { adresse, grille, ralentir, verifierAccessibilite, ouvrirStudio, seanceStudio, caseStudio };
