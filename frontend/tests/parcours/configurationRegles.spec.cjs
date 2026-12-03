/**
 * Configuration de l'école, onglet « Règles de génération » (ADM-02c, MOT-13c) : onglet par défaut, profil,
 * liste « Déjà pris en compte », couper une règle, assistant (refus sous le champ, contrôle de place en
 * avertissement, jamais en refus), retrait d'une contrainte, anglais sur téléphone, accessibilité.
 * La base est partagée avec les parcours qui suivent (génération) : chaque test rend les choix des règles,
 * les contraintes et les réglages tels qu'il les a trouvés (afterEach, vérifié).
 */
const { test, expect } = require('@playwright/test');
const { lireDonnees, seConnecter, enTeteCsrf } = require('./outils.cjs');

test.describe.configure({ timeout: 120_000 });

const TROUS = { id: 'HOR.REGLE.TROUS', nom: 'Éviter les trous' };
const PLAGE_API = { gabarit: 'plage_a_eviter', cibles: [{ type: 'ecole', id: null }], parametres: { jours: ['samedi'], debut: '14:00', fin: '18:00' }, nature: 'souhait', insistance: 'normal' };
const PHRASE_API = 'Éviter les cours pour toute l\'école le samedi, de 14 h à 18 h.';

async function verifierAccessibilite(page, selecteur = 'main') {
  await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
  const violations = await page.evaluate(async (selecteur) => {
    const { violations } = await window.axe.run(selecteur, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } });
    return violations.map(({ id, nodes }) => ({ id, cibles: nodes.map(({ target }) => target) }));
  }, selecteur);
  expect(violations, 'Violations WCAG A/AA dans ' + selecteur).toEqual([]);
}

const lire = async (page, chemin) => (await page.request.get(chemin)).json();
// La vérification avec une période construit le problème de la période : elle prend quelques secondes
const VERIFICATION = { timeout: 30_000 };
// Les éléments qui dépassent à droite de l'écran (aucun attendu) : leur nom dit lequel corriger
const debordants = (page) =>
  page.evaluate(() =>
    [...document.querySelectorAll('main *')]
      .filter((e) => e.getBoundingClientRect().right > innerWidth + 1)
      .slice(0, 5)
      .map((e) => `${e.tagName.toLowerCase()}.${String(e.className).split(' ').slice(0, 2).join('.')} « ${(e.textContent ?? '').trim().slice(0, 40)} »`)
  );
// Ce qu'un test doit rendre : choix des règles, contraintes en vigueur, cinq réglages
const etat = async (page) => {
  const reglages = await lire(page, '/api/moteur/reglages');
  const { contraintes } = await lire(page, '/api/moteur/contraintes');
  return {
    version_courante: reglages.version_courante,
    choix: Object.fromEntries(reglages.regles.map((r) => [r.id, r.choix])),
    contraintes: contraintes.map((c) => c.id_contrainte),
    reglages: reglages.reglages.map(({ id, valeur, origine }) => ({ id, valeur, origine })),
  };
};

let depart = null;

const seConnecterAdmin = async (page) => {
  const { admin, motDePasse } = lireDonnees();
  await seConnecter(page, { email: admin.email, motDePasse, role: 'admin' });
  depart = await etat(page);
};

const ouvrir = async (page) => {
  await seConnecterAdmin(page);
  await page.goto('/gestion/configuration');
  await expect(page.getByRole('region', { name: 'Déjà pris en compte' })).toBeVisible();
};

/**
 * Abandonne les brouillons créés ; annule, de la plus récente à la plus ancienne, les versions appliquées
 * depuis le départ qui changent des réglages ou des règles ; retire enfin, en une version, les contraintes
 * en vigueur qui n'y étaient pas au départ. Les versions de contraintes ne s'annulent pas : annuler l'ajout
 * d'une contrainte qu'une version plus récente a retirée est refusé (VERSION_PLUS_RECENTE), même si
 * cette version a été annulée depuis.
 */
const remettre = async (page) => {
  const enTetes = await enTeteCsrf(page);
  const versions = (await lire(page, '/api/moteur/versions')).filter((v) => v.id_version > depart.version_courante).sort((a, b) => b.id_version - a.id_version);
  for (const v of versions) {
    if (v.statut === 'brouillon') await page.request.post(`/api/moteur/versions/${v.id_version}/abandonner`, { headers: enTetes });
    else if (v.statut === 'appliquee' && !v.annulee_par && !v.annule_version && v.nb_reglages > 0) {
      const r = await page.request.post(`/api/moteur/versions/${v.id_version}/annuler`, { headers: enTetes });
      expect(r.ok(), `remise en état, version ${v.id_version} : ${await r.text()}`).toBeTruthy();
    }
  }
  const { contraintes } = await lire(page, '/api/moteur/contraintes');
  const enTrop = contraintes.map((c) => c.id_contrainte).filter((id) => !depart.contraintes.includes(id));
  if (enTrop.length) {
    const { version_courante } = await lire(page, '/api/moteur/reglages');
    const r = await page.request.post('/api/moteur/versions', { headers: enTetes, data: { libelle: 'Remise en état des parcours', retirer: enTrop, appliquer: true, base: version_courante } });
    expect(r.ok(), `remise en état des contraintes : ${await r.text()}`).toBeTruthy();
  }
  const remis = await etat(page);
  expect({ choix: remis.choix, contraintes: remis.contraintes, reglages: remis.reglages }).toEqual({ choix: depart.choix, contraintes: depart.contraintes, reglages: depart.reglages });
};

test.beforeEach(() => {
  depart = null;
});

test.afterEach(async ({ page }) => {
  if (depart) await remettre(page);
});

test('onglet par défaut, profil, liste « Déjà pris en compte », accessibilité, deux clics jusqu’à un choix', async ({ page }) => {
  await seConnecterAdmin(page);
  const profil = await lire(page, '/api/moteur/contraintes/profil');
  await page.goto('/applications');
  await page.getByRole('navigation', { name: 'Applications disponibles' }).getByRole('link', { name: 'Établissement', exact: true }).click();
  // Depuis le menu (EP-2, critère 7) : l'entrée « Configuration », puis le choix d'une règle
  await page.getByRole('navigation', { name: 'Menu', exact: true }).getByText('Configuration', { exact: true }).click();
  await expect(page.getByRole('tab', { name: 'Règles de génération' })).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('heading', { name: /^Profil de l’école : / })).toBeVisible();
  const liste = page.getByRole('region', { name: 'Déjà pris en compte' });
  await expect(liste.getByRole('listitem')).toHaveCount(profil.regles.length);
  const conflit = liste.getByRole('listitem').filter({ hasText: 'Un groupe n’a qu’une séance à la fois' });
  await expect(conflit.getByText('Fixée par Planner')).toBeVisible();
  await expect(liste.getByRole('listitem').filter({ hasText: 'Créneaux préférés' }).getByText('Réglée par chaque enseignant')).toBeVisible();
  await expect(liste.getByRole('group', { name: `Importance de la règle · ${TROUS.nom}` })).toBeVisible();
  await verifierAccessibilite(page);
});

test('couper une règle : brouillon, aperçu, appliquer', async ({ page }) => {
  await ouvrir(page);
  const avant = depart.choix[TROUS.id];
  const [cible, motAvant, motApres] = avant === 'coupee' ? ['normal', 'Coupée', 'Normal'] : ['coupee', { peu: 'Peu', normal: 'Normal', beaucoup: 'Beaucoup', particulier: 'Réglage particulier' }[avant], 'Coupée'];
  const groupe = page.getByRole('group', { name: `Importance de la règle · ${TROUS.nom}` });
  await groupe.getByRole('button', { name: motApres, exact: true }).click();
  await expect(page.getByText('1 changement', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Voir l’aperçu' }).click();
  const fenetre = page.getByRole('dialog', { name: 'Aperçu des changements' });
  await expect(fenetre.getByRole('heading', { name: TROUS.nom })).toBeVisible();
  await expect(fenetre.getByText(`Avant : ${motAvant} → Après : ${motApres}`)).toBeVisible();
  await expect(fenetre.getByText('S’applique à la prochaine génération.')).toBeVisible();
  await fenetre.getByRole('button', { name: 'Appliquer' }).click();
  await expect(fenetre).toBeHidden();
  await expect(groupe.getByRole('button', { name: motApres, exact: true })).toHaveAttribute('aria-pressed', 'true');
  expect((await etat(page)).choix[TROUS.id]).toBe(cible);
});

test('assistant : refus sous le champ, puis manque de place en avertissement ; « Appliquer » reste permis', async ({ page }) => {
  await ouvrir(page);
  await page.getByRole('button', { name: 'Ajouter une contrainte' }).click();
  const assistant = page.getByRole('dialog', { name: 'Ajouter une contrainte' });
  await assistant.getByRole('radio', { name: /^Plage interdite/ }).check();
  await assistant.getByRole('combobox', { name: 'Groupes' }).fill('4A GEN');
  await page.getByRole('option', { name: '4A GEN', exact: true }).click();
  for (const jour of ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi']) await assistant.getByRole('checkbox', { name: jour, exact: true }).check();
  await assistant.getByLabel('De', { exact: true }).fill('20:00');
  await assistant.getByLabel('À', { exact: true }).fill('08:00');
  await assistant.getByRole('button', { name: 'Vérifier' }).click();
  await expect(assistant.getByText('L’heure de fin doit venir après l’heure de début.')).toBeVisible(VERIFICATION);
  await expect(assistant.getByRole('button', { name: 'Ajouter au brouillon' })).toBeDisabled();

  await assistant.getByLabel('De', { exact: true }).fill('08:00');
  await assistant.getByLabel('À', { exact: true }).fill('20:00');
  const phrase = 'Pas de cours pour le groupe 4A GEN le lundi, le mardi, le mercredi, le jeudi, le vendredi et le samedi, de 8 h à 20 h.';
  await expect(assistant.getByText(phrase)).toBeVisible();
  await assistant.getByRole('combobox', { name: 'Période du contrôle de place' }).click();
  await page.getByRole('option', { name: 'S2 · 2026-2027' }).click();
  await assistant.getByRole('button', { name: 'Vérifier' }).click();
  await expect(assistant.getByText('Contrôle de place', { exact: true })).toBeVisible(VERIFICATION);
  await expect(assistant.getByText(/créneaux nécessaires par semaine, il en reste \d+ à cause de « Pas de cours pour le groupe 4A GEN/)).toBeVisible();
  await assistant.getByRole('button', { name: 'Ajouter au brouillon' }).click();
  await expect(assistant).toBeHidden();
  await expect(page.getByText('Ajoutée dans le brouillon')).toBeVisible();

  await page.getByRole('button', { name: 'Voir l’aperçu' }).click();
  const fenetre = page.getByRole('dialog', { name: 'Aperçu des changements' });
  await expect(fenetre.getByText(`Ajoutée : ${phrase}`)).toBeVisible();
  await expect(fenetre.getByText(/créneaux nécessaires par semaine/)).toBeVisible(VERIFICATION);
  // Un avertissement, jamais un refus (réponse 14) ; rien n'est appliqué, pour ne pas gêner la génération qui suit
  await expect(fenetre.getByRole('button', { name: 'Appliquer' })).toBeEnabled();
  await fenetre.getByRole('button', { name: 'Retour au brouillon' }).click();
  await page.getByRole('button', { name: 'Tout effacer' }).click();
  await expect(page.getByText('Ajoutée dans le brouillon')).toHaveCount(0);
});

test('retirer une contrainte en vigueur ; l’historique le dit', async ({ page }) => {
  await seConnecterAdmin(page);
  const creee = await page.request.post('/api/moteur/versions', { headers: await enTeteCsrf(page), data: { libelle: 'Parcours des règles', contraintes: [PLAGE_API], appliquer: true, base: depart.version_courante } });
  expect(creee.ok(), await creee.text()).toBeTruthy();
  await page.goto('/gestion/configuration');
  const ligne = page.getByRole('region', { name: 'Contraintes de l’école' }).getByRole('listitem').filter({ hasText: PHRASE_API });
  await expect(ligne).toBeVisible();
  await ligne.getByRole('button', { name: 'Retirer', exact: true }).click();
  await expect(ligne.getByText('Retirée dans le brouillon')).toBeVisible();
  await page.getByRole('button', { name: 'Voir l’aperçu' }).click();
  const fenetre = page.getByRole('dialog', { name: 'Aperçu des changements' });
  await expect(fenetre.getByText(`Retirée : ${PHRASE_API}`)).toBeVisible();
  await fenetre.getByRole('button', { name: 'Appliquer' }).click();
  await expect(fenetre).toBeHidden();
  await expect(page.getByText(PHRASE_API, { exact: true })).toHaveCount(0);

  await page.getByRole('tab', { name: 'Historique' }).click();
  await page.getByRole('listitem').filter({ hasText: '1 contrainte retirée' }).first().getByRole('button', { name: 'Voir le détail' }).click();
  await expect(page.getByText(`Retirée : ${PHRASE_API}`)).toBeVisible();
});

test('en anglais, à 390 px, thème sombre : règles, phrase de l’assistant, accessibilité, sans défilement horizontal', async ({ page }) => {
  await seConnecterAdmin(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => (localStorage.setItem('hp.lang', 'en'), localStorage.setItem('themeMode', 'dark')));
  await page.goto('/gestion/configuration');
  await expect(page.getByRole('tab', { name: 'Generation rules' })).toHaveAttribute('aria-selected', 'true');
  const liste = page.getByRole('region', { name: 'Already taken into account' });
  await expect(liste.getByText('One session at a time per group')).toBeVisible();
  await verifierAccessibilite(page);
  expect(await debordants(page)).toEqual([]);

  await page.getByRole('button', { name: 'Add a constraint' }).click();
  const assistant = page.getByRole('dialog', { name: 'Add a constraint' });
  await assistant.getByRole('radio', { name: /^Blocked time/ }).check();
  await assistant.getByRole('combobox', { name: 'Groups' }).fill('4A GEN');
  await page.getByRole('option', { name: '4A GEN', exact: true }).click();
  await assistant.getByRole('checkbox', { name: 'Monday', exact: true }).check();
  await assistant.getByLabel('From', { exact: true }).fill('08:00');
  await assistant.getByLabel('To', { exact: true }).fill('10:00');
  await expect(assistant.getByText('No sessions for group 4A GEN on Monday, from 8:00 to 10:00.')).toBeVisible();
  await expect(page.locator('.MuiDialog-container').filter({ has: assistant })).toHaveCSS('opacity', '1');
  await verifierAccessibilite(page, '[role="dialog"]');
  await assistant.getByRole('button', { name: 'Close' }).click();
  await page.evaluate(() => (localStorage.setItem('hp.lang', 'fr'), localStorage.setItem('themeMode', 'light')));
});
