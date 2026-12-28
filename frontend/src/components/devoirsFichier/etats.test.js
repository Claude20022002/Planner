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
import { appliquerErreur, avisFichier, cleErreur, cleErreurDepot, cleRegle, etatListe, lireEcheance, poidsLisible, REGLES_RETARD } from './phrases.js';

const ecrans = ['listeEnseignant', 'listeEtudiant', 'copies', 'formulaire', 'etudiant'];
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
