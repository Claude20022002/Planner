/**
 * Parcours du studio contre le vrai serveur d'E3a (EDT-09 E3, intégration de l'équipe 4, 24 déc.) : aucune route
 * simulée. Glisser à la souris, forçage, 409 réel, structure (A3, A4), oubli du lot à la déconnexion, thème
 * sombre (A1) et mesure du verdict pendant le geste au profil lent. Données : donneesStudio.mjs.
 */
const { test, expect } = require("@playwright/test");
const { enTeteCsrf, lireDonnees, seConnecter } = require("./outils.cjs");
const { adresse, grille, ralentir, verifierAccessibilite } = require("./outilsStudio.cjs");

test.describe.configure({ timeout: 180_000 });
// La grille demande une zone de 700 px : à 1 280 px, menu et volet du lot compris, la page montre la liste de la
// semaine (E2). Les gestes sur la grille se jouent donc à 1 440 px.
const LARGE = { width: 1440, height: 900 };

// ---------------------------------------------------------------------------------------------------------------
// Contre le vrai serveur d'E3a (intégration de l'équipe 4, 24 déc.) : aucune route simulée. Chaque test remet la
// séance à choisir au lundi, premier créneau, par l'API, pour que les tests suivants retrouvent le jeu de départ.
// ---------------------------------------------------------------------------------------------------------------

const semaineParApi = async (page, studio) => {
  const r = await page.request.get(`/api/studio-planification/semaine?vue=groupe&id=${studio.groupe.id}&semaine=${studio.lundi}`);
  expect(r.ok(), await r.text()).toBeTruthy();
  return (await r.json()).jeu;
};
const seanceParApi = async (page, studio) => (await semaineParApi(page, studio)).seances
  .find((s) => s.id_affectation === studio.seances.aChoisir);
const deplacerParApi = async (page, s, apres) => {
  const avant = { date_seance: s.date_seance, id_creneau: s.id_creneau, id_salle: s.id_salle, id_user_enseignant: s.id_user_enseignant, maj: s.maj };
  const r = await page.request.post("/api/studio-planification/lots", {
    headers: await enTeteCsrf(page),
    data: { cartes: [{ id: "api-1", objet: "seance", type: "deplacer", origine: "main", forcer: false, seance: { id: s.id_affectation, avant }, apres }] },
  });
  expect(r.status(), await r.text()).toBe(200);
};
const remettre = async (page, studio) => {
  const s = await seanceParApi(page, studio);
  const origine = { date_seance: studio.lundi, id_creneau: studio.creneaux.lundi[0] };
  if (s.date_seance !== origine.date_seance || s.id_creneau !== origine.id_creneau) await deplacerParApi(page, s, origine);
};
const ouvrirReel = async (page, compte, forme = "grille") => {
  const { motDePasse, studio } = lireDonnees();
  await seConnecter(page, { email: (compte ?? studio.planificateur).email, motDePasse, role: "enseignant" });
  await page.goto(adresse({ id: studio.groupe.id, semaine: studio.lundi }));
  await expect(grille(page)).toBeVisible({ timeout: 60_000 });
  await expect(page.locator(`[data-forme="${forme}"]`)).toBeVisible();
  return studio;
};
// Case d'un jour et d'une bande horaire (« 09:00 », « 10:45 ») ; dans la liste, l'en-tête de ligne commence par le jour
const caseDe = (page, date, debut) => grille(page).getByRole("row")
  .filter({ has: page.getByRole("rowheader", { name: new RegExp(`(^|, )${debut}`) }) })
  .locator(`[data-case^="${date}|"]`);
const seanceAChoisir = (page, studio) => caseDe(page, studio.lundi, "09:00").getByRole("button", { name: new RegExp(studio.cours) });
const plus = (date, jours) => new Date(Date.parse(`${date}T12:00:00Z`) + jours * 864e5).toISOString().slice(0, 10);
const centre = async (loc) => { const b = await loc.boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; };
/** Glisse à la souris de `source` vers `cible` : au-delà du seuil de 4 px, attend le verdict `attendu` de la cible, lâche. */
const glisserVers = async (page, source, cible, attendu) => {
  const a = await centre(source);
  await page.mouse.move(a.x, a.y);
  await page.mouse.down();
  await page.mouse.move(a.x + 12, a.y + 12, { steps: 3 });
  await expect(cible).toHaveAttribute("data-verdict", attendu, { timeout: 30_000 });
  const b = await centre(cible);
  await page.mouse.move(b.x, b.y, { steps: 8 });
  await page.mouse.up();
};
const changementsEnAttente = (page) => page.getByText(/Changements en attente/);

test.describe("contre le serveur d'E3a", () => {
  test.afterEach(async ({ page }, info) => {
    if (info.status !== "skipped") await remettre(page, lireDonnees().studio);
  });

  test("glisser à la souris vers une case possible, Appliquer, la séance reste à sa place après rechargement", async ({ page }) => {
    await page.setViewportSize(LARGE);
    const indicateurs = page.waitForResponse((r) => r.url().includes("/api/studio-planification/indicateurs"));
    const studio = await ouvrirReel(page);
    expect((await indicateurs).status()).toBe(200);
    await expect(page.getByText("Heures placées")).toBeVisible();
    const cible = caseDe(page, studio.lundi, "10:45");
    await glisserVers(page, seanceAChoisir(page, studio), cible, "possible");
    await expect(page.getByText("Changements en attente : 1")).toBeVisible();
    // A2 : la barre d'état dit le pas puis le résumé des indicateurs
    await expect(page.getByRole("status").filter({ hasText: "La séance est dans les changements" })).toContainText("Conflits :");
    const envoi = page.waitForResponse((r) => r.url().endsWith("/api/studio-planification/lots"));
    await page.getByRole("button", { name: /Appliquer les changements/ }).click();
    expect((await envoi).status()).toBe(200);
    await expect(page.getByRole("status").filter({ hasText: "Séances déplacées : 1" })).toBeVisible({ timeout: 30_000 });
    await expect(changementsEnAttente(page)).toHaveCount(0);
    await page.reload();
    await expect(cible.getByRole("button", { name: new RegExp(studio.cours) })).toBeVisible({ timeout: 60_000 });
    await expect(changementsEnAttente(page)).toHaveCount(0);
    expect((await seanceParApi(page, studio)).id_creneau).toBe(studio.creneaux.lundi[1]);
  });

  test("un double clic sur Appliquer n'envoie le lot qu'une fois", async ({ page }) => {
    await page.setViewportSize(LARGE);
    const studio = await ouvrirReel(page);
    await glisserVers(page, seanceAChoisir(page, studio), caseDe(page, studio.lundi, "10:45"), "possible");
    await expect(page.getByText("Changements en attente : 1")).toBeVisible();
    const envois = [];
    page.on("request", (r) => { if (r.method() === "POST" && r.url().endsWith("/api/studio-planification/lots")) envois.push(r); });
    await page.getByRole("button", { name: /Appliquer les changements/ }).dblclick();
    await expect(page.getByRole("status").filter({ hasText: "Séances déplacées : 1" })).toBeVisible({ timeout: 30_000 });
    expect(envois).toHaveLength(1);
  });

  test("à 1 280 px, la liste de la semaine : glisser à la souris vers une case possible pose une carte, un clic juste après choisit une autre séance", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    const studio = await ouvrirReel(page, undefined, "liste");
    await glisserVers(page, seanceAChoisir(page, studio), caseDe(page, studio.lundi, "10:45"), "possible");
    await expect(page.getByText("Changements en attente : 1")).toBeVisible();
    // Le clic que reçoit la carte au lâcher est avalé ; un vrai clic juste après, sur une autre carte, la choisit
    const autre = caseDe(page, plus(studio.lundi, 1), "09:00").getByRole("button", { name: new RegExp(studio.cours) });
    await autre.click();
    await expect(autre).toContainText("séance choisie");
    await page.getByRole("button", { name: "Tout vider" }).click();
    await expect(changementsEnAttente(page)).toHaveCount(0);
  });

  test("glisser vers une case impossible et forçable : la justification prend le focus (A5), la carte forcée entre au lot", async ({ page }) => {
    await page.setViewportSize(LARGE);
    const studio = await ouvrirReel(page);
    await glisserVers(page, seanceAChoisir(page, studio), caseDe(page, plus(studio.lundi, 1), "09:00"), "impossible");
    const champ = page.getByLabel("Pourquoi poser cette séance malgré le conflit");
    await expect(champ).toBeFocused();
    await champ.fill("Essai du parcours");
    await page.getByRole("button", { name: "Poser quand même" }).click();
    await expect(page.getByText("Changements en attente : 1")).toBeVisible();
    await page.getByRole("button", { name: "Tout vider" }).click();
    await expect(changementsEnAttente(page)).toHaveCount(0);
  });

  test("409 réel : la séance change ailleurs avant Appliquer, le lot est gardé et la carte marquée", async ({ page }) => {
    await page.setViewportSize(LARGE);
    const studio = await ouvrirReel(page);
    await glisserVers(page, seanceAChoisir(page, studio), caseDe(page, studio.lundi, "10:45"), "possible");
    await expect(page.getByText("Changements en attente : 1")).toBeVisible();
    // Une autre écriture déplace la séance au mercredi, second créneau
    await deplacerParApi(page, await seanceParApi(page, studio), { date_seance: plus(studio.lundi, 2), id_creneau: studio.creneaux.mercredi[1] });
    const envoi = page.waitForResponse((r) => r.url().endsWith("/api/studio-planification/lots"));
    await page.getByRole("button", { name: /Appliquer les changements/ }).click();
    expect((await envoi).status()).toBe(409);
    await expect(page.getByRole("status").filter({ hasText: studio.cours })).toBeVisible({ timeout: 30_000 });
    await expect(page.getByText(/Cette séance a changé depuis l.ouverture/)).toBeVisible();
    await expect(page.getByText("Changements en attente : 1")).toBeVisible();
  });

  test("structure : indicateurs hors du focus (A3), coin de la grille nommé (A4), lot oublié à la déconnexion", async ({ page }) => {
    await page.setViewportSize(LARGE);
    const studio = await ouvrirReel(page);
    await expect(page.getByRole("region", { name: "Indicateurs de la semaine" }).locator("[tabindex]")).toHaveCount(0);
    await expect(grille(page).getByRole("columnheader", { name: "Heures" })).toHaveCount(1);
    await seanceAChoisir(page, studio).click();
    await expect(caseDe(page, studio.lundi, "10:45")).toHaveAttribute("data-verdict", "possible", { timeout: 30_000 });
    await caseDe(page, studio.lundi, "10:45").click();
    await expect(page.getByText("Changements en attente : 1")).toBeVisible();
    const cles = () => page.evaluate(() => Object.keys(sessionStorage).filter((k) => k.startsWith("planner.studio.lot.")));
    expect(await cles()).toHaveLength(1);
    await page.evaluate(() => window.dispatchEvent(new CustomEvent("auth:logout")));
    expect(await cles()).toHaveLength(0);
  });

  test("thème sombre : axe-core sans violation, verdicts affichés (A1)", async ({ page }) => {
    await page.setViewportSize(LARGE);
    await page.addInitScript(() => localStorage.setItem("themeMode", "dark"));
    const studio = await ouvrirReel(page);
    await seanceAChoisir(page, studio).click();
    await expect(grille(page).locator('[data-verdict="possible_mais"]')).toBeVisible({ timeout: 30_000 });
    await expect(grille(page).locator('[data-verdict="impossible"]')).toBeVisible();
    await verifierAccessibilite(page, "thème sombre, verdicts");
  });

  test("après un glisser lâché sur sa case, le clavier garde la main : Échap retire le choix", async ({ page }) => {
    await page.setViewportSize(LARGE);
    const studio = await ouvrirReel(page);
    const source = seanceAChoisir(page, studio);
    const cible = caseDe(page, studio.lundi, "10:45");
    const a = await centre(source);
    await page.mouse.move(a.x, a.y);
    await page.mouse.down();
    await page.mouse.move(a.x + 12, a.y + 12, { steps: 3 });
    await expect(cible).toHaveAttribute("data-verdict", /.+/, { timeout: 30_000 });
    await page.mouse.move(a.x, a.y);
    await page.mouse.up();
    await page.keyboard.press("Escape");
    await expect(cible).not.toHaveAttribute("data-verdict", /.+/);
  });

  test("mesures : verdict pendant le geste au profil lent, 20 gestes (STUDIO_MESURES=1)", async ({ page }) => {
    test.skip(process.env.STUDIO_MESURES !== "1", "mesures locales seulement");
    test.setTimeout(600_000);
    await page.setViewportSize(LARGE);
    const studio = await ouvrirReel(page);
    await ralentir(page);
    const source = seanceAChoisir(page, studio);
    const cible = caseDe(page, studio.lundi, "10:45");
    const durees = [];
    for (let i = 0; i < 20; i += 1) {
      // Début : le premier pointermove du geste ; fin : le verdict posé sur la case visée
      await page.evaluate((sel) => {
        const m = { debut: null, fin: null };
        window.__mesureGeste = m;
        const surMove = () => { if (m.debut == null) m.debut = performance.now(); };
        window.addEventListener("pointermove", surMove, { capture: true, once: true });
        const obs = new MutationObserver(() => {
          const c = document.querySelectorAll(sel)[1];
          if (c?.getAttribute("data-verdict") && m.fin == null) { m.fin = performance.now(); obs.disconnect(); }
        });
        obs.observe(document.querySelector('[role="grid"]'), { subtree: true, attributes: true, attributeFilter: ["data-verdict"] });
      }, `[data-case^="${studio.lundi}|"]`);
      const a = await centre(source);
      await page.mouse.move(a.x, a.y);
      await page.mouse.down();
      await page.mouse.move(a.x + 12, a.y + 12, { steps: 3 });
      await expect(cible).toHaveAttribute("data-verdict", /.+/, { timeout: 60_000 });
      await page.mouse.move(a.x, a.y);
      await page.mouse.up();
      const { debut, fin } = await page.evaluate(() => window.__mesureGeste);
      durees.push(fin - debut);
      await page.keyboard.press("Escape");
      await expect(cible).not.toHaveAttribute("data-verdict", /.+/, { timeout: 30_000 });
    }
    const tri = [...durees].sort((x, y) => x - y);
    const p95 = tri[Math.ceil(0.95 * tri.length) - 1];
    console.log(`Verdict pendant le geste (profil lent, ${tri.length} gestes) : médiane ${Math.round(tri[9])} ms, 95e centile ${Math.round(p95)} ms, max ${Math.round(tri.at(-1))} ms`);
  });
});
