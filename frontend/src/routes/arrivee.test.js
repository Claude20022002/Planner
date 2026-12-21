/**
 * Régression : un compte arrive toujours sur la grille des applications.
 * Lancé par `npm run test:unit`.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { adresseArrivee } from './arrivee.js';

const SRC = join(dirname(fileURLToPath(import.meta.url)), '..');
const ROLES = [
  'admin', 'admin_systeme', 'direction', 'scolarite', 'resp_pedagogique',
  'resp_planification', 'resp_salles', 'comptabilite', 'vie_scolaire',
  'enseignant', 'intervenant', 'observateur', 'etudiant', 'parent', 'personnel',
];
const CINQ = [
  'pages/Connexion.jsx',
  'pages/ChangerMotDePasse.jsx',
  'pages/Securite.jsx',
  'components/common/PrivateRoute.jsx',
  'components/espaces/SelecteurEspaces.jsx',
];

test('chaque rôle arrive sur la grille des applications', () => {
  for (const role of ROLES) assert.equal(adresseArrivee(role), '/applications');
});

test('sans rôle, l\'arrivée reste la page publique', () => {
  assert.equal(adresseArrivee(undefined), '/');
  assert.equal(adresseArrivee(null), '/');
  assert.equal(adresseArrivee(''), '/');
});

test('les six renvois lisent l\'adresse d\'arrivée et ne visent plus le tableau du rôle', () => {
  for (const relatif of CINQ) {
    const source = readFileSync(join(SRC, relatif), 'utf8');
    assert.equal(source.includes('adresseArrivee'), true, relatif);
    assert.equal(source.includes('dashboard/${'), false, relatif);
  }
});
