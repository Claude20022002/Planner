// Rôle : la demande de document passe par une liste (MOB-21, lot A3). Autre exige le nom ; un document du catalogue n’en demande pas.
import { bouton, doublerEcrans, parEtiquette, parRole, texteEcrit } from '../aides-test/ecrans';

jest.mock('../src/verre/Verre', () => ({ FondFlou: () => null, Verre: () => null, useMargeOnglets: () => 0 }));
jest.mock('../src/ui/BadgeEcole', () => () => null);
jest.mock('../src/documents/demandesApi', () => ({
  envoyerDemande: jest.fn(),
}));

const routeur = {};
const { act, monter } = doublerEcrans(jest, { routeur });
const api = require('../src/documents/demandesApi');
const toucher = (rendu, nom) => act(async () => { await bouton(rendu, nom).props.onPress(); });
const champ = (rendu, nom) => parEtiquette(rendu, nom).find((n) => n.props.onChangeText);
const demander = () => monter(require('../src/app/documents/demander').default);

const ouvrirListe = async (rendu) => {
  const champListe = parEtiquette(rendu, /Document demandé/).find((n) => n.props.onPress || n.props.accessibilityRole);
  const appui = bouton(rendu, champListe?.props.accessibilityLabel) || bouton(rendu, /Document demandé/);
  await act(async () => { await appui.props.onPress(); });
};

beforeEach(() => {
  jest.clearAllMocks();
});

test('le champ Document demandé est annoncé comme une liste, avec sa valeur', async () => {
  const rendu = await demander();
  const etiquettes = parEtiquette(rendu, /Document demandé/).map((n) => n.props.accessibilityLabel);
  expect(etiquettes.some((nom) => /Document demandé/.test(nom))).toBe(true);
  expect(texteEcrit(rendu)).toContain('Document demandé');
  expect(parRole(rendu, 'radio')).toHaveLength(0);
});

test('Autre document exige le nom ; un document du catalogue n’en demande pas', async () => {
  api.envoyerDemande.mockResolvedValue({ id: 12 });
  const rendu = await demander();
  await ouvrirListe(rendu);
  expect(parRole(rendu, 'radio').map((n) => n.props.accessibilityLabel)).toEqual([
    'Convention de stage', "Attestation d'inscription", 'Attestation de scolarité', 'Homologation',
    'Bulletin', 'Attestation de réussite', 'Autre document',
  ]);
  await toucher(rendu, 'Bulletin');
  expect(champ(rendu, 'Nom du document')).toBeUndefined();
  expect(texteEcrit(rendu)).toContain('Bulletin');
  await toucher(rendu, 'Envoyer la demande');
  expect(api.envoyerDemande).toHaveBeenCalledWith({ codeCatalogue: 'bulletin', libelle: '', usage: '' });

  const autre = await demander();
  await ouvrirListe(autre);
  await toucher(autre, 'Autre document');
  expect(champ(autre, 'Nom du document')).toBeTruthy();
  expect(parEtiquette(autre, 'Envoyer la demande')[0].props.accessibilityState?.disabled).toBe(true);
  await act(async () => champ(autre, 'Nom du document').props.onChangeText('Lettre de stage'));
  await toucher(autre, 'Envoyer la demande');
  expect(api.envoyerDemande).toHaveBeenCalledWith({ codeCatalogue: 'autre', libelle: 'Lettre de stage', usage: '' });
});
