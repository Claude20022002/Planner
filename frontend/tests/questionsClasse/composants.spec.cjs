// Scénarios navigateur pour le brouillon, le reçu, les droits, la pagination et le sens de lecture.
const { test, expect } = require('@playwright/test');
const {
  ouvrir, classe, fils, fil, groupeB, question, avecReponse, ok, absent, couper, violationsAxe,
} = require('./contrat.cjs');

const bouton = (page, name) => page.getByRole('button', { name, exact: true });
const entrer = (page) => bouton(page, 'Questions').click();
const uuid = /^[0-9a-f-]{36}$/;

async function completerQuestion(page) {
  await bouton(page, 'Poser une question').click();
  await page.getByRole('textbox', { name: 'Titre' }).fill(question.titre);
  await page.getByRole('textbox', { name: 'Question' }).fill(question.texte);
  await bouton(page, 'Relire la question').click();
  // Le bandeau du cours nomme aussi le groupe : on lit celui du panneau (COU-16)
  await expect(page.getByRole('tabpanel').getByText('TD A', { exact: true })).toBeVisible();
}

for (const recuExiste of [true, false]) {
  test(`coupure ${recuExiste ? 'après' : 'avant'} réception, toujours un geste explicite`, async ({ page }) => {
    const envois = [];
    const recus = [];
    const lectures = [];
    await ouvrir(page, { onRequete: async ({ route, req, p, methode, url }) => {
      if (p === classe) {
        lectures.push(p);
        return false;
      }
      if (p === fils && methode === 'POST') {
        envois.push(req.postDataJSON());
        expect(req.headers()['x-csrf-token']).toBe('jeton-de-test');
        return envois.length === 1 ? couper(route) : ok(route, { id_question: 7 }, 201);
      }
      if (p === `${classe}/demande`) {
        expect(url.search).toBe('');
        recus.push(req.headers()['x-reference-demande']);
        return recuExiste ? ok(route, { id_question: 7 }) : absent(route);
      }
      if (p === fil) return ok(route, question);
      return false;
    } });
    await entrer(page);
    await completerQuestion(page);
    await bouton(page, 'Publier la question').click();
    await expect(page.getByRole('textbox', { name: 'Question' })).toHaveValue(question.texte);
    await expect(bouton(page, 'Vérifier l’envoi')).toBeVisible();
    expect(envois).toHaveLength(1);
    expect(envois[0].reference_demande).toMatch(uuid);
    expect(recus).toHaveLength(0);
    await bouton(page, 'Vérifier l’envoi').click();
    if (!recuExiste) {
      await expect(page.getByText('Aucun envoi n’a été retrouvé.', { exact: false })).toBeVisible();
      expect(envois).toHaveLength(1);
      await bouton(page, 'Relire la question').click();
      await bouton(page, 'Publier la question').click();
      await expect.poll(() => envois.length).toBe(2);
      expect(envois[1].reference_demande).toMatch(uuid);
      expect(envois[1].reference_demande).not.toBe(envois[0].reference_demande);
    }
    await expect(page.getByText('Question publiée.', { exact: true })).toBeVisible();
    expect(lectures).toHaveLength(2);
    expect(recus).toEqual([envois[0].reference_demande]);
    await expect(page.getByText(question.texte, { exact: true })).toBeVisible();
  });
}

test('deux réponses en concurrence, le brouillon reste après le 409', async ({ page }) => {
  let publiee = false;
  await ouvrir(page, { role: 'enseignant', onRequete: async ({ route, p, methode }) => {
    if (p === fils) return ok(route, { fils: [question], curseur: null });
    if (p === fil) return ok(route, publiee ? avecReponse : question);
    if (p === `${fil}/reponse` && methode === 'POST') {
      publiee = true;
      return ok(route, { code: 'QUESTION_DEJA_REPONDUE' }, 409);
    }
    return false;
  } });
  await entrer(page);
  await page.getByRole('button', { name: /Une question/ }).click();
  await bouton(page, 'Réponse').click();
  const texte = page.getByRole('textbox', { name: 'Réponse' });
  await texte.fill('Brouillon de la deuxième enseignante');
  await bouton(page, 'Relire la réponse').click();
  await bouton(page, 'Publier la réponse').click();
  await expect(page.getByText('Une réponse a déjà été publiée.', { exact: false })).toBeVisible();
  await expect(texte).toHaveValue('Brouillon de la deuxième enseignante');
  await expect(page.getByText('Voici le résultat.')).toBeVisible();
  await expect(bouton(page, 'Relire la réponse')).toBeDisabled();
});

test('la réponse après coupure vérifie le fil et son propre reçu', async ({ page }) => {
  const ordre = [];
  let publiee = false;
  let reference;
  await ouvrir(page, { role: 'enseignant', onRequete: async ({ route, req, p, methode }) => {
    if (p === fils) return ok(route, { fils: [question], curseur: null });
    if (p === classe) { ordre.push('classe'); return false; }
    if (p === fil) { ordre.push('fil'); return ok(route, publiee ? avecReponse : question); }
    if (p === `${fil}/reponse` && methode === 'POST') {
      ordre.push('post');
      publiee = true;
      reference = req.postDataJSON().reference_demande;
      return couper(route);
    }
    if (p === `${fil}/demande`) {
      ordre.push('recu');
      expect(req.headers()['x-reference-demande']).toBe(reference);
      return ok(route, { id_question: 7, id_reponse: 8 });
    }
    return false;
  } });
  await entrer(page);
  await page.getByRole('button', { name: /Une question/ }).click();
  await bouton(page, 'Réponse').click();
  await page.getByRole('textbox', { name: 'Réponse' }).fill('Voici le résultat.');
  await bouton(page, 'Relire la réponse').click();
  await bouton(page, 'Publier la réponse').click();
  await bouton(page, 'Vérifier l’envoi').click();
  await expect(page.getByText('Réponse publiée.', { exact: true })).toBeVisible();
  expect(ordre.slice(0, 6)).toEqual(['classe', 'fil', 'post', 'classe', 'fil', 'recu']);
  expect(ordre.filter((action) => action === 'post')).toHaveLength(1);
});

test('20 fils par page, curseur et filtre conservés, retour au bouton d’origine', async ({ page }) => {
  const lectures = [];
  const vingt = Array.from({ length: 20 }, (_, indice) => ({ ...question, id_question: indice + 7, titre: `Sujet ${indice + 1}` }));
  await ouvrir(page, { onRequete: async ({ route, p, url }) => {
    if (p === fil) return ok(route, vingt[0]);
    if (p !== fils) return false;
    lectures.push(url.search);
    if (url.searchParams.has('curseur')) return ok(route, { fils: [{ ...question, id_question: 80, titre: 'Dernier sujet' }], curseur: null });
    return ok(route, { fils: vingt, curseur: 'curseur_fictif' });
  } });
  await entrer(page);
  await expect(page.getByRole('listitem').filter({ hasText: /^Sujet / })).toHaveCount(20);
  await page.getByRole('radio', { name: 'Sans réponse' }).check();
  await expect.poll(() => lectures.at(-1)).toBe('?filtre=sans_reponse');
  await bouton(page, 'Afficher la suite').click();
  await expect(page.getByText('Dernier sujet')).toBeVisible();
  expect(lectures.at(-1)).toBe('?filtre=sans_reponse&curseur=curseur_fictif');
  const premier = page.getByRole('button', { name: /Sujet 1 Sans réponse$/ });
  await premier.click();
  await bouton(page, 'Retour aux questions').click();
  await expect(premier).toBeFocused();
  await expect(page.getByRole('radio', { name: 'Sans réponse' })).toBeChecked();
});

test('écran arabe à 320 px, texte mixte isolé et contrôles axe', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  const mixte = { ...question, titre: 'ما سبب النتيجة؟ COU', texte: 'Résultat de la séance: النتيجة' };
  await ouvrir(page, { langue: 'ar', onRequete: async ({ route, p }) => {
    if (p === fils) return ok(route, { fils: [mixte], curseur: null });
    if (p === fil) return ok(route, mixte);
    return false;
  } });
  await bouton(page, 'الأسئلة').click();
  const region = page.locator('[lang="ar"][dir="rtl"]');
  await expect(region.getByRole('heading', { name: 'الأسئلة' })).toBeVisible();
  const questionListe = region.getByRole('button', { name: /ما سبب النتيجة/ });
  await expect(questionListe).toBeVisible();
  expect(await questionListe.evaluate((e) => e.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
  expect(await region.evaluate((e) => e.scrollWidth)).toBeLessThanOrEqual(await region.evaluate((e) => e.clientWidth));
  await questionListe.click();
  await expect(region.getByRole('heading', { name: mixte.titre })).toHaveAttribute('dir', 'auto');
  await expect(region.getByText(mixte.texte, { exact: true })).toHaveAttribute('dir', 'auto');
  expect(await violationsAxe(page)).toEqual([]);
});

test('classe fermée sans entrée et accès direct du TD frère aussi neutre qu’un fil absent', async ({ page, browser, baseURL }) => {
  await ouvrir(page, { onRequete: async ({ route, p }) => p === classe && absent(route) });
  await expect(page.getByText('TD A', { exact: false }).first()).toBeVisible();
  const attente = page.waitForResponse((reponse) => reponse.url().endsWith(classe));
  await page.reload();
  await attente;
  await expect(bouton(page, 'Questions')).toHaveCount(0);

  const autre = await browser.newPage({ baseURL });
  await ouvrir(autre, { idGroupe: groupeB });
  const adresse = `/mes-cours/12/${groupeB}?onglet=questions&fil=`;
  for (const id of [7, 999]) {
    await autre.goto(adresse + id);
    await expect(autre.getByText('Ce contenu est indisponible.', { exact: false })).toBeVisible();
    await expect(autre.getByText(question.titre, { exact: true })).toHaveCount(0);
  }
  await autre.close();
});


test('temps d’ouverture du panneau en connexion lente simulée', async ({ page }) => {
  test.skip(process.env.COU_04_RESEAU_LENT !== '1', 'mesure explicite sur ce profil');
  await ouvrir(page, { onRequete: async ({ route, p }) => p === fils && ok(route, { fils: [question], curseur: null }) });
  await expect(bouton(page, 'Questions')).toBeVisible();
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', {
    offline: false, latency: 400, downloadThroughput: 400_000 / 8,
    uploadThroughput: 400_000 / 8, connectionType: 'cellular3g',
  });
  const debut = Date.now();
  await entrer(page);
  await expect(page.getByText(question.titre, { exact: true })).toBeVisible({ timeout: 20_000 });
  console.log(`COU-04 400 kbit/s et 400 ms, ouverture depuis le cours : ${Date.now() - debut} ms`);
});
