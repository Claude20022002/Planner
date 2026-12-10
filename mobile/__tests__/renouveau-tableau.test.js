// Rôle : règles du tableau de bord du renouveau : la route et son lien dans le hub, le hook de données (qui ne
// demande pas les supports de cours), et le rendu de la journée dans ses quatre états, avec le trait de l'heure.
import fs from 'fs';
import path from 'path';
import React from 'react';
import { act, create } from 'react-test-renderer';
import { Text } from 'react-native';

jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('react-native-reanimated', () => {
  const { View } = require('react-native');
  return { __esModule: true, default: { View }, useReducedMotion: () => true };
});
jest.mock('../src/ui/haptique', () => ({ toucher: () => {} }));
jest.mock('react-i18next', () => ({ useTranslation: () => ({ t: (cle) => cle, i18n: { language: 'fr' } }) }));

const RACINE = path.join(__dirname, '..');
const lire = (...morceaux) => fs.readFileSync(path.join(RACINE, ...morceaux), 'utf8');

// Les icônes Lucide sont des modules ESM que jest ne transforme pas (node_modules est ignoré) : un composant
// vide par chemin, lus dans la table d'icônes pour n'en oublier aucun
const NOMS_ICONES = [...lire('src', 'renouveau', 'icones.js').matchAll(/lucide-react-native\/icons\/([a-z0-9-]+)/g)].map((trouvaille) => trouvaille[1]);
for (const nom of NOMS_ICONES) jest.doMock(`lucide-react-native/icons/${nom}`, () => ({ __esModule: true, default: () => null }));
global.IS_REACT_ACT_ENVIRONMENT = true;

const { ETAT_FICTIF, JOURNEE_FICTIVE } = require('../src/renouveau/apercu');
const Journee = require('../src/renouveau/Journee').default;
const Vedette = require('../src/renouveau/Vedette').default;
const Seance = require('../src/renouveau/Seance').default;
const TraitMaintenant = require('../src/renouveau/TraitMaintenant').default;
const Squelette = require('../src/renouveau/Squelette').default;
const EtatVide = require('../src/renouveau/EtatVide').default;
const { CHANGEMENTS_AFFICHES } = require('../src/renouveau/Changements');

const monter = (proprietes) => {
  let rendu;
  act(() => {
    rendu = create(<Journee maintenant={JOURNEE_FICTIVE.maintenant} {...proprietes} />);
  });
  return rendu;
};
const textes = (rendu) => rendu.root.findAllByType(Text).map((noeud) => [].concat(noeud.props.children).join(''));
const nombre = (rendu, Composant) => rendu.root.findAllByType(Composant).length;
const VIDE = { vedette: null, duJour: [], changements: [], etat: ETAT_FICTIF };

describe('la route et ses données', () => {
  test('le tableau de bord existe et le hub y mène', () => {
    expect(fs.existsSync(path.join(RACINE, 'src', 'app', 'renouveau', 'tableau.jsx'))).toBe(true);
    expect(lire('src', 'app', 'renouveau', 'index.jsx')).toContain("{ cle: 'tableau', route: '/renouveau/tableau' }");
  });

  test('le hook lit le tableau et les alertes, jamais les supports de cours', () => {
    const source = lire('src', 'renouveau', 'useTableau.js');
    expect(source).toContain('chargerTableau');
    expect(source).toContain('chargerAlertes');
    expect(source).not.toMatch(/chargerSupports|biblio/);
  });
});

describe('la journée rendue', () => {
  test('chargée : la vedette, le trait de l’heure, le reste du jour, puis les changements', () => {
    const rendu = monter({ ...JOURNEE_FICTIVE, etat: ETAT_FICTIF });
    expect({ vedette: nombre(rendu, Vedette), trait: nombre(rendu, TraitMaintenant), seances: nombre(rendu, Seance) }).toEqual({ vedette: 1, trait: 1, seances: 4 });
    const lus = textes(rendu);
    expect(lus).toContain('renouveau:tableau.plusTard');
    expect(lus).toContain('renouveau:tableau.changements');
    expect(lus).toContain('renouveau:tableau.prochaine');
  });

  test('le trait de l’heure n’apparaît que si la vedette est du jour', () => {
    const autreJour = { ...JOURNEE_FICTIVE.vedette, session: { ...JOURNEE_FICTIVE.vedette.session, date: '2030-01-01' } };
    const rendu = monter({ ...JOURNEE_FICTIVE, vedette: autreJour, etat: ETAT_FICTIF });
    expect(nombre(rendu, Vedette)).toBe(1);
    expect(nombre(rendu, TraitMaintenant)).toBe(0);
  });

  test('chargement : rien avant une seconde, puis le squelette de la forme finale', () => {
    jest.useFakeTimers();
    const rendu = monter({ ...VIDE, etat: { ...ETAT_FICTIF, chargement: true } });
    expect(nombre(rendu, Squelette)).toBe(0);
    act(() => {
      jest.advanceTimersByTime(1000);
    });
    expect(nombre(rendu, Squelette)).toBeGreaterThan(0);
    expect({ vedette: nombre(rendu, Vedette), vide: nombre(rendu, EtatVide) }).toEqual({ vedette: 0, vide: 0 });
    jest.useRealTimers();
  });

  test('échec : le message et la nouvelle tentative, sans état vide', () => {
    const rendu = monter({ ...VIDE, etat: { ...ETAT_FICTIF, erreur: true } });
    const lus = textes(rendu);
    expect(lus).toContain('renouveau:tableau.erreur');
    expect(lus).toContain('renouveau:commun.reessayer');
    expect(nombre(rendu, EtatVide)).toBe(0);
  });

  test('vide : l’état vide, sans vedette ni trait, avec l’action « Voir la semaine » quand l’écran la donne', () => {
    const rendu = monter(VIDE);
    expect(nombre(rendu, EtatVide)).toBe(1);
    expect({ vedette: nombre(rendu, Vedette), trait: nombre(rendu, TraitMaintenant) }).toEqual({ vedette: 0, trait: 0 });
    expect(textes(rendu)).not.toContain('renouveau:tableau.voirSemaine');
    expect(textes(monter({ ...VIDE, surVoirSemaine: () => {} }))).toContain('renouveau:tableau.voirSemaine');
  });

  test('hors ligne : l’heure de la dernière mise à jour, et la journée de la copie', () => {
    const rendu = monter({ ...JOURNEE_FICTIVE, etat: { ...ETAT_FICTIF, horsLigne: true, le: new Date().toISOString() } });
    expect(textes(rendu)).toContain('renouveau:commun.horsLigne');
    expect(nombre(rendu, Vedette)).toBe(1);
  });

  test('les changements récents sont limités à trois', () => {
    const alertes = [1, 2, 3, 4].map((rang) => ({ id_notification: `essai-${rang}`, titre: `Alerte ${rang}`, message: `Message ${rang}` }));
    const rendu = monter({ ...JOURNEE_FICTIVE, changements: alertes, etat: ETAT_FICTIF });
    expect(textes(rendu).filter((texte) => /^Alerte \d$/.test(texte))).toHaveLength(CHANGEMENTS_AFFICHES);
  });
});
