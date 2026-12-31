/**
 * Rendu des quatre états (RI-27) de chaque écran de devoir fichier, et les refus sans code HTTP.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import fr from '../../i18n/devoirsFichier.fr.js';
import en from '../../i18n/devoirsFichier.en.js';
import { EtatsDevoir } from './etats.js';
import { acceptes, appliquerErreur, aTraiter, avisFichier, cleErreur, cleErreurDepot, cleRegle, estTraite, etatListe, lireEcheance, lireNote, poidsLisible, REGLES_RETARD, trierCopies } from './phrases.js';

const ecrans = ['listeEnseignant', 'copies', 'formulaire', 'etudiant'];
const etats = ['chargement', 'echec', 'vide', 'aucun'];

const rendu = (ecran, etat, langue) => renderToStaticMarkup(createElement(EtatsDevoir, {
  etat,
  textes: { ...langue.etats[ecran], reessayer: langue.reessayer },
  onReessayer: () => {},
  onAction: () => {},
}));

test('chaque écran rend les quatre états', () => {
  for (const ecran of ecrans) {
    for (const etat of etats) {
      const html = rendu(ecran, etat, fr);
      assert.ok(html.includes(fr.etats[ecran][etat]), `${ecran} ${etat}`);
      if (etat === 'chargement') assert.match(html, /role="status"/);
      if (etat === 'echec') {
        assert.match(html, /role="alert"/);
        assert.ok(html.includes(fr.reessayer));
      }
      if (etat === 'vide' && fr.etats[ecran].actionVide) assert.ok(html.includes(fr.etats[ecran].actionVide));
      if (etat === 'aucun' && fr.etats[ecran].actionAucun) assert.ok(html.includes(fr.etats[ecran].actionAucun));
      assert.equal(rendu(ecran, etat, en).includes(en.etats[ecran][etat]), true);
    }
  }
});

test('les états de liste se distinguent', () => {
  assert.equal(etatListe({ chargement: true, erreur: false, total: 0, visibles: 0 }), 'chargement');
  assert.equal(etatListe({ chargement: false, erreur: true, total: 0, visibles: 0 }), 'echec');
  assert.equal(etatListe({ chargement: false, erreur: false, total: 0, visibles: 0 }), 'vide');
  assert.equal(etatListe({ chargement: false, erreur: false, total: 3, visibles: 0 }), 'aucun');
  assert.equal(etatListe({ chargement: false, erreur: false, total: 3, visibles: 1 }), 'contenu');
});

test('un refus garde la saisie et ne montre pas de code HTTP', () => {
  const avant = { titre: 'Chapitre 1', date: '2026-12-20T23:59', commentaire: 'Bien vu' };
  const apres = appliquerErreur(avant, 413);
  assert.equal(apres.titre, avant.titre);
  assert.equal(apres.date, avant.date);
  assert.equal(apres.commentaire, avant.commentaire);
  assert.equal(apres.erreur, 'tropLourd');
  assert.equal(cleErreur(400), 'refus');
  assert.equal(cleErreurDepot(400), 'refuse');
  assert.equal(cleErreurDepot(415), 'refuse');
  assert.equal(cleErreur(415), 'refuse');
  assert.equal(cleErreur(409), 'dejaNotee');
  assert.equal(/\b(413|415|409)\b/.test(JSON.stringify(fr)), false);
  assert.equal(/\b(413|415|409)\b/.test(JSON.stringify(en)), false);
  assert.equal(/\b(413|415|409)\b/.test(fr.tropLourd + fr.refuse + fr.dejaNotee), false);
});

test('le poids s’affiche et un fichier trop lourd est refusé avant l’envoi', () => {
  assert.match(poidsLisible(20 * 1024 * 1024, fr), /20/);
  assert.equal(avisFichier({ name: 'copie.pdf', size: 20 * 1024 * 1024 }), null);
  assert.equal(avisFichier({ name: 'copie.pdf', size: 20 * 1024 * 1024 + 1 }), 'tropLourd');
  assert.equal(avisFichier({ name: 'virus.exe', size: 100 }), 'refuse');
});

test('un ancien .doc ou .ppt passe pour un énoncé, pas pour une copie, et le refus s’explique', () => {
  for (const name of ['rapport.doc', 'expose.PPT']) {
    assert.equal(avisFichier({ name, size: 100 }), null);
    assert.equal(avisFichier({ name, size: 100 }, true), 'ancienFormat');
  }
  for (const name of ['rapport.docx', 'expose.pptx', 'copie.pdf', 'photo.jpg']) assert.equal(avisFichier({ name, size: 100 }, true), null);
  assert.equal(acceptes(true).split(',').includes('.doc'), false);
  assert.equal(acceptes(false).split(',').includes('.doc'), true);
  assert.ok(fr.ancienFormat && en.ancienFormat);
});

test('la règle de retard : seconde date après la date limite, et seulement pour « jusqu’à une date »', () => {
  const maintenant = new Date('2027-01-10T08:00:00Z');
  const saisie = { date: '2027-01-12T10:00:00Z', regle: 'delai', fermeture: '2027-01-14T10:00:00Z' };
  assert.deepEqual(lireEcheance(saisie, maintenant), {
    erreurs: {},
    donnees: { date_limite: '2027-01-12T10:00:00.000Z', regle_retard: 'delai', date_fermeture: '2027-01-14T10:00:00.000Z' },
  });
  assert.equal(lireEcheance({ ...saisie, fermeture: '2027-01-11T10:00:00Z' }, maintenant).erreurs.fermeture, 'devoirsFichier.fermetureAvant');
  assert.equal(lireEcheance({ ...saisie, fermeture: '' }, maintenant).erreurs.fermeture, 'devoirsFichier.dateManquante');
  assert.equal('date_fermeture' in lireEcheance({ ...saisie, regle: 'fermer' }, maintenant).donnees, false);
  assert.equal(lireEcheance({ ...saisie, date: '2027-01-09T10:00:00Z' }, maintenant).erreurs.date, 'devoirsFichier.dateManquante');
});

test('un dépôt fermé n’est pas dit « déjà noté », et chaque règle a ses textes dans les deux langues', () => {
  assert.equal(cleErreurDepot(409, 'DEPOT_FERME'), 'depotFerme');
  assert.equal(cleErreurDepot(409), 'dejaNotee');
  assert.equal(cleRegle({ regle_retard: 'fermer', depot_ouvert: false }), 'depotFermeDepuis');
  assert.equal(cleRegle({}), '');
  for (const langue of [fr, en]) {
    assert.ok(langue.depotFerme && langue.depotFermeDepuis);
    for (const regle of REGLES_RETARD) {
      assert.equal(cleRegle({ regle_retard: regle, depot_ouvert: true }), `regles.${regle}Dit`);
      for (const suite of ['', 'Aide', 'Dit']) assert.ok(langue.regles[`${regle}${suite}`], `${regle}${suite}`);
    }
  }
});

test('une copie est traitée si elle est notée, zéro compris, ou validée sans note (COU-18)', () => {
  assert.equal(estTraite(null), false);
  assert.equal(estTraite({ note: null, traite: false }), false);
  assert.equal(estTraite({ note: null, traite: true }), true);
  // Serveur plus ancien : pas de champ `traite`
  assert.equal(estTraite({ note: 0 }), true);
  assert.equal(estTraite({ note: null }), false);
});

test('les copies à traiter passent d’abord, le reste garde son ordre', () => {
  const fichier = { nom: 'copie.pdf' };
  const copies = [
    { id_user: 1, fichier: null, rendu: null },
    { id_user: 2, fichier, rendu: { note: null, traite: true } },
    { id_user: 3, fichier, rendu: { note: null, traite: false } },
    { id_user: 4, fichier, rendu: { note: 12, traite: true } },
    { id_user: 5, fichier, rendu: { note: null, traite: false } },
  ];
  assert.deepEqual(trierCopies(copies).map((c) => c.id_user), [3, 5, 1, 2, 4]);
  assert.deepEqual(copies.filter(aTraiter).map((c) => c.id_user), [3, 5]);
});

test('la note est facultative, sauf si elle est déjà publiée ; mal écrite, elle reste une erreur', () => {
  assert.deepEqual(lireNote('', false), { note: null });
  assert.deepEqual(lireNote(' ', false), { note: null });
  assert.deepEqual(lireNote('', true), { erreur: 'noteARemplacer' });
  assert.deepEqual(lireNote('12,5', true), { note: 12.5 });
  assert.deepEqual(lireNote(0, false), { note: 0 });
  for (const saisie of ['douze', '-1', '20,5', '12abc']) assert.deepEqual(lireNote(saisie, false), { erreur: 'noteIncorrecte' });
});

test('mêmes textes en français et en anglais', () => {
  assert.deepEqual(Object.keys(en).sort(), Object.keys(fr).sort());
});
