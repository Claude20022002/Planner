// Rôle : le composant d'échec rend les cinq états ; « introuvable » seulement sur une réponse 404 (lot 1, L3).
import React from 'react';
import { Text } from 'react-native';
import { act, create } from 'react-test-renderer';
import EtatLecture, { classerLecture } from '../src/ui/EtatLecture';

jest.mock('../src/board/Ecran', () => {
  const { Text: T } = require('react-native');
  return { Message: ({ children }) => <T>{children}</T> };
});
jest.mock('../src/ui/Appui', () => {
  const { Pressable } = require('react-native');
  return ({ children, ...props }) => <Pressable {...props}>{children}</Pressable>;
});
jest.mock('../src/ui/Squelette', () => {
  const { View: Vue } = require('react-native');
  return { SqueletteListe: ({ libelle }) => <Vue accessibilityLabel={libelle} /> };
});

global.IS_REACT_ACT_ENVIRONMENT = true;

const textes = (rendu) => rendu.root.findAllByType(Text).map((n) => [].concat(n.props.children).join(''));
const boutons = (rendu) => rendu.root.findAll((n) => n.props?.accessibilityRole === 'button' && n.props.accessibilityLabel && n.props.onPress);
const etiquettes = (rendu) => [...new Set(boutons(rendu).map((b) => b.props.accessibilityLabel))];
const monter = (element) => {
  let rendu;
  act(() => { rendu = create(element); });
  return rendu;
};

test('le composant rend chacun des cinq états', () => {
  const chargement = monter(<EtatLecture etat="chargement" libelleChargement="Chargement…" />);
  expect(chargement.root.findByProps({ accessibilityLabel: 'Chargement…' })).toBeTruthy();

  const echec = monter(<EtatLecture etat="echec" phrase="La liste n’a pas pu s’afficher." libelleReessayer="Réessayer" onReessayer={() => {}} />);
  expect(textes(echec).join(' ')).toMatch(/pas pu s’afficher/);
  expect(etiquettes(echec)).toEqual(['Réessayer']);
  expect(boutons(echec).some((b) => /border/.test(b.props.className || ''))).toBe(true);

  const horsLigne = monter(<EtatLecture etat="horsLigne" phrase="Copie à 14 h 10." heure="14 h 10" />);
  expect(textes(horsLigne).join(' ')).toMatch(/14 h 10/);
  expect(boutons(horsLigne)).toHaveLength(0);

  const horsSansCopie = monter(<EtatLecture etat="horsLigne" phrase="Hors connexion." libelleReessayer="Réessayer" onReessayer={() => {}} />);
  expect(etiquettes(horsSansCopie)).toEqual(['Réessayer']);

  const vide = monter(<EtatLecture etat="vide" phrase="Rien pour le moment." action={{ libelle: 'Demander', onPress: () => {} }} />);
  expect(textes(vide).join(' ')).toMatch(/Rien pour le moment/);
  expect(etiquettes(vide)).toEqual(['Demander']);

  const filtre = monter(<EtatLecture etat="filtre" phrase="Aucun document." libelleEffacer="Effacer les filtres" onEffacer={() => {}} />);
  expect(etiquettes(filtre)).toEqual(['Effacer les filtres']);
});

test('« introuvable » seulement sur une réponse 404, et sans « Réessayer »', () => {
  expect(classerLecture({ statut: 404 })).toBe('introuvable');
  expect(classerLecture({ status: 404 })).toBe('introuvable');
  expect(classerLecture({ statut: 503 })).toBe('echec');
  expect(classerLecture({ statut: 500 })).toBe('echec');
  expect(classerLecture({ code: 'RESEAU', statut: 0 })).toBe('horsLigne');
  expect(classerLecture({ code: 'RESEAU', status: 0 })).toBe('horsLigne');
  expect(classerLecture(new Error('message du serveur'))).toBe('echec');
  expect(classerLecture(null)).toBeNull();

  const rendu = monter(<EtatLecture etat="introuvable" phrase="Cette annonce n’existe plus." libelleReessayer="Réessayer" onReessayer={() => {}} />);
  expect(textes(rendu).join(' ')).toMatch(/n’existe plus/);
  expect(boutons(rendu)).toHaveLength(0);
});
