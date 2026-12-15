/**
 * Règles des justificatifs sur le site (VSC-03a, lot 3) : sélection, fichier acceptable, erreurs traduites
 * par leur code, décision (motif obligatoire seulement s'il y a un refus), droit nommé.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { aDroit, avisFichier, basculer, cleErreur, cochable, cochesParDefaut, corpsDecision, dansLOrdre, etatDe, fonctionFermee, motifRequis, verifierDecision } from './regles.js';

const depot = { seances: [{ id_affectation: 1 }, { id_affectation: 2 }, { id_affectation: 3 }] };
const fichier = (type, size) => ({ type, size });

test('seules les absences que le serveur dit déposables se cochent', () => {
  assert.equal(cochable({ peut_deposer: true }), true);
  assert.equal(cochable({ peut_deposer: false }), false);
  assert.equal(cochable({}), false);
});

test('la sélection se bascule et ne dépasse jamais 30 absences', () => {
  assert.deepEqual(basculer([], 5), [5]);
  assert.deepEqual(basculer([5, 6], 5), [6]);
  const trente = Array.from({ length: 30 }, (_, i) => i + 1);
  assert.deepEqual(basculer(trente, 31), trente);
  assert.deepEqual(dansLOrdre([{ id_affectation: 9 }, { id_affectation: 4 }, { id_affectation: 7 }], [7, 9]), [9, 7]);
});

test('un état inconnu s\'affiche comme « à justifier », avec une icône (jamais la couleur seule)', () => {
  assert.equal(etatDe({ etat: 'justifiee' }).icone, 'justifiee');
  assert.equal(etatDe({ etat: 'inventé' }).icone, 'aJustifier');
  for (const e of ['a_justifier', 'en_attente', 'justifiee', 'refusee', 'delai_depasse']) assert.ok(etatDe({ etat: e }).icone);
});

test('fichier : vide, type hors liste, PDF trop lourd refusés ; une grosse image part (elle sera réduite)', () => {
  assert.equal(avisFichier(fichier('application/pdf', 0)), 'vide');
  assert.equal(avisFichier(fichier('application/msword', 100)), 'typeRefuse');
  assert.equal(avisFichier(fichier('image/heic', 100)), 'typeRefuse');
  assert.equal(avisFichier(fichier('application/pdf', 5 * 1024 * 1024 + 1)), 'tropLourd');
  assert.equal(avisFichier(fichier('application/pdf', 5 * 1024 * 1024)), null);
  assert.equal(avisFichier(fichier('image/jpeg', 12 * 1024 * 1024)), null);
  assert.equal(avisFichier(null), null);
});

test('une erreur se traduit par son code, puis par son statut, jamais par un code HTTP à l\'écran', () => {
  const erreur = (status, code) => ({ status, response: { data: code ? { code } : {} } });
  assert.equal(cleErreur(erreur(400, 'DELAI_DEPASSE')), 'delaiDepasse');
  assert.equal(cleErreur(erreur(400, 'PDF_ACTIF')), 'pdfActif');
  assert.equal(cleErreur(erreur(409, 'TROP_DE_DEPOTS')), 'tropDeDepots');
  assert.equal(cleErreur(erreur(409, 'DEJA_TRAITE')), 'dejaTraite');
  assert.equal(cleErreur(erreur(413)), 'tropLourd');
  assert.equal(cleErreur(erreur(429)), 'tropDeDemandes');
  assert.equal(cleErreur(erreur(0)), 'reseau');
  assert.equal(cleErreur(erreur(500)), 'echec');
  assert.equal(cleErreur(undefined), 'echec');
});

test('un 404 sans code veut dire fonction fermée ; un 404 avec code est une vraie absence de ressource', () => {
  assert.equal(fonctionFermee({ status: 404, response: { data: { message: 'Ressource introuvable' } } }), true);
  assert.equal(fonctionFermee({ status: 404, response: { data: { code: 'JUSTIFICATIF_INTROUVABLE' } } }), false);
  assert.equal(fonctionFermee({ status: 403 }), false);
});

test('décision : tout est coché par défaut, aucun motif demandé ni envoyé quand tout est accepté', () => {
  const coches = cochesParDefaut(depot);
  assert.deepEqual(coches, [1, 2, 3]);
  assert.equal(motifRequis(coches, depot), false);
  assert.equal(verifierDecision(coches, '', depot), null);
  assert.deepEqual(corpsDecision(coches, 'texte oublié dans la case', depot), { seances_acceptees: [1, 2, 3] });
});

test('décision : une absence décochée rend le motif obligatoire, et la saisie reste intacte', () => {
  const coches = [1, 3];
  assert.equal(motifRequis(coches, depot), true);
  assert.equal(verifierDecision(coches, '   ', depot), 'motifRequis');
  assert.equal(verifierDecision(coches, 'Pièce illisible', depot), null);
  assert.equal(verifierDecision(coches, 'x'.repeat(301), depot), 'motifTropLong');
  assert.deepEqual(corpsDecision(coches, '  Pièce illisible ', depot), { seances_acceptees: [1, 3], motif: 'Pièce illisible' });
  assert.equal(verifierDecision([], 'Tout refusé', depot), null);
});

test('droit nommé : seulement la liste `droits` du compte compte, pas son rôle d\'ancien modèle', () => {
  assert.equal(aDroit({ role: 'enseignant', droits: ['justificatifs.traiter'] }, 'justificatifs.traiter'), true);
  assert.equal(aDroit({ role: 'admin', droits: [] }, 'justificatifs.traiter'), false);
  assert.equal(aDroit({ role: 'admin' }, 'justificatifs.traiter'), false);
  assert.equal(aDroit(null, 'justificatifs.traiter'), false);
});
