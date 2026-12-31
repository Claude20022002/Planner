// Rôle : « Je suis perdu » (COU-20) : rien hors du cours, un appui, le retrait, l'extinction seule ; chez l'enseignant, un nombre et jamais un nom.
import { bouton, doublerEcrans, parEtiquette, texteEcrit } from '../aides-test/ecrans';

jest.doMock('../src/api/client', () => ({ planner: jest.fn() }));
const { act, monter } = doublerEcrans(jest);
const { planner } = require('../src/api/client');
const { en, fr } = require('../src/cours/perdus');
const JeSuisPerdu = require('../src/cours/JeSuisPerdu').default;
const { default: PerdusEnCours, RELECTURE_MS } = require('../src/classes/PerdusEnCours');

const CLASSE = { idCours: 2, idGroupe: 4 };
const CHEMIN = '/classes/2/4/perdu';
const etudiant = (signale_s = null, reste_s = 1800) => ({ en_cours: true, reste_s, signale_s });
const prof = (perdus) => ({ en_cours: true, reste_s: 1800, effectif: 31, seuil: 3, perdus });
const refus = (statut) => Object.assign(new Error('refus'), { statut });
const appuyer = (rendu, libelle) => act(async () => { await bouton(rendu, libelle).props.onPress(); });
const attendre = (ms) => act(async () => { await jest.advanceTimersByTimeAsync(ms); });

beforeEach(() => {
  jest.useFakeTimers();
  planner.mockReset();
});
afterEach(() => jest.useRealTimers());

test.each([
  ['hors du cours', () => planner.mockResolvedValue({ en_cours: false })],
  ['serveur qui ne connaît pas la fonction', () => planner.mockRejectedValue(refus(404))],
])('rien ne s’affiche : %s', async (_, poser) => {
  poser();
  expect((await monter(JeSuisPerdu, CLASSE)).toJSON()).toBeNull();
  expect((await monter(PerdusEnCours, CLASSE)).toJSON()).toBeNull();
  await attendre(10 * 60 * 1000);
  // Aucune lecture répétée hors du cours
  expect(planner).toHaveBeenCalledTimes(2);
});

test('sans classe connue, aucun appel', async () => {
  expect((await monter(JeSuisPerdu, { idCours: 2 })).toJSON()).toBeNull();
  expect(planner).not.toHaveBeenCalled();
});

test('signaler, puis « J’ai compris »', async () => {
  planner.mockResolvedValueOnce(etudiant()).mockResolvedValueOnce(etudiant(300)).mockResolvedValueOnce(etudiant());
  const rendu = await monter(JeSuisPerdu, CLASSE);
  expect(texteEcrit(rendu)).toContain(fr.promesse);
  await appuyer(rendu, fr.perdu);
  expect(planner).toHaveBeenLastCalledWith(CHEMIN, { method: 'PUT' });
  expect(texteEcrit(rendu)).toContain(fr.signale);
  expect(bouton(rendu, fr.perdu)).toBeUndefined();
  await appuyer(rendu, fr.compris);
  expect(planner).toHaveBeenLastCalledWith(CHEMIN, { method: 'DELETE' });
  expect(bouton(rendu, fr.perdu)).toBeDefined();
});

test('le signal s’éteint seul après cinq minutes', async () => {
  planner.mockResolvedValueOnce(etudiant(300)).mockResolvedValue(etudiant());
  const rendu = await monter(JeSuisPerdu, CLASSE);
  await attendre(299 * 1000);
  expect(planner).toHaveBeenCalledTimes(1);
  await attendre(3 * 1000);
  expect(bouton(rendu, fr.perdu)).toBeDefined();
});

test('réseau coupé : l’écran dit que ce n’est pas parti et garde le bouton', async () => {
  planner.mockResolvedValueOnce(etudiant()).mockRejectedValueOnce(refus(0));
  const rendu = await monter(JeSuisPerdu, CLASSE);
  await appuyer(rendu, fr.perdu);
  expect(texteEcrit(rendu)).toContain(fr.echec);
  expect(bouton(rendu, fr.perdu)).toBeDefined();
});

test('le cours finit pendant l’appui : la ligne disparaît', async () => {
  planner.mockResolvedValueOnce(etudiant()).mockRejectedValueOnce(refus(409)).mockResolvedValueOnce({ en_cours: false });
  const rendu = await monter(JeSuisPerdu, CLASSE);
  await appuyer(rendu, fr.perdu);
  expect(rendu.toJSON()).toBeNull();
});

test('le prof lit « moins de 3 », puis le nombre, relu toutes les 15 secondes', async () => {
  planner.mockResolvedValueOnce(prof(null)).mockResolvedValueOnce(prof(6)).mockRejectedValueOnce(refus(0)).mockResolvedValue({ en_cours: false });
  const rendu = await monter(PerdusEnCours, CLASSE);
  expect(texteEcrit(rendu)).toContain('Moins de 3 étudiants perdus');
  await attendre(RELECTURE_MS);
  expect(texteEcrit(rendu)).toContain('6 étudiants perdus sur 31');
  expect(parEtiquette(rendu, `${fr.titreProf}. 6 étudiants perdus sur 31`)).toHaveLength(1);
  // Lecture manquée : le nombre reste, et l'écran dit qu'il n'est plus à jour
  await attendre(RELECTURE_MS);
  expect(texteEcrit(rendu)).toContain(fr.coupee);
  await attendre(RELECTURE_MS);
  expect(rendu.toJSON()).toBeNull();
});

test('écran quitté : plus aucune lecture', async () => {
  planner.mockResolvedValue(prof(null));
  const rendu = await monter(PerdusEnCours, CLASSE);
  act(() => rendu.unmount());
  await attendre(5 * RELECTURE_MS);
  expect(planner).toHaveBeenCalledTimes(1);
});

test('les deux langues disent la même chose', () => {
  expect(Object.keys(en)).toEqual(Object.keys(fr));
});
