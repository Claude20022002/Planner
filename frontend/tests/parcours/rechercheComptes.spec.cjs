/**
 * Parcours « chercher une personne » (fix-recherche-comptes) : sur les pages Utilisateurs et
 * Étudiants, la recherche passe par le serveur et trouve une personne qui n'est pas sur la page
 * affichée ; le compteur dit le total trouvé ; le tri des comptes range toute la liste.
 * Rien n'est créé : les comptes sont ceux des données des parcours.
 */
const { test, expect } = require("@playwright/test");
const { lireDonnees, seConnecter } = require("./outils.cjs");

test.setTimeout(90_000);

/** Passe la liste à 5 lignes par page et attend la réponse du serveur. */
const cinqParPage = async (page) => {
  const charge = page.waitForResponse((r) => /\/api\/(users|etudiants)\?/.test(r.url()) && r.url().includes("limit=5"));
  await page.getByRole("combobox", { name: /par page/i }).click();
  await page.getByRole("option", { name: "5", exact: true }).click();
  await charge;
};

/** Tape une recherche et attend la requête qui la porte. */
const chercher = async (page, libelle, texte) => {
  const charge = page.waitForResponse((r) => r.url().includes(`q=${encodeURIComponent(texte)}`));
  await page.getByRole("searchbox", { name: libelle }).fill(texte);
  return charge;
};

test("Utilisateurs : la recherche trouve un compte hors de la première page, le tri range toute la liste", async ({ page }) => {
  const { admin, motDePasse, enseignante } = lireDonnees();
  await seConnecter(page, { email: admin.email, motDePasse, role: "admin" });
  await page.goto("/gestion/utilisateurs");
  await cinqParPage(page);

  // L'enseignante est l'un des premiers comptes créés : la liste va du plus récent au plus ancien
  const ligne = page.getByRole("row").filter({ hasText: enseignante.email });
  await expect(ligne).toHaveCount(0);
  await chercher(page, "Rechercher un utilisateur…", enseignante.nom);
  await expect(ligne).toBeVisible();
  await expect(page.getByRole("status").filter({ hasText: /^1 résultat$/ })).toBeVisible();
  await expect(page.getByText("Recherche dans la page actuelle")).toHaveCount(0);

  // Aucune correspondance : « Aucun résultat », pas une liste vide à remplir
  await chercher(page, "Rechercher un utilisateur…", "zzz-personne");
  await expect(page.getByText("Aucun résultat")).toBeVisible();
  await expect(page.getByText("Aucune personne enregistrée")).toHaveCount(0);

  // Tri par nom, sans recherche : demandé au serveur, sur toute la liste
  const listeEntiere = page.waitForResponse((r) => r.url().includes("/api/users?") && !r.url().includes("q="));
  await page.getByRole("searchbox", { name: "Rechercher un utilisateur…" }).fill("");
  await listeEntiere;
  const trie = page.waitForResponse((r) => r.url().includes("tri=nom") && r.url().includes("sens=asc"));
  await page.getByRole("button", { name: "Nom", exact: true }).click();
  expect((await trie).ok()).toBe(true);
});

test("Étudiants : la recherche trouve un étudiant hors de la première page", async ({ page }) => {
  const { admin, motDePasse } = lireDonnees();
  await seConnecter(page, { email: admin.email, motDePasse, role: "admin" });
  await page.goto("/gestion/etudiants");
  await cinqParPage(page);

  // Rania Kettani, créée après les huit étudiants de la classe : son numéro n'est pas sur la première
  // page. Recherche par le prénom : un autre Kettani existe dans les données d'IIIA
  const ligne = page.getByRole("row").filter({ hasText: "Rania" });
  await expect(ligne).toHaveCount(0);
  await chercher(page, "Rechercher un étudiant…", "Rania");
  await expect(ligne).toBeVisible();
  await expect(page.getByRole("status").filter({ hasText: /^1 résultat$/ })).toBeVisible();
});
