/**
 * Garde des pages par droit nommé (ADM-01 lot d) : chaque page protégée s'ouvre par les droits ou le rôle métier
 * de sa règle (DROITS_PAGES), jamais par la valeur d'ancien modèle `role`. Les rôles réels, calculés par la
 * matrice du serveur, sont vérifiés par backend/tests/unit/droitsDuSite.test.js.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { DROITS_PAGES } from '../components/layouts/navigation/droitsPages.js';
import { aRole, entreesJustificatifsPour, pageOuverte, regleSatisfaite } from './droits.js';

const scolarite = { role: 'personnel', roles: ['scolarite'], droits: ['justificatifs.traiter'] };
const etudiant = { role: 'etudiant', roles: ['etudiant'], droits: ['justificatifs.deposer'] };
const admin = { role: 'admin', droits: [] };

test('chaque page de la table s\'ouvre avec sa règle et se ferme sans elle', () => {
  for (const [page, regles] of Object.entries(DROITS_PAGES)) {
    // Une liste de règles : chacune ouvre la page à elle seule
    for (const regle of [].concat(regles)) {
      const avec = { droits: regle.droits ? [regle.droits[0]] : [], roles: regle.roles ? [regle.roles[0]] : [] };
      assert.equal(pageOuverte(avec, page), true, `${page} : ouverte par sa règle`);
    }
    assert.equal(pageOuverte({ role: 'admin', droits: [], roles: [] }, page), false, `${page} : fermée sans droit ni rôle`);
    assert.equal(pageOuverte(null, page), false, `${page} : fermée sans compte`);
  }
});

// Relecture de sécurité de #671 (R1) : une règle sans droits ni rôles ouvre à tout compte connecté, comme une page
// sans règle. Une page voulue pour tout compte passe par `connecte` (aucune page nommée), jamais par une règle vide
const regleVide = (regle) => !(regle?.droits?.length > 0) && !(regle?.roles?.length > 0);

test('aucune entrée de la table n\'est vide : ni {}, ni règle sans droits ni rôles, ni liste qui en contient une', () => {
  assert.equal(regleVide({}), true);
  assert.equal(regleVide({ droits: [], roles: [] }), true);
  assert.equal(regleVide({ roles: ['etudiant'] }), false);
  for (const [page, regles] of Object.entries(DROITS_PAGES)) {
    for (const regle of [].concat(regles)) assert.equal(regleVide(regle), false, `${page} : règle vide`);
  }
});

test('la valeur d\'ancien modèle `role` n\'ouvre plus rien', () => {
  for (const page of Object.keys(DROITS_PAGES)) {
    for (const role of ['admin', 'enseignant', 'etudiant', 'personnel']) assert.equal(pageOuverte({ role }, page), false, `${page} pour ${role}`);
  }
});

test('droits et rôle donnés ensemble : les deux sont exigés (planning de gestion, hors intervenant, Q5)', () => {
  const regle = DROITS_PAGES['/gestion/emplois-du-temps'];
  assert.equal(regleSatisfaite({ roles: ['intervenant'], droits: ['planning.lire'] }, regle), false);
  assert.equal(regleSatisfaite({ roles: ['resp_planification'], droits: ['planning.lire'] }, regle), true);
  assert.equal(regleSatisfaite({ roles: ['resp_planification'], droits: [] }, regle), false);
});

test('le portail des documents : un rôle ou un droit, plus la valeur `role` ni requiredDroit (régression du lot d)', () => {
  const ouvre = (user) => pageOuverte(user, '/documents');
  assert.equal(ouvre(etudiant), true);
  assert.equal(ouvre({ roles: ['enseignant'], droits: [] }), true);
  assert.equal(ouvre({ roles: ['scolarite'], droits: ['documents.demandes.delivrer'] }), true);
  assert.equal(ouvre({ roles: ['direction'], droits: ['documents.enseignants.demandes.lire'] }), true);
  assert.equal(ouvre({ roles: ['direction'], droits: ['documents.enseignants.demandes.traiter'] }), true);
  assert.equal(ouvre({ roles: ['intervenant'], droits: [] }), false);
  assert.equal(ouvre({ roles: ['resp_salles'], droits: ['salles.ecrire'] }), false);
  assert.equal(ouvre({ role: 'admin', roles: [], droits: [] }), false);
});

test('Filières (Q-F4) : écriture, ou lecture de la direction et de la scolarité ; le responsable de filière reste dehors', () => {
  const ouvre = (user) => pageOuverte(user, '/gestion/filieres');
  assert.equal(ouvre({ roles: ['resp_pedagogique'], droits: ['filieres.ecrire', 'enseignants.fiche'] }), true);
  assert.equal(ouvre({ roles: ['direction'], droits: ['enseignants.fiche'] }), true);
  assert.equal(ouvre({ roles: ['scolarite'], droits: ['enseignants.fiche'] }), true);
  assert.equal(ouvre({ roles: ['enseignant', 'resp_pedagogique'], droits: ['referentiel.ecrire', 'enseignants.fiche'] }), false);
});

test('une page « soi » s\'ouvre par le rôle métier de user.roles (Q3)', () => {
  assert.equal(aRole(etudiant, 'etudiant'), true);
  assert.equal(aRole({ role: 'etudiant' }, 'etudiant'), false);
  assert.equal(pageOuverte(etudiant, '/quiz'), true);
  assert.equal(pageOuverte({ roles: ['intervenant'] }, '/emploi-du-temps/enseignant'), true);
  assert.equal(pageOuverte(etudiant, '/securite'), false);
});

test('sans page nommée, tout compte connecté passe ; une page inconnue reste fermée', () => {
  assert.equal(pageOuverte(etudiant), true);
  assert.equal(pageOuverte(admin, null), true);
  assert.equal(pageOuverte({ droits: ['comptes.lire'] }, '/gestion/inconnue'), false);
  assert.equal(pageOuverte({ droits: ['comptes.lire'] }, 'constructor'), false);
});

/** Fichiers qui déclarent les routes du site : App.jsx et routes/*.jsx. */
const fichiersDeRoutes = () => {
  const dossier = fileURLToPath(new URL('../routes/', import.meta.url));
  const fichiers = [fileURLToPath(new URL('../App.jsx', import.meta.url)), ...readdirSync(dossier).filter((f) => f.endsWith('.jsx')).map((f) => dossier + f)];
  return fichiers.map((chemin) => [chemin.split(/[\\/]/).pop(), readFileSync(chemin, 'utf8')]);
};

/** Pages qui se gardent elles-mêmes (Documents.jsx…) : leur PrivateRoute suit la même table que les routes. */
const pagesGardees = () => {
  const dossier = fileURLToPath(new URL('../pages/', import.meta.url));
  return readdirSync(dossier, { recursive: true })
    .filter((f) => /\.jsx$/.test(f))
    .map((f) => [String(f), readFileSync(dossier + f, 'utf8')])
    .filter(([, source]) => source.includes('<PrivateRoute'));
};

test('aucune route ni page ne garde plus par rôle d\'ancien modèle ni par requiredDroit', () => {
  assert.ok(pagesGardees().some(([nom]) => nom === 'Documents.jsx'), 'Documents.jsx se garde lui-même');
  for (const [nom, source] of [...fichiersDeRoutes(), ...pagesGardees()]) {
    assert.doesNotMatch(source, /requiredRole|allowResponsable|requiredDroit/, nom);
  }
});

test('chaque page nommée par une garde est dans la table (une faute de frappe fermerait la page)', () => {
  for (const [nom, source] of [...fichiersDeRoutes(), ...pagesGardees()]) {
    const motifs = [/page="([^"]+)"/g, /(?:ecran|garde)\('([^']+)'/g];
    // Les fichiers par application ne déclarent que des routes gardées : chaque adresse de leurs listes compte
    if (['gestion.jsx', 'enseignant.jsx', 'etudiant.jsx'].includes(nom)) motifs.push(/\['(\/[^']*)'/g);
    for (const motif of motifs) {
      for (const [, page] of source.matchAll(motif)) assert.ok(Object.hasOwn(DROITS_PAGES, page), `${nom} : ${page}`);
    }
  }
});

test('les entrées de menu suivent les droits, et disparaissent tant que la fonction est éteinte', () => {
  assert.deepEqual(entreesJustificatifsPour(scolarite, true).map((e) => e.chemin), ['/gestion/justificatifs']);
  assert.deepEqual(entreesJustificatifsPour(etudiant, true).map((e) => e.chemin), ['/mes-absences']);
  assert.deepEqual(entreesJustificatifsPour(admin, true), []);
  assert.deepEqual(entreesJustificatifsPour({ role: 'enseignant' }, true), []);
  assert.deepEqual(entreesJustificatifsPour(scolarite, false), []);
  assert.deepEqual(entreesJustificatifsPour(etudiant, false), []);
  const les_deux = { droits: ['justificatifs.traiter', 'justificatifs.deposer'] };
  assert.equal(entreesJustificatifsPour(les_deux, true).length, 2);
});
