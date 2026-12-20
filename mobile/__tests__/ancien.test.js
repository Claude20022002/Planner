// Rôle : la fiche d'ancien ne part pas sans consentement ni réseau, et l'annuaire n'appelle pas l'administration.
import fs from 'fs';
import path from 'path';
import { preparerFiche, lienOuvrable } from '../src/stage/ancien';

const lire = (...parties) => fs.readFileSync(path.join(__dirname, '..', 'src', ...parties), 'utf8');

const VALIDE = { promotion: '2020', situation: 'en_poste', consent: true };

test('sans consentement, rien n’est préparé', () => {
  const prepare = preparerFiche({ ...VALIDE, consent: false }, { isConnected: true });
  expect(prepare).toEqual({ envoi: false, cle: 'consentement' });
});

test('hors connexion, une fiche valide ne part pas', () => {
  const prepare = preparerFiche(VALIDE, { isConnected: false });
  expect(prepare.envoi).toBe(false);
  expect(prepare.cle).toBe('horsLigne');
  expect(prepare.corps).toBeUndefined();
});

test('en ligne, le corps reprend le consentement et aucun identifiant de compte', () => {
  const prepare = preparerFiche({ ...VALIDE, id_filiere: '', nom_complet: true, lien_externe: 'http://exemple.test' }, { isConnected: true });
  expect(prepare.envoi).toBe(true);
  expect(prepare.corps.consent).toBe(true);
  expect(prepare.corps.id_filiere).toBeNull();
  expect(prepare.corps.nom_complet).toBe(true);
  expect(prepare.corps).not.toHaveProperty('id_user');
  expect(lienOuvrable('http://exemple.test')).toBe('');
  expect(lienOuvrable('https://exemple.test/a')).toBe('https://exemple.test/a');
});

test('retirer la fiche ne part pas sans confirmation, et l’action est destructive', () => {
  const liste = lire('app', 'stage', 'anciens', 'index.jsx');
  const bloc = liste.slice(liste.indexOf('const retirer ='), liste.indexOf('const visible ='));
  // La confirmation commune porte « Annuler » et le bouton rouge (ui/confirmer.js)
  expect(bloc).toMatch(/confirmer\(\{/);
  expect(bloc.indexOf('retirerMaFiche(')).toBeGreaterThan(bloc.indexOf('surAction: async'));
  const commune = lire('ui', 'confirmer.js');
  expect(commune).toMatch(/style: 'cancel'/);
  expect(commune).toMatch(/style: 'destructive', onPress: surAction/);
});

test('le formulaire contrôle avant d’envoyer, et l’écran n’appelle pas l’administration', () => {
  const saisie = lire('app', 'stage', 'anciens', 'saisie.jsx');
  const liste = lire('app', 'stage', 'anciens', 'index.jsx');
  const donnees = lire('api', 'donnees.js');
  const bloc = donnees.slice(donnees.indexOf('export const chargerAnciens'), donnees.indexOf('export const retirerMaFiche') + 120);
  const groupe = lire('compte', 'GroupeCarriere.jsx');
  expect(saisie.indexOf('if (!prepare.envoi)')).toBeGreaterThan(-1);
  expect(saisie.indexOf('enregistrerMaFiche(')).toBeGreaterThan(saisie.indexOf('if (!prepare.envoi)'));
  expect(saisie).not.toMatch(/Animated\.View/);
  expect(liste).not.toMatch(/Animated\.View|statistiques|idUser|id_user/);
  expect(bloc).toMatch(/\/anciens\/moi/);
  expect(bloc).not.toMatch(/statistiques/);
  expect(groupe).not.toMatch(/\/stage\/anciens|\/stage\/moi|monStage/);
  const stage = lire('app', 'stage', 'index.jsx');
  expect(stage).toMatch(/\/stage\/offres/);
  expect(stage).toMatch(/\/stage\/moi/);
  expect(stage).toMatch(/\/stage\/partager/);
  expect(stage).toMatch(/\/stage\/anciens/);
});
