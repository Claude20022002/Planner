// Rôle : mesures et règles de la barre d'onglets flottante et du badge de l'école (avenant 2, § 10) ; aucun nom d'école dans le code.
import fs from 'fs';
import path from 'path';
import {
  LARGEUR_MIN_ONGLET, ONGLETS_VISIBLES, PASTILLE, PILULE_H, RETRECISSEMENT_MIN, TAILLE_LIBELLE, ecartBas, hauteurOnglets, largeurColonne, largeurLibelleEstimee, routesVisibles,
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

  test.each(['fr', 'en'])('à 320 px, chaque libellé tient dans sa colonne en %s, au besoin rétréci (estimation, à vérifier sur téléphone)', (langue) => {
    const libelles = ONGLETS_VISIBLES.filter((nom) => nom !== 'scan').map((nom) => i18n.t(`app.onglets.${{ index: 'aujourdhui', semaine: 'planning' }[nom] ?? nom}`, { lng: langue }));
    for (const libelle of libelles) expect(largeurLibelleEstimee(libelle, TAILLE_LIBELLE * RETRECISSEMENT_MIN)).toBeLessThanOrEqual(largeurColonne(320));
  });

  test('une colonne est assez large pour le doigt, et la pastille y tient dès 320 px', () => {
    expect(largeurColonne(320)).toBeGreaterThanOrEqual(LARGEUR_MIN_ONGLET);
    expect(PASTILLE.largeur).toBeLessThanOrEqual(largeurColonne(320));
    expect(PILULE_H).toBeGreaterThanOrEqual(56);
  });

  test('chaque onglet montre son libellé, actif ou non (chef, 9 déc. : comme WhatsApp)', () => {
    const barre = lire('navigation', 'BarreOnglets.jsx');
    expect(barre).not.toMatch(/\{actif \? \(\s*<Text/);
    expect(barre).toMatch(/adjustsFontSizeToFit/);
  });

  test('l\'écart sous la pilule suit la zone sûre sans descendre sous 12 px ; le contenu laisse cette place', () => {
    expect(ecartBas(0)).toBe(12);
    expect(ecartBas(34)).toBe(26);
    expect(hauteurOnglets(34)).toBe(PILULE_H + 26);
    expect(hauteurOnglets()).toBe(PILULE_H + 12);
  });

  test('transition fluide au changement d\'onglet (chef, 9 déc.), rien quand le téléphone demande moins de mouvement', () => {
    const barre = lire('navigation', 'BarreOnglets.jsx');
    expect(barre).toMatch(/useReducedMotion/);
    expect(barre).toMatch(/withSpring\(cible, RESSORT_PASTILLE\)/);
    // eslint-disable-next-line global-require
    const { animationOnglets } = require('../src/navigation/barre');
    expect(animationOnglets(false)).toBe('shift');
    expect(animationOnglets(true)).toBe('none');
    const layout = lire('app', '(onglets)', '_layout.jsx');
    expect(layout).toMatch(/animation: animationOnglets\(reduire\)/);
  });

  test('la pastille se pose au centre de la colonne de l\'onglet actif, dans la rangée', () => {
    // eslint-disable-next-line global-require
    const { xPastille, PAD_PILULE: pad } = require('../src/navigation/barre');
    const largeur = 366;
    const colonne = (largeur - 2 * pad) / 5;
    expect(xPastille(0, largeur)).toBeCloseTo(pad + (colonne - PASTILLE.largeur) / 2);
    expect(xPastille(4, largeur) + PASTILLE.largeur).toBeLessThanOrEqual(largeur - pad);
    expect(xPastille(2, largeur) + PASTILLE.largeur / 2).toBeCloseTo(largeur / 2);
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

  test('plus d\'icônes Material dans l\'en-tête et la barre', () => {
    for (const f of [['board', 'Ecran.jsx'], ['navigation', 'BarreOnglets.jsx']]) {
      expect(lire(...f)).not.toMatch(/MaterialCommunityIcons/);
    }
  });

  test('régression (essai du 9 déc.) : plus de bouton ni de feuille des espaces, qui répétaient la barre et Ressources', () => {
    expect(ecran).not.toMatch(/BoutonEspaces/);
    expect(fs.existsSync(path.join(src, 'espaces', 'BoutonEspaces.jsx'))).toBe(false);
  });
});

describe('régression (essai du 9 déc.) : onglets tassés à gauche', () => {
  // eslint-disable-next-line global-require
  const { styleOnglet } = require('../src/navigation/barre');

  test('chaque onglet prend une part égale de la rangée', () => {
    expect(styleOnglet()).toMatchObject({ flexGrow: 1, flexBasis: 0, minWidth: LARGEUR_MIN_ONGLET });
  });

  test.each([['navigation', 'BarreOnglets.jsx'], ['semaine', 'GrilleSemaine.jsx']])('%s/%s : la mise en page ne passe pas par un style-fonction de Pressable', (...chemin) => {
    expect(lire(...chemin)).not.toMatch(/style=\{\(\{\s*pressed/);
  });

  test('la barre pose la place de chaque onglet par styleOnglet', () => {
    expect(lire('navigation', 'BarreOnglets.jsx')).toMatch(/style=\{styleOnglet\(\)\}/);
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
