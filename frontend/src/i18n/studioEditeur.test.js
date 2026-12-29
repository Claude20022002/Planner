/**
 * Parité des clés de l'éditeur du Studio (QJE-14b, lot G) : français, anglais et arabe.
 * Lancé par `npm run test:unit`.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fr from './studio.fr.js';
import en from './studio.en.js';
import ar from './studio.ar.js';

const BRANCHES = ['types', 'banque', 'nouveau', 'editeur', 'question', 'media', 'reglages'];
const JOUEUR_APERCU = ['saisie', 'precedent', 'suivant', 'question'];

const cles = (objet, prefixe = '') =>
  Object.entries(objet ?? {}).flatMap(([k, v]) => (v && typeof v === 'object' && !Array.isArray(v) ? cles(v, `${prefixe}${k}.`) : [`${prefixe}${k}`]));

const sansPluriel = (liste) => [...new Set(liste.map((c) => c.replace(/_(zero|one|two|few|many|other)$/, '')))].sort();

test('éditeur : français, anglais et arabe portent les mêmes clés', () => {
  for (const branche of BRANCHES) {
    assert.deepEqual(sansPluriel(cles(en[branche])), sansPluriel(cles(fr[branche])), `en ${branche}`);
    assert.deepEqual(sansPluriel(cles(ar[branche])), sansPluriel(cles(fr[branche])), `ar ${branche}`);
  }
  for (const cle of JOUEUR_APERCU) {
    assert.equal(typeof fr.joueur[cle], 'string', `fr joueur.${cle}`);
    assert.equal(typeof en.joueur[cle], 'string', `en joueur.${cle}`);
    assert.equal(typeof ar.joueur[cle], 'string', `ar joueur.${cle}`);
  }
});

test('éditeur : aucun texte vide', () => {
  const textes = (o) => Object.values(o ?? {}).flatMap((v) => (v && typeof v === 'object' ? textes(v) : [v]));
  for (const dico of [fr, en, ar]) {
    for (const branche of BRANCHES) {
      assert.ok(textes(dico[branche]).every((t) => typeof t === 'string' && t.trim().length > 0), branche);
    }
    for (const cle of JOUEUR_APERCU) assert.ok(String(dico.joueur[cle]).trim().length > 0);
  }
});

test('éditeur : l’arabe n’est pas une copie du français', () => {
  assert.notEqual(ar.editeur.apercu, fr.editeur.apercu);
  assert.notEqual(ar.editeur.fermerApercu, fr.editeur.fermerApercu);
  assert.notEqual(ar.banque.natureQuestionnaire, fr.banque.natureQuestionnaire);
});

test('corrigé et réouverture d’un quiz : les trois langues ont leurs textes', () => {
  const PASSATION = ['sansDateCorrige', 'corrigeALaFermeture', 'fermerCorrige', 'rouvrirTitre', 'rouvrirCorrige', 'rouvrirDejaLu', 'nouvelleFin', 'nouvelleFinAide', 'rouvrir'];
  const JOUEUR = ['corrigeLe', 'corrigeFermeture', 'corrigeOuvert'];
  for (const [branche, liste] of [['passation', PASSATION], ['joueur', JOUEUR]]) {
    for (const cle of liste) {
      const textes = [fr, en, ar].map((dico) => dico[branche][cle]);
      assert.ok(textes.every((texte) => typeof texte === 'string' && texte.trim()), `${branche}.${cle}`);
      assert.equal(new Set(textes).size, 3, `${branche}.${cle}`);
    }
  }
});
