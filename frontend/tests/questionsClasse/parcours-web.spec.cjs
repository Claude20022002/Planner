// Parcours web avec des sessions distinctes et le contrat COU-04 simulé.
const { test, expect } = require('@playwright/test');
const { ouvrir, classe, fils, fil, moderation, signalement, question, avecReponse, ok, absent, couper, violationsAxe } = require('./contrat.cjs');

const bouton = (page, name) => page.getByRole('button', { name, exact: true });

test('du cours de l’étudiant à la réponse et au rétablissement par le responsable', async ({ browser, baseURL }) => {
  test.setTimeout(60_000);
  const entree = { id_signalement: 9, id_cours: 12, id_groupe: 34, id_question: 7, cible: 'question',
    motif: 'contenu_personnel', cree_le: '2026-12-06T09:00:00Z' };
  const etat = { question: null, repondue: false, signalee: false, decision: null, version: null, visible: true, resolu_le: null };
  const patchs = [];
  const simuler = (profil) => async ({ route, req, url, p, methode }) => {
    if (p === classe && profil === 'responsable') return absent(route);
    if (p === fils && methode === 'POST') {
      etat.question = req.postDataJSON().reference_demande;
      return couper(route);
    }
    if (p === fils) return ok(route, { fils: etat.question && etat.visible ? [etat.repondue ? avecReponse : question] : [], curseur: null });
    if (p === `${classe}/demande` && req.headers()['x-reference-demande'] === etat.question) return ok(route, { id_question: 7 });
    if (p === fil) return etat.visible ? ok(route, etat.repondue ? avecReponse : question) : absent(route);
    if (p === `${fil}/reponse` && methode === 'POST') {
      expect(profil).toBe('enseignant');
      etat.repondue = true;
      return ok(route, { id_question: 7, id_reponse: 8 }, 201);
    }
    if (p === `${fil}/signalements`) {
      expect(req.postDataJSON()).toEqual({ cible: 'question', motif: 'contenu_personnel' });
      etat.signalee = true;
      return ok(route, { transmis: true });
    }
    if (p === moderation && profil === 'responsable') {
      const traites = url.searchParams.get('etat') === 'traites';
      return ok(route, {
        ouverts: Number(etat.signalee && !etat.resolu_le), curseur: null,
        signalements: etat.signalee && traites === Boolean(etat.resolu_le) ? [{ ...entree, decision: etat.decision }] : [],
      });
    }
    if (p === signalement && profil === 'responsable') {
      if (methode === 'PATCH') {
        const { version, action } = req.postDataJSON();
        expect(version).toBe(etat.version);
        patchs.push(action);
        const annule = action === 'annuler';
        etat.version = `version-${patchs.length}`;
        etat.visible = action !== 'masquer';
        etat.decision = annule ? null : (etat.visible ? 'retabli' : 'masque');
        etat.resolu_le = annule ? null : '2026-12-06T09:30:00Z';
        return ok(route, { version: etat.version, visible: etat.visible, decision: etat.decision, resolu_le: etat.resolu_le });
      }
      return ok(route, { ...entree, titre: question.titre, texte: question.texte, auteur: { nom: 'Auteur Test' },
        visible: etat.visible, fil_visible: etat.visible, version: etat.version,
        decision: etat.decision, resolu_le: etat.resolu_le, peut_annuler: Boolean(etat.resolu_le) });
    }
    return false;
  };
  const eleve = await browser.newPage({ baseURL, viewport: { width: 390, height: 844 }, hasTouch: true });
  const prof = await browser.newPage({ baseURL });
  const responsable = await browser.newPage({ baseURL });
  try {
    await ouvrir(eleve, { depuisMesCours: true, onRequete: simuler('etudiant') });
    await eleve.getByRole('button', { name: /Cours de test/ }).click();
    await bouton(eleve, 'Questions').click();
    await expect(eleve.getByText('Il n’y a pas encore de question dans ce groupe.')).toBeVisible();
    expect(await violationsAxe(eleve)).toEqual([]);
    await bouton(eleve, 'Poser une question').click();
    await eleve.getByRole('textbox', { name: 'Titre' }).fill(question.titre);
    await eleve.getByRole('textbox', { name: 'Question' }).fill(question.texte);
    await bouton(eleve, 'Relire la question').click();
    expect(await violationsAxe(eleve)).toEqual([]);
    await bouton(eleve, 'Publier la question').click();
    await bouton(eleve, 'Vérifier l’envoi').click();
    await expect(eleve.getByText('Question publiée.', { exact: true })).toBeVisible();

    await ouvrir(prof, { role: 'enseignant', onRequete: simuler('enseignant') });
    await bouton(prof, 'Questions').click();
    await prof.getByRole('button', { name: /Une question/ }).click();
    await bouton(prof, 'Réponse').click();
    await prof.getByRole('textbox', { name: 'Réponse' }).fill('Voici le résultat.');
    await bouton(prof, 'Relire la réponse').click();
    await bouton(prof, 'Publier la réponse').click();
    await expect(prof.getByText('Réponse publiée.', { exact: true })).toBeVisible();

    await eleve.reload();
    await expect(eleve.getByText(avecReponse.reponse.texte, { exact: true })).toBeVisible();
    await bouton(eleve, 'Retour aux questions').click();
    await expect(eleve.getByText('Votre question a reçu une réponse')).toBeVisible();
    await eleve.getByRole('button', { name: /Une question/ }).click();
    await bouton(eleve, 'Signaler la question').click();
    expect(await violationsAxe(eleve)).toEqual([]);
    await eleve.getByRole('radio', { name: 'Contenu personnel' }).check();
    await bouton(eleve, 'Envoyer le signalement').click();
    await expect(eleve.getByText('Signalement transmis.', { exact: true })).toBeVisible();

    await ouvrir(responsable, { role: 'enseignant', onRequete: simuler('responsable') });
    await expect(bouton(responsable, 'Questions')).toHaveCount(0);
    await bouton(responsable, 'Signalements (1 à traiter)').click();
    const ligne = responsable.getByRole('button', { name: /Question · Contenu personnel/ });
    await ligne.click();
    await expect(responsable.getByText('Auteur Test')).toBeVisible();
    expect(await violationsAxe(responsable)).toEqual([]);
    await bouton(responsable, 'Masquer le contenu').click();
    await expect(bouton(responsable, 'Annuler')).toBeVisible();
    await eleve.reload();
    await expect(eleve.getByText('Ce contenu est indisponible.', { exact: false })).toBeVisible();
    await bouton(responsable, 'Annuler').click();
    await expect(bouton(responsable, 'Masquer le contenu')).toBeEnabled();
    await bouton(responsable, 'Masquer le contenu').click();
    await bouton(responsable, 'Retour aux signalements').click();
    await responsable.getByRole('radio', { name: 'Traités' }).check();
    await ligne.click();
    await bouton(responsable, 'Rétablir le contenu').click();
    await expect(bouton(responsable, 'Masquer le contenu')).toBeEnabled();
    await eleve.reload();
    await expect(eleve.getByText(question.texte, { exact: true })).toBeVisible();
    expect(patchs).toEqual(['masquer', 'annuler', 'masquer', 'retablir']);
  } finally {
    await Promise.all([eleve.close(), prof.close(), responsable.close()]);
  }
});
