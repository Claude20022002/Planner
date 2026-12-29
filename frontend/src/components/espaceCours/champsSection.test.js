/** Champs et envoi d'une section de cours (MOB-24, lot C), communs au site et au téléphone. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { autresGroupes, corpsSection, NATURES_SECTION, phraseCopie } from '../../../../shared/cours/section.js';
import coursAr from '../../i18n/coursEtudiant.ar.js';
import coursEn from '../../i18n/coursEtudiant.en.js';
import coursFr from '../../i18n/coursEtudiant.fr.js';
import en from '../../i18n/en.js';
import fr from '../../i18n/fr.js';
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

test('copie : la phrase de fin dit les sections laissées telles quelles, seulement s’il y en a', () => {
  const dire = (langue) => (cle, valeurs = {}) => langue.espaceCours.copie[cle].replace(/\{\{(\w+)\}\}/g, (_, v) => valeurs[v]);
  const phrase = (bilan) => phraseCopie(dire(fr), bilan);
  assert.equal(phrase({ creees: 2, completees: 1, laissees: 0 }), 'Copie terminée. Sections créées : 2. Sections complétées : 1.');
  assert.equal(phrase({ creees: 2, completees: 1 }), 'Copie terminée. Sections créées : 2. Sections complétées : 1.');
  assert.equal(phrase({ creees: 0, completees: 0, laissees: 0 }), 'Rien à copier : ces groupes ont déjà toutes vos sections.');
  const laissees = ' Sections laissées telles quelles : 3. Elles sont cachées ici, mais déjà visibles dans un autre groupe.';
  assert.equal(phrase({ creees: 1, completees: 0, laissees: 3 }), `Copie terminée. Sections créées : 1. Sections complétées : 0.${laissees}`);
  assert.equal(phrase({ creees: 0, completees: 0, laissees: 3 }), `Copie terminée. Sections créées : 0. Sections complétées : 0.${laissees}`);
  assert.match(phraseCopie(dire(en), { laissees: 3 }), /left as they are: 3\. They are hidden here/);
});

test('copie : les autres groupes du même module seulement, par nom ; une réponse illisible ne propose rien', () => {
  const classe = (id_cours, id_groupe, nom_groupe) => ({ id_cours, id_groupe, nom_groupe });
  const classes = [classe(2, 12, 'TD 10'), classe(2, 10, 'TD 1'), classe(3, 13, 'TD 1'), classe(2, 11, 'TD 2')];
  assert.deepEqual(autresGroupes(classes, '2', '10'), [{ id: 11, nom: 'TD 2' }, { id: 12, nom: 'TD 10' }]);
  assert.deepEqual(autresGroupes([classe(2, 10, 'TD 1')], 2, 10), []);
  assert.deepEqual(autresGroupes(null, 2, 10), []);
});
