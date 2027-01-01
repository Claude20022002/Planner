// Rôle : MOB-24, lot C : l'enseignant écrit le titre, la nature et l'objectif d'une section, la relit, et garde sa saisie si l'envoi échoue.
import React from 'react';
import { act, create } from 'react-test-renderer';
import { Text } from 'react-native';

for (const icone of ['pencil', 'file-text', 'link']) jest.doMock(`lucide-react-native/icons/${icone}`, () => () => null);
jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (cle, vars = {}) => {
      const { fr } = require('../src/classes/textes');
      const modele = String(cle).replace('app.classes.', '').split('.').reduce((o, k) => o?.[k], fr.classes) ?? cle;
      return String(modele).replace(/\{\{(\w+)\}\}/g, (_, v) => String(vars[v] ?? ''));
    },
  }),
}));
jest.mock('../src/theme', () => ({ useTheme: () => ({ couleurs: {} }) }));
jest.mock('../src/ui/annoncer', () => ({ annoncer: jest.fn() }));
jest.mock('../src/ui/Appui', () => {
  const { View } = require('react-native');
  return ({ children, className, haptique, ...props }) => <View {...props}>{children}</View>;
});
jest.mock('../src/ui/Icone', () => () => null);
jest.mock('../src/ui/ErreurAction', () => {
  const { Text } = require('react-native');
  return ({ children }) => <Text>{children}</Text>;
});
jest.mock('../src/ui/EtatLecture', () => () => null);
jest.mock('../src/verre/Defilement', () => ({ children }) => children);
jest.mock('../src/verre/Feuille', () => {
  const { Text, View } = require('react-native');
  return ({ titre, children }) => <View><Text>{titre}</Text>{children}</View>;
});
jest.mock('../src/config', () => ({ apiPlanner: () => 'https://exemple.test/api', configurationSure: () => true }));
jest.mock('../src/api/client', () => ({ planner: jest.fn() }));
jest.mock('../src/justificatifs/lecture', () => ({ lireFichierLocal: jest.fn() }));
jest.mock('../src/classes/api', () => ({ creerSection: jest.fn(), modifierSection: jest.fn(), lecteursDuSupport: jest.fn(async () => []) }));

const { creerSection, modifierSection } = require('../src/classes/api');
const { annoncer } = require('../src/ui/annoncer');
const FeuilleSection = require('../src/enseignant/supports/FeuilleSection').default;
const ListeSupports = require('../src/enseignant/supports/ListeSupports').default;

global.IS_REACT_ACT_ENVIRONMENT = true;

const SECTION = { id_section: 4, titre: 'Requêtes', nature: 'TP', objectif: 'Écrire une jointure.', supports: [] };
const textes = (rendu) => rendu.root.findAllByType(Text).map((n) => [].concat(n.props.children).join(''));
const parLibelle = (rendu, nom, action) => rendu.root.findAll((n) => n.props.accessibilityLabel === nom && typeof n.props[action] === 'function')[0];
const toucher = (rendu, nom) => act(async () => { await parLibelle(rendu, nom, 'onPress').props.onPress(); });
const ecrire = (rendu, nom, valeur) => act(async () => { parLibelle(rendu, nom, 'onChangeText').props.onChangeText(valeur); });
const monter = async (element) => {
  let rendu;
  await act(async () => { rendu = create(element); });
  return rendu;
};
const ouvrir = async (section) => {
  const fermer = jest.fn();
  const relire = jest.fn();
  const rendu = await monter(<FeuilleSection idCours={2} idGroupe={10} section={section} fermer={fermer} relire={relire} />);
  return { rendu, fermer, relire };
};

beforeEach(() => jest.clearAllMocks());

test('modifier : les valeurs actuelles sont là ; ce qui est vidé part à null', async () => {
  modifierSection.mockResolvedValue({});
  const { rendu, fermer, relire } = await ouvrir(SECTION);
  expect(parLibelle(rendu, 'Titre', 'onChangeText').props.value).toBe('Requêtes');
  expect(parLibelle(rendu, 'Travaux pratiques', 'onPress').props.accessibilityState).toEqual({ checked: true });
  expect(textes(rendu)).toContain('20 / 300');
  await toucher(rendu, 'Aucune');
  await ecrire(rendu, 'Objectif (facultatif)', '   ');
  await toucher(rendu, 'Enregistrer');
  expect(modifierSection).toHaveBeenCalledWith(4, { titre: 'Requêtes', nature: null, objectif: null });
  expect(creerSection).not.toHaveBeenCalled();
  expect(fermer).toHaveBeenCalledTimes(1);
  expect(relire).toHaveBeenCalledTimes(1);
  expect(annoncer).toHaveBeenLastCalledWith('Section « Requêtes » enregistrée.');
});

test('créer : la section part dans la bonne classe, avec sa nature et son objectif', async () => {
  creerSection.mockResolvedValue({});
  const { rendu } = await ouvrir(null);
  expect(textes(rendu)).toContain('Nouvelle section');
  await ecrire(rendu, 'Titre', ' Modèle relationnel ');
  await toucher(rendu, 'Cours magistral');
  await ecrire(rendu, 'Objectif (facultatif)', 'Lire un schéma.');
  await toucher(rendu, 'Créer la section');
  expect(creerSection).toHaveBeenCalledWith(2, 10, 'Modèle relationnel', { nature: 'CM', objectif: 'Lire un schéma.' });
});

test('sans titre, rien ne part et le champ dit ce qui manque', async () => {
  const { rendu, fermer } = await ouvrir(null);
  await ecrire(rendu, 'Titre', '   ');
  await toucher(rendu, 'Créer la section');
  expect(creerSection).not.toHaveBeenCalled();
  expect(fermer).not.toHaveBeenCalled();
  expect(textes(rendu)).toContain('Écrivez le titre de la section.');
});

test.each([
  [{ statut: 400 }, 'La section n’a pas été enregistrée. Vérifiez les champs, puis réessayez.'],
  [{ statut: 0, code: 'RESEAU' }, 'La section n’est peut-être pas enregistrée : réessayez.'],
  [{ statut: 502 }, 'La section n’est peut-être pas enregistrée : réessayez.'],
])('modifier : un échec se dit et garde la saisie (%j)', async (refus, phrase) => {
  modifierSection.mockRejectedValue(Object.assign(new Error('refus'), refus));
  const { rendu, fermer, relire } = await ouvrir(SECTION);
  await ecrire(rendu, 'Titre', 'Jointures');
  await toucher(rendu, 'Enregistrer');
  expect(textes(rendu)).toContain(phrase);
  expect(parLibelle(rendu, 'Titre', 'onChangeText').props.value).toBe('Jointures');
  expect(fermer).not.toHaveBeenCalled();
  expect(relire).not.toHaveBeenCalled();
});

test.each([
  [{ statut: 0, code: 'RESEAU' }, 'La section n’est peut-être pas enregistrée : vérifiez la liste avant de recommencer.', 1],
  [{ statut: 502 }, 'La section n’est peut-être pas enregistrée : vérifiez la liste avant de recommencer.', 1],
  [{ statut: 400 }, 'La section n’a pas été enregistrée. Vérifiez les champs, puis réessayez.', 0],
])('créer : une réponse perdue relit la classe, un refus non ; la saisie reste (%j)', async (refus, phrase, relectures) => {
  creerSection.mockRejectedValue(Object.assign(new Error('refus'), refus));
  const { rendu, fermer, relire } = await ouvrir(null);
  await ecrire(rendu, 'Titre', 'Jointures');
  await toucher(rendu, 'Créer la section');
  expect(textes(rendu)).toContain(phrase);
  expect(relire).toHaveBeenCalledTimes(relectures);
  expect(creerSection).toHaveBeenCalledTimes(1);
  expect(parLibelle(rendu, 'Titre', 'onChangeText').props.value).toBe('Jointures');
  expect(fermer).not.toHaveBeenCalled();
});

test('la liste montre la nature et l\'objectif, et ouvre la section choisie', async () => {
  const onModifierSection = jest.fn();
  const simple = { id_section: 5, titre: 'Divers', nature: null, objectif: null, supports: [] };
  const rendu = await monter(<ListeSupports espace={{ sections: [SECTION, simple] }} onModifierSection={onModifierSection} />);
  expect(textes(rendu)).toEqual(['Requêtes', 'Travaux pratiques', 'Écrire une jointure.', 'Divers']);
  await toucher(rendu, 'Modifier la section Divers');
  expect(onModifierSection).toHaveBeenCalledWith(simple);
});
