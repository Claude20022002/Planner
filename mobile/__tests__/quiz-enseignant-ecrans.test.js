// Rôle : composants de Mes quiz et Formulaires (MOB-16 lot 6, MOB-23 lot 5) rendus avec les vrais textes : raison d'un quiz non prêt, ouverture, synthèse, seuil, éditeur.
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
jest.mock('lucide-react-native/icons/x', () => () => null);
jest.mock('../src/api/client', () => ({ planner: jest.fn() }));

const i18n = require('../src/i18n').default;
const { planner } = require('../src/api/client');
const OuvrirPassation = require('../src/enseignant/quiz/OuvrirPassation').default;
const Synthese = require('../src/enseignant/quiz/Synthese').default;
const EditeurQuestion = require('../src/enseignant/quiz/EditeurQuestion').default;
const CarteSondage = require('../src/enseignant/formulaires/CarteSondage').default;
const { brouillonVide } = require('../src/enseignant/quiz/question');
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

test('un quiz aux questions à relire dit combien, sans proposer de classe', async () => {
  const rendu = await monter(<OuvrirPassation quiz={{ id_questionnaire: 5, questions: [{ a_relire: true }, { a_relire: true }] }} classes={[{ id_cours: 1, id_groupe: 2, nom_cours: 'Réseaux', nom_groupe: 'G1' }]} onOuverte={jest.fn()} />);
  expect(textes(rendu)).toContain('Relisez les 2 questions proposées par l’IA avant d’ouvrir.');
  expect(textes(rendu)).not.toContain('Réseaux');
});

test('un quiz prêt s’ouvre pour la classe touchée', async () => {
  planner.mockResolvedValueOnce({ id_session: 9, code: 'ABC234' });
  const onOuverte = jest.fn();
  const rendu = await monter(<OuvrirPassation quiz={{ id_questionnaire: 5, questions: [{ a_relire: false }] }} classes={[{ id_cours: 1, id_groupe: 2, nom_cours: 'Réseaux', nom_groupe: 'G1' }]} onOuverte={onOuverte} />);
  await toucher(rendu, 'Ouvrir une passation : Réseaux, G1');
  expect(planner).toHaveBeenCalledWith('/studio-quiz/questionnaires/5/sessions', { method: 'POST', body: { id_groupe: 2 } });
  expect(onOuverte).toHaveBeenCalledWith({ id_session: 9, code: 'ABC234' });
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

test('un formulaire sous le seuil cache la répartition et propose de le clore', async () => {
  const sondage = { id_sondage: 3, question: 'Quel créneau ?', ferme_le: null, clos_le: null, reponses: 1, effectif: 20, choix: [{ id_choix: 1, libelle: 'Lundi', reponses: null, total: null }, { id_choix: 2, libelle: 'Mardi', reponses: null, total: null }] };
  const onClore = jest.fn();
  const rendu = await monter(<CarteSondage sondage={sondage} onClore={onClore} />);
  expect(textes(rendu)).toContain('1 réponse sur 20');
  expect(textes(rendu)).toContain('Résultats visibles à partir de 3 réponses en ligne.');
  await toucher(rendu, 'Clore : Quel créneau ?');
  expect(onClore).toHaveBeenCalled();
});

test('l’éditeur refuse un QCM sans bonne réponse, avec la phrase traduite', async () => {
  const onEnregistrer = jest.fn();
  let b = brouillonVide('choix_unique');
  b = { ...b, enonce: 'Une question ?', options: b.options.map((o, i) => ({ ...o, texte: `R${i}` })) };
  const rendu = await monter(<EditeurQuestion initial={b} onEnregistrer={onEnregistrer} onFermer={jest.fn()} />);
  await toucher(rendu, 'Enregistrer');
  expect(onEnregistrer).not.toHaveBeenCalled();
  expect(textes(rendu)).toContain('Choisissez la bonne réponse.');
  await toucher(rendu, 'Bonne réponse : Réponse 2');
  await toucher(rendu, 'Enregistrer');
  expect(onEnregistrer).toHaveBeenCalledWith(expect.objectContaining({ type: 'choix_unique', donnees: expect.objectContaining({ bonne: 'o2' }) }));
});
