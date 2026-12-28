// Rôle : MOB-21 B3, le référent de l'école dans Mon stage : nom, e-mail, bouton Écrire (mailto:) ; rien sans référent ; jamais d'adresse piégée.
import fs from 'fs';
import path from 'path';
import React from 'react';
import { act, create } from 'react-test-renderer';
import { Linking, Text } from 'react-native';
import ReferentEcole from '../src/stage/ReferentEcole';
import { adresseEcrireReferent, referentDe } from '../src/stage/convention';

jest.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (cle, v) => (v ? `${cle}|${JSON.stringify(v)}` : cle) }),
}));
jest.mock('../src/ui/Appui', () => {
  const { View } = require('react-native');
  return ({ children, haptique, ...props }) => <View {...props}>{children}</View>;
});

global.IS_REACT_ACT_ENVIRONMENT = true;
const convention = (referent, extra = {}) => ({ id: 5, entreprise: 'Atelier Nord', statut: 'signee', ...(referent === undefined ? {} : { referent }), ...extra });
const monter = async (valeur) => { let rendu; await act(async () => { rendu = create(<ReferentEcole convention={valeur} />); }); return rendu; };
const textes = (rendu) => rendu.root.findAllByType(Text).map((n) => [].concat(n.props.children).join(''));
const bouton = (rendu) => rendu.root.findAll((n) => n.props.accessibilityRole === 'button')[0];

beforeEach(() => jest.clearAllMocks());
afterEach(() => jest.restoreAllMocks());

test('avec un référent : son nom, son e-mail, et un bouton Écrire nommé qui prépare le message', async () => {
  const ouvrir = jest.spyOn(Linking, 'openURL').mockResolvedValue(true);
  const rendu = await monter(convention({ nom: 'Sam Martin', email: 'sam.martin@ecole.example' }));
  expect(textes(rendu)).toEqual([
    'app.convention.referent', 'Sam Martin', 'sam.martin@ecole.example', 'app.convention.referentEcrire',
  ]);
  const ecrire = bouton(rendu);
  expect(ecrire.props.accessibilityLabel).toBe('app.convention.referentEcrireA|{"nom":"Sam Martin"}');
  // Cible d'au moins 44 × 44 : 48 de haut (min-h-12) et de large (min-w-12)
  expect(ecrire.props.className).toMatch(/min-h-12/);
  expect(ecrire.props.className).toMatch(/min-w-12/);
  expect(rendu.root.findAllByType(Text).filter((n) => n.props.accessibilityRole === 'header')).toHaveLength(1);
  await act(async () => { ecrire.props.onPress(); });
  expect(ouvrir).toHaveBeenCalledTimes(1);
  const adresse = ouvrir.mock.calls[0][0];
  expect(adresse.startsWith('mailto:sam.martin@ecole.example?subject=')).toBe(true);
  expect(decodeURIComponent(adresse.split('subject=')[1])).toBe('app.convention.referentObjet|{"entreprise":"Atelier Nord"}');
});

test('sans référent (null, champ absent d’une ancienne copie, objet vide) : rien ne s’affiche', async () => {
  for (const valeur of [convention(null), convention(undefined), convention({}), convention({ nom: '   ', email: 'a@ecole.example' }), convention('Sam'), null]) {
    // eslint-disable-next-line no-await-in-loop
    const rendu = await monter(valeur);
    expect(rendu.toJSON()).toBeNull();
  }
});

test('une adresse qui ajouterait un destinataire ou un champ n’ouvre rien : le nom reste, sans bouton', async () => {
  const ouvrir = jest.spyOn(Linking, 'openURL').mockResolvedValue(true);
  for (const email of ['sam@ecole.example?bcc=autre@ecole.example', 'sam@ecole.example,autre@ecole.example', 'sam@ecole.example&cc=x@y.fr', 'sam @ecole.example', 'sam@ecole', '', null, 42]) {
    // eslint-disable-next-line no-await-in-loop
    const rendu = await monter(convention({ nom: 'Sam Martin', email }));
    expect(textes(rendu)).toContain('Sam Martin');
    expect(bouton(rendu)).toBeUndefined();
  }
  expect(ouvrir).not.toHaveBeenCalled();
});

test('sans messagerie sur le téléphone : une phrase annoncée dit quoi faire, avec l’adresse', async () => {
  jest.spyOn(Linking, 'openURL').mockRejectedValue(new Error('aucune application'));
  const rendu = await monter(convention({ nom: 'Sam Martin', email: 'sam@ecole.example' }));
  expect(textes(rendu).join(' ')).not.toContain('referentSansMessagerie');
  await act(async () => { bouton(rendu).props.onPress(); });
  const alerte = rendu.root.findAll((n) => n.props.accessibilityRole === 'alert')[0];
  expect(alerte.props.children).toBe('app.convention.referentSansMessagerie|{"email":"sam@ecole.example"}');
});

test('référent lu avec une liste blanche : nom borné, e-mail sûr ou null', () => {
  expect(referentDe(convention({ nom: ' Sam Martin ', email: ' sam@ecole.example ', telephone: '0100000000', id_user: 9 })))
    .toEqual({ nom: 'Sam Martin', email: 'sam@ecole.example' });
  expect(referentDe(convention({ nom: 'x'.repeat(400), email: 'sam@ecole.example' })).nom).toHaveLength(120);
  expect(referentDe(convention({ nom: 'Sam', email: 'sam@ecole.example?x=1' }))).toEqual({ nom: 'Sam', email: null });
  expect(adresseEcrireReferent({ nom: 'Sam', email: null }, 'Stage')).toBeNull();
  expect(adresseEcrireReferent({ nom: 'Sam', email: 'sam@ecole.example' }, 'Stage chez A&B #1')).toBe('mailto:sam@ecole.example?subject=Stage%20chez%20A%26B%20%231');
});

test('Mon stage place le référent sous le tuteur, avant le suivi', () => {
  const lire = (...morceaux) => fs.readFileSync(path.join(__dirname, '..', 'src', ...morceaux), 'utf8');
  const detail = lire('stage', 'DeclarationStage.jsx');
  const ecran = lire('app', 'stage', 'moi', '[id].jsx');
  const tuteur = detail.indexOf("t('app.convention.tuteur')");
  const referent = detail.indexOf('<ReferentEcole convention={convention} />');
  const declaration = ecran.indexOf('<DeclarationStage');
  expect(tuteur).toBeGreaterThan(-1);
  expect(referent).toBeGreaterThan(tuteur);
  expect(declaration).toBeGreaterThan(-1);
  expect(ecran.indexOf('<SuiviStage')).toBeGreaterThan(declaration);
});
