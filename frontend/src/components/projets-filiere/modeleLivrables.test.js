// Régressions de la configuration et du remplacement après une coupure réseau.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { conditionDepot, corpsConfiguration, lienHttps, mimeRendu, resoudreDepot } from './modeleLivrables.js';
import { champsProjet, corpsProjet } from './modeleProjet.js';

test('la désactivation efface les attentes en une seule écriture', () => {
  assert.deepEqual(corpsConfiguration('groupe', { 7: 'presentation', 9: '' }), {
    mode_livrable: 'groupe', jalons: [{ id_jalon: 7, type_livrable: 'presentation' }, { id_jalon: 9, type_livrable: null }],
  });
  assert.deepEqual(corpsConfiguration('', { 7: 'presentation' }), {
    mode_livrable: null, jalons: [{ id_jalon: 7, type_livrable: null }],
  });
});

test('une édition conserve les identifiants des jalons actifs sans imposer de type à un nouveau jalon', () => {
  const avant = champsProjet({
    gestion: {}, rattachement: {}, livrables: { mode_livrable: 'individuel' },
    jalons: [{ id_jalon: 8, titre: 'Premier', date_jalon: '2026-12-16', type_livrable: 'lien' }],
  });
  const second = { titre: 'Second', description: '', date_jalon: '2026-12-17' };
  const corps = corpsProjet({ ...avant, jalons: [...avant.jalons, second] }, false, true);
  assert.equal(corps.jalons[0].id_jalon, 8);
  assert.equal('type_livrable' in corps.jalons[0], false);
  assert.deepEqual(corps.jalons[1], second);
});

test('le dépôt utilise la précondition exacte et ne remplace rien sans version lisible', () => {
  assert.deepEqual(conditionDepot({ rendu: null, etag: 'W/"fiche"' }), { 'If-None-Match': '*' });
  assert.deepEqual(conditionDepot({ rendu: {}, etag: '"version-1"' }), { 'If-Match': '"version-1"' });
  assert.equal(conditionDepot({ rendu: {}, etag: null }), null);
});

test('la relecture reconnaît le lien reçu seulement si la version a changé', async () => {
  const lien = 'https://example.test/carnet';
  const rendu = { version: 'v1', canal: 'numerique', lien };
  assert.equal(await resoudreDepot({ rendu }, { rendu }, { lien }), false);
  assert.equal(await resoudreDepot({ rendu }, { rendu: { ...rendu, version: 'v2' } }, { lien }), true);
  assert.equal(await resoudreDepot({ rendu }, { rendu: { ...rendu, version: 'v2', lien: 'https://example.test/autre' } }, { lien }), false);
});

test('la relecture compare l’empreinte des octets et pas seulement le nom ou le poids', async () => {
  const fichier = new File(['rendu A'], 'carte.pdf', { type: 'application/pdf' });
  const autreFichier = new File(['rendu B'], 'carte.pdf', { type: 'application/pdf' });
  const empreinte = createHash('sha256').update('rendu A').digest('hex');
  const rendu = { version: 'v2', canal: 'numerique', fichier: { nom: fichier.name, taille: fichier.size, empreinte } };
  const avant = { rendu: { version: 'v1' } };
  assert.equal(await resoudreDepot(avant, { rendu }, { fichier }), true);
  assert.equal(await resoudreDepot(avant, { rendu }, { fichier: autreFichier }), false);
  assert.equal(await resoudreDepot(avant, { rendu: { ...rendu, canal: 'papier' } }, { fichier }), false);
});

test('la saisie du lien et les formats distinguent les attentes du serveur', () => {
  assert.equal(lienHttps('HTTPS://example.test/a'), 'https://example.test/a');
  // Construire l’URL fictive pour éviter un faux positif du contrôle des secrets.
  const lienAvecMotDePasse = ['https://u', ':p@example.test'].join('');
  for (const lien of ['http://example.test', 'javascript:alert(1)', lienAvecMotDePasse, 'https://example.test/avec espace']) {
    assert.equal(lienHttps(lien), null);
  }
  assert.equal(mimeRendu({ name: 'carte.PPTX', type: '' }, 'presentation'), 'application/vnd.openxmlformats-officedocument.presentationml.presentation');
  assert.equal(mimeRendu({ name: 'notes.docx', type: '' }, 'presentation'), null);
  assert.equal(mimeRendu({ name: 'notes.docx', type: '' }, 'fichier'), 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
});
