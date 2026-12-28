// Rôle : régression du lot 2 de l'audit MOB-15, au rendu : une erreur est en « annule » avec une icône et s'annonce ; un jour sans cours se lit sans la couleur.
import React from 'react';
import { act, create } from 'react-test-renderer';
import { AccessibilityInfo, Text, View } from 'react-native';
import { THEMES } from '../src/theme';

jest.mock('react-native-reanimated', () => require('../aides-test/animation'));
jest.mock('lucide-react-native/icons/check', () => 'coche');
jest.mock('../src/ui/haptique', () => ({ reussir: jest.fn(), toucher: jest.fn() }));
jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('expo-router', () => ({ useRouter: () => ({ back: jest.fn(), replace: jest.fn(), canGoBack: () => true }) }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0 }) }));
jest.mock('react-i18next', () => ({ useTranslation: () => ({ t: (cle) => cle, i18n: { language: 'fr' } }) }));
jest.mock('../src/ui/Icone', () => ({ __esModule: true, default: () => null }));
jest.mock('../src/ui/BoutonEntete', () => () => null);
jest.mock('../src/ui/Squelette', () => ({ Squelette: () => null }));
jest.mock('../src/semaine/DetailJour', () => () => null);
jest.mock('../src/ui/Appui', () => {
  const { View } = require('react-native');
  return ({ children, exterieur, haptique, ...props }) => <View {...props}>{children}</View>;
});
jest.mock('../src/board/Ecran', () => {
  const { View } = require('react-native');
  return { __esModule: true, default: ({ children }) => <View>{children}</View> };
});
jest.mock('../src/api/donnees', () => ({ chargerDemandeTelephone: jest.fn(), demanderChangementTelephone: jest.fn() }));
// les icônes Lucide sont en modules ES, que Jest ne charge pas ici ; un nom suffit à les reconnaître
jest.mock('lucide-react-native/icons/circle-alert', () => 'alerte');
jest.mock('lucide-react-native/icons/flag', () => 'drapeau');
jest.mock('lucide-react-native/icons/tree-palm', () => 'palmier');
jest.mock('lucide-react-native/icons/calendar-check', () => 'calendrier');
jest.mock('lucide-react-native/icons/school', () => 'ecole');
jest.mock('lucide-react-native/icons/x', () => 'croix');
global.IS_REACT_ACT_ENVIRONMENT = true;

const Icone = require('../src/ui/Icone').default;
const { reussir } = require('../src/ui/haptique');
const ErreurAnnoncee = require('../src/ui/ErreurAnnoncee').default;
const Telephone = require('../src/app/telephone').default;
const VueMois = require('../src/semaine/VueMois').default;
const { chargerDemandeTelephone, demanderChangementTelephone } = require('../src/api/donnees');

const monter = async (element) => {
  let rendu;
  await act(async () => { rendu = create(element); });
  return rendu;
};
const texte = (rendu, contenu) => rendu.root.findAllByType(Text).find((n) => n.props.children === contenu);
const annonce = (noeud) => { for (let n = noeud; n; n = n.parent) if (n.props.accessibilityLiveRegion === 'polite') return true; return false; };
const icones = (rendu) => rendu.root.findAllByType(Icone).map((n) => n.props.de);

test('une erreur d\'action : couleur « annule », icône d\'alerte, annoncée ; rien sans texte', async () => {
  const rendu = await monter(<ErreurAnnoncee classe="mt-2">Le lien n’est pas valable.</ErreurAnnoncee>);
  const noeud = texte(rendu, 'Le lien n’est pas valable.');
  expect(noeud.props.className).toMatch(/\btext-annule\b/);
  expect(annonce(noeud)).toBe(true);
  expect(icones(rendu)).toEqual(['alerte']);
  expect((await monter(<ErreurAnnoncee>{''}</ErreurAnnoncee>)).toJSON()).toBeNull();
});

test('nouveau téléphone : l\'échec est en « annule » avec son icône, le succès a sa coche et sa vibration, tous deux annoncés (G2-9 ; coche : retours du 28 déc.)', async () => {
  const dit = jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => {});
  dit.mockClear();
  chargerDemandeTelephone.mockResolvedValue(null);
  demanderChangementTelephone.mockRejectedValueOnce(new Error('Refus fictif.')).mockResolvedValueOnce({ statut: 'en_attente' });
  const rendu = await monter(<Telephone />);
  const bouton = () => rendu.root.findAll((n) => typeof n.props.onPress === 'function' && n.props.accessibilityRole === 'button')[0];

  await act(async () => { await bouton().props.onPress(); });
  // Le message brut du serveur ne s'affiche pas : la phrase de l'écran (lot 7, refus/phrase.js)
  const echec = texte(rendu, 'app.telephone.erreur');
  expect(echec.props.className).toMatch(/\btext-annule\b/);
  expect(annonce(echec)).toBe(true);
  expect(icones(rendu)).toContain('alerte');
  expect(icones(rendu)).not.toContain('coche');
  expect(reussir).not.toHaveBeenCalled();

  await act(async () => { await bouton().props.onPress(); });
  expect(texte(rendu, 'app.telephone.envoyee')).toBeDefined();
  expect(icones(rendu)).toContain('coche');
  expect(icones(rendu)).not.toContain('alerte');
  expect(dit.mock.calls.filter(([phrase]) => phrase === 'app.telephone.envoyee')).toHaveLength(1);
  expect(reussir).toHaveBeenCalledTimes(1);
  dit.mockRestore();
});

test('vue Mois : un jour férié et les vacances ont chacun leur icône, reprise dans la légende (G4-5)', async () => {
  const props = { mois: new Date(2026, 11, 1), seances: [], jourChoisi: '2026-12-01', choisir: () => {}, onSeance: () => {} };
  const compte = (rendu, nom) => icones(rendu).filter((i) => i === nom).length;
  const vide = await monter(<VueMois {...props} />);
  for (const cle of ['app.mois.types.vacances', 'app.mois.types.ferie']) expect(texte(vide, cle)).toBeTruthy();

  const evenements = [
    { id: 1, titre: 'Férié fictif', type: 'ferie', date_debut: '2026-12-08', date_fin: '2026-12-08' },
    { id: 2, titre: 'Vacances fictives', type: 'vacances', date_debut: '2026-12-21', date_fin: '2026-12-22' },
  ];
  const rendu = await monter(<VueMois {...props} evenements={evenements} />);
  expect(compte(rendu, 'drapeau') - compte(vide, 'drapeau')).toBe(1);
  expect(compte(rendu, 'palmier') - compte(vide, 'palmier')).toBe(2);
  // L'icône porte le sens : elle est écrite dans la couleur du texte, pas dans la teinte du type
  for (const n of rendu.root.findAllByType(Icone).filter((i) => ['drapeau', 'palmier'].includes(i.props.de) && [12, 14].includes(i.props.taille))) {
    expect(Object.values(THEMES).map((t) => t.couleurs.lettre)).toContain(n.props.couleur);
  }
});

test('vue Mois : un jour férié garde son anneau d\'examen et ses cours à côté de l\'icône (relecture du 12 déc.)', async () => {
  const seance = (id, courseCode) => ({ id, course: courseCode, courseCode, start: new Date(2026, 11, 8, 9), status: 'planifie' });
  const rendu = await monter(
    <VueMois
      mois={new Date(2026, 11, 1)}
      jourChoisi="2026-12-01"
      choisir={() => {}}
      onSeance={() => {}}
      seances={[seance(1, 'F1'), seance(2, 'F2'), seance(3, 'F3')]}
      examens={[{ id: 9, titre: 'Examen fictif', date: '2026-12-08' }]}
      evenements={[{ id: 1, titre: 'Férié fictif', type: 'ferie', date_debut: '2026-12-08', date_fin: '2026-12-08' }]}
    />
  );
  const jour = rendu.root.findAll((n) => n.type === View && /^mardi 8 décembre/.test(n.props.accessibilityLabel ?? ''))[0];
  const marques = (id) => jour.findAll((n) => n.type === View && n.props.testID === id);
  expect(jour.findAllByType(Icone).map((n) => n.props.de)).toEqual(['drapeau']);
  expect(marques('anneau-examen')).toHaveLength(1);
  expect(marques('point-cours')).toHaveLength(1);
  // Les deux autres cours ne tiennent pas dans la case : ils sont comptés
  expect(jour.findAllByType(Text).map((n) => [].concat(n.props.children).join(''))).toContain('+2');
});
