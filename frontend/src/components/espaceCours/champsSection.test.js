/** Champs et envoi d'une section de cours (MOB-24, lot C), communs au site et au téléphone. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { corpsSection, NATURES_SECTION } from '../../../../shared/cours/section.js';
import coursAr from '../../i18n/coursEtudiant.ar.js';
import coursEn from '../../i18n/coursEtudiant.en.js';
import coursFr from '../../i18n/coursEtudiant.fr.js';
import { champsSection } from './champsSection.js';

const t = (cle) => cle;
const valeurs = (section) => Object.fromEntries(champsSection(t, section).map((c) => [c.nom, c.valeur]));

test('une nouvelle section part vide ; une section existante reprend ses valeurs', () => {
  assert.deepEqual(valeurs(), { titre: '', nature: '', objectif: '' });
  assert.deepEqual(valeurs({ titre: 'Requêtes', nature: 'TP', objectif: null }), { titre: 'Requêtes', nature: 'TP', objectif: '' });
});

test('seul le titre est obligatoire ; la nature propose « Aucune » puis les quatre natures', () => {
  const champs = champsSection(t);
  assert.deepEqual(champs.filter((c) => c.requis).map((c) => c.nom), ['titre']);
  assert.deepEqual(champs.find((c) => c.nom === 'nature').options.map((o) => o.valeur), ['', ...NATURES_SECTION]);
});

test('un champ vidé part à null, un texte sans ses espaces de bord', () => {
  assert.deepEqual(corpsSection({ titre: ' Requêtes ', nature: '', objectif: '  ' }), { titre: 'Requêtes', nature: null, objectif: null });
  assert.deepEqual(corpsSection({ titre: 'Requêtes', nature: 'TP', objectif: ' Écrire une jointure. ' }), { titre: 'Requêtes', nature: 'TP', objectif: 'Écrire une jointure.' });
});

test('chaque nature a son nom dans les trois langues', () => {
  for (const langue of [coursFr, coursEn, coursAr]) {
    for (const nature of NATURES_SECTION) assert.ok(langue.natures[nature], nature);
  }
});
