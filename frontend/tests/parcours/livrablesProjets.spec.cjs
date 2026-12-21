// Étape 3 VSC-15b, de la configuration au rendu de groupe, à la coupure et à la remise papier.
const { test, expect } = require('@playwright/test');
const { jsPDF } = require('jspdf');
const { randomUUID } = require('node:crypto');
const { lireDonnees, seConnecter, enTeteCsrf, jourEcole } = require('./outils.cjs');

const API = '/api/projets-filiere';
const json = async (reponse) => {
  expect(reponse.ok(), await reponse.text()).toBeTruthy();
  return reponse.json();
};

async function verifierAxe(page, region) {
  await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
  await expect.poll(() => page.evaluate(async (selecteur) => (await window.axe.run(selecteur, {
    runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
  })).violations.map(({ id }) => id), region)).toEqual([]);
}

test('seul le responsable rend, le remplacement interrompu conserve le PDF et l’encadrant atteste le papier', async ({ page, browser, baseURL }) => {
  test.setTimeout(120_000);
  const { admin, enseignante, motDePasse, etudiants: [horsCible] } = lireDonnees();
  await seConnecter(page, { email: admin.email, motDePasse, role: 'admin' });
  const headers = await enTeteCsrf(page);
  const lire = async (chemin) => json(await page.request.get(chemin));
  const post = async (chemin, data) => json(await page.request.post(chemin, { headers, data }));
  const { data: filieres } = await lire('/api/filieres?limit=100');
  const filiere = filieres.find((f) => f.code_filiere === 'GEN');
  const annee = (await lire('/api/calendrier/annees')).find((a) => a.libelle === '2026-2027');
  const { data: groupes } = await lire(`/api/groupes?id_filiere=${filiere.id_filiere}&id_annee=${annee.id_annee}`);
  const groupe = groupes.find((g) => g.nom_groupe === 'GEN-4A-TD1');
  const { data: profs } = await lire('/api/enseignants?limit=100');
  const prof = profs.find((e) => e.user.email === enseignante.email);
  const jour = await jourEcole();
  const date = [annee.date_fin, [jour, annee.date_debut].sort().at(-1)].sort()[0];
  const suffixe = Date.now();
  const motDePasseProvisoire = randomUUID();
  const nouveauMotDePasse = randomUUID();
  const comptes = [];
  const contextes = [];
  let cheminApi;
  const connecter = async (email, role, premiereConnexion = false) => {
    const contexte = await browser.newContext({ baseURL });
    contextes.push(contexte);
    const onglet = await contexte.newPage();
    await seConnecter(onglet, { email, role, ...(premiereConnexion
      ? { motDePasse: motDePasseProvisoire, nouveauMotDePasse } : { motDePasse }) });
    return onglet;
  };

  try {
    for (const prenom of ['Mina', 'Sami', 'Noa']) {
      const identifiant = `vsc15b-${prenom.toLowerCase()}-${suffixe}`;
      const { user } = await post('/api/users', {
        identifiant, nom: 'Bellelande', prenom, role: 'etudiant', password: motDePasseProvisoire,
        profil: { niveau: groupe.niveau, id_groupe: groupe.id_groupe, numero_etudiant: identifiant },
      });
      comptes.push({ ...user, identifiant });
    }
    const projet = await post(API, {
      id_filiere: filiere.id_filiere, id_annee: annee.id_annee, groupes: [groupe.id_groupe],
      id_encadrant_principal: prof.id_user, titre: `Cartes fictives ${suffixe}`, nom_projet_annuel: 'Atelier fictif',
      jalons: [{ titre: 'Carte sonore', date_jalon: date }, { titre: 'Carnet papier', date_jalon: date }, { titre: 'Carnet en ligne', date_jalon: date }],
    });
    const chemin = `/projets-filiere/${projet.id_projet}`;
    cheminApi = `/api${chemin}`;

    await page.goto(chemin);
    await page.getByRole('button', { name: 'Configurer les livrables' }).click();
    const formulaire = page.getByRole('dialog', { name: 'Configurer les livrables' });
    await formulaire.getByLabel('Mode de remise').selectOption('groupe');
    await formulaire.getByLabel(/Carte sonore/).selectOption('presentation');
    await formulaire.getByLabel(/Carnet papier/).selectOption('lien');
    await formulaire.getByLabel(/Carnet en ligne/).selectOption('lien');
    await verifierAxe(page, '[role="dialog"]');
    await formulaire.getByRole('button', { name: 'Enregistrer les livrables' }).click();
    await expect(page.getByText('Attentes de remise enregistrées.')).toBeVisible();

    const encadrante = await connecter(enseignante.email, 'enseignant');
    await encadrante.goto(chemin);
    const papierApresPublication = encadrante.getByText('L’attestation papier s’ouvre quand le projet est publié.');
    await expect(papierApresPublication).toBeVisible();
    await encadrante.getByLabel('État du rendu').selectOption('a_rendre');
    await expect(encadrante.getByRole('button', { name: /Attester la remise papier/ })).toHaveCount(0);
    expect((await page.request.patch(cheminApi, { headers, data: { etat: 'publie' } })).ok()).toBeTruthy();
    await encadrante.reload();
    await expect(encadrante.getByRole('heading', { name: 'Suivi des rendus' })).toBeVisible();
    await expect(papierApresPublication).toHaveCount(0);
    await encadrante.getByLabel(/Nombre de personnes par équipe/).fill('2');
    await encadrante.getByLabel('Date limite de formation').fill(date);
    await encadrante.getByRole('button', { name: 'Enregistrer les réglages' }).click();
    await expect(encadrante.getByText('Taille des équipes et date de formation enregistrées.')).toBeVisible();
    await encadrante.getByLabel('État du rendu').selectOption('sans_equipe');
    await expect(encadrante.getByText('Noa Bellelande')).toBeVisible();

    const responsable = await connecter(comptes[0].identifiant, 'etudiant', true);
    await responsable.goto(chemin);
    await responsable.getByRole('button', { name: 'Former mon équipe' }).press('Enter');
    await responsable.getByLabel('Nom ou prénom').fill('Sami');
    await responsable.getByRole('button', { name: 'Rechercher des étudiants' }).click();
    await responsable.getByRole('checkbox', { name: 'Sami Bellelande' }).check();
    await responsable.getByRole('button', { name: 'Enregistrer l’équipe' }).click();
    await expect(responsable.getByText('Composition de l’équipe enregistrée.')).toBeVisible();

    await page.reload();
    await page.getByRole('button', { name: 'Configurer les livrables' }).click();
    await expect(formulaire.getByLabel('Mode de remise')).toBeDisabled();
    await expect(formulaire.getByText('Une équipe ou un rendu existe déjà. Le mode de remise est fixé.')).toBeVisible();
    await verifierAxe(page, '[role="dialog"]');
    await formulaire.getByRole('button', { name: 'Annuler' }).click();

    await responsable.locator('summary').filter({ hasText: 'Carte sonore' }).click();
    const pdf = new jsPDF();
    pdf.text('Prototype fictif', 20, 20);
    const deposer = async (nom) => {
      const [choix] = await Promise.all([responsable.waitForEvent('filechooser'), responsable.getByRole('button', { name: 'Choisir le fichier du rendu' }).click()]);
      await choix.setFiles({ name: nom, mimeType: 'application/pdf', buffer: Buffer.from(pdf.output('arraybuffer')) });
    };
    const carte = projet.jalons.find((j) => j.titre === 'Carte sonore');
    const monRendu = `${cheminApi}/jalons/${carte.id_jalon}/mon-rendu`;
    await responsable.route(`**${monRendu}`, async (route) => {
      if (route.request().method() !== 'PUT') return route.continue();
      await route.fulfill({ status: 503, headers: { 'Retry-After': '5' },
        json: { code: 'INDISPONIBLE', message: 'Un dépôt de fichier est en cours. Réessayez.' } });
    });
    await deposer('Carte.pdf');
    await responsable.getByRole('button', { name: 'Déposer le rendu' }).click();
    await expect(responsable.getByRole('alert')).toContainText('Un autre fichier est en cours de dépôt.');
    await expect(responsable.getByText('Carte.pdf', { exact: true })).toBeVisible();
    await responsable.unroute(`**${monRendu}`);
    await responsable.getByRole('button', { name: 'Réessayer', exact: true }).click();
    await expect(responsable.getByRole('link', { name: 'Carte.pdf' })).toBeVisible();
    const etag = (await responsable.request.get(monRendu)).headers().etag;
    await responsable.route(`**${monRendu}`, (route) => route.request().method() === 'PUT' ? route.abort('connectionaborted') : route.continue());
    await deposer('Carte-reprise.pdf');
    await responsable.getByRole('button', { name: 'Remplacer le rendu' }).click();
    await expect(responsable.getByText(/L’envoi n’a pas été confirmé/)).toBeVisible();
    await expect(responsable.getByRole('link', { name: 'Carte.pdf' })).toBeVisible();
    await expect(responsable.getByText('Carte-reprise.pdf', { exact: true })).toBeVisible();
    await responsable.unroute(`**${monRendu}`);
    const [remplacement] = await Promise.all([
      responsable.waitForRequest((r) => new URL(r.url()).pathname === monRendu && r.method() === 'PUT'),
      responsable.getByRole('button', { name: 'Remplacer le rendu' }).click(),
    ]);
    expect(remplacement.headers()['if-match']).toBe(etag);
    await expect(responsable.getByRole('link', { name: 'Carte-reprise.pdf' })).toBeVisible();

    const carnet = projet.jalons.find((j) => j.titre === 'Carnet en ligne');
    await responsable.locator('summary').filter({ hasText: 'Carnet en ligne' }).click();
    const lien = 'https://example.test/carnet-sonore';
    await responsable.getByLabel('Adresse du lien').fill(lien);
    const [premierDepot] = await Promise.all([
      responsable.waitForRequest((r) => new URL(r.url()).pathname === `${cheminApi}/jalons/${carnet.id_jalon}/mon-rendu` && r.method() === 'PUT'),
      responsable.getByRole('button', { name: 'Déposer le rendu', exact: true }).click(),
    ]);
    expect(premierDepot.headers()['if-none-match']).toBe('*');
    await expect(responsable.getByRole('link', { name: lien })).toHaveAttribute('href', lien);

    const membre = await connecter(comptes[1].identifiant, 'etudiant', true);
    await membre.goto(chemin);
    await membre.locator('summary').filter({ hasText: 'Carte sonore' }).click();
    await expect(membre.getByRole('link', { name: 'Carte-reprise.pdf' })).toBeVisible();
    await expect(membre.getByRole('button', { name: 'Remplacer le rendu' })).toHaveCount(0);

    const papier = projet.jalons.find((j) => j.titre === 'Carnet papier');
    await encadrante.getByLabel('Jalon à suivre').selectOption(String(papier.id_jalon));
    await encadrante.getByLabel('État du rendu').selectOption('a_rendre');
    await encadrante.getByRole('button', { name: /Attester la remise papier de/ }).click();
    await encadrante.getByLabel('Date effective de remise').fill(jour);
    await encadrante.getByRole('button', { name: 'Attester la remise papier', exact: true }).click();
    await expect(encadrante.getByText('Remise papier attestée.')).toBeVisible();
    await membre.locator('summary').filter({ hasText: 'Carnet papier' }).click();
    await expect(membre.getByText(/Remis sur papier le/)).toBeVisible();

    const visiteur = await connecter(horsCible.email, 'etudiant');
    expect((await visiteur.request.get(monRendu)).status()).toBe(404);
  } finally {
    try {
      if (cheminApi) expect((await page.request.delete(cheminApi, { headers })).status()).toBe(204);
      for (const compte of comptes) {
        const desactivation = await post(`/api/users/${compte.id_user}/desactivation`, { motif: 'autre' });
        expect(desactivation).toMatchObject({ statut: 'desactive', seances_annulees: 0 });
      }
    } finally {
      for (const contexte of contextes) await contexte.close();
    }
  }
});
