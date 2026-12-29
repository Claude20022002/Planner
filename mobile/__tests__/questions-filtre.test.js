// Rôle : filtre des questions d'un cours, côté étudiant : une liste déroulante, le choix part au serveur, reprendre le même choix ne relit rien.
import { bouton, doublerEcrans, parRole, texteEcrit } from '../aides-test/ecrans';

const { act, monter } = doublerEcrans(jest, { parametres: { classe: '3-10', nom: 'Réseaux' }, routeur: {} });
const mockLire = jest.fn();
jest.doMock('../src/api/donnees', () => ({ chargerFilsQuestions: (...a) => mockLire(...a) }));
jest.doMock('../src/cache', () => ({ ecrireCache: jest.fn(), lireCache: jest.fn(async () => null) }));
const Questions = require('../src/app/questions/[classe]/index').default;

const fil = { id_question: 7, titre: 'Date du partiel', etat: 'avec_reponse', auteur: null, cree_le: '2026-12-20T09:00:00Z' };
const toucher = (rendu, libelle) => act(async () => { await bouton(rendu, libelle).props.onPress(); });
const choisir = (rendu, libelle) => act(async () => { rendu.root.findAll((n) => n.props.accessibilityRole === 'radio' && n.props.accessibilityLabel === libelle && typeof n.props.onPress === 'function')[0].props.onPress(); });

test('un seul champ montre le choix ; la liste s’ouvre, filtre et se referme', async () => {
  mockLire.mockResolvedValueOnce({ fils: [fil], curseur: null }).mockResolvedValue({ fils: [], curseur: null });
  const rendu = await monter(Questions);
  expect(texteEcrit(rendu)).toContain('Afficher Toutes');
  expect(texteEcrit(rendu)).not.toContain('Avec réponse Sans');
  expect(parRole(rendu, 'tab').length).toBe(0);
  expect(parRole(rendu, 'radio').length).toBe(0);

  const champ = 'Afficher, liste de choix, Toutes';
  await toucher(rendu, champ);
  expect(parRole(rendu, 'radio').map((n) => [n.props.accessibilityLabel, n.props.accessibilityState.selected])).toEqual([['Toutes', true], ['Sans réponse', false], ['Avec réponse', false]]);
  // Le même choix : la feuille se referme, rien n'est relu
  await choisir(rendu, 'Toutes');
  expect(parRole(rendu, 'radio').length).toBe(0);
  expect(mockLire).toHaveBeenCalledTimes(1);

  await toucher(rendu, champ);
  await choisir(rendu, 'Sans réponse');
  expect(parRole(rendu, 'radio').length).toBe(0);
  expect(mockLire).toHaveBeenLastCalledWith('3', '10', { filtre: 'sans_reponse', curseur: undefined });
  expect(texteEcrit(rendu)).toContain('Afficher Sans réponse');
});
