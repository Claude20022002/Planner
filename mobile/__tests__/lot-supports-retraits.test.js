// Rôle : deux retraits rapides d'un lot de supports retirent les deux fichiers (relecture du 1er janvier 2027). Données fictives.
import React from 'react';
import { act, create } from 'react-test-renderer';

jest.mock('../src/classes/api', () => ({}));
jest.mock('../src/classes/depot', () => ({}));
jest.mock('../src/classes/choix', () => ({ choisirFichiersSupports: jest.fn(async () => ['a', 'b', 'c'].map((nom) => ({ uri: nom, nom }))) }));
const mockRetirer = jest.fn();
jest.mock('../src/fichiers/copies', () => ({ creerGardeLotCopies: () => ({ garder: jest.fn(), retirer: mockRetirer, fermer: jest.fn(), ferme: false }) }));
global.IS_REACT_ACT_ENVIRONMENT = true;

test('deux retraits avant le rendu suivant : aucun fichier ne revient, et un second toucher sur le même ne casse rien', async () => {
  const useLotSupports = require('../src/enseignant/supports/useLotSupports').default;
  let actions;
  const Hote = () => { actions = useLotSupports({ idCours: 2, idGroupe: 10, section: null }); return null; };
  let rendu;
  await act(async () => { rendu = create(<Hote />); });
  await act(async () => { await actions.choisir(); });
  const [a, b] = actions.lot.lignes;
  await act(async () => { actions.retirer(a.cle); actions.retirer(b.cle); actions.retirer(b.cle); });
  expect(actions.lot.lignes.map((ligne) => ligne.nom)).toEqual(['c']);
  expect(mockRetirer).toHaveBeenCalledWith('a');
  await act(async () => { rendu.unmount(); });
});
