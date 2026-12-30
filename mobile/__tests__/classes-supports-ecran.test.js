// Rôle : dépôt d’un support (MOB-23, lot 1, relecture) : pas de Photo ; un brouillon dont le masquage échoue se dit, et Réessayer rejoue le PUT.
import React from 'react';
import { act, create } from 'react-test-renderer';
import { Text } from 'react-native';
jest.mock('react-native-reanimated', () => require('../aides-test/animation'));
jest.mock('lucide-react-native/icons/check', () => () => null);
jest.mock('../src/ui/haptique', () => ({ reussir: jest.fn(), toucher: jest.fn() }));
jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (cle) => {
      const { fr } = require('../src/classes/textes');
      const nom = String(cle).replace('app.classes.', '').replace('app.tableau.', '');
      return fr.classes[nom] ?? (nom === 'reessayer' ? 'Réessayer' : cle);
    },
    i18n: { language: 'fr' },
  }),
}));
jest.mock('../src/theme', () => ({ useTheme: () => ({ couleurs: { accent: 'a', lettre: 'l', lettreAttenuee: 'la', filet: 'f', surAccent: 's' } }) }));
jest.mock('../src/ui/Appui', () => {
  const { View } = require('react-native');
  return ({ children, className, exterieur, haptique, ...props }) => <View {...props}>{children}</View>;
});
jest.mock('../src/formulaire/ChampTexte', () => {
  const { Text, View } = require('react-native');
  return ({ libelle }) => <View><Text>{libelle}</Text></View>;
});
jest.mock('../src/formulaire/BoutonEnvoi', () => {
  const { Text, View } = require('react-native');
  return ({ titre, onPress }) => <View accessibilityRole="button" accessibilityLabel={titre} onPress={onPress}><Text>{titre}</Text></View>;
});
jest.mock('../src/ui/BoutonEntete', () => () => null);
jest.mock('../src/enseignant/supports/FeuilleSection', () => () => null);
jest.mock('../src/enseignant/supports/CopieSections', () => () => null);
jest.mock('lucide-react-native/icons/pencil', () => () => null);
jest.mock('../src/ui/EtatLecture', () => {
  const { Text } = require('react-native');
  return ({ phrase }) => (phrase ? <Text>{phrase}</Text> : null);
});
jest.mock('../src/ui/ProgressionEnvoi', () => () => null);
jest.mock('../src/classes/api', () => ({
  creerSection: jest.fn(),
  chargerEspace: jest.fn(),
  lecteursDuSupport: jest.fn(async () => []),
  TITRES_SECTIONS: ['Cours', 'TP', 'TD'],
  publierSupport: jest.fn(),
}));
jest.mock('../src/classes/choix', () => ({
  choisirFichierSupport: jest.fn(async () => ({ uri: 'file://cours.pdf', nom: 'cours.pdf', type: 'application/pdf', octets: 4 })),
  choisirPhotoSupport: jest.fn(),
  prendrePhotoSupport: jest.fn(),
}));
jest.mock('../src/classes/depot', () => ({
  cleRefusDepot: () => 'app.classes.depotEchec',
  reponsePerdue: () => false,
  deposerFichier: jest.fn(),
  deposerLien: jest.fn(),
}));

const { publierSupport } = require('../src/classes/api');
const { deposerFichier } = require('../src/classes/depot');
const PartieSupportsEnseignant = require('../src/classes/PartieSupportsEnseignant').default;

global.IS_REACT_ACT_ENVIRONMENT = true;

const espace = { sections: [{ id_section: 3, titre: 'Cours', supports: [] }] };
const textes = (rendu) => rendu.root.findAllByType(Text).map((n) => [].concat(n.props.children).join(''));

const monter = async () => {
  let rendu;
  await act(async () => {
    rendu = create(<PartieSupportsEnseignant idCours={2} idGroupe={10} espace={espace} lecture={null} onReessayer={jest.fn()} />);
  });
  return rendu;
};

const toucher = async (rendu, nom) => {
  const cible = rendu.root.findAll((n) => n.props.accessibilityRole === 'button').find((n) => {
    const libelle = n.props.accessibilityLabel;
    const contenu = n.findAllByType(Text).map((x) => [].concat(x.props.children).join('')).join('');
    return libelle === nom || contenu === nom;
  });
  expect(cible).toBeTruthy();
  await act(async () => { await cible.props.onPress(); });
};

beforeEach(() => {
  jest.clearAllMocks();
  publierSupport.mockResolvedValue({ id_support: 12, visible: false });
});

test('Ajouter propose Fichier, Lien et Section, sans Photo', async () => {
  const rendu = await monter();
  await toucher(rendu, 'Ajouter');
  const vus = textes(rendu);
  expect(vus).toEqual(expect.arrayContaining(['Fichier', 'Lien', 'Section']));
  expect(vus).not.toContain('Photo');
});

test('un brouillon dont le masquage échoue se dit, et Réessayer rejoue le PUT', async () => {
  const echec = Object.assign(new Error('brouillon'), { name: 'BrouillonNonMasque', id_support: 12 });
  deposerFichier.mockRejectedValueOnce(echec);
  const rendu = await monter();
  await toucher(rendu, 'Ajouter');
  await toucher(rendu, 'Fichier');
  await toucher(rendu, 'Cours');
  await toucher(rendu, 'Garder en brouillon');
  await toucher(rendu, 'Enregistrer le brouillon');
  expect(textes(rendu).join(' ')).toContain('Le support est publié : il n’a pas pu être gardé en brouillon.');
  await toucher(rendu, 'Réessayer');
  expect(publierSupport).toHaveBeenCalledWith(12, false);
});
