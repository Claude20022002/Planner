/**
 * Textes des justificatifs d'absence (VSC-03a, lot 3) : français, anglais et arabe portent les mêmes clés,
 * aucun texte vide, et chaque erreur que l'écran sait choisir a sa phrase dans les trois langues.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fr from './justificatifs.fr.js';
import en from './justificatifs.en.js';
import ar from './justificatifs.ar.js';
import { cleErreur } from '../components/justificatifs/regles.js';

const cles = (objet, prefixe = '') => Object.entries(objet).flatMap(([k, v]) => (typeof v === 'object' ? cles(v, `${prefixe}${k}.`) : [`${prefixe}${k}`]));
// Les pluriels diffèrent selon la langue (l'arabe a ses formes) : on compare les clés sans leur suffixe de pluriel
const sansPluriel = (liste) => [...new Set(liste.map((c) => c.replace(/_(zero|one|two|few|many|other)$/, '')))].sort();

test('les trois langues portent les mêmes textes', () => {
  assert.deepEqual(sansPluriel(cles(en)), sansPluriel(cles(fr)));
  assert.deepEqual(sansPluriel(cles(ar)), sansPluriel(cles(fr)));
});

test('aucun texte vide', () => {
  const textes = (o) => Object.values(o).flatMap((v) => (typeof v === 'object' ? textes(v) : [v]));
  for (const dico of [fr, en, ar]) assert.ok(textes(dico).every((t) => typeof t === 'string' && t.trim().length > 0));
});

test('toute erreur que l\'écran sait choisir a sa phrase', () => {
  const codes = ['DELAI_DEPASSE', 'ABSENCE_DEJA_JUSTIFIEE', 'TROP_DE_DEPOTS', 'PDF_ACTIF', 'ABSENCE_NON_JUSTIFIABLE', 'ABSENCE_INTROUVABLE', 'JUSTIFICATIF_INTROUVABLE', 'ETUDIANT_INTROUVABLE', 'DEJA_TRAITE', 'MOTIF_REQUIS', 'MOTIF_TROP_LONG', 'SEANCES_INVALIDES', 'SEANCES_TROP_NOMBREUSES', 'SEANCES_INCONNUES', 'FICHIER_EFFACE', 'DROIT_REQUIS', 'RECHERCHE_COURTE'];
  const statuts = [0, 400, 403, 404, 409, 410, 413, 415, 429, 500];
  const choisies = new Set([
    ...codes.map((code) => cleErreur({ status: 400, response: { data: { code } } })),
    ...statuts.map((status) => cleErreur({ status, response: { data: {} } })),
    'tropLourd', 'typeRefuse', 'vide', 'motifRequis', 'motifTropLong',
  ]);
  for (const dico of [fr, en, ar]) for (const cle of choisies) assert.ok(dico.erreurs[cle], `phrase manquante : ${cle}`);
});

test('aucun détail de santé dans les textes que l\'écran impose à la scolarité', () => {
  for (const dico of [fr, en]) assert.match(dico.scolarite.motifAide, /santé|health/i);
});
