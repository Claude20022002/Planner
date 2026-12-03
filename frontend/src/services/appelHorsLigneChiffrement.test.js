/** Vérifie que le stockage web ne conserve ni clé exportable ni roster lisible. */
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { test } from 'node:test';
import { chiffrerAppel, cleEncoreValide, creerHorloge, dechiffrerAppel, importerCleAppel, mesurerSaisie } from './appelHorsLigneChiffrement.js';

test('la clé est non exportable et le brouillon est lié à sa préparation', async () => {
  const secret = randomBytes(32).toString('base64url');
  const cle = await importerCleAppel(secret);
  const ligne = { cleLocale: '1/2', repere: 'repere-signe', etat: 'brouillon' };
  const donnees = { attendus: [{ id_user: 3, prenom: 'Camille', nom: 'Exemple' }] };
  const chiffre = await chiffrerAppel(cle, ligne, donnees);
  const suite = await chiffrerAppel(cle, ligne, donnees);
  assert.equal(cle.extractable, false);
  await assert.rejects(crypto.subtle.exportKey('raw', cle));
  assert.notDeepEqual(chiffre.iv, suite.iv);
  assert.ok(!new TextDecoder().decode(chiffre.chiffre).includes('Camille'));
  assert.deepEqual(await dechiffrerAppel(cle, { ...ligne, ...chiffre }), donnees);
  await assert.rejects(dechiffrerAppel(cle, { ...ligne, ...chiffre, cleLocale: '2/2' }));
  await assert.rejects(dechiffrerAppel(cle, { ...ligne, ...chiffre, etat: 'attente' }));
});

test('une reprise reçoit le même repère et la clé expire au premier des deux délais', () => {
  const ancre = Date.parse('2026-11-30T10:00:00Z');
  const reprise = ancre + 300_000;
  const horloge = creerHorloge(reprise, ancre, reprise + 2_000, reprise + 7_000, reprise, 25);
  assert.deepEqual(mesurerSaisie(horloge, '2026-11-30', 'UTC', reprise + 1_000, 1_025), { declare: reprise + 1_000, ecoule: 301_000 });
  assert.equal(cleEncoreValide(horloge, reprise + 2_000, 25), false);
  assert.equal(cleEncoreValide(horloge, reprise - 1, 26), false);
});

test('le jour civil et la dérive sont contrôlés avant la persistance', () => {
  const ancre = Date.parse('2026-11-30T23:30:00Z');
  const horloge = creerHorloge(ancre, ancre, ancre + 3_600_000, ancre + 3_600_000, ancre, 0);
  assert.equal(mesurerSaisie(horloge, '2026-11-30', 'Europe/Paris', ancre + 1_000, 1_000), null);
  assert.equal(mesurerSaisie(horloge, '2026-12-01', 'Europe/Paris', ancre + 601_001, 1_000), null);
  assert.deepEqual(mesurerSaisie(horloge, '2026-12-01', 'Europe/Paris', ancre + 601_000, 1_000), { declare: ancre + 601_000, ecoule: 1_000 });
});
