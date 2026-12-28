/** Champs et envoi d'une section de cours (MOB-24, lot C), communs au site et au téléphone. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { autresGroupes, corpsSection, NATURES_SECTION } from '../../../../shared/cours/section.js';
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

test('copie : les autres groupes du même module seulement, par nom ; une réponse illisible ne propose rien', () => {
  const classe = (id_cours, id_groupe, nom_groupe) => ({ id_cours, id_groupe, nom_groupe });
  const classes = [classe(2, 12, 'TD 10'), classe(2, 10, 'TD 1'), classe(3, 13, 'TD 1'), classe(2, 11, 'TD 2')];
  assert.deepEqual(autresGroupes(classes, '2', '10'), [{ id: 11, nom: 'TD 2' }, { id: 12, nom: 'TD 10' }]);
  assert.deepEqual(autresGroupes([classe(2, 10, 'TD 1')], 2, 10), []);
  assert.deepEqual(autresGroupes(null, 2, 10), []);
});
