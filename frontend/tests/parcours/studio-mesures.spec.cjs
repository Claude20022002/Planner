/**
 * Mesure EDT-09 sur le build local, avec les séances fictives des parcours.
 * Les durées vont de l'événement dans le navigateur au verdict ou à son annonce.
 */
const { test, expect } = require("@playwright/test");
const { writeFile } = require("node:fs/promises");
const { lireDonnees, seConnecter } = require("./outils.cjs");
const { adresse, grille } = require("./outilsStudio.cjs");
const { centile } = require("./studio-e2-mesures.cjs");

const TOURS = 20;
const CPU = Number(process.env.STUDIO_CPU || 6);

async function armer(page, { evenement, cible }) {
  await page.evaluate(({ evenement, cible }) => {
    window.__tempsStudio = new Promise((fin) => {
      const racine = document.querySelector('[role="grid"]');
      const status = document.querySelector('main [role="status"]');
      const avant = status.textContent;
      racine.addEventListener(evenement, () => {
        const debut = performance.now();
        const observateur = new MutationObserver(() => {
          const verdict = cible ? document.querySelector(cible)?.dataset.verdict : null;
          const termine = cible ? verdict && verdict !== "calcul" : status.textContent !== avant;
          if (!termine) return;
          clearTimeout(minuteur);
          observateur.disconnect();
          fin(performance.now() - debut);
        });
        const minuteur = setTimeout(() => { observateur.disconnect(); fin(null); }, 60_000);
        observateur.observe(cible ? racine : status, cible
          ? { subtree: true, attributes: true, attributeFilter: ["data-verdict"] }
          : { subtree: true, childList: true, characterData: true });
      }, { capture: true, once: true });
    });
  }, { evenement, cible });
}

for (const geste of ["glisser", "clavier"]) {
  test(`Verdict pendant le geste : ${geste}, ${TOURS} gestes`, async ({ page }, infos) => {
    test.skip(process.env.STUDIO_MESURES !== "1", "Mesure locale");
    test.setTimeout(600_000);
    const { motDePasse, studio } = lireDonnees();
    await seConnecter(page, { email: studio.planificateur.email, motDePasse, role: "enseignant" });
    await page.goto(adresse({ id: studio.groupe.id, semaine: studio.lundi }));
    const source = grille(page).locator(`[data-seance="${studio.seances.aChoisir}"]`);
    const casesLundi = grille(page).locator(`[data-case^="${studio.lundi}|"]`);
    const cible = casesLundi.nth(1);
    await expect(source).toBeVisible({ timeout: 60_000 });

    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: CPU });
    await cdp.send("Network.emulateNetworkConditions", {
      offline: false, latency: 2000, downloadThroughput: 50_000, uploadThroughput: 50_000,
    });
    if (process.env.STUDIO_PROFIL === "1") {
      await cdp.send("Profiler.enable");
      await cdp.send("Profiler.start");
    }
    const temps = [];
    try {
      if (geste === "clavier") {
        await source.press("Enter");
        await expect(cible).toHaveAttribute("data-verdict", "possible");
      }
      for (let i = 0; i < TOURS; i += 1) {
        if (geste === "glisser") {
          const { x, y, width, height } = await source.boundingBox();
          const centre = { x: x + width / 2, y: y + height / 2 };
          await page.mouse.move(centre.x, centre.y);
          await page.mouse.down();
          await armer(page, { evenement: "pointermove", cible: `[data-case="${await cible.getAttribute("data-case")}"]` });
          await page.mouse.move(centre.x + 12, centre.y + 12);
          temps.push(await page.evaluate(() => window.__tempsStudio));
          await page.mouse.move(centre.x, centre.y);
          await page.mouse.up();
          await page.keyboard.press("Escape");
          await expect(cible).not.toHaveAttribute("data-verdict", /.+/);
        } else {
          await armer(page, { evenement: "keydown" });
          await page.keyboard.press(i % 2 === 0 ? "ArrowDown" : "ArrowUp");
          temps.push(await page.evaluate(() => window.__tempsStudio));
        }
      }
    } finally {
      if (process.env.STUDIO_PROFIL === "1") {
        const { profile } = await cdp.send("Profiler.stop");
        await writeFile(infos.outputPath(`${geste}.cpuprofile`), JSON.stringify(profile));
      }
    }
    expect(temps.every(Number.isFinite)).toBe(true);
    console.log(JSON.stringify({ geste, n: temps.length, cpu: CPU, p50: centile(temps, 50), p95: centile(temps, 95), max: Math.max(...temps) }));
  });
}

test("Ouverture de Déplacer vers… sur une filière fictive", async ({ page }) => {
  test.skip(process.env.STUDIO_MESURES !== "1", "Mesure locale");
  test.setTimeout(600_000);
  const [{ ecoleFictive }, { construireJeu }] = await Promise.all([
    import("../../../bench/studio/jeu-fictif.mjs"),
    import("../../../backend/services/planning/studio/semaine.js"),
  ]);
  const ecole = ecoleFictive(2);
  const jeu = construireJeu(ecole);
  const id = ecole.groupes[0].id_groupe;
  const libelles = {
    groupes: { [id]: { nom: "Groupe du banc" } },
    salles: Object.fromEntries(ecole.salles.map((id) => [id, { nom: `Salle ${id}` }])),
    cours: Object.fromEntries(jeu.seances.map((s) => [s.id_cours, { nom: "Cours du banc" }])),
  };
  const { motDePasse, studio } = lireDonnees();
  await seConnecter(page, { email: studio.planificateur.email, motDePasse, role: "enseignant" });
  await page.route("**/api/studio-planification/semaine?**", (route) => route.fulfill({
    json: { jeu, vue: { type: "groupe", id }, libelles },
  }));
  await page.goto(adresse({ id, semaine: jeu.semaine.lundi }));
  const source = grille(page).locator("[data-seance]").first();
  await expect(source).toBeVisible({ timeout: 60_000 });
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: CPU });
  const temps = [];
  for (let i = 0; i < TOURS; i += 1) {
    await source.press("Shift+F10");
    const commande = page.getByRole("menuitem", { name: "Déplacer vers…" });
    await expect(commande).toBeFocused();
    await page.evaluate(() => {
      window.__tempsStudio = new Promise((fin) => {
        document.addEventListener("keydown", () => {
          const debut = performance.now();
          const observateur = new MutationObserver(() => {
            if (!document.querySelector("dialog[open] fieldset input[type=radio]")) return;
            clearTimeout(minuteur);
            observateur.disconnect();
            fin(performance.now() - debut);
          });
          const minuteur = setTimeout(() => { observateur.disconnect(); fin(null); }, 60_000);
          observateur.observe(document.body, { subtree: true, childList: true });
        }, { once: true, capture: true });
      });
    });
    await page.keyboard.press("Enter");
    temps.push(await page.evaluate(() => window.__tempsStudio));
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog", { name: "Déplacer vers…" })).toHaveCount(0);
  }
  expect(temps.every(Number.isFinite)).toBe(true);
  console.log(JSON.stringify({
    geste: "ouverture", n: temps.length, cpu: CPU, seances: jeu.seances.length, creneaux: jeu.creneaux.length,
    p50: centile(temps, 50), p95: centile(temps, 95), max: Math.max(...temps),
  }));
});
