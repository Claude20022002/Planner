// Rôle : mesures et règles de la barre d'onglets flottante et du badge de l'école (avenant 2, § 10) ; aucun nom d'école dans le code.
import fs from 'fs';
import path from 'path';
import {
  LARGEUR_MIN_ONGLET, ONGLETS_VISIBLES, PILULE_H, ecartBas, hauteurOnglets, largeurLibelleEstimee, largeurLibelleMax, routesVisibles,
} from '../src/navigation/barre';
import { IDENTITE_PLANNER, badgeEcole, nomOuverture } from '../src/ecole';

jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

const i18n = require('../src/i18n').default;
const src = path.join(__dirname, '..', 'src');
const lire = (...morceaux) => fs.readFileSync(path.join(src, ...morceaux), 'utf8');

describe('la pilule d\'onglets', () => {
  test('les cinq onglets, dans l\'ordre, et le layout les déclare tous', () => {
    expect(ONGLETS_VISIBLES).toEqual(['index', 'semaine', 'scan', 'etudes', 'ressources']);
    const layout = lire('app', '(onglets)', '_layout.jsx');
    for (const nom of ONGLETS_VISIBLES) expect(layout).toMatch(new RegExp(`name="${nom}"`));
    expect(layout).toMatch(/tabBar=\{/);
  });

  test('les routes cachées (compte, bibliothèque, jeux) n\'entrent pas dans la barre, même si le navigateur les liste', () => {
    const routes = ['bibliotheque', 'index', 'compte', 'ressources', 'semaine', 'jeux', 'scan', 'etudes'].map((name) => ({ name, key: `${name}-1` }));
    expect(routesVisibles(routes).map((r) => r.name)).toEqual(ONGLETS_VISIBLES);
  });

  test('une route manquante est ignorée, sans erreur', () => {
    expect(routesVisibles([{ name: 'index', key: 'a' }]).map((r) => r.name)).toEqual(['index']);
  });

  test.each(['fr', 'en'])('à 320 px, le libellé de l\'onglet actif le plus long tient en %s (estimation, à vérifier sur téléphone)', (langue) => {
    const libelles = ONGLETS_VISIBLES.filter((nom) => nom !== 'scan').map((nom) => i18n.t(`app.onglets.${{ index: 'aujourdhui', semaine: 'planning' }[nom] ?? nom}`, { lng: langue }));
    for (const libelle of libelles) expect(largeurLibelleEstimee(libelle)).toBeLessThanOrEqual(largeurLibelleMax(320));
  });

  test('la place du libellé grandit avec l\'écran et reste positive à 320 px', () => {
    expect(largeurLibelleMax(320)).toBeGreaterThan(0);
    expect(largeurLibelleMax(390)).toBeGreaterThan(largeurLibelleMax(320));
  });

  test('un onglet au repos est assez large pour le doigt de côté', () => {
    expect(LARGEUR_MIN_ONGLET).toBeGreaterThanOrEqual(40);
    expect(PILULE_H).toBeGreaterThanOrEqual(56);
  });

  test('l\'écart sous la pilule suit la zone sûre sans descendre sous 12 px ; le contenu laisse cette place', () => {
    expect(ecartBas(0)).toBe(12);
    expect(ecartBas(34)).toBe(26);
    expect(hauteurOnglets(34)).toBe(PILULE_H + 26);
    expect(hauteurOnglets()).toBe(PILULE_H + 12);
  });

  test('aucun mouvement au changement d\'onglet : la barre ne déclare ni animation ni ressort (avenant 2, § 5)', () => {
    const barre = lire('navigation', 'BarreOnglets.jsx');
    expect(barre).not.toMatch(/reanimated|withSpring|withTiming|Animated|LayoutAnimation/);
  });
});

describe('le badge de l\'école', () => {
  test('sans identité reçue du serveur (Planner seul), rien', () => {
    expect(badgeEcole(IDENTITE_PLANNER)).toBeNull();
  });

  test('avec l\'identité du serveur : le nom court et l\'adresse du logo', () => {
    const badge = badgeEcole({ nom: 'École d\'essai', nom_court: 'Essai', logo: { version: 3 } });
    expect(badge.nom).toBe('Essai');
    expect(badge.logo).toMatch(/\/etablissement\/logo\?v=3$/);
  });

  test('sans logo, le nom seul ; sans nom court, rien', () => {
    expect(badgeEcole({ nom: 'École d\'essai', nom_court: 'Essai', logo: null })).toEqual({ nom: 'Essai', logo: null });
    expect(badgeEcole({ nom: 'École d\'essai', nom_court: '  ', logo: null })).toBeNull();
  });

  test("l'ouverture montre le nom complet de l'école, sinon son nom court, sinon rien (Planner seul)", () => {
    expect(nomOuverture(IDENTITE_PLANNER)).toBeNull();
    expect(nomOuverture({ nom: "École d'essai", nom_court: 'Essai' })).toBe("École d'essai");
    expect(nomOuverture({ nom: '', nom_court: 'Essai' })).toBe('Essai');
    expect(nomOuverture({ nom: ' ', nom_court: ' ' })).toBeNull();
  });

  test('le composant ne lit que l\'identité du serveur : aucun nom ni logo écrit dans le fichier', () => {
    const composant = lire('ui', 'BadgeEcole.jsx');
    expect(composant).toMatch(/badgeEcole\(\)/);
    expect(composant).not.toMatch(/require\(|\.png|\.svg|https?:/);
  });
});

describe('l\'en-tête commun', () => {
  const ecran = lire('board', 'Ecran.jsx');

  test('le badge de l\'école figure sur les écrans racine seulement (espaces par défaut)', () => {
    expect(ecran).toMatch(/ecole = espaces/);
    expect(ecran).toMatch(/<BadgeEcole/);
  });

  test('plus de bandeau ni de capitales espacées : titre en phrase sur le fond', () => {
    expect(ecran).not.toMatch(/textTransform|letterSpacing|panneau|creerStyles|cadre/);
  });

  test('plus d\'icônes Material dans l\'en-tête et la feuille des espaces', () => {
    for (const f of [['board', 'Ecran.jsx'], ['espaces', 'BoutonEspaces.jsx'], ['navigation', 'BarreOnglets.jsx']]) {
      expect(lire(...f)).not.toMatch(/MaterialCommunityIcons/);
    }
  });
});

describe('transitions de la pile', () => {
  // eslint-disable-next-line global-require
  const { ECRANS_EN_FONDU, OPTIONS_PILE, OPTIONS_FONDU } = require('../src/navigation/transitions');
  const existe = (nom) => {
    const base = path.join(src, 'app', nom);
    return fs.existsSync(`${base}.jsx`) || fs.existsSync(base);
  };

  test('chaque écran en fondu est une vraie route', () => {
    for (const nom of ECRANS_EN_FONDU) expect(existe(nom)).toBe(true);
  });

  test('poussée native par défaut, fondu seulement pour les onglets, le scanner et la connexion', () => {
    expect(OPTIONS_PILE.animation).toBe('default');
    expect(OPTIONS_FONDU.animation).toBe('fade');
    expect(ECRANS_EN_FONDU).toEqual(expect.arrayContaining(['(onglets)', 'scanner', 'connexion']));
    expect(ECRANS_EN_FONDU).not.toContain('seance/[id]');
    expect(ECRANS_EN_FONDU).not.toContain('cours/[classe]');
  });

  test('la pile racine lit ce tableau au lieu de poser un fondu partout', () => {
    const racine = lire('app', '_layout.jsx');
    expect(racine).toMatch(/ECRANS_EN_FONDU\.map/);
    expect(racine).not.toMatch(/animation: 'fade'/);
  });
});
