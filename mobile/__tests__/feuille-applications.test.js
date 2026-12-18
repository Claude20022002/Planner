// Rôle : feuille Applications (avenant 5, § 3.2) : tuiles d'Études puis de Ressources, Absences masquées quand elles sont fermées, tuile qui ouvre l'écran et ferme la feuille, croix à gauche ; logos des modules (avenant 6, lot 13h) ; tuile Projets (lot 13m).
import { bouton, doublerEcrans, parEtiquette, parRole, texteEcrit } from '../aides-test/ecrans';

const routeur = {};
jest.mock('../src/verre/Verre', () => ({ FondFlou: () => null, Verre: () => null, useMargeOnglets: () => 0 }));
// LocalSvg lit le fichier par le réseau de Metro : simulé, il garde la ressource reçue pour le test
jest.mock('react-native-svg/css', () => {
  const { View } = require('react-native');
  return { LocalSvg: ({ asset }) => <View testID="logo-module" asset={asset} /> };
});
const mockAbsences = { ouvertes: true };
jest.doMock('../src/etudes/justificatifsC', () => ({ sonderAbsences: jest.fn(async () => mockAbsences.ouvertes) }));
const mockProjets = { ouverts: true };
jest.doMock('../src/projets/api', () => ({ sonderProjets: jest.fn(async () => mockProjets.ouverts) }));
const { act, monter } = doublerEcrans(jest, { routeur });

const navigation = require('../src/navigation/applications');
const FeuilleApplications = require('../src/navigation/FeuilleApplications').default;

afterEach(() => act(() => navigation.fermerApplications()));

const ouvrir = async () => {
  const rendu = await monter(FeuilleApplications);
  await act(async () => navigation.ouvrirApplications());
  await act(async () => {});
  return rendu;
};

test('fermée, la feuille ne montre rien', async () => {
  const rendu = await monter(FeuilleApplications);
  expect(texteEcrit(rendu)).not.toContain('Cours');
});

test('ouverte : Études puis Ressources, des tuiles aux noms courts, Absences comprises quand elles sont ouvertes', async () => {
  mockAbsences.ouvertes = true;
  const texte = texteEcrit(await ouvrir());
  const ordre = ['Applications', 'Études', 'Cours', 'Projets', 'Absences', 'Examens', 'Notes', 'Calendrier', 'Documents', 'Finance', 'Ressources', 'Stage', 'Idées', 'Bibliothèque'];
  const places = ordre.map((mot) => texte.indexOf(mot));
  expect(places.every((p) => p >= 0)).toBe(true);
  expect([...places].sort((a, b) => a - b)).toEqual(places);
});

test('Absences fermées par l\'école : sa tuile disparaît, les autres restent', async () => {
  mockAbsences.ouvertes = false;
  const rendu = await ouvrir();
  expect(texteEcrit(rendu)).not.toContain('Absences');
  expect(texteEcrit(rendu)).toContain('Examens');
  mockAbsences.ouvertes = true;
});

test('Projets : la tuile ouvre la liste ; elle disparaît quand la route répond 404 sans code', async () => {
  mockProjets.ouverts = true;
  const rendu = await ouvrir();
  await act(async () => bouton(rendu, 'Mes projets. Projets de vos cours et de l’année, leurs jalons et leurs pièces').props.onPress());
  expect(routeur.push).toHaveBeenLastCalledWith('/projets');
  mockProjets.ouverts = false;
  const ferme = await ouvrir();
  expect(texteEcrit(ferme)).not.toContain('Projets');
  expect(texteEcrit(ferme)).toContain('Cours');
  mockProjets.ouverts = true;
});

test('chaque tuile est un bouton lu avec son titre complet et son aide', async () => {
  const rendu = await ouvrir();
  expect(parEtiquette(rendu, 'Mes cours et supports. Vos cours, leurs travaux et leurs documents')).toHaveLength(1);
  expect(parEtiquette(rendu, /^Bibliothèque\. /)).toHaveLength(1);
  expect(parRole(rendu, 'header').map((n) => [n.props.children].flat().join(''))).toEqual(['Applications', 'Études', 'Ressources']);
});

test('toucher une tuile pousse son écran, puis ferme la feuille', async () => {
  const rendu = await ouvrir();
  // Régression du 13 déc. : fermée avant la navigation, la fenêtre de la feuille avalait l'écran poussé
  let ouverteAuPush = null;
  routeur.push.mockImplementationOnce(() => { ouverteAuPush = navigation.applicationsOuvertes(); });
  await act(async () => bouton(rendu, 'Mes examens. Dates, salles et places de vos épreuves').props.onPress());
  expect(routeur.push).toHaveBeenLastCalledWith('/etudes/examens');
  expect(ouverteAuPush).toBe(true);
  expect(navigation.applicationsOuvertes()).toBe(false);
});

describe('logos des modules (avenant 6, lot 13h)', () => {
  const fs = require('fs');
  const path = require('path');
  const { LOGOS_RUBRIQUES, logoDe } = require('../src/navigation/logosModules');
  const { RUBRIQUES_ETUDES, RUBRIQUES_RESSOURCES } = require('../src/navigation/rubriques');
  const dossier = path.resolve(__dirname, '../../shared/icones/modules');

  test('chaque logo nommé existe dans shared/icones/modules, en dessin détaillé', () => {
    for (const { module } of Object.values(LOGOS_RUBRIQUES)) {
      expect(fs.existsSync(path.join(dossier, `${module}.svg`))).toBe(true);
    }
  });

  test('toutes les rubriques ont un logo, sauf Idées et Projets qui gardent leur icône', () => {
    const sansLogo = [...RUBRIQUES_ETUDES, ...RUBRIQUES_RESSOURCES].map((r) => r.cle).filter((cle) => !logoDe(cle));
    expect(sansLogo).toEqual(['projets', 'resultats', 'idees']);
  });

  test('la feuille pose un logo par tuile qui en a un, caché à TalkBack', async () => {
    mockAbsences.ouvertes = true;
    const rendu = await ouvrir();
    const logos = rendu.root.findAll((n) => n.props.testID === 'logo-module' && typeof n.type === 'string');
    expect(logos).toHaveLength(8);
    for (const logo of logos) {
      let cadre = logo.parent;
      while (cadre && cadre.props.importantForAccessibility === undefined) cadre = cadre.parent;
      expect(cadre.props.importantForAccessibility).toBe('no-hide-descendants');
      expect(cadre.props.accessibilityElementsHidden).toBe(true);
    }
  });
});

test('chaque titre de tuile tient sur une ligne, sous text-sm (essai MOB-01)', async () => {
  const { TAILLES_TEXTE } = require('../echelle');
  const textes = require('../src/navigation/textes');
  const {
    ECHELLE_MIN_TITRE, PLAFOND_TITRE, TAILLE_TITRE_TUILE, largeurTitreTuile, titreTient, titresApplications,
  } = require('../src/navigation/titresTuiles');
  const { largeurLibelle } = require('../src/navigation/barre');
  expect(textes.ar).toBeUndefined();
  expect(TAILLE_TITRE_TUILE).toBeLessThan(TAILLES_TEXTE.sm.px);
  expect(ECHELLE_MIN_TITRE).toBe(0.8);
  const rendu = await ouvrir();
  const noms = titresApplications();
  const noeuds = rendu.root.findAll((n) => n.props.adjustsFontSizeToFit === true && noms.includes(n.props.children));
  expect(new Set(noeuds.map((n) => n.props.children)).size).toBe(11);
  for (const noeud of noeuds) {
    expect(noeud.props.numberOfLines).toBe(1);
    expect(noeud.props.adjustsFontSizeToFit).toBe(true);
    expect(noeud.props.minimumFontScale).toBe(ECHELLE_MIN_TITRE);
    const styles = [noeud.props.style].flat();
    expect(styles.some((s) => s && s.fontSize === TAILLE_TITRE_TUILE)).toBe(true);
  }
  const etroit = largeurTitreTuile(320);
  // L'ancienne taille text-sm coupait « Bibliothèque » au milieu du mot sur un écran de 320 dp
  expect(largeurLibelle('Bibliothèque', TAILLES_TEXTE.sm.px)).toBeGreaterThan(etroit);
  for (const nom of noms) expect(titreTient(nom, etroit, PLAFOND_TITRE * ECHELLE_MIN_TITRE)).toBe(true);
});

test('la croix, à gauche du titre, ferme la feuille', async () => {
  const rendu = await ouvrir();
  const fermer = parEtiquette(rendu, 'Fermer')[0];
  const titre = parRole(rendu, 'header')[0];
  const ordre = rendu.root.findAll((n) => n === fermer || n === titre);
  expect(ordre[0]).toBe(fermer);
  await act(async () => bouton(rendu, 'Fermer').props.onPress());
  expect(navigation.applicationsOuvertes()).toBe(false);
});
