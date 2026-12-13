/** S1 : dépôt après création, reprise sans doublon et retrait confirmé dans la fenêtre du calendrier. */
const { test, expect } = require('@playwright/test');
const { lireDonnees, seConnecter, enTeteCsrf } = require('./outils.cjs');

const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aHTYAAAAASUVORK5CYII=', 'base64');
const PDF = Buffer.from('%PDF-1.4\nProgramme fictif\n');
const TITRE = 'Atelier fictif avec fichiers';

test('dépose deux fichiers, reprend le seul échec puis confirme le retrait', async ({ page }) => {
  const { admin, motDePasse } = lireDonnees();
  await seConnecter(page, { email: admin.email, motDePasse, role: 'admin' });
  await page.goto('/gestion/calendrier');
  await page.getByRole('combobox', { name: 'Année universitaire' }).click();
  await page.getByRole('option', { name: '2026-2027', exact: true }).click();
  await page.getByRole('button', { name: 'Ajouter un événement' }).click();
  const dialogue = page.getByRole('dialog', { name: 'Ajouter un événement' });
  await expect(dialogue).toBeVisible();
  await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
  const violations = await page.evaluate(async () => {
    const resultat = await window.axe.run('[role="dialog"]', {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
    });
    return resultat.violations.map(({ id, nodes }) => ({ id, cibles: nodes.map((n) => n.target) }));
  });
  expect(violations).toEqual([]);
  await dialogue.getByRole('textbox', { name: 'Intitulé' }).fill(TITRE);
  // Champs obligatoires : leur libellé se lit « Début * » et « Fin * »
  await dialogue.getByLabel(/^Début/).fill('2026-09-16');
  await dialogue.getByLabel(/^Fin/).fill('2026-09-16');
  const choisir = async (libelle, fichier) => {
    const [boite] = await Promise.all([page.waitForEvent('filechooser'), dialogue.getByRole('button', { name: libelle }).press('Enter')]);
    await boite.setFiles(fichier);
  };
  await choisir('Choisir l’affiche', { name: 'Affiche.png', mimeType: 'image/png', buffer: PNG });
  await choisir('Ajouter une pièce jointe', { name: 'Programme.pdf', mimeType: 'application/pdf', buffer: PDF });
  let echec = true;
  let affiches = 0;
  let envois = 0;
  const cheminFichier = /\/api\/evenements\/\d+\/fichiers\/([01])\?nom=/;
  await page.route(cheminFichier, async (route) => {
    if (route.request().method() !== 'PUT') return route.continue();
    const [, rang] = route.request().url().match(cheminFichier);
    if (rang === '0') affiches++;
    else {
      envois++;
      if (echec) {
        echec = false;
        return route.fulfill({ status: 503, json: { message: 'Refus simulé' } });
      }
    }
    return route.continue();
  });
  const lister = async () => (await (await page.request.get('/api/evenements')).json()).filter((e) => e.titre === TITRE);
  try {
    await dialogue.getByRole('button', { name: 'Enregistrer', exact: true }).click();
    await expect(dialogue.getByRole('alert')).toContainText('Le fichier n’a pas été envoyé');
    await expect(dialogue.getByRole('textbox', { name: 'Intitulé' })).toHaveValue(TITRE);
    await expect(dialogue.getByText('Programme.pdf', { exact: true })).toBeVisible();
    await expect(dialogue.getByRole('link', { name: 'Télécharger Affiche.png' })).toBeVisible();
    expect(await lister()).toHaveLength(1);

    await dialogue.getByRole('button', { name: 'Enregistrer', exact: true }).click();
    await expect(dialogue).toBeHidden();
    const evenements = await lister();
    expect(evenements).toHaveLength(1);
    expect([affiches, envois]).toEqual([1, 2]);
    const chemin = `/api/evenements/${evenements[0].id_evenement}/fichiers`;

    await page.getByRole('button', { name: `Modifier ${TITRE}`, exact: true }).click();
    const edition = page.getByRole('dialog', { name: 'Modifier l’événement' });
    await expect(edition.getByText('PDF · 1 Kio')).toBeVisible();
    const retirer = edition.getByRole('button', { name: 'Retirer Programme.pdf' });
    await retirer.click();
    const confirmation = page.getByRole('dialog', { name: 'Retirer le fichier' });
    await confirmation.getByRole('button', { name: 'Annuler' }).click();
    expect((await (await page.request.get(chemin)).json()).pieces_jointes).toHaveLength(1);
    await retirer.click();
    await confirmation.getByRole('button', { name: 'Retirer le fichier' }).click();
    await expect(edition.getByText('Fichier retiré.')).toBeVisible();
    expect((await (await page.request.get(chemin)).json()).pieces_jointes).toHaveLength(0);
  } finally {
    await page.unroute(cheminFichier);
    const headers = await enTeteCsrf(page);
    for (const e of await lister()) {
      await page.request.delete(`/api/evenements/${e.id_evenement}`, { headers });
    }
  }
});
