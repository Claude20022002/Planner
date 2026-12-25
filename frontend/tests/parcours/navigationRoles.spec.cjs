/**
 * Navigation par rôle (ADM-01 lot d, plan § 8, Q10). Pour chaque rôle seul, un compte fictif : la session
 * est celle de l'administration du seed, mais /api/auth/me rend les rôles et les droits que la matrice
 * donne à ce rôle (comptesFictifs.mjs). On vérifie la grille (bonnes tuiles, propriétaire en tête),
 * l'ouverture de l'application principale, et qu'une page d'un autre rôle montre le message de Q4 sans
 * lire ses données. Puis le compte `admin` réel du seed (huit rôles du personnel) : chaque entrée du menu
 * de l'administration d'avant le lot d est atteinte. Le serveur décide toujours : ici, on teste ce que le
 * site montre. Les comptes réels par rôle viennent avec le lot e.
 */
const { test, expect } = require('@playwright/test');
const { lireDonnees, seConnecter, verifierAxe } = require('./outils.cjs');

const TITRES = {
  systeme: 'Administration système', direction: 'Direction', scolarite: 'Scolarité', pedagogie: 'Pédagogie',
  planification: 'Planification', salles: 'Salles', comptabilite: 'Comptabilité', enseignant: 'Espace enseignant',
  bibliotheque: 'Bibliothèque', etudiant: 'Portail étudiant', vie_scolaire: 'Vie scolaire', observation: 'Observation',
};

/**
 * Grille attendue de chaque rôle seul, Bibliothèque de l'école fermée (calculée par la matrice et le
 * catalogue le 24 déc., voir aussi backend/tests/unit/droitsDuSite.test.js), et adresse de sa première tuile.
 */
const GRILLES = {
  admin_systeme: { tuiles: ['systeme', 'direction'], arrivee: '/gestion/utilisateurs' },
  direction: { tuiles: ['direction', 'scolarite', 'pedagogie', 'planification', 'salles'], arrivee: '/dashboard/admin' },
  scolarite: { tuiles: ['scolarite', 'pedagogie', 'planification'], arrivee: '/gestion/etudiants' },
  resp_pedagogique: { tuiles: ['pedagogie', 'bibliotheque', 'direction', 'scolarite', 'planification', 'enseignant'], arrivee: '/gestion/filieres' },
  resp_planification: { tuiles: ['planification', 'direction', 'scolarite', 'pedagogie', 'salles'], arrivee: '/gestion/emplois-du-temps' },
  resp_salles: { tuiles: ['salles', 'direction', 'scolarite', 'planification'], arrivee: '/gestion/campus' },
  comptabilite: { tuiles: ['comptabilite'], arrivee: '/gestion/suivi' },
  enseignant: { tuiles: ['enseignant', 'bibliotheque'], arrivee: '/dashboard/enseignant' },
  intervenant: { tuiles: ['enseignant', 'bibliotheque'], arrivee: '/dashboard/enseignant' },
  etudiant: { tuiles: ['etudiant', 'bibliotheque'], arrivee: '/dashboard/etudiant' },
  vie_scolaire: { tuiles: ['vie_scolaire', 'scolarite', 'planification', 'enseignant'], arrivee: '/gestion/signalements-presence' },
  observateur: { tuiles: ['observation', 'pedagogie', 'planification'], arrivee: '/gestion/emplois-du-temps' },
};

/** Page d'un autre rôle : la gestion des comptes, sauf pour l'administrateur système (les étudiants). */
const pageFermee = (role) => (role === 'admin_systeme' ? '/gestion/etudiants' : '/gestion/utilisateurs');
/** Les données que ces deux pages liraient si elles s'ouvraient. */
const DONNEES_FERMEES = /\/api\/(?:users|etudiants)(?:[/?]|$)/;

/** Menu de l'administration d'avant le lot d : 29 entrées (plan, § 1 ; droitsDuSite.test.js). */
const MENU_D_AVANT = ['/dashboard/admin', '/annonces', '/offres-stage', '/conventions-stage', '/gestion/preparation',
  '/gestion/emplois-du-temps', '/gestion/demandes-report', '/gestion/conflits', '/gestion/generation-automatique',
  '/gestion/imprevus', '/reservations', '/gestion/examens', '/gestion/suivi', '/gestion/signalements-presence',
  '/statistiques', '/gestion/filieres', '/gestion/groupes', '/gestion/cours', '/gestion/enseignements',
  '/gestion/utilisateurs', '/gestion/journal-securite', '/gestion/enseignants', '/gestion/etudiants',
  '/gestion/calendrier', '/gestion/campus', '/gestion/salles', '/gestion/creneaux', '/gestion/configuration',
  '/gestion/identite'];

const grille = (page) => page.getByRole('navigation', { name: 'Applications disponibles' });
const nomsDesTuiles = (page) => grille(page).locator('.nom-application').allTextContents();
const filAriane = (page) => page.getByRole('navigation', { name: 'Applications', exact: true });
const refus = (page) => page.getByRole('heading', { name: 'Vous n’avez pas accès à cette page', exact: true });

let session;
test.beforeAll(async ({ browser, baseURL }) => {
  // Le premier passage compile le site à la demande (Vite) : la connexion peut dépasser 30 s
  test.setTimeout(90_000);
  const contexte = await browser.newContext({ baseURL });
  const { admin, motDePasse } = lireDonnees();
  await seConnecter(await contexte.newPage(), { email: admin.email, motDePasse, role: 'admin' });
  session = await contexte.storageState();
  await contexte.close();
});

/** Une page ouverte avec la session de l'administration, où /api/auth/me rend le compte fictif du rôle. */
const ouvrirEnTantQue = async (browser, baseURL, role) => {
  const { compteFictif } = await import('./comptesFictifs.mjs');
  const fictif = compteFictif(role);
  const contexte = await browser.newContext({ baseURL, storageState: session });
  const page = await contexte.newPage();
  await page.route('**/api/auth/me', async (route) => {
    const reponse = await route.fetch();
    const corps = await reponse.json();
    await route.fulfill({ response: reponse, json: { ...corps, user: { ...corps.user, ...fictif } } });
  });
  return { contexte, page };
};

for (const [role, attendu] of Object.entries(GRILLES)) {
  test(`${role} seul : sa grille, son application et le message des pages des autres`, async ({ browser, baseURL }) => {
    const { contexte, page } = await ouvrirEnTantQue(browser, baseURL, role);
    try {
      await page.goto('/applications');
      await expect(grille(page).locator('[data-tuile-application]')).toHaveCount(attendu.tuiles.length);
      expect(await nomsDesTuiles(page)).toEqual(attendu.tuiles.map((id) => TITRES[id]));
      await verifierAxe(page);

      // L'application principale (la première tuile) s'ouvre sur sa première rubrique, et le fil la nomme
      await grille(page).getByRole('link', { name: TITRES[attendu.tuiles[0]], exact: true }).click();
      await expect(page).toHaveURL(new RegExp(`${attendu.arrivee}$`));
      await expect(filAriane(page).getByRole('link', { name: TITRES[attendu.tuiles[0]], exact: true })).toBeVisible();
      await expect(refus(page)).toHaveCount(0);

      // Une page d'un autre rôle : le message de Q4, et aucune de ses données n'est demandée
      const lues = [];
      page.on('request', (requete) => { if (DONNEES_FERMEES.test(requete.url())) lues.push(requete.url()); });
      await page.goto(pageFermee(role));
      await expect(refus(page)).toBeVisible();
      await verifierAxe(page);
      expect(lues).toEqual([]);
      await page.getByRole('button', { name: 'Retour aux applications', exact: true }).click();
      await expect(page).not.toHaveURL(new RegExp(`${pageFermee(role)}$`));
      await expect(refus(page)).toHaveCount(0);
    } finally {
      await contexte.close();
    }
  });
}

test('compte admin réel du seed : neuf tuiles et chaque entrée du menu d’avant atteinte', async ({ browser, baseURL }) => {
  test.setTimeout(240_000);
  const contexte = await browser.newContext({ baseURL, storageState: session });
  try {
    const page = await contexte.newPage();
    await page.goto('/applications');
    // Les huit rôles du personnel : leurs applications d'abord, puis l'Espace enseignant (Mes classes, par
    // presences.saisir de la vie scolaire). Comptabilité n'a pas de tuile : le suivi est déjà dans Pédagogie.
    const tuiles = ['systeme', 'direction', 'scolarite', 'pedagogie', 'planification', 'salles', 'bibliotheque', 'vie_scolaire', 'enseignant'];
    await expect(grille(page).locator('[data-tuile-application]')).toHaveCount(tuiles.length);
    expect(await nomsDesTuiles(page)).toEqual(tuiles.map((id) => TITRES[id]));

    const fermees = [];
    for (const adresse of MENU_D_AVANT) {
      await page.goto(adresse);
      // Le fil nomme l'application de la page : la route est ouverte et la page est rangée dans une application
      await expect(filAriane(page).getByRole('link').nth(1), adresse).toBeVisible();
      if (await refus(page).count()) fermees.push(adresse);
    }
    expect(fermees).toEqual([]);
  } finally {
    await contexte.close();
  }
});
