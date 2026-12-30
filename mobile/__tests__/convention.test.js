// Rôle : une convention ne part pas hors connexion, et une déposée ne se modifie plus.
import fs from 'fs';
import path from 'path';
import { actionsConvention, preparerConvention, textePeriode } from '../src/stage/convention';

const src = path.join(__dirname, '..', 'src');
const lire = (...morceaux) => fs.readFileSync(path.join(src, ...morceaux), 'utf8');

const CHAMPS = {
  entreprise: 'Atelier Nord',
  ville: 'Lyon',
  poste: 'Stagiaire',
  missions: 'Participer aux essais et rédiger le compte rendu de la semaine.',
  date_debut: '2026-09-01',
  date_fin: '2026-12-01',
  tuteur: { nom: 'Camille Martin', fonction: 'Encadrement', email: '', telephone: '' },
};

test('un formulaire incomplet ou hors connexion ne part pas', () => {
  expect(preparerConvention({ ...CHAMPS, entreprise: 'A' }, { isConnected: true })).toEqual({ envoi: false, cle: 'entreprise' });
  const coupe = preparerConvention(CHAMPS, { isConnected: false });
  expect(coupe).toEqual({ envoi: false, cle: 'horsLigne' });
  expect(coupe.corps).toBeUndefined();
});

test('en ligne, le corps reprend la convention et le tuteur', () => {
  expect(preparerConvention({ ...CHAMPS, entreprise: '  Atelier Nord  ' }, { isConnected: true })).toEqual({
    envoi: true,
    corps: {
      entreprise: 'Atelier Nord',
      ville: 'Lyon',
      poste: 'Stagiaire',
      missions: CHAMPS.missions,
      date_debut: '2026-09-01',
      date_fin: '2026-12-01',
      tuteur: { nom: 'Camille Martin', fonction: 'Encadrement', email: null, telephone: null },
    },
  });
  expect(textePeriode('2026-09-01', '2026-12-01', 'fr')).toBe('Du 1er sept. 2026 au 1er déc. 2026');
});

test('brouillon : modifier, déposer, supprimer. Déposée et signée : lecture seule', () => {
  expect(actionsConvention('brouillon')).toEqual({ modifier: true, deposer: true, supprimer: true });
  expect(actionsConvention('refusee')).toEqual({ modifier: true, deposer: false, supprimer: true });
  expect(actionsConvention('deposee')).toEqual({ modifier: false, deposer: false, supprimer: false });
  expect(actionsConvention('signee')).toEqual({ modifier: false, deposer: false, supprimer: false });
});

test('déposer ne part pas sans confirmation', () => {
  const detail = lire('stage', 'DeclarationStage.jsx');
  const bloc = detail.slice(detail.indexOf('const deposer ='), detail.indexOf('const supprimer ='));
  expect(bloc).toMatch(/Alert\.alert/);
  expect(bloc.indexOf('deposerConvention(')).toBeGreaterThan(bloc.indexOf('Alert.alert'));
  expect(bloc).toMatch(/style: 'cancel'/);
  expect(bloc).not.toMatch(/destructive/);
  expect(detail).toMatch(/const occupe =/);
  expect(detail).not.toMatch(/occupé/);
});

test('supprimer ne part pas sans confirmation, et l’action est destructive', () => {
  const detail = lire('stage', 'DeclarationStage.jsx');
  const bloc = detail.slice(detail.indexOf('const supprimer ='), detail.indexOf('const tuteur ='));
  expect(bloc).toMatch(/Alert\.alert/);
  expect(bloc.indexOf('supprimerConvention(')).toBeGreaterThan(bloc.indexOf("style: 'destructive'"));
  expect(bloc).toMatch(/style: 'cancel'/);
});

test('le formulaire contrôle avant d’envoyer, et le suivi ne montre pas le lien du tuteur', () => {
  const saisie = lire('app', 'stage', 'moi', 'saisie.jsx');
  const detail = lire('app', 'stage', 'moi', '[id].jsx') + lire('stage', 'DeclarationStage.jsx');
  const groupe = lire('compte', 'GroupeCarriere.jsx');
  expect(saisie.indexOf('if (!prepare.envoi)')).toBeGreaterThan(-1);
  expect(saisie.indexOf('creerConvention(')).toBeGreaterThan(saisie.indexOf('if (!prepare.envoi)'));
  expect(saisie).not.toMatch(/Animated\.View/);
  expect(detail).not.toMatch(/lien|jeton/);
  expect(groupe).not.toMatch(/\/stage\/moi|\/stage\/offres/);
  expect(lire('app', 'stage', 'index.jsx')).toMatch(/\/stage\/moi/);
});
