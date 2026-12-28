// Rôle : espace d'un cours, le geste « tirer » montre son attente jusqu'à la réponse, sans vider l'écran (audit MOB-15, G5-2).
import React from 'react';
import { act, create } from 'react-test-renderer';

const mockCharger = { lireCours: jest.fn(), lireCoursEnCache: jest.fn(async () => null), lireSondages: jest.fn(async () => []), lireVus: jest.fn(async () => ({})), marquerVu: jest.fn() };
jest.mock('../src/cours/chargerCours', () => mockCharger);
jest.mock('expo-router', () => ({ useFocusEffect: (effet) => jest.requireActual('react').useEffect(effet, [effet]) }));
global.IS_REACT_ACT_ENVIRONMENT = true;
const { useEspaceCours } = require('../src/cours/useCours');

test('la roue tourne jusqu’à la réponse, en succès comme en échec', async () => {
  const cours = { id_cours: 2 };
  const vu = {};
  const Sonde = () => {
    const espace = useEspaceCours(cours);
    React.useEffect(() => { Object.assign(vu, espace); });
    return null;
  };
  const reponse = { espaces: [], documents: [], horsLigne: false };
  mockCharger.lireCours.mockResolvedValueOnce(reponse);
  let rendu;
  await act(async () => { rendu = create(<Sonde />); });
  expect(vu.etat).toMatchObject({ chargement: false, rafraichit: false });

  for (const finir of ['resoudre', 'rejeter']) {
    const fin = {};
    mockCharger.lireCours.mockReturnValueOnce(new Promise((resoudre, rejeter) => { Object.assign(fin, { resoudre, rejeter }); }));
    act(() => vu.tirer());
    expect(vu.etat).toMatchObject({ chargement: false, rafraichit: true });
    expect(vu.donnees).not.toBeNull();
    await act(async () => fin[finir](reponse));
    expect(vu.etat.rafraichit).toBe(false);
  }
  act(() => rendu.unmount());
});
