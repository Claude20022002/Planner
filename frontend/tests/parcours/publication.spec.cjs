/**
 * Parcours « publication des changements » : les étudiants voient la version publiée de leur
 * emploi du temps. Un changement en masse (séance écrite à la préparation, sans envoi) attend
 * « Publier les changements ». Une création ou une suppression ponctuelle se voit aussitôt
 * (décision B du 7 décembre).
 * UIX-03, vague 2 (page 12) : l'emploi du temps mensuel, changements en attente, passe l'audit axe-core.
 */
const { test, expect } = require("@playwright/test");
const { lireDonnees, seConnecter, verifierAxe } = require("./outils.cjs");

test.setTimeout(120_000);
test.describe.configure({ mode: "serial" });

/** Requête de l'administration avec son jeton CSRF ; rend le corps de la réponse. */
const envoyer = async (page, methode, url, data) => {
  const jeton = await page.request.get("/api/auth/csrf-token");
  const csrf = (await page.context().cookies()).find((c) => c.name === "csrf_token")?.value ?? (await jeton.json()).csrfToken;
  const reponse = await page.request.fetch(url, { method: methode, headers: { "X-CSRF-Token": decodeURIComponent(csrf) }, data });
  expect(reponse.ok(), `${methode} ${url} : ${await reponse.text()}`).toBeTruthy();
  return reponse.json();
};

/** Les séances que voit l'étudiante dans l'EDT de ce mois (AAAA-MM) pour sa classe. */
const seancesVues = async (page, idGroupe, mois) => {
  const reponse = await page.request.get(`/api/emplois-du-temps/groupe/${idGroupe}/mensuel?mois=${mois}`);
  expect(reponse.ok()).toBeTruthy();
  const edt = await reponse.json();
  return edt.semaines.flatMap((s) => s.jours).flatMap((j) => [...j.matin, ...j.apres_midi]).flatMap((c) => c.id_affectations ?? []);
};

/** Retire la séance même si elle a déjà disparu, pour laisser le jour de publication libre. */
const retirer = async (page, id) => {
  if (!id) return;
  const jeton = await page.request.get("/api/auth/csrf-token");
  const csrf = (await page.context().cookies()).find((c) => c.name === "csrf_token")?.value ?? (await jeton.json()).csrfToken;
  await page.request.fetch(`/api/affectations/${id}`, { method: "DELETE", headers: { "X-CSRF-Token": decodeURIComponent(csrf) } });
};

/** La séance fixe, par son identifiant : une autre séance de la classe peut tomber le même jour. */
const seanceFixeDe = async (page, seanceFixe) => {
  const reponse = await page.request.get(`/api/affectations/${seanceFixe.id}`);
  expect(reponse.ok(), `séance fixe ${seanceFixe.id} : ${reponse.status()}`).toBeTruthy();
  return reponse.json();
};

test("un changement en masse attend « Publier les changements »", async ({ browser }) => {
  const { admin, etudiants, motDePasse, seanceFixe, seanceNonPubliee, jourPublication } = lireDonnees();
  const mois = jourPublication.slice(0, 7);
  const adm = await (await browser.newContext()).newPage();
  await seConnecter(adm, { email: admin.email, motDePasse, role: "admin" });
  const etu = await (await browser.newContext()).newPage();
  await seConnecter(etu, { email: etudiants[0].email, motDePasse, role: "etudiant" });
  const fixe = await seanceFixeDe(adm, seanceFixe);

  try {
    expect(await seancesVues(etu, fixe.id_groupe, mois)).not.toContain(seanceNonPubliee);
    await adm.goto(`/emploi-du-temps/mensuel?groupe=${fixe.id_groupe}&mois=${mois}`);
    const alerte = adm.getByRole("alert").filter({ hasText: "Changements non publiés" });
    await expect(alerte.getByRole("button", { name: `${seanceFixe.groupe} · 1 changement` })).toBeVisible();
    await verifierAxe(adm);
    await alerte.getByRole("button", { name: "Publier les changements" }).click();
    await adm.getByRole("dialog").getByRole("button", { name: "Publier les changements" }).click();
    await expect(adm.getByText("Les étudiants voient la version à jour.")).toBeVisible();
    expect(await seancesVues(etu, fixe.id_groupe, mois)).toContain(seanceNonPubliee);
  } finally {
    await retirer(adm, seanceNonPubliee);
  }
});

test("une création et une suppression ponctuelles se voient aussitôt", async ({ browser }) => {
  const { admin, etudiants, motDePasse, seanceFixe, jourPublication } = lireDonnees();
  const mois = jourPublication.slice(0, 7);
  const adm = await (await browser.newContext()).newPage();
  await seConnecter(adm, { email: admin.email, motDePasse, role: "admin" });
  const etu = await (await browser.newContext()).newPage();
  await seConnecter(etu, { email: etudiants[0].email, motDePasse, role: "etudiant" });
  const fixe = await seanceFixeDe(adm, seanceFixe);
  let ajoutee;

  try {
    ({ affectation: ajoutee } = await envoyer(adm, "POST", "/api/affectations", {
      date_seance: jourPublication,
      id_cours: fixe.id_cours,
      id_groupe: fixe.id_groupe,
      id_user_enseignant: fixe.id_user_enseignant,
      id_salle: fixe.id_salle,
      id_creneau: fixe.id_creneau,
    }));
    expect(await seancesVues(etu, fixe.id_groupe, mois)).toContain(ajoutee.id_affectation);
    await adm.goto(`/emploi-du-temps/mensuel?groupe=${fixe.id_groupe}&mois=${mois}`);
    await expect(adm.getByText("Les étudiants voient la version à jour.")).toBeVisible();
    await expect(adm.getByRole("alert").filter({ hasText: "Changements non publiés" })).toHaveCount(0);
    await envoyer(adm, "DELETE", `/api/affectations/${ajoutee.id_affectation}`);
    expect(await seancesVues(etu, fixe.id_groupe, mois)).not.toContain(ajoutee.id_affectation);
    await adm.reload();
    await expect(adm.getByText("Les étudiants voient la version à jour.")).toBeVisible();
  } finally {
    await retirer(adm, ajoutee?.id_affectation);
  }
});
