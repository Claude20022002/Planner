/**
 * Outils communs aux parcours de démonstration (lot B-8) : comptes créés par la préparation de la
 * base (serveur.mjs), connexion par le formulaire du site, scan d'un QR d'appel simulé comme
 * l'application mobile (le scan n'existe que dans l'application), et audit axe-core de `main`.
 */
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { expect } = require("@playwright/test");

const API = `http://127.0.0.1:${process.env.PARCOURS_PORT_API || "5001"}/api`;

/** Comptes et séance créés pour ce passage des tests : { motDePasse, admin, enseignante, etudiants, seance } */
const lireDonnees = () => JSON.parse(fs.readFileSync(path.join(__dirname, ".donnees.json"), "utf8"));

/**
 * Se connecte par le formulaire du site, attend la grille des applications, puis ouvre le tableau
 * de bord du rôle. Le champ « Identifiant » accepte aussi l'adresse de ces comptes (VSC-03, Q-3).
 */
const seConnecter = async (page, { email, motDePasse, role, nouveauMotDePasse }) => {
  await page.goto("/connexion");
  await page.getByRole("textbox", { name: "Identifiant" }).fill(email);
  await page.getByRole("textbox", { name: "Mot de passe", exact: true }).fill(motDePasse);
  await page.getByRole("button", { name: "Connexion", exact: true }).click();
  if (nouveauMotDePasse) {
    await expect(page).toHaveURL(/\/changer-mot-de-passe$/);
    await page.getByLabel(/^Mot de passe provisoire/).fill(motDePasse);
    await page.getByLabel(/^Nouveau mot de passe/).fill(nouveauMotDePasse);
    await page.getByLabel(/^Confirmer le nouveau mot de passe/).fill(nouveauMotDePasse);
    await page.getByRole("button", { name: "Enregistrer et continuer" }).click();
  }
  await expect(page).toHaveURL(/\/applications$/, { timeout: 20_000 });
  await page.goto(`/dashboard/${role}`);
};

/**
 * Scanne un code d'appel comme le fait l'application : connexion « mobile » (jeton Bearer), puis
 * envoi du code avec l'identifiant du téléphone, que l'anti-fraude lie au compte. Rend le statut HTTP.
 */
const scannerCommeMobile = async (request, { email, motDePasse, code, appareil }) => {
  const enTetes = { "X-Client": "mobile" };
  const connexion = await request.post(`${API}/auth/login`, { headers: enTetes, data: { email, password: motDePasse } });
  expect(connexion.ok(), `connexion mobile de ${email}`).toBeTruthy();
  const { access_token: jeton } = await connexion.json();
  const scan = await request.post(`${API}/presences/scanner`, {
    headers: { ...enTetes, Authorization: `Bearer ${jeton}`, "X-Appareil": appareil },
    data: { code },
  });
  return scan.status();
};

/**
 * Publie le mois d'une filière aux étudiants, comme le bouton « Publier » de l'EDT du mois : sans
 * cela, les étudiants ne voient aucune séance (décision du 21 octobre 2026). `page` est celle de l'administration.
 */
const publierMois = async (page, { mois, idFiliere }) => {
  const reponse = await page.request.post("/api/agenda/edt-mensuel/publier", { headers: await enTeteCsrf(page), data: { mois, id_filiere: idFiliere } });
  expect(reponse.ok(), `publication de ${mois} : ${await reponse.text()}`).toBeTruthy();
};

/**
 * Supprime par l'API les modules d'un code laissés par un essai arrêté en route : la relance de la
 * CI (retries) et --repeat-each rejouent un parcours sur la même base. `page` est celle de l'administration.
 */
const supprimerModule = async (page, { code, semestre }) => {
  const liste = await page.request.get(`/api/cours?semestre=${semestre}&limit=100`);
  expect(liste.ok(), `liste des modules : ${await liste.text()}`).toBeTruthy();
  for (const { id_cours: id } of (await liste.json()).data.filter((c) => c.code_cours === code)) {
    const reponse = await page.request.delete(`/api/cours/${id}`, { headers: await enTeteCsrf(page) });
    expect(reponse.ok(), `suppression de ${code} : ${await reponse.text()}`).toBeTruthy();
  }
};

/** En-tête CSRF des requêtes d'écriture faites au nom de la session ouverte dans `page`. */
const enTeteCsrf = async (page) => {
  const jeton = await page.request.get("/api/auth/csrf-token");
  const csrf = (await page.context().cookies()).find((c) => c.name === "csrf_token")?.value ?? (await jeton.json()).csrfToken;
  return { "X-CSRF-Token": decodeURIComponent(csrf) };
};

/**
 * Ouvre l'espace de la classe de `seance` (lireDonnees().seance) depuis « Mes classes », par sa carte
 * « Ouvrir <cours> · <groupe> », présente à toute heure. Le bouton « Supports de cours » n'existe que
 * pendant la séance : après 23 h 55, fin de la séance du jour des parcours, il manque
 * (docs/conception/qualite/fix-sondage-minuit.md). Comme ce bouton, arrive sur l'onglet par défaut,
 * même si la carte vise l'appel encore ouvert. Rend { idCours, idGroupe }. `page` est celle de l'enseignante.
 */
const ouvrirClasse = async (page, seance) => {
  await page.goto("/mes-classes");
  await page.getByRole("button", { name: `Ouvrir ${seance.cours} · ${seance.groupe}`, exact: true }).click();
  await expect(page).toHaveURL(/\/mes-classes\/\d+\/\d+(\?onglet=\w+)?$/);
  const [, idCours, idGroupe, onglet] = /\/mes-classes\/(\d+)\/(\d+)(\?onglet=\w+)?$/.exec(page.url());
  if (onglet) await page.goto(`/mes-classes/${idCours}/${idGroupe}`);
  return { idCours, idGroupe };
};

/**
 * Décale une date civile (AAAA-MM-JJ) de n jours, à midi UTC. Même calendrier que `plusJours`
 * (backend/services/presences/apresCoup.js) : pas un instant moins 24 h, qui change de jour au
 * mauvais endroit quand la journée n'a pas 24 heures.
 */
const plusJours = (date, n) => {
  const d = new Date(`${String(date).slice(0, 10)}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

/**
 * Jour de l'école à l'instant de l'appel : GET /api/etablissement, puis `configurerHorloge` et
 * `aujourdhui` de shared/dates.js, chargés par import() (ce fichier est en CommonJS, dates.js en
 * module ES). Le calcul n'est pas recopié.
 */
const jourEcole = async () => {
  const reponse = await fetch(`${API}/etablissement`);
  if (!reponse.ok) throw new Error(`Horloge de l'école illisible (${reponse.status}).`);
  const { horloge } = await reponse.json();
  const { configurerHorloge, aujourdhui } = await import(pathToFileURL(path.join(__dirname, "../../../shared/dates.js")).href);
  if (!configurerHorloge(horloge)) throw new Error("Horloge de l'école illisible.");
  return aujourdhui();
};

/** Veille civile du jour de l'école, au moment de l'appel. */
const hierEcole = async () => plusJours(await jourEcole(), -1);

/**
 * Audit axe-core de `selecteur` (WCAG 2.0 et 2.1, niveaux A et AA). Même appel que
 * monStage.spec.cjs : addScriptTag d'axe-core, puis expect.poll sur window.axe.run.
 */
const verifierAxe = async (page, selecteur = "main") => {
  await page.addScriptTag({ path: require.resolve("axe-core/axe.min.js") });
  await expect
    .poll(() =>
      page.evaluate(async (cible) => {
        const { violations } = await window.axe.run(cible, {
          runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] },
        });
        return violations.map(({ id, nodes }) => {
          const selecteurs = nodes.slice(0, 5).map(({ target }) =>
            (Array.isArray(target) ? target.flat(Infinity) : [target]).join(" "),
          );
          return `${id} : ${selecteurs.join(", ")}`;
        });
      }, selecteur),
    )
    .toEqual([]);
};

module.exports = { lireDonnees, seConnecter, scannerCommeMobile, publierMois, supprimerModule, enTeteCsrf, ouvrirClasse, plusJours, jourEcole, hierEcole, verifierAxe };
