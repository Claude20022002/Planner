/**
 * Outils des parcours du studio d'E3 (studio-e3.spec.cjs, routes simulées ; studio-e3-reel.spec.cjs, vrai serveur) :
 * adresse de la page, grille, profil lent (processeur divisé par six, « Slow 3G ») et axe-core WCAG A/AA.
 */
const { expect } = require("@playwright/test");

const adresse = ({ id, semaine }) => `/planification/studio?vue=groupe${id ? `&id=${id}` : ""}&semaine=${semaine}`;

const verifierAccessibilite = async (page, contexte) => {
  await page.addScriptTag({ path: require.resolve("axe-core/axe.min.js") });
  const violations = await page.evaluate(async () => {
    const tags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
    const { violations } = await window.axe.run("main", { runOnly: { type: "tag", values: tags } });
    return violations.map(({ id, nodes }) => ({ id, cibles: nodes.map(({ target }) => target) }));
  });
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

module.exports = { adresse, grille, ralentir, verifierAccessibilite };
