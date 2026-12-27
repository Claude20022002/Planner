/**
 * Rôle : test de régression du défaut N1 de la recette MOB-20 (WCAG 4.1.2 et 2.5.3). Un champ vide
 * avec un texte indicatif était annoncé par TalkBack sous ce texte, sans son nom : le champ doit
 * être relié à son libellé écrit (accessibilityLabelledBy → nativeID), et garder son étiquette.
 */
import React from 'react';
import { View } from 'react-native';
import { doublerEcrans } from '../aides-test/ecrans';

const { monter } = doublerEcrans(jest);
const { Champ, ChampMotDePasse } = require('../src/auth/Formulaire');

const champs = (rendu) => rendu.root.findAll((n) => n.type === 'TextInput');
const texte = (n) => [n.props.children].flat().join('');

/** Le Text natif qui porte cet identifiant, et un seul */
const libelleDe = (rendu, id) => {
  const trouves = rendu.root.findAll((n) => typeof n.type === 'string' && n.type === 'Text' && n.props.nativeID === id);
  expect(trouves).toHaveLength(1);
  return texte(trouves[0]);
};

const verifierNom = (rendu, champ, libelle) => {
  const id = champ.props.accessibilityLabelledBy;
  expect(typeof id).toBe('string');
  expect(id).not.toBe('');
  expect(libelleDe(rendu, id)).toBe(libelle);
  expect(champ.props.accessibilityLabel).toBe(libelle);
};

test('un champ avec un texte indicatif est relié à son libellé écrit', async () => {
  const rendu = await monter(() => (
    <Champ libelle="Adresse de l'école" aide="Par exemple : planner.exemple.org" placeholder="planner.exemple.org" value="" onChangeText={() => {}} />
  ));
  const [champ] = champs(rendu);
  verifierNom(rendu, champ, "Adresse de l'école");
  expect(champ.props.placeholder).toBe('planner.exemple.org');
  expect(champ.props.accessibilityHint).toBe('Par exemple : planner.exemple.org');
});

test('le mot de passe est relié à son libellé, et deux champs d\'un écran ont deux identifiants', async () => {
  const rendu = await monter(() => (
    <View>
      <Champ libelle="Identifiant" value="" onChangeText={() => {}} />
      <ChampMotDePasse libelle="Mot de passe" value="" onChangeText={() => {}} />
    </View>
  ));
  const [identifiant, motDePasse] = champs(rendu);
  verifierNom(rendu, identifiant, 'Identifiant');
  verifierNom(rendu, motDePasse, 'Mot de passe');
  expect(identifiant.props.accessibilityLabelledBy).not.toBe(motDePasse.props.accessibilityLabelledBy);
});
