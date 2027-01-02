/** Dépose et applique au clavier contre le vrai serveur des parcours, puis remet la séance à son créneau. */
const { test, expect } = require("@playwright/test");
const { enTeteCsrf } = require("./outils.cjs");
const { caseStudio, ouvrirStudio, seanceStudio } = require("./outilsStudio.cjs");

test.use({ viewport: { width: 1280, height: 900 } });

test("Entrée pose une carte que le serveur applique au même créneau", async ({ page }) => {
  test.setTimeout(150_000);
  const studio = await ouvrirStudio(page);
  const source = seanceStudio(page, studio.seances.aChoisir);
  const cible = caseStudio(page, studio.lundi, "10:45");
  const lecture = async () => {
    const r = await page.request.get(`/api/studio-planification/semaine?vue=groupe&id=${studio.groupe.id}&semaine=${studio.lundi}`);
    expect(r.ok(), await r.text()).toBe(true);
    return (await r.json()).jeu.seances.find((s) => s.id_affectation === studio.seances.aChoisir);
  };
  const origine = await lecture();

  try {
    await source.press("Enter");
    await expect(cible).toHaveAttribute("data-verdict", "possible");
    await page.keyboard.press("ArrowDown");
    await expect(cible).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.getByText("Changements en attente : 1")).toBeVisible();
    const envoi = page.waitForResponse((r) => r.request().method() === "POST" && r.url().endsWith("/studio-planification/lots"));
    await page.getByRole("button", { name: /Appliquer les changements/ }).click();
    const resultat = await envoi;
    expect(resultat.ok(), await resultat.text()).toBe(true);
    expect(resultat.request().postDataJSON().cartes).toMatchObject([{
      type: "deplacer", seance: { id: studio.seances.aChoisir }, apres: { id_creneau: studio.creneaux.lundi[1] },
    }]);
    await page.reload();
    await expect(cible.locator(`[data-seance="${studio.seances.aChoisir}"]`)).toBeVisible({ timeout: 60_000 });
  } finally {
    const apres = await lecture();
    if (apres.id_creneau !== origine.id_creneau) {
      const { date_seance, id_creneau, id_salle, id_user_enseignant, maj } = apres;
      const r = await page.request.post("/api/studio-planification/lots", {
        headers: await enTeteCsrf(page),
        data: { cartes: [{
          id: "retour", objet: "seance", type: "deplacer", origine: "main", forcer: false,
          seance: { id: apres.id_affectation, avant: { date_seance, id_creneau, id_salle, id_user_enseignant, maj } },
          apres: { id_creneau: origine.id_creneau },
        }] },
      });
      expect(r.ok(), await r.text()).toBe(true);
    }
  }
});
