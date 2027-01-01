// Rôle : « Je suis perdu » (COU-20) : rien hors du cours, un appui, le retrait, l'extinction seule ; chez l'enseignant, un nombre et jamais un nom.
import { bouton, doublerEcrans, parEtiquette, texteEcrit } from '../aides-test/ecrans';

jest.doMock('../src/api/client', () => ({ planner: jest.fn() }));
const { act, monter } = doublerEcrans(jest);
const { planner } = require('../src/api/client');
const { ATTENTE_COURS_MS, direPerdus, en, fr } = require('../src/cours/perdus');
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
  ['hors du cours', () => planner.mockResolvedValue({ en_cours: false }), 2 * 11],
  ['serveur qui ne connaît pas la fonction', () => planner.mockRejectedValue(refus(404)), 2],
])('rien ne s’affiche : %s', async (_, poser, lectures) => {
  poser();
  expect((await monter(JeSuisPerdu, CLASSE)).toJSON()).toBeNull();
  expect((await monter(PerdusEnCours, CLASSE)).toJSON()).toBeNull();
  for (let minute = 0; minute < 10; minute += 1) await attendre(ATTENTE_COURS_MS);
  // Hors du cours, une lecture par minute pour le voir commencer ; fonction inconnue, plus aucune
  expect(planner).toHaveBeenCalledTimes(lectures);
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

test('page ouverte avant le cours : la ligne paraît quand il commence', async () => {
  planner.mockResolvedValueOnce({ en_cours: false }).mockResolvedValue(etudiant());
  const rendu = await monter(JeSuisPerdu, CLASSE);
  expect(rendu.toJSON()).toBeNull();
  await attendre(ATTENTE_COURS_MS);
  expect(bouton(rendu, fr.perdu)).toBeDefined();
});

test('réseau coupé pendant le cours : le signal s’éteint et la ligne disparaît à l’heure, sans le serveur', async () => {
  planner.mockResolvedValueOnce(etudiant(300, 600)).mockRejectedValue(refus(0));
  const rendu = await monter(JeSuisPerdu, CLASSE);
  await attendre(302 * 1000);
  expect(bouton(rendu, fr.perdu)).toBeDefined();
  await attendre(315 * 1000);
  expect(rendu.toJSON()).toBeNull();

  planner.mockReset().mockResolvedValueOnce({ ...prof(6), reste_s: 60 }).mockRejectedValue(refus(0));
  const duProf = await monter(PerdusEnCours, CLASSE);
  await attendre(45 * 1000);
  expect(texteEcrit(duProf)).toContain(fr.coupee);
  await attendre(30 * 1000);
  expect(duProf.toJSON()).toBeNull();
});

test('une lecture sans réponse n’empêche ni le signal de s’éteindre ni le cours de finir', async () => {
  const jamais = () => new Promise(() => {});
  planner.mockResolvedValueOnce(etudiant(300, 600)).mockImplementation(jamais);
  const rendu = await monter(JeSuisPerdu, CLASSE);
  await attendre(300 * 1000);
  expect(bouton(rendu, fr.perdu)).toBeDefined();
  await attendre(300 * 1000);
  expect(rendu.toJSON()).toBeNull();

  planner.mockReset().mockResolvedValueOnce({ ...prof(6), reste_s: 60 }).mockImplementation(jamais);
  const duProf = await monter(PerdusEnCours, CLASSE);
  await attendre(59 * 1000);
  expect(texteEcrit(duProf)).toContain('6 étudiants');
  await attendre(1000);
  expect(duProf.toJSON()).toBeNull();
});

test('une réponse lente reçue après la fin du cours ne fait pas revenir le nombre', async () => {
  let repondre;
  planner.mockResolvedValueOnce({ ...prof(6), reste_s: 20 }).mockImplementationOnce(() => new Promise((suite) => { repondre = suite; })).mockResolvedValue({ en_cours: false });
  const rendu = await monter(PerdusEnCours, CLASSE);
  await attendre(RELECTURE_MS);
  await attendre(6000);
  expect(rendu.toJSON()).toBeNull();
  await act(async () => { repondre({ ...prof(6), reste_s: 5 }); });
  expect(rendu.toJSON()).toBeNull();
});

test('le droit retiré pendant le cours : le nombre disparaît tout de suite', async () => {
  planner.mockResolvedValueOnce(prof(6)).mockRejectedValue(refus(404));
  const rendu = await monter(PerdusEnCours, CLASSE);
  await attendre(RELECTURE_MS);
  expect(rendu.toJSON()).toBeNull();
  await attendre(5 * RELECTURE_MS);
  expect(planner).toHaveBeenCalledTimes(2);
});

test('un nombre qui désignerait toute la classe ne s’écrit pas', () => {
  expect(direPerdus(fr, { perdus: 5, effectif: 31, seuil: 3 })).toBe('5 étudiants perdus sur 31');
  expect(direPerdus(fr, { perdus: 3, effectif: 4, seuil: 3 })).toBe('Au moins 3 étudiants perdus sur 4');
  expect(direPerdus(fr, { perdus: null, effectif: 3, seuil: 3 })).toBe(fr.petite);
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
