// Rôle : composants de Quiz et Formulaires (MOB-16 lot 6, MOB-23 lot 5) rendus avec les vrais textes : synthèse et seuil ; l'éditeur est dans quiz-editeur.test.js.
import React from 'react';
import { act, create } from 'react-test-renderer';
import { Text } from 'react-native';

jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('../src/theme', () => ({ useTheme: () => ({ couleurs: { accent: 'a', lettre: 'l', lettreAttenuee: 'la', filet: 'f', surAccent: 's' } }) }));
jest.mock('../src/ui/Appui', () => {
  const { View } = require('react-native');
  return ({ children, className, haptique, ...props }) => <View {...props}>{children}</View>;
});
jest.mock('../src/formulaire/ChampTexte', () => {
  const { Text: T, View } = require('react-native');
  return ({ libelle }) => <View><T>{libelle}</T></View>;
});
jest.mock('../src/formulaire/BoutonEnvoi', () => {
  const { Text: T, View } = require('react-native');
  return ({ titre, onPress }) => <View accessibilityRole="button" accessibilityLabel={titre} onPress={onPress}><T>{titre}</T></View>;
});
jest.mock('../src/ui/Icone', () => () => null);
jest.mock('../src/formulaire/Choix', () => {
  const { Text: T, View } = require('react-native');
  return ({ libelle, options, onChoisir }) => (
    <View>
      <T>{libelle}</T>
      {options.map((o) => <View key={o.id} accessibilityLabel={o.nom} onPress={() => onChoisir(o.id)}><T>{o.nom}</T></View>)}
    </View>
  );
});
jest.mock('expo-router', () => ({ useRouter: () => ({ push: jest.fn() }) }));
jest.mock('lucide-react-native/icons/x', () => () => null);
jest.mock('../src/api/client', () => ({ planner: jest.fn() }));

const i18n = require('../src/i18n').default;
const { planner } = require('../src/api/client');
const Synthese = require('../src/enseignant/quiz/Synthese').default;
const CarteSondage = require('../src/enseignant/formulaires/CarteSondage').default;
const { syntheseDe } = require('../src/enseignant/quiz/passation');

global.IS_REACT_ACT_ENVIRONMENT = true;

const textes = (rendu) => rendu.root.findAllByType(Text).map((n) => [].concat(n.props.children).join('')).join(' | ');
const monter = async (element) => {
  let rendu;
  await act(async () => {
    rendu = create(element);
  });
  return rendu;
};
const toucher = async (rendu, libelle) => {
  const cible = rendu.root.findAll((n) => n.props.accessibilityLabel === libelle && typeof n.props.onPress === 'function')[0];
  await act(async () => {
    await cible.props.onPress();
  });
};

beforeEach(async () => {
  planner.mockReset();
  await i18n.changeLanguage('fr');
});

test('la synthèse montre les chiffres et la réussite par question, en anglais aussi', async () => {
  const synthese = syntheseDe({ session: { copies_rendues: 3, copies_en_cours: 0 }, statistiques: { copies: 3, moyenne: 60, mediane: 50, min: 40, max: 90, taux_reussite: 66.7 }, questions: [{ id_question: 1, enonce: 'Combien ?', reponses: 3, facilite: 33.3 }] });
  let rendu = await monter(<Synthese synthese={synthese} />);
  expect(textes(rendu)).toContain('1. Combien ?');
  expect(textes(rendu)).toContain('Réussite : 33,3 % · 3 réponses');
  await i18n.changeLanguage('en');
  rendu = await monter(<Synthese synthese={synthese} />);
  expect(textes(rendu)).toContain('Correct: 33.3% · 3 answers');
});

test('la synthèse d’un direct compte des participants, jamais des copies', async () => {
  const direct = (session, questions) => syntheseDe({ session: { mode: 'direct', copies_en_cours: 0, ...session }, statistiques: { copies: session.copies_rendues }, questions });
  let ecrit = textes(await monter(<Synthese synthese={direct({ copies_rendues: 24 }, [{ id_question: 1, enonce: 'Combien ?', reponses: 24, facilite: 72 }])} />));
  expect(ecrit).toContain('Participants');
  expect(ecrit).toContain('1. Combien ?');
  expect(ecrit).not.toMatch(/[Cc]opie/);
  ecrit = textes(await monter(<Synthese synthese={direct({ copies_rendues: 0 }, [])} />));
  expect(ecrit).toContain('Aucune question n’a reçu de réponse.');
  expect(ecrit).not.toMatch(/[Cc]opie/);
});

test('un formulaire sous le seuil cache la répartition et propose de le clore', async () => {
  const sondage = { id_sondage: 3, question: 'Quel créneau ?', ferme_le: null, clos_le: null, reponses: 1, effectif: 20, choix: [{ id_choix: 1, libelle: 'Lundi', reponses: null, total: null }, { id_choix: 2, libelle: 'Mardi', reponses: null, total: null }] };
  const onClore = jest.fn();
  const rendu = await monter(<CarteSondage sondage={sondage} onClore={onClore} />);
  expect(textes(rendu)).toContain('1 réponse sur 20');
  expect(textes(rendu)).toContain('Résultats visibles à partir de 3 réponses en ligne.');
  await toucher(rendu, 'Clore : Quel créneau ?');
  expect(onClore).toHaveBeenCalled();
});
