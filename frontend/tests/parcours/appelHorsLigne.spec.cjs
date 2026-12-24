/** Recette MOB-08. Coupure avant la première coche et après le commit précédent le reçu. */
const { test, expect } = require("@playwright/test");
const { lireDonnees, seConnecter, jourEcole, verifierAxe } = require("./outils.cjs");

const mesurer = async (reponse) => {
  const requete = reponse.request();
  const { requestBodySize, requestHeadersSize, responseBodySize, responseHeadersSize } = await requete.sizes();
  return {
    octetsEnvoyes: requestBodySize + requestHeadersSize,
    octetsRecus: responseBodySize + responseHeadersSize,
    dureeMs: Math.round(requete.timing().responseEnd),
  };
};

test("un brouillon chiffré reprend après rechargement et renvoie le même lot si le reçu est perdu", async ({ page, context }, info) => {
  test.setTimeout(90_000);
  const { appelHorsLigne, motDePasse } = lireDonnees();
  const jour = await jourEcole();
  const seance = (appelHorsLigne.seances ?? []).find((s) => s.date === jour);
  if (!seance) throw new Error(`Aucune séance hors ligne le ${jour}, jour de l'école.`);
  const { id } = seance;
  const { email, etudiant } = appelHorsLigne;
  const lent = process.env.PARCOURS_APPEL_SLOW_3G === "1";
  const reseau = lent ? await context.newCDPSession(page) : null;
  const reconnecter = async () => {
    if (reseau) {
      await reseau.send("Network.emulateNetworkConditions", {
        offline: false, latency: 400, downloadThroughput: 400_000 / 8, uploadThroughput: 400_000 / 8,
      });
    }
    await context.setOffline(false);
  };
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
  await reconnecter();
  await expect(page.getByRole("button", { name: "Préparer sur cet appareil" })).toBeVisible();
  await verifierAxe(page);
  await page.getByRole("checkbox", { name: /appareil de confiance/ }).check();
  const preparer = page.waitForResponse((r) => r.url().endsWith("/hors-ligne/preparer"));
  await page.getByRole("button", { name: "Préparer sur cet appareil" }).click();
  const preparation = await preparer;
  expect(preparation.status()).toBe(200);
  const mesurePreparation = await mesurer(preparation);
  await expect(page.getByText("Brouillon enregistré sur cet appareil")).toBeVisible();

  await context.setOffline(true);
  const choix = page.getByRole("group", { name: etudiant }).getByRole("button", { name: "Présent", exact: true });
  await choix.click();
  await expect(choix).toHaveAttribute("aria-pressed", "true");
  await reconnecter();
  await page.reload();
  await expect(choix).toHaveAttribute("aria-pressed", "true");

  await context.setOffline(true);
  await page.getByRole("button", { name: "Terminer l’appel hors ligne" }).click();
  await expect(page.getByText("En attente d’envoi", { exact: true })).toBeVisible();
  expect(lots).toHaveLength(0);
  await reconnecter();
  await expect.poll(() => premierRecu).toBe(200);
  await expect(page.getByText("Envoi au retour du réseau.")).toBeVisible();
  const envoyer = page.waitForResponse((r) => r.url().endsWith("/hors-ligne/envoyer"));
  await reconnecter();
  await expect(page.getByText("Envoyé", { exact: true })).toBeVisible();
  const envoi = await envoyer;
  expect(envoi.status()).toBe(200);
  await info.attach("mesures-appel", {
    body: JSON.stringify({ profil: lent ? "Slow 3G" : "sans bridage", preparation: mesurePreparation, envoi: await mesurer(envoi) }),
    contentType: "application/json",
  });
  expect(lots).toHaveLength(2);
  expect(lots[1]).toBe(lots[0]);
  await expect(page.getByText(etudiant, { exact: true })).toHaveCount(0);

  const liste = await page.request.get(`/api/presences/seances/${id}`);
  expect(liste.ok()).toBe(true);
  expect(await liste.json()).toMatchObject({ presents: 1, appel: { ouvert: false, provenance: "hors_ligne" } });
});
