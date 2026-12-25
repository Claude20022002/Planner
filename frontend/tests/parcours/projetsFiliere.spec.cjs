// VSC-15, du brouillon du responsable à la fiche publiée et au refus pour un autre étudiant.
// UIX-03, vague 2 (complément) : la fiche publiée passe l'audit axe-core (`verifierAxe`), pas seulement la fenêtre.
const { test, expect } = require('@playwright/test');
const { jsPDF } = require('jspdf');
const { lireDonnees, seConnecter, enTeteCsrf, verifierAxe } = require('./outils.cjs');

const CHEMIN = '/projets-filiere';
const API = `/api${CHEMIN}`;

/**
 * ADM-01 lot d : « Projets de filière » est une rubrique de Pédagogie ; la grille ne montre les liens des
 * rubriques qu'en recherche. Rend le lien de la rubrique (absent si elle n'est pas offerte au compte).
 */
async function chercherRubrique(page) {
  await page.getByRole('searchbox', { name: 'Rechercher une application ou une rubrique' }).fill('Projets de filière');
  return page.getByRole('navigation', { name: 'Applications disponibles' }).getByRole('link', { name: 'Projets de filière', exact: true });
}

test('crée un projet, récupère un refus de validation, publie les pièces et imprime la fiche', async ({ page, browser, baseURL }) => {
  test.setTimeout(90_000);
  const { admin, enseignante, etudiants, motDePasse } = lireDonnees();
  await seConnecter(page, { email: admin.email, motDePasse, role: 'admin' });
  const lire = async (chemin) => {
    const reponse = await page.request.get(chemin);
    expect(reponse.ok(), chemin).toBeTruthy();
    return reponse.json();
  };
  const { data: filieres } = await lire('/api/filieres?limit=100');
  const filiere = filieres.find((f) => f.code_filiere === 'GEN');
  const annees = await lire('/api/calendrier/annees');
  const annee = annees.find((a) => a.libelle === '2026-2027');
  const { data: groupes } = await lire(`/api/groupes?id_filiere=${filiere.id_filiere}&id_annee=${annee.id_annee}`);
  const groupe = groupes.find((g) => g.nom_groupe === 'GEN-4A-TD1');
  const { data: enseignants } = await lire('/api/enseignants?limit=100');
  const prof = enseignants.find((e) => e.user.email === enseignante.email);
  const responsables = `/api/filieres/${filiere.id_filiere}/responsables`;
  const headersAdmin = await enTeteCsrf(page);
  const contexte = await browser.newContext({ baseURL });
  const autreContexte = await browser.newContext({ baseURL });
  const responsable = await contexte.newPage();
  const titre = `Projet fictif de parcours ${Date.now()}`;
  const etaitResponsable = filiere.responsables.some((r) => r.id_user === prof.id_user);
  let idProjet;

  try {
    if (!etaitResponsable) expect((await page.request.post(responsables, { headers: headersAdmin, data: { id_user: prof.id_user } })).ok()).toBeTruthy();
    await seConnecter(responsable, { email: enseignante.email, motDePasse, role: 'enseignant' });
    await responsable.goto('/applications');
    await (await chercherRubrique(responsable)).click();
    await responsable.getByRole('button', { name: 'Créer un projet', exact: true }).click();
    const formulaire = responsable.getByRole('dialog', { name: 'Créer un projet' });
    await formulaire.getByLabel(/^Filière/).selectOption(String(filiere.id_filiere));
    await formulaire.getByLabel(/^Année universitaire/).selectOption(String(annee.id_annee));
    await formulaire.getByLabel(/^Titre du projet/).fill(titre);
    await formulaire.getByLabel(/^Nom du projet annuel/).fill('Atelier fictif');
    await formulaire.getByLabel('Description', { exact: true }).fill('Mesurer la température.');
    await formulaire.getByRole('checkbox', { name: groupe.nom_groupe }).check();
    await formulaire.getByLabel('Encadrant principal', { exact: true }).selectOption(String(prof.id_user));
    await formulaire.getByRole('button', { name: 'Ajouter un jalon' }).click();
    await formulaire.getByLabel(/^Titre du jalon/).fill('Présenter le prototype');
    await formulaire.getByLabel(/^Date du jalon/).fill('2027-03-16');
    await responsable.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
    expect(await responsable.evaluate(async () => (await window.axe.run('[role="dialog"]', {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
    })).violations.map(({ id }) => id))).toEqual([]);

    const requeteProjet = (reponse) => new URL(reponse.url()).pathname === API && reponse.request().method() === 'POST';
    await responsable.route(`**${API}`, (route) => {
      const corps = route.request().postDataJSON();
      corps.jalons[0].date_jalon = '2020-01-01';
      return route.continue({ postData: corps });
    }, { times: 1 });
    const enregistrer = formulaire.getByRole('button', { name: 'Enregistrer le projet' });
    const [refus] = await Promise.all([responsable.waitForResponse(requeteProjet), enregistrer.click()]);
    expect(refus.status()).toBe(400);
    await expect(formulaire.getByRole('alert')).toContainText('Vérifiez le rattachement');
    await expect(formulaire.getByLabel(/^Titre du projet/)).toHaveValue(titre);
    await expect(formulaire.getByLabel(/^Date du jalon/)).toHaveValue('2027-03-16');
    const [creation] = await Promise.all([responsable.waitForResponse(requeteProjet), enregistrer.click()]);
    expect(creation.status()).toBe(201);
    idProjet = (await creation.json()).id_projet;
    await expect(responsable).toHaveURL(new RegExp(`${CHEMIN}/${idProjet}$`));
    await expect(responsable.getByText('Brouillon', { exact: true })).toBeVisible();

    // Le référentiel refuse l'accès. L'encadrant existant reste visible et absent du PATCH.
    // Sans limite de nombre : en développement, StrictMode lance la lecture deux fois et annule la première.
    await responsable.route('**/api/enseignants?*', (route) => route.fulfill({ status: 403, json: {} }));
    await responsable.getByRole('button', { name: 'Modifier le projet' }).click();
    const edition = responsable.getByRole('dialog', { name: 'Modifier le projet' });
    await expect(edition.getByText('Liste des enseignants indisponible pour votre rôle')).toBeVisible();
    const encadrant = edition.getByRole('textbox', { name: 'Encadrant principal' });
    await expect(encadrant).toHaveValue(`${enseignante.prenom} ${enseignante.nom}`);
    await expect(encadrant).toHaveJSProperty('readOnly', true);
    await edition.getByLabel('Description', { exact: true }).fill('Présenter les mesures de température.');
    const [modification] = await Promise.all([
      responsable.waitForResponse((r) => new URL(r.url()).pathname === `${API}/${idProjet}` && r.request().method() === 'PATCH'),
      edition.getByRole('button', { name: 'Enregistrer le projet' }).click(),
    ]);
    expect(modification.ok()).toBeTruthy();
    expect(modification.request().postDataJSON()).not.toHaveProperty('id_encadrant_principal');
    expect((await modification.json()).gestion.id_encadrant_principal).toBe(prof.id_user);
    await responsable.unroute('**/api/enseignants?*');

    const pdf = new jsPDF();
    pdf.text('Consignes fictives', 20, 20);
    const [selecteur] = await Promise.all([responsable.waitForEvent('filechooser'), responsable.getByRole('button', { name: 'Ajouter une pièce jointe' }).press('Enter')]);
    await selecteur.setFiles({ name: 'Consignes.pdf', mimeType: 'application/pdf', buffer: Buffer.from(pdf.output('arraybuffer')) });
    await responsable.getByRole('button', { name: 'Déposer la pièce' }).click();
    await expect(responsable.getByRole('link', { name: 'Consignes.pdf' })).toBeVisible();
    await responsable.getByRole('button', { name: 'Publier le projet' }).click();
    await responsable.getByRole('dialog').getByRole('button', { name: 'Publier le projet' }).click();
    await expect(responsable.getByText('Publié', { exact: true })).toBeVisible();
    await verifierAxe(responsable);
    const [fiche] = await Promise.all([responsable.waitForEvent('popup'), responsable.getByRole('button', { name: 'Imprimer la fiche' }).click()]);
    await expect(fiche.getByRole('heading', { name: titre })).toBeVisible();
    await expect(fiche.getByText('Présenter le prototype')).toBeVisible();
    await expect(fiche.getByRole('button')).toHaveCount(0);
    await fiche.close();

    const horsFiliere = await autreContexte.newPage();
    await seConnecter(horsFiliere, { email: etudiants[0].email, motDePasse, role: 'etudiant' });
    const [listePrivee] = await Promise.all([
      horsFiliere.waitForResponse((r) => new URL(r.url()).pathname === API), horsFiliere.goto('/applications'),
    ]);
    expect((await listePrivee.json()).total).toBe(0);
    await expect(await chercherRubrique(horsFiliere)).toHaveCount(0);
    await horsFiliere.goto(`${CHEMIN}/${idProjet}`);
    await expect(horsFiliere.getByText('Ce projet est introuvable ou hors de votre accès.', { exact: false })).toBeVisible();
    expect((await horsFiliere.request.get(`${API}/${idProjet}/fichiers/1`)).status()).toBe(404);
  } finally {
    try {
      if (idProjet) expect((await page.request.delete(`${API}/${idProjet}`, { headers: headersAdmin })).status()).toBe(204);
    } finally {
      if (!etaitResponsable) await page.request.delete(`${responsables}/${prof.id_user}`, { headers: headersAdmin });
      await contexte.close();
      await autreContexte.close();
    }
  }
});
