/** Recette MOB-08. Coupure avant la première coche et après le commit précédent le reçu. */
const { test, expect } = require("@playwright/test");
const { lireDonnees, seConnecter } = require("./outils.cjs");

test("un brouillon chiffré reprend après rechargement et renvoie le même lot si le reçu est perdu", async ({ page, context }) => {
  test.setTimeout(90_000);
  const { appelHorsLigne, motDePasse } = lireDonnees();
  const { id, email, etudiant } = appelHorsLigne;
  const lots = [];
  let premierRecu;
  await page.route("**/hors-ligne/envoyer", async (route) => {
    lots.push(route.request().postDataJSON().lot);
    if (lots.length === 1) {
      const reponse = await route.fetch();
      premierRecu = reponse.status();
      await context.setOffline(true);
      await route.abort();
    } else {
      await route.continue();
    }
  });

  await seConnecter(page, { email, motDePasse, role: "enseignant" });
  await page.goto(`/appel/${id}?hors-ligne=1`);
  await page.getByRole("checkbox", { name: /appareil de confiance/ }).check();
  const preparer = page.waitForResponse((r) => r.url().endsWith("/hors-ligne/preparer"));
  await page.getByRole("button", { name: "Préparer sur cet appareil" }).click();
  expect((await preparer).status()).toBe(200);
  await expect(page.getByText("Brouillon enregistré sur cet appareil")).toBeVisible();

  await context.setOffline(true);
  const choix = page.getByRole("group", { name: etudiant }).getByRole("button", { name: "Présent", exact: true });
  await choix.click();
  await expect(choix).toHaveAttribute("aria-pressed", "true");
  await context.setOffline(false);
  await page.reload();
  await expect(choix).toHaveAttribute("aria-pressed", "true");

  await context.setOffline(true);
  await page.getByRole("button", { name: "Terminer l’appel hors ligne" }).click();
  await expect(page.getByText("En attente d’envoi", { exact: true })).toBeVisible();
  expect(lots).toHaveLength(0);
  await context.setOffline(false);
  await expect.poll(() => premierRecu).toBe(200);
  await expect(page.getByText("Envoi au retour du réseau.")).toBeVisible();
  await context.setOffline(false);
  await expect(page.getByText("Envoyé", { exact: true })).toBeVisible();
  expect(lots).toHaveLength(2);
  expect(lots[1]).toBe(lots[0]);
  await expect(page.getByText(etudiant, { exact: true })).toHaveCount(0);

  const liste = await page.request.get(`/api/presences/seances/${id}`);
  expect(liste.ok()).toBe(true);
  expect(await liste.json()).toMatchObject({ presents: 1, appel: { ouvert: false, provenance: "hors_ligne" } });
});
