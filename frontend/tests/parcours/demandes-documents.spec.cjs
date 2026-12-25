// DOC-03 : parcours du site avec l’API simulée, et assertions sur le contrat envoyé ; audit axe-core par rôle (UIX-03).
const { test, expect } = require('@playwright/test');
const { verifierAxe } = require('./outils.cjs');
const axe = require.resolve('axe-core/axe.min.js');

const DROIT = 'documents.demandes.delivrer';
const BASE = '**/api/demandes-documents';
const DATE = '2099-03-15T10:00:00.000Z';

// Rôles d'ADM-01 de chaque compte simulé : depuis le lot d, le site garde /documents par user.roles et user.droits,
// plus par la valeur d'ancien modèle `role` (gardée ici pour les onglets du portail)
const ROLES = { etudiant: ['etudiant'], enseignant: ['enseignant'], admin: ['scolarite'], personnel: ['scolarite'] };

async function preparer(page, role, droits = []) {
  await page.route('**/api/**', (route) => route.fulfill({ json: { data: [] } }));
  await page.route('**/api/etablissement', (route) => route.fulfill({
    json: { nom: 'École fictive', nom_court: 'École fictive', produit: 'Planner' },
  }));
  await page.route('**/api/auth/me', (route) => route.fulfill(role ? {
    json: { user: { id_user: 42, role, roles: ROLES[role] ?? [], droits, nom: 'Fictif', prenom: 'Compte' } },
  } : { status: 401, json: { code: 'NON_AUTHENTIFIE' } }));
  await page.route('**/api/auth/csrf-token', (route) => route.fulfill({ json: { csrfToken: 'test-local' } }));
}

const auditer = async (page) => { await expect(page.locator('main .MuiSkeleton-root')).toHaveCount(0); await verifierAxe(page); };
for (const [role, droits, libelle] of [
  // Le compte admin repris délivre par la scolarité (documents.demandes.delivrer)
  ['admin', [DROIT], 'Délivrer'],
  ['etudiant', [], 'Mes demandes'],
  ['personnel', [DROIT], 'Enregistrer une demande au guichet'],
]) {
  test('accès aux documents pour ' + role, async ({ page }) => {
    await preparer(page, role, droits);
    await page.goto('/documents');
    await expect(page).toHaveURL(/\/documents$/);
    if (role === 'personnel') await expect(page.getByRole('button', { name: libelle })).toBeVisible();
    else await expect(page.getByRole('tab', { name: libelle, exact: true })).toBeVisible();
    await auditer(page);
  });
}

test('un enseignant ouvre Mes documents', async ({ page }) => {
  await preparer(page, 'enseignant');
  await page.route('**/api/demandes-documents/catalogue/enseignant', (route) => route.fulfill({
    json: { data: [{ code: 'attestation_travail' }, { code: 'demande_libre' }], creation_active: true },
  }));
  await page.goto('/documents');
  await expect(page).toHaveURL(/\/documents$/);
  await expect(page.getByRole('button', { name: 'Demander un document' })).toBeVisible();
  await auditer(page);
});

test('une alerte conserve la destination au login et un détail étranger reste inaccessible', async ({ page }) => {
  await preparer(page, null);
  await page.goto('/demandes/92');
  await expect(page).toHaveURL(/\/connexion\?next=%2Fdemandes%2F92$/);
  await preparer(page, 'etudiant');
  await page.route(BASE + '/92', (route) => route.fulfill({ status: 404, json: { code: 'INTROUVABLE' } }));
  await page.goto('/demandes/92');
  await expect(page.getByText('Cette demande ou ce document n’est plus accessible.')).toBeVisible();
});

test('file, réglages, PDF, reprise, guichet, frais et choix du semestre', async ({ page }) => {
  await preparer(page, 'admin', [DROIT]);
  const d = {
    id: 29, code_catalogue: 'convention_stage', etat: 'envoyee', cree_le: DATE,
    etudiant: { nom: 'Fictif', prenom: 'Élève' },
  };
  let impose = false;
  let choix;
  await page.route(BASE + '?*', (route) => route.fulfill({ json: { data: [d] } }));
  await page.route(BASE + '/29', (route) => route.fulfill({ json: { ...d, exige_reglement_frais: impose, etapes: [{ etat: d.etat, le: DATE }] } }));
  await page.route(BASE + '/catalogue/reglages', (route) => route.fulfill({ json: {
    data: ['convention_stage', 'attestation_inscription', 'attestation_scolarite', 'homologation', 'bulletin', 'attestation_reussite']
      .map((code_catalogue) => ({ code_catalogue, exige_reglement_frais: code_catalogue === 'convention_stage' && impose })),
  } }));
  await page.route(BASE + '/catalogue/reglages/convention_stage', async (route) => {
    impose = route.request().postDataJSON().exige_reglement_frais;
    await route.fulfill({ json: { exige_reglement_frais: impose } });
  });
  await page.route(/\/api\/demandes-documents\/29\/[^/]+$/, async (route) => {
    const geste = new URL(route.request().url()).pathname.split('/').pop();
    switch (geste) {
      case 'prendre':
      case 'reprendre':
      case 'debloquer':
        d.etat = 'en_cours';
        d.mode_delivrance = null;
        break;
      case 'bloquer':
        expect(route.request().postDataJSON()).toEqual({ motif: 'frais' });
        d.etat = 'bloquee';
        break;
      case 'delivrer': {
        if (d.code_catalogue === 'bulletin') {
          choix = route.request().postDataJSON().id_contexte;
          if (!choix) return route.fulfill({ status: 409, json: {
            code: 'BULLETIN_CONTEXTE_REQUIS',
            semestres: [{ id_contexte: 9, libelle: 'S1 · 2099' }, { id_contexte: 14, libelle: 'S2 · 2099' }],
          } });
          d.mode_delivrance = 'genere';
        } else if (route.request().headers()['content-type'] === 'application/pdf') {
          expect(new URL(route.request().url()).searchParams.get('nom')).toBe('attestation.pdf');
          expect(route.request().postData()).toBe('%PDF-1.7');
          d.mode_delivrance = 'fichier';
        } else {
          expect(route.request().postDataJSON()).toEqual({ mode: 'guichet', frais_regles: true });
          d.mode_delivrance = 'guichet';
        }
        d.etat = 'prete';
        break;
      }
    }
    await route.fulfill({ json: d });
  });

  const ouvrir = () => page.getByRole('button', { name: /^Ouvrir la demande / }).click();
  const action = (nom) => page.getByRole('dialog').getByRole('button', { name: nom, exact: true }).click();
  const selection = async (label, option) => {
    await page.getByRole('dialog').getByRole('combobox', { name: label }).click();
    await page.getByRole('option', { name: option }).click();
  };
  await page.goto('/documents');
  await ouvrir();
  await action('Prendre en charge');
  await action('Prendre en charge');
  await expect(page.getByRole('status').filter({ hasText: 'En cours' })).toBeVisible();

  await ouvrir();
  await action('Délivrer');
  await selection('Mode de délivrance', 'Déposer un PDF');
  await page.getByLabel('Fichier PDF (20 Mio maximum)').setInputFiles({
    name: 'attestation.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.7'),
  });
  await action('Délivrer');
  await expect(page.getByRole('status').filter({ hasText: 'Prête' })).toBeVisible();
  await ouvrir();
  await action('Reprendre la demande');
  await action('Reprendre la demande');

  await page.getByRole('button', { name: 'Afficher les réglages des frais' }).click();
  await expect(page.getByRole('checkbox')).toHaveCount(6);
  const reglage = page.getByRole('checkbox', { name: 'Convention de stage' });
  await reglage.click();
  await expect(reglage).toBeChecked();
  await ouvrir();
  await action('Délivrer');
  await action('Bloquer');
  await expect(page.getByRole('status').filter({ hasText: 'Bloquée' })).toBeVisible();

  await ouvrir();
  await action('Débloquer');
  await action('Débloquer');
  await expect(page.getByRole('status').filter({ hasText: 'En cours' })).toBeVisible();
  await ouvrir();
  await action('Délivrer');
  await page.getByRole('checkbox', { name: 'Les échéances échues sont réglées' }).check();
  await selection('Mode de délivrance', 'Retrait au guichet');
  await action('Délivrer');
  await expect(page.getByRole('status').filter({ hasText: 'Prête' })).toBeVisible();

  d.etat = 'en_cours';
  d.code_catalogue = 'bulletin';
  impose = false;
  await page.reload();
  await ouvrir();
  await action('Délivrer');
  await action('Délivrer');
  await expect(page.getByText('Plusieurs semestres sont publiés pour cet étudiant.')).toBeVisible();
  await selection('Semestre publié', 'S2 · 2099');
  await action('Délivrer');
  await expect(page.getByRole('status').filter({ hasText: 'Prête' })).toBeVisible();
  expect(choix).toBe(14);
});

test('suivi des frais côté étudiant et aide sur la vérification publique', async ({ page }) => {
  await preparer(page, 'etudiant');
  let etat = 'bloquee';
  await page.route(BASE + '/82', (route) => route.fulfill({ json: {
    id: 82, etat, code_catalogue: 'attestation_scolarite', etapes: [
      { etat: 'bloquee', le: DATE, motif_code: 'frais' },
      ...(etat === 'en_cours' ? [{ etat, le: '2099-03-16T10:00:00.000Z' }] : []),
    ],
  } }));
  await page.goto('/demandes/82');
  await expect(page.getByText('Frais de scolarité à régulariser auprès du service financier.')).toBeVisible();
  etat = 'en_cours';
  await page.reload();
  await expect(page.getByText('En cours', { exact: true })).toBeVisible();
  await page.goto('/verifier-document');
  await expect(page.getByText(/Un PDF déposé par l'école, ou un original à retirer au guichet/)).toBeVisible();
  await page.addScriptTag({ path: axe });
  const resultat = await page.evaluate(() => globalThis.axe.run());
  expect(resultat.violations).toEqual([]);
});

test('un dépôt PDF lent peut être arrêté et relancé depuis le même formulaire', async ({ page }) => {
  await preparer(page, 'personnel', [DROIT]);
  const d = { id: 29, code_catalogue: 'convention_stage', etat: 'en_cours', cree_le: DATE };
  await page.route(BASE + '?*', (route) => route.fulfill({ json: { data: [d] } }));
  await page.route(BASE + '/29', (route) => route.fulfill({ json: d }));
  let nombreEnvois = 0;
  let liberer;
  const attente = new Promise((resolve) => { liberer = resolve; });
  await page.route(BASE + '/29/delivrer?*', async (route) => {
    nombreEnvois += 1;
    if (nombreEnvois === 1) {
      await attente;
      // Le navigateur peut avoir déjà abandonné cette requête.
      await route.abort().catch(() => {});
    } else {
      await route.fulfill({ json: { ...d, etat: 'prete', mode_delivrance: 'fichier' } });
    }
  });
  try {
    await page.goto('/documents');
    await page.getByRole('button', { name: /^Ouvrir la demande / }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Délivrer' }).click();
    const dialogue = page.getByRole('dialog', { name: 'Délivrer' });
    await dialogue.getByRole('combobox', { name: 'Mode de délivrance' }).click();
    await page.getByRole('option', { name: 'Déposer un PDF' }).click();
    await dialogue.getByLabel('Fichier PDF (20 Mio maximum)').setInputFiles({
      name: 'attestation.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.7'),
    });
    const delivrer = dialogue.getByRole('button', { name: 'Délivrer', exact: true });
    await delivrer.click();
    const barre = dialogue.getByRole('progressbar', { name: 'Progression de l’envoi du PDF' });
    await expect(barre).toHaveAttribute('aria-valuenow', /^\d+$/);
    await expect(dialogue.getByRole('status')).toHaveText('Envoi du PDF en cours…');
    const interrompu = page.waitForEvent('requestfailed', {
      predicate: (req) => new URL(req.url()).pathname.endsWith('/29/delivrer'),
    });
    await dialogue.getByRole('button', { name: 'Arrêter' }).click();
    expect((await interrompu).failure().errorText).toBe('net::ERR_ABORTED');
    await expect(barre).toHaveCount(0);
    await expect(dialogue.getByRole('status')).toHaveText('Envoi arrêté.');
    await expect(delivrer).toBeFocused();
    await delivrer.click();
    await expect(page.getByRole('status').filter({ hasText: 'Prête' })).toBeVisible();
    expect(nombreEnvois).toBe(2);
  } finally {
    liberer();
  }
});

test('la scolarité ferme les fenêtres avec Échap et peut faire défiler le détail au clavier', async ({ page }) => {
  await page.setViewportSize({ width: 640, height: 400 });
  await preparer(page, 'personnel', [DROIT]);
  const d = { id: 29, code_catalogue: 'convention_stage', etat: 'en_cours', cree_le: DATE };
  await page.route(BASE + '?*', (route) => route.fulfill({ json: { data: [d] } }));
  await page.route(BASE + '/29', (route) => route.fulfill({ json: {
    ...d, etapes: Array.from({ length: 20 }, (_, i) => ({ etat: 'en_cours', le: DATE, motif_texte: String(i) })),
  } }));
  await page.goto('/documents');
  const dialogue = page.getByRole('dialog');
  await page.getByRole('button', { name: 'Enregistrer une demande au guichet' }).click();
  await expect(dialogue).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialogue).toHaveCount(0);

  const ouvrir = page.getByRole('button', { name: /^Ouvrir la demande / });
  await ouvrir.click();
  const zone = dialogue.getByRole('region', { name: 'Convention de stage' });
  await expect(zone).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(zone).toBeFocused();
  await page.keyboard.press('PageDown');
  await expect.poll(() => zone.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
  await page.keyboard.press('Escape');
  await expect(dialogue).toHaveCount(0);
  await ouvrir.click();
  await dialogue.getByRole('button', { name: 'Délivrer' }).click();
  await expect(page.getByRole('dialog', { name: 'Délivrer' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialogue).toHaveCount(0);
});

test('l’étudiant ferme les fenêtres avec Échap puis retrouve le titre et l’annonce après retrait', async ({ page }) => {
  await preparer(page, 'etudiant');
  const d = { id: 82, etat: 'envoyee', code_catalogue: 'attestation_scolarite', cree_le: DATE };
  let retraits = 0;
  await page.route(BASE, (route) => route.fulfill({ json: { data: [d] } }));
  await page.route(BASE + '/82', (route) => route.fulfill({ json: d }));
  await page.route(BASE + '/82/retirer', (route) => {
    retraits += 1;
    d.etat = 'retiree';
    return route.fulfill({ json: d });
  });
  await page.goto('/documents');
  const dialogue = page.getByRole('dialog');
  await page.getByRole('button', { name: 'Demander un document' }).click();
  await expect(dialogue).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialogue).toHaveCount(0);
  await page.getByRole('link', { name: 'Attestation de scolarité' }).click();
  const retirer = page.getByRole('button', { name: 'Retirer la demande' });
  await retirer.click();
  await expect(dialogue).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialogue).toHaveCount(0);
  expect(retraits).toBe(0);
  await retirer.click();
  await dialogue.getByRole('button', { name: 'Retirer la demande' }).click();
  await expect(page).toHaveURL(/\/documents$/);
  await expect(page.getByRole('heading', { name: 'Mes demandes' })).toBeFocused();
  await expect(page.getByRole('status').filter({ hasText: 'La demande a été retirée.' })).toBeVisible();
  await expect(page.getByText(/^Retirée · /)).toBeVisible();
  expect(retraits).toBe(1);
});
